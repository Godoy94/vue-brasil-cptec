import type { Capital, Cidade, CidadeFavorita } from "../types/clima";

/** As 27 capitais brasileiras com os IDs do CPTEC usados pela BrasilAPI. */
export const CAPITAIS: Capital[] = [
  { id: 240, nome: "Rio Branco", estado: "AC", regiao: "Norte" },
  { id: 233, nome: "Maceió", estado: "AL", regiao: "Nordeste" },
  { id: 232, nome: "Macapá", estado: "AP", regiao: "Norte" },
  { id: 234, nome: "Manaus", estado: "AM", regiao: "Norte" },
  { id: 242, nome: "Salvador", estado: "BA", regiao: "Nordeste" },
  { id: 229, nome: "Fortaleza", estado: "CE", regiao: "Nordeste" },
  { id: 224, nome: "Brasília", estado: "DF", regiao: "Centro-Oeste" },
  { id: 246, nome: "Vitória", estado: "ES", regiao: "Sudeste" },
  { id: 230, nome: "Goiânia", estado: "GO", regiao: "Centro-Oeste" },
  { id: 243, nome: "São Luís", estado: "MA", regiao: "Nordeste" },
  { id: 226, nome: "Cuiabá", estado: "MT", regiao: "Centro-Oeste" },
  { id: 225, nome: "Campo Grande", estado: "MS", regiao: "Centro-Oeste" },
  { id: 222, nome: "Belo Horizonte", estado: "MG", regiao: "Sudeste" },
  { id: 221, nome: "Belém", estado: "PA", regiao: "Norte" },
  { id: 231, nome: "João Pessoa", estado: "PB", regiao: "Nordeste" },
  { id: 227, nome: "Curitiba", estado: "PR", regiao: "Sul" },
  { id: 239, nome: "Recife", estado: "PE", regiao: "Nordeste" },
  { id: 245, nome: "Teresina", estado: "PI", regiao: "Nordeste" },
  { id: 241, nome: "Rio de Janeiro", estado: "RJ", regiao: "Sudeste" },
  { id: 235, nome: "Natal", estado: "RN", regiao: "Nordeste" },
  { id: 237, nome: "Porto Alegre", estado: "RS", regiao: "Sul" },
  { id: 238, nome: "Porto Velho", estado: "RO", regiao: "Norte" },
  { id: 223, nome: "Boa Vista", estado: "RR", regiao: "Norte" },
  { id: 228, nome: "Florianópolis", estado: "SC", regiao: "Sul" },
  { id: 244, nome: "São Paulo", estado: "SP", regiao: "Sudeste" },
  { id: 220, nome: "Aracaju", estado: "SE", regiao: "Nordeste" },
  { id: 236, nome: "Palmas", estado: "TO", regiao: "Norte" },
];

/** Código ICAO do aeroporto de referência de cada capital. */
export const ICAO_CAPITAIS: Record<string, number> = {
  SBRB: 240,
  SBMO: 233,
  SBMQ: 232,
  SBMN: 234,
  SBEG: 234,
  SBSV: 242,
  SBFZ: 229,
  SBBR: 224,
  SBVT: 246,
  SBGO: 230,
  SBSL: 243,
  SBCY: 226,
  SBCG: 225,
  SBCF: 222,
  SBBH: 222,
  SBBE: 221,
  SBJP: 231,
  SBCT: 227,
  SBRF: 239,
  SBTE: 245,
  SBGL: 241,
  SBRJ: 241,
  SBSG: 235,
  SBNT: 235,
  SBPA: 237,
  SBPV: 238,
  SBBV: 223,
  SBFL: 228,
  SBSP: 244,
  SBGR: 244,
  SBMT: 244,
  SBAR: 220,
  SBPJ: 236,
};

export const REGIOES = ["Norte", "Nordeste", "Centro-Oeste", "Sudeste", "Sul"] as const;

