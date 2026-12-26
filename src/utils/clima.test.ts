import { describe, expect, it } from "vitest";
import {
  CAPITAIS,
  alternarFavorita,
  capitalPorIcao,
  direcaoVento,
  ehFavorita,
  filtrarPorRegiao,
  formatarData,
  formatarTemperatura,
  iconeCondicao,
  mediaTemperaturas,
  normalizar,
  ordenarCapitais,
  validarBusca,
} from "./clima";

describe("utils/clima", () => {
  it("lista as 27 capitais com IDs únicos", () => {
    expect(CAPITAIS).toHaveLength(27);
    expect(new Set(CAPITAIS.map((c) => c.id)).size).toBe(27);
    expect(CAPITAIS.find((c) => c.estado === "SP")?.id).toBe(244);
  });

  it("traduz códigos de condição em ícones", () => {
    expect(iconeCondicao("cl")).toBe("☀️");
    expect(iconeCondicao("CI")).toBe("🌦️");
    expect(iconeCondicao("zzz")).toBe("🌡️");
    expect(iconeCondicao(undefined)).toBe("🌡️");
  });

  it("encontra a capital pelo código ICAO", () => {
    expect(capitalPorIcao("sbsp")?.nome).toBe("São Paulo");
    expect(capitalPorIcao("SBGL")?.estado).toBe("RJ");
    expect(capitalPorIcao("XXXX")).toBeUndefined();
  });

  it("formata datas sem deslocamento de fuso", () => {
    expect(formatarData("2026-12-27")).toBe("dom, 27/12");
    expect(formatarData("2026-12-28")).toBe("seg, 28/12");
    expect(formatarData("inválida")).toBe("inválida");
  });

  it("formata temperaturas", () => {
    expect(formatarTemperatura(27.4)).toBe("27°");
    expect(formatarTemperatura(undefined)).toBe("—");
  });

  it("valida o termo de busca", () => {
    expect(validarBusca("  ")).toMatch(/Digite o nome/);
    expect(validarBusca("ca")).toMatch(/3 letras/);
    expect(validarBusca("Campinas")).toBeNull();
  });

  it("normaliza acentos", () => {
    expect(normalizar("Maceió")).toBe("maceio");
    expect(normalizar("  BRASÍLIA ")).toBe("brasilia");
  });

  it("alterna favoritas sem duplicar", () => {
    const sp = { id: 244, nome: "São Paulo", estado: "SP" };
    const uma = alternarFavorita([], sp);
    expect(uma).toEqual([sp]);
    expect(ehFavorita(uma, 244)).toBe(true);
    expect(alternarFavorita(uma, sp)).toEqual([]);
    expect(ehFavorita(uma, 1)).toBe(false);
  });

  it("filtra por região e ordena", () => {
    expect(filtrarPorRegiao(CAPITAIS, "Sul")).toHaveLength(3);
    expect(filtrarPorRegiao(CAPITAIS, "Todas")).toHaveLength(27);
    const porUf = ordenarCapitais(CAPITAIS, "estado");
    expect(porUf[0].estado).toBe("AC");
    const porNome = ordenarCapitais(CAPITAIS, "nome");
    expect(porNome[0].nome).toBe("Aracaju");
    expect(CAPITAIS[0].nome).toBe("Rio Branco");
  });

  it("calcula médias e direção do vento", () => {
    expect(mediaTemperaturas([20, 25, undefined, 30])).toBe(25);
    expect(mediaTemperaturas([undefined])).toBeNull();
    expect(direcaoVento(0)).toBe("N");
    expect(direcaoVento(90)).toBe("L");
    expect(direcaoVento(225)).toBe("SO");
    expect(direcaoVento(undefined)).toBe("—");
  });
});
