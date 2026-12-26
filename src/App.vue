<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import BuscaCidade from "./components/BuscaCidade.vue";
import CapitalCard from "./components/CapitalCard.vue";
import FavoritasPanel from "./components/FavoritasPanel.vue";
import PrevisaoPanel from "./components/PrevisaoPanel.vue";
import StatePanel from "./components/StatePanel.vue";
import { useLocalStorage } from "./composables/useLocalStorage";
import { buscarCidades, fetchCapitais, fetchPrevisao } from "./services/cptecApi";
import type { CapitalClima, Cidade, CidadeFavorita, OrigemCapitais, Previsao } from "./types/clima";
import {
  REGIOES,
  alternarFavorita,
  capitalPorId,
  ehFavorita,
  filtrarPorRegiao,
  formatarData,
  mediaTemperaturas,
  ordenarCapitais,
} from "./utils/clima";

const capitais = ref<CapitalClima[]>([]);
const origem = ref<OrigemCapitais>("capitais");
const carregandoCapitais = ref(true);
const erroCapitais = ref<string | null>(null);
const regiao = ref<string>("Todas");
const ordem = ref<"nome" | "estado">("nome");

const selecionada = ref<Cidade | null>(null);
const previsao = ref<Previsao | null>(null);
const carregandoPrevisao = ref(false);
const erroPrevisao = ref<string | null>(null);
let previsaoSeq = 0;

const resultados = ref<Cidade[]>([]);
const buscando = ref(false);
const erroBusca = ref<string | null>(null);
const buscou = ref(false);
const termoBuscado = ref("");

const favoritas = useLocalStorage<CidadeFavorita[]>("brasil-cptec:favoritas", []);

const capitaisVisiveis = computed(() => ordenarCapitais(filtrarPorRegiao(capitais.value, regiao.value), ordem.value));
const selecionadaFavorita = computed(() => !!selecionada.value && ehFavorita(favoritas.value, selecionada.value.id));
const atualizadoEm = computed(() => capitais.value[0]?.atualizadoEm ?? "");

const resumo = computed(() => {
  const lista = capitais.value;
  if (!lista.length) return null;
  const comMax = lista.filter((c) => typeof (c.temp ?? c.max) === "number");
  const maisQuente = [...comMax].sort((a, b) => (b.temp ?? b.max ?? 0) - (a.temp ?? a.max ?? 0))[0];
  const maisFria = [...comMax].sort((a, b) => (a.temp ?? a.min ?? 0) - (b.temp ?? b.min ?? 0))[0];
  const comChuva = lista.filter((c) => /chuva|temporal|pancada/i.test(c.descricao)).length;
  return {
    media: mediaTemperaturas(lista.map((c) => c.temp ?? c.max)),
    maisQuente,
    maisFria,
    comChuva,
  };
});

function mensagem(err: unknown, padrao: string): string {
  return err instanceof Error ? err.message : padrao;
}

async function carregarCapitais() {
  carregandoCapitais.value = true;
  erroCapitais.value = null;
  try {
    const r = await fetchCapitais();
    capitais.value = r.capitais;
    origem.value = r.origem;
  } catch (err) {
    erroCapitais.value = mensagem(err, "Erro ao carregar as capitais.");
  } finally {
    carregandoCapitais.value = false;
  }
}

async function selecionarCidade(cidade: Cidade) {
  const seq = ++previsaoSeq;
  selecionada.value = { id: cidade.id, nome: cidade.nome, estado: cidade.estado, regiao: cidade.regiao };
  carregandoPrevisao.value = true;
  erroPrevisao.value = null;
  previsao.value = null;
  try {
    const p = await fetchPrevisao(cidade.id, 4);
    if (seq !== previsaoSeq) return;
    previsao.value = p;
  } catch (err) {
    if (seq !== previsaoSeq) return;
    erroPrevisao.value = mensagem(err, "Erro ao carregar a previsão.");
  } finally {
    if (seq === previsaoSeq) carregandoPrevisao.value = false;
  }
}

function tentarPrevisao() {
  if (selecionada.value) void selecionarCidade(selecionada.value);
}

async function buscar(termo: string) {
  termoBuscado.value = termo;
  buscando.value = true;
  erroBusca.value = null;
  buscou.value = true;
  try {
    resultados.value = await buscarCidades(termo);
  } catch (err) {
    resultados.value = [];
    erroBusca.value = mensagem(err, "Erro ao buscar cidades.");
  } finally {
    buscando.value = false;
  }
}

function alternar(cidade: Cidade) {
  favoritas.value = alternarFavorita(favoritas.value, cidade);
}

function alternarSelecionada() {
  if (selecionada.value) alternar(selecionada.value);
}

