import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.vue";
import { mockCptecFetch } from "./test/fixtures";

type Wrapper = ReturnType<typeof mount>;

async function mountApp() {
  const wrapper = mount(App);
  await flushPromises();
  await flushPromises();
  return wrapper;
}

async function buscar(wrapper: Wrapper, valor: string) {
  await wrapper.find("#busca-cidade").setValue(valor);
  await wrapper.find("form.search").trigger("submit");
  await flushPromises();
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", mockCptecFetch());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("App — Brasil CPTEC", () => {
  it("carrega as 27 capitais e a previsão de São Paulo", async () => {
    const wrapper = await mountApp();
    expect(wrapper.find("h1").text()).toBe("Brasil CPTEC");
    expect(wrapper.findAll(".capital-card")).toHaveLength(27);
    expect(wrapper.find("#titulo-previsao").text()).toContain("São Paulo");
    expect(wrapper.findAll(".day")).toHaveLength(4);
    expect(wrapper.find(".source-note").exists()).toBe(true);
  });

  it("usa as condições atuais quando o endpoint de capitais responde", async () => {
    vi.stubGlobal("fetch", mockCptecFetch({ capitaisOk: true }));
    const wrapper = await mountApp();
    expect(wrapper.findAll(".capital-card")).toHaveLength(2);
    expect(wrapper.find(".source-note").exists()).toBe(false);
    expect(wrapper.find('.capital-card[data-id="244"]').text()).toContain("27°");
  });

  it("mostra o estado de carregamento das capitais", async () => {
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise(() => {})));
    const wrapper = mount(App);
    await wrapper.vm.$nextTick();
    expect(wrapper.find(".capitals .state-loading").exists()).toBe(true);
  });

  it("mostra erro nas capitais e permite tentar novamente", async () => {
    vi.stubGlobal("fetch", mockCptecFetch({ falharTudo: true }));
    const wrapper = await mountApp();
    expect(wrapper.find(".capitals .state-error").text()).toContain("Sem conexão");
    vi.stubGlobal("fetch", mockCptecFetch());
    await wrapper.find(".capitals .state-error button").trigger("click");
    await flushPromises();
    await flushPromises();
    expect(wrapper.findAll(".capital-card")).toHaveLength(27);
  });

  it("seleciona outra capital e mostra sua previsão", async () => {
    const wrapper = await mountApp();
    await wrapper.find('.capital-card[data-id="227"] .capital-open').trigger("click");
    await flushPromises();
    expect(wrapper.find("#titulo-previsao").text()).toContain("Curitiba");
    expect(wrapper.find('.capital-card[data-id="227"]').classes()).toContain("selecionada");
  });

  it("filtra capitais por região", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#filtro-regiao").setValue("Sul");
    expect(wrapper.findAll(".capital-card")).toHaveLength(3);
  });

  it("ordena capitais por UF", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#ordem-capitais").setValue("estado");
    expect(wrapper.find(".capital-card").text()).toContain("Rio Branco");
  });

  it("mostra o resumo das capitais", async () => {
    const wrapper = await mountApp();
    expect(wrapper.find(".summary").text()).toContain("Média das máximas");
    expect(wrapper.find(".summary").text()).toContain("/27");
  });

  it("valida a busca de cidades", async () => {
    const wrapper = await mountApp();
    await buscar(wrapper, "ca");
    expect(wrapper.find(".field-error").text()).toContain("3 letras");
    expect(wrapper.findAll(".result-item")).toHaveLength(0);
  });

  it("busca cidades e abre a previsão do resultado", async () => {
    const wrapper = await mountApp();
    await buscar(wrapper, "Campinas");
    const itens = wrapper.findAll(".result-item");
    expect(itens).toHaveLength(3);
    expect(itens[1].text()).toContain("Campinas do Piauí");
    await itens[0].trigger("click");
    await flushPromises();
    expect(wrapper.find("#titulo-previsao").text()).toContain("Campinas");
  });

  it("mostra estado vazio quando a cidade não é encontrada", async () => {
    const wrapper = await mountApp();
    await buscar(wrapper, "xyzabc");
    expect(wrapper.find(".search-results .state-empty").text()).toContain("Nenhuma cidade encontrada");
  });

  it("mostra erro na busca e permite repetir", async () => {
    const wrapper = await mountApp();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await buscar(wrapper, "Campinas");
    expect(wrapper.find(".search-results .state-error").exists()).toBe(true);
    vi.stubGlobal("fetch", mockCptecFetch());
    await wrapper.find(".search-results .state-error button").trigger("click");
    await flushPromises();
    expect(wrapper.findAll(".result-item")).toHaveLength(3);
  });

  it("favorita uma capital e persiste no localStorage", async () => {
    const wrapper = await mountApp();
    await wrapper.find('.capital-card[data-id="241"] .star-btn').trigger("click");
    expect(wrapper.findAll(".fav-item")).toHaveLength(1);
    expect(wrapper.find(".fav-item").text()).toContain("Rio de Janeiro");
    expect(JSON.parse(localStorage.getItem("brasil-cptec:favoritas") ?? "[]")).toHaveLength(1);
    await wrapper.find('.capital-card[data-id="241"] .star-btn').trigger("click");
    expect(wrapper.findAll(".fav-item")).toHaveLength(0);
  });

  it("favorita a cidade selecionada pelo painel de previsão", async () => {
    const wrapper = await mountApp();
    const botao = wrapper.find(".forecast-head .btn");
    expect(botao.text()).toContain("Favoritar");
    await botao.trigger("click");
    expect(wrapper.find(".forecast-head .btn").text()).toContain("Favorita");
    expect(wrapper.find(".favorites .count").text()).toBe("1");
  });

  it("restaura favoritas salvas, abre e remove", async () => {
    localStorage.setItem(
      "brasil-cptec:favoritas",
      JSON.stringify([
        { id: 227, nome: "Curitiba", estado: "PR" },
        { id: 1182, nome: "Campinas", estado: "SP" },
      ]),
    );
    const wrapper = await mountApp();
    expect(wrapper.findAll(".fav-item")).toHaveLength(2);
    await wrapper.findAll(".fav-open")[0].trigger("click");
    await flushPromises();
    expect(wrapper.find("#titulo-previsao").text()).toContain("Curitiba");
    await wrapper.find(".fav-item .icon-btn").trigger("click");
    expect(wrapper.findAll(".fav-item")).toHaveLength(1);
    await wrapper.find(".favorites .link-btn").trigger("click");
    expect(wrapper.find(".empty-side").exists()).toBe(true);
  });

  it("mostra erro na previsão e permite tentar novamente", async () => {
    const wrapper = await mountApp();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await wrapper.find('.capital-card[data-id="222"] .capital-open').trigger("click");
    await flushPromises();
    expect(wrapper.find(".forecast .state-error").text()).toContain("Sem conexão");
    vi.stubGlobal("fetch", mockCptecFetch());
    await wrapper.find(".forecast .state-error button").trigger("click");
    await flushPromises();
    expect(wrapper.find("#titulo-previsao").text()).toContain("Belo Horizonte");
    expect(wrapper.findAll(".day")).toHaveLength(4);
  });
});
