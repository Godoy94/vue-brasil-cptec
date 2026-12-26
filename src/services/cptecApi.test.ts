import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse, mockCptecFetch } from "../test/fixtures";
import { ApiError, buscarCidades, fetchCapitais, fetchPrevisao, urlCidade, urlPrevisao } from "./cptecApi";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("services/cptecApi", () => {
  it("monta as URLs da BrasilAPI", () => {
    expect(urlCidade(" São Paulo ")).toBe("https://brasilapi.com.br/api/cptec/v1/cidade/S%C3%A3o%20Paulo");
    expect(urlPrevisao(244)).toBe("https://brasilapi.com.br/api/cptec/v1/clima/previsao/244");
    expect(urlPrevisao(244, 4)).toBe("https://brasilapi.com.br/api/cptec/v1/clima/previsao/244/4");
  });

  it("usa o endpoint de capitais quando disponível", async () => {
    vi.stubGlobal("fetch", mockCptecFetch({ capitaisOk: true }));
    const r = await fetchCapitais();
    expect(r.origem).toBe("capitais");
    expect(r.capitais.map((c) => c.nome)).toEqual(["São Paulo", "Rio de Janeiro"]);
    expect(r.capitais[0].temp).toBe(27);
  });

  it("recorre à previsão de cada capital quando /clima/capital falha", async () => {
    const fetchMock = mockCptecFetch();
    vi.stubGlobal("fetch", fetchMock);
    const r = await fetchCapitais();
    expect(r.origem).toBe("previsao");
    expect(r.capitais).toHaveLength(27);
    expect(r.capitais[0].max).toBeTypeOf("number");
    expect(fetchMock).toHaveBeenCalledTimes(28);
  });

  it("falha quando nem o fallback responde", async () => {
    vi.stubGlobal("fetch", mockCptecFetch({ falharTudo: true }));
    await expect(fetchCapitais()).rejects.toThrow(ApiError);
    await expect(fetchCapitais()).rejects.toThrow(/Sem conexão/);
  });

  it("busca cidades e trata 404 como lista vazia", async () => {
    vi.stubGlobal("fetch", mockCptecFetch());
    expect(await buscarCidades("campinas")).toHaveLength(3);
    expect(await buscarCidades("xyzabc")).toEqual([]);
  });

  it("carrega a previsão de 4 dias", async () => {
    const fetchMock = mockCptecFetch();
    vi.stubGlobal("fetch", fetchMock);
    const p = await fetchPrevisao(244, 4);
    expect(p.cidade).toBe("São Paulo");
    expect(p.clima).toHaveLength(4);
    expect(String(fetchMock.mock.calls[0][0])).toContain("/clima/previsao/244/4");
  });

  it("informa quando não há previsão para a cidade", async () => {
    vi.stubGlobal("fetch", mockCptecFetch());
    await expect(fetchPrevisao(999999)).rejects.toThrow(/Não há previsão/);
  });

  it("rejeita respostas em formato inesperado", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ foo: 1 })));
    await expect(fetchPrevisao(244)).rejects.toThrow(/Formato inesperado/);
    await expect(buscarCidades("campinas")).rejects.toThrow(/Formato inesperado/);
  });
});
