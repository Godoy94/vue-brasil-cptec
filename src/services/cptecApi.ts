import type { CapitalClima, Cidade, CondicaoCapital, OrigemCapitais, Previsao } from "../types/clima";
import { CAPITAIS, capitalPorIcao } from "../utils/clima";

export const CPTEC_BASE = "https://brasilapi.com.br/api/cptec/v1";

export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function urlCapitais(): string {
  return `${CPTEC_BASE}/clima/capital`;
}

export function urlCidade(nome: string): string {
  return `${CPTEC_BASE}/cidade/${encodeURIComponent(nome.trim())}`;
}

export function urlPrevisao(id: number, dias?: number): string {
  return dias ? `${CPTEC_BASE}/clima/previsao/${id}/${dias}` : `${CPTEC_BASE}/clima/previsao/${id}`;
}

function ehAborto(err: unknown): boolean {
  return err instanceof DOMException && err.name === "AbortError";
}

async function getJson(url: string, signal?: AbortSignal): Promise<{ status: number; ok: boolean; data: unknown }> {
  let response: Response;
  try {
    response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  } catch (err) {
    if (ehAborto(err)) throw err;
    throw new ApiError("Sem conexão com a BrasilAPI. Verifique sua internet e tente novamente.");
  }
  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  return { status: response.status, ok: response.ok, data };
}

export async function buscarCidades(nome: string, signal?: AbortSignal): Promise<Cidade[]> {
  const { status, ok, data } = await getJson(urlCidade(nome), signal);
  if (status === 404) return [];
  if (!ok) throw new ApiError(`Erro ${status} ao buscar cidades no CPTEC.`, status);
  if (!Array.isArray(data)) throw new ApiError("Formato inesperado na busca de cidades.");
  return (data as Cidade[]).filter((c) => c && typeof c.id === "number" && typeof c.nome === "string");
}

export async function fetchPrevisao(id: number, dias = 4, signal?: AbortSignal): Promise<Previsao> {
  const { status, ok, data } = await getJson(urlPrevisao(id, dias), signal);
  if (status === 404) throw new ApiError("Não há previsão disponível para esta cidade.", status);
  if (!ok) throw new ApiError(`Erro ${status} ao consultar a previsão do CPTEC.`, status);
  const p = data as Partial<Previsao> | null;
  if (!p || typeof p.cidade !== "string" || !Array.isArray(p.clima)) {
    throw new ApiError("Formato inesperado na previsão do CPTEC.");
  }
  return p as Previsao;
}

function mapearCapitais(lista: CondicaoCapital[]): CapitalClima[] {
  const resultado: CapitalClima[] = [];
  for (const item of lista) {
    const capital = capitalPorIcao(item.codigo_icao);
    if (!capital) continue;
    resultado.push({
      ...capital,
      condicao: item.condicao,
      descricao: item.condicao_desc,
      temp: item.temp,
      umidade: item.umidade,
      vento: item.vento,
      atualizadoEm: item.atualizado_em,
    });
  }
  return resultado;
}

async function capitaisViaPrevisao(signal?: AbortSignal): Promise<CapitalClima[]> {
  const resultados = await Promise.allSettled(CAPITAIS.map((c) => fetchPrevisao(c.id, 4, signal)));
  const abortado = resultados.find((r) => r.status === "rejected" && ehAborto(r.reason));
  if (abortado && abortado.status === "rejected") throw abortado.reason;
  const lista: CapitalClima[] = [];
  const falhas = resultados.filter((r) => r.status === "rejected");
  if (falhas.length === resultados.length && falhas[0].status === "rejected" && falhas[0].reason instanceof ApiError) {
    throw falhas[0].reason;
  }
  resultados.forEach((r, i) => {
    if (r.status !== "fulfilled") return;
    const dia = r.value.clima[0];
    if (!dia) return;
    lista.push({
      ...CAPITAIS[i],
      condicao: dia.condicao,
      descricao: dia.condicao_desc,
      min: dia.min,
      max: dia.max,
      atualizadoEm: r.value.atualizado_em,
    });
  });
  if (!lista.length) throw new ApiError("Não foi possível obter as condições das capitais no CPTEC.");
  return lista;
}

/**
 * Busca as condições das capitais. O endpoint /clima/capital é a fonte preferida;
 * quando ele está indisponível, monta o painel com a previsão de cada capital.
 */
export async function fetchCapitais(
  signal?: AbortSignal,
): Promise<{ capitais: CapitalClima[]; origem: OrigemCapitais }> {
  try {
    const { ok, data } = await getJson(urlCapitais(), signal);
    if (ok && Array.isArray(data)) {
      const mapeadas = mapearCapitais(data as CondicaoCapital[]);
      if (mapeadas.length) return { capitais: mapeadas, origem: "capitais" };
    }
  } catch (err) {
    if (ehAborto(err)) throw err;
    if (!(err instanceof ApiError)) throw err;
  }
  return { capitais: await capitaisViaPrevisao(signal), origem: "previsao" };
}