const ICONES: Record<string, string> = {
  ec: "🌦️",
  ci: "🌦️",
  c: "🌧️",
  in: "🌦️",
  pp: "🌦️",
  cm: "🌧️",
  cn: "🌧️",
  pt: "⛈️",
  pm: "⛈️",
  np: "🌥️",
  pc: "🌦️",
  pn: "⛅",
  cv: "🌧️",
  ch: "🌧️",
  t: "⛈️",
  ps: "🌤️",
  e: "🌤️",
  n: "☁️",
  cl: "☀️",
  nv: "🌫️",
  g: "🥶",
  ne: "🌨️",
  nd: "❔",
  vn: "🌫️",
  nct: "⛈️",
  pcm: "🌧️",
  npm: "🌧️",
  npp: "🌦️",
  ncn: "🌧️",
  npt: "⛈️",
  npn: "🌥️",
  ncm: "🌧️",
  npcm: "🌧️",
  nppt: "⛈️",
  nppc: "🌦️",
  npc: "🌦️",
  nps: "🌤️",
  ncv: "🌧️",
  nch: "🌧️",
  nt: "⛈️",
  ncl: "☀️",
  ne_: "🌨️",
  nne: "🌨️",
  nnd: "❔",
  nvn: "🌫️",
  nn: "☁️",
};

export function iconeCondicao(codigo: string | undefined): string {
  if (!codigo) return "🌡️";
  return ICONES[codigo.toLowerCase()] ?? "🌡️";
}

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function capitalPorIcao(icao: string): Capital | undefined {
  const id = ICAO_CAPITAIS[icao?.toUpperCase()];
  return id === undefined ? undefined : CAPITAIS.find((c) => c.id === id);
}

export function capitalPorId(id: number): Capital | undefined {
  return CAPITAIS.find((c) => c.id === id);
}

const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

/** Formata "2026-12-27" como "dom, 27/12" sem depender do fuso horário. */
export function formatarData(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? "");
  if (!m) return iso ?? "";
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return `${DIAS[d.getUTCDay()]}, ${m[3]}/${m[2]}`;
}

export function formatarTemperatura(valor: number | undefined): string {
  return typeof valor === "number" && Number.isFinite(valor) ? `${Math.round(valor)}°` : "—";
}

export function validarBusca(termo: string): string | null {
  const t = termo.trim();
  if (!t) return "Digite o nome de uma cidade.";
  if (t.length < 3) return "Digite pelo menos 3 letras.";
  return null;
}

export function ehFavorita(lista: CidadeFavorita[], id: number): boolean {
  return lista.some((c) => c.id === id);
}

export function alternarFavorita(lista: CidadeFavorita[], cidade: Cidade): CidadeFavorita[] {
  if (ehFavorita(lista, cidade.id)) return lista.filter((c) => c.id !== cidade.id);
  return [...lista, { id: cidade.id, nome: cidade.nome, estado: cidade.estado }];
}

export function filtrarPorRegiao<T extends { regiao: string }>(lista: T[], regiao: string): T[] {
  if (!regiao || regiao === "Todas") return lista;
  return lista.filter((c) => c.regiao === regiao);
}

export function ordenarCapitais<T extends { nome: string; estado: string }>(lista: T[], criterio: "nome" | "estado"): T[] {
  return [...lista].sort((a, b) =>
    criterio === "estado" ? a.estado.localeCompare(b.estado) || a.nome.localeCompare(b.nome, "pt-BR") : a.nome.localeCompare(b.nome, "pt-BR"),
  );
}

/** Média das temperaturas informadas, arredondada. */
export function mediaTemperaturas(valores: (number | undefined)[]): number | null {
  const nums = valores.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  if (!nums.length) return null;
  return Math.round(nums.reduce((s, v) => s + v, 0) / nums.length);
}

export function direcaoVento(graus: number | undefined): string {
  if (typeof graus !== "number" || !Number.isFinite(graus)) return "—";
  const pontos = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
  return pontos[Math.round((((graus % 360) + 360) % 360) / 45) % 8];
}
