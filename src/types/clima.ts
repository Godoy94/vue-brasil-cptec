export interface Cidade {
  id: number;
  nome: string;
  estado: string;
  regiao?: string;
}

export interface Capital extends Cidade {
  regiao: string;
}

/** Condições atuais retornadas por /clima/capital. */
export interface CondicaoCapital {
  codigo_icao: string;
  atualizado_em: string;
  pressao_atmosferica?: number;
  visibilidade?: string;
  vento?: number;
  direcao_vento?: number;
  umidade?: number;
  condicao: string;
  condicao_desc: string;
  temp: number;
}

export interface CapitalClima extends Capital {
  condicao: string;
  descricao: string;
  temp?: number;
  min?: number;
  max?: number;
  umidade?: number;
  vento?: number;
  atualizadoEm: string;
}

export interface DiaPrevisao {
  data: string;
  condicao: string;
  condicao_desc: string;
  min: number;
  max: number;
  indice_uv: number;
}

export interface Previsao {
  cidade: string;
  estado: string;
  atualizado_em: string;
  clima: DiaPrevisao[];
}

export interface CidadeFavorita {
  id: number;
  nome: string;
  estado: string;
}

export type OrigemCapitais = "capitais" | "previsao";