onMounted(async () => {
  await carregarCapitais();
  const inicial = capitalPorId(244)!;
  void selecionarCidade(inicial);
});
</script>

<template>
  <div class="app-shell">
    <header class="hero">
      <div class="hero-inner">
        <div class="brand">
          <span class="logo" aria-hidden="true">⛅</span>
          <div>
            <h1>Brasil CPTEC</h1>
            <p class="subtitle">Painel meteorológico oficial do CPTEC/INPE · capitais, previsão de 4 dias e favoritas</p>
          </div>
        </div>
        <p v-if="atualizadoEm" class="hero-stat">Atualizado em <strong>{{ formatarData(atualizadoEm) }}</strong></p>
      </div>
    </header>

    <main class="layout">
      <div class="main-col">
        <PrevisaoPanel
          :cidade="selecionada"
          :previsao="previsao"
          :loading="carregandoPrevisao"
          :error="erroPrevisao"
          :favorita="selecionadaFavorita"
          @retry="tentarPrevisao"
          @favoritar="alternarSelecionada"
        />

        <section v-if="resumo" class="summary" aria-label="Resumo das capitais">
          <div class="summary-item">
            <span class="muted small">Média das máximas</span>
            <strong>{{ resumo.media }}°</strong>
          </div>
          <div v-if="resumo.maisQuente" class="summary-item">
            <span class="muted small">Mais quente</span>
            <strong>{{ resumo.maisQuente.nome }}</strong>
          </div>
          <div v-if="resumo.maisFria" class="summary-item">
            <span class="muted small">Mais fria</span>
            <strong>{{ resumo.maisFria.nome }}</strong>
          </div>
          <div class="summary-item">
            <span class="muted small">Capitais com chuva</span>
            <strong>{{ resumo.comChuva }}/{{ capitais.length }}</strong>
          </div>
        </section>

        <section class="panel capitals" aria-labelledby="titulo-capitais">
          <div class="capitals-head">
            <div>
              <h2 id="titulo-capitais">Capitais brasileiras</h2>
              <p v-if="origem === 'previsao' && capitais.length" class="muted small source-note">
                O endpoint de condições atuais das capitais está indisponível; exibindo a previsão do próximo dia de cada capital.
              </p>
            </div>
            <div class="filters">
              <label class="sr-only" for="filtro-regiao">Região</label>
              <select id="filtro-regiao" v-model="regiao">
                <option value="Todas">Todas as regiões</option>
                <option v-for="r in REGIOES" :key="r" :value="r">{{ r }}</option>
              </select>
              <label class="sr-only" for="ordem-capitais">Ordenar</label>
              <select id="ordem-capitais" v-model="ordem">
                <option value="nome">Ordenar por nome</option>
                <option value="estado">Ordenar por UF</option>
              </select>
            </div>
          </div>

          <StatePanel v-if="carregandoCapitais" kind="loading" message="Carregando condições das capitais…" />
          <StatePanel v-else-if="erroCapitais" kind="error" :message="erroCapitais" @retry="carregarCapitais" />
          <StatePanel v-else-if="!capitaisVisiveis.length" kind="empty" message="Nenhuma capital nesta região." />
          <div v-else class="capital-grid">
            <CapitalCard
              v-for="capital in capitaisVisiveis"
              :key="capital.id"
              :capital="capital"
              :selecionada="capital.id === selecionada?.id"
              :favorita="ehFavorita(favoritas, capital.id)"
              @selecionar="selecionarCidade"
              @favoritar="alternar"
            />
          </div>
        </section>
      </div>

      <aside class="side-col">
        <BuscaCidade
          :resultados="resultados"
          :loading="buscando"
          :error="erroBusca"
          :buscou="buscou"
          :termo-buscado="termoBuscado"
          :selecionada-id="selecionada?.id ?? null"
          @buscar="buscar"
          @selecionar="selecionarCidade"
          @retry="buscar(termoBuscado)"
        />
        <FavoritasPanel
          :favoritas="favoritas"
          :selecionada-id="selecionada?.id ?? null"
          @abrir="selecionarCidade"
          @remover="(id) => (favoritas = favoritas.filter((c) => c.id !== id))"
          @limpar="favoritas = []"
        />
      </aside>
    </main>

    <footer class="footer">
      Dados de <a href="https://brasilapi.com.br/docs#tag/CPTEC" target="_blank" rel="noopener">BrasilAPI · CPTEC</a>,
      previsão do <a href="https://www.cptec.inpe.br/" target="_blank" rel="noopener">CPTEC/INPE</a> · Projeto de portfólio em Vue 3.5 + TypeScript
    </footer>
  </div>
</template>
