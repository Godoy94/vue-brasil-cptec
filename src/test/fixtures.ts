import { vi } from "vitest";
import type { Cidade, DiaPrevisao, Previsao } from "../types/clima";
import { CAPITAIS } from "../utils/clima";

export function jsonResponse(body: unknown, status = 200): Response {
  return { ok: status >= 200 && status < 300, status, json: async () => body } as unknown as Response;
}

export const CIDADES_CAMPINAS: Cidade[] = [
  { nome: "Campinas", id: 1182, estado: "SP", regiao: "Sudeste" },
  { nome: "Campinas do Piauí", id: 1183, estado: "PI", regiao: "Nordeste" },
  { nome: "Campinas do Sul", id: 1184, estado: "RS", regiao: "Sul" },
];

const CONDICOES = [
  ["ci", "Chuvas Isoladas"],
  ["pn", "Parcialmente Nublado"],
  ["c", "Chuva"],
  ["cl", "Céu Claro"],
];

export function previsaoDe(id: number, dias = 4): Previsao {
  const capital = CAPITAIS.find((c) => c.id === id);
  const cidade = capital ?? CIDADES_CAMPINAS.find((c) => c.id === id) ?? { nome: `Cidade ${id}`, estado: "SP" };
  const clima: DiaPrevisao[] = Array.from({ length: dias }, (_, i) => {
    const [condicao, desc] = CONDICOES[(id + i) % CONDICOES.length];
    return {
      data: `2026-12-${String(27 + i).padStart(2, "0")}`,
      condicao,
      condicao_desc: desc,
      min: 18 + (id % 7),
      max: 27 + (id % 9) + i,
      indice_uv: 0,
    };
  });
  return { cidade: cidade.nome, estado: cidade.estado, atualizado_em: "2026-12-26", clima };
}

export interface MockOptions {
  capitaisOk?: boolean;
  falharTudo?: boolean;
}

export function mockCptecFetch(options: MockOptions = {}) {
  return vi.fn(async (input: string | URL | Request) => {
    const url = String(input);
    if (options.falharTudo) throw new TypeError("offline");
    if (url.endsWith("/clima/capital")) {
      if (!options.capitaisOk) return jsonResponse({ message: "Erro ao buscar informações sobre capitais" }, 500);
      return jsonResponse([
        { codigo_icao: "SBSP", atualizado_em: "2026-12-26", umidade: 70, vento: 8, condicao: "pn", condicao_desc: "Parcialmente Nublado", temp: 27 },
        { codigo_icao: "SBGL", atualizado_em: "2026-12-26", umidade: 65, vento: 5, condicao: "cl", condicao_desc: "Céu Claro", temp: 31 },
        { codigo_icao: "XXXX", atualizado_em: "2026-12-26", condicao: "c", condicao_desc: "Chuva", temp: 20 },
      ]);
    }
    const prev = /\/clima\/previsao\/(\d+)(?:\/(\d+))?$/.exec(url);
    if (prev) {
      const id = Number(prev[1]);
      if (id === 999999) return jsonResponse({ message: "Cidade não encontrada" }, 404);
      return jsonResponse(previsaoDe(id, prev[2] ? Number(prev[2]) : 1));
    }
    const cidade = /\/cidade\/(.+)$/.exec(url);
    if (cidade) {
      const termo = decodeURIComponent(cidade[1]).toLowerCase();
      if (termo.startsWith("campinas")) return jsonResponse(CIDADES_CAMPINAS);
      if (termo.startsWith("xyz")) return jsonResponse({ message: "Nenhuma cidade localizada" }, 404);
      return jsonResponse([]);
    }
    return jsonResponse({}, 404);
  });
}
