<script setup lang="ts">
import { ref } from "vue";
import type { Cidade } from "../types/clima";
import { validarBusca } from "../utils/clima";
import StatePanel from "./StatePanel.vue";

defineProps<{
  resultados: Cidade[];
  loading: boolean;
  error: string | null;
  buscou: boolean;
  termoBuscado: string;
  selecionadaId: number | null;
}>();

const emit = defineEmits<{ buscar: [termo: string]; selecionar: [cidade: Cidade]; retry: [] }>();

const termo = ref("");
const erroValidacao = ref<string | null>(null);

function enviar() {
  const erro = validarBusca(termo.value);
  erroValidacao.value = erro;
  if (erro) return;
  emit("buscar", termo.value.trim());
}
</script>

<template>
  <section class="panel search-panel" aria-labelledby="titulo-busca">
    <h2 id="titulo-busca">Buscar cidade</h2>
    <form class="search" role="search" @submit.prevent="enviar">
      <label for="busca-cidade">Nome da cidade</label>
      <div class="search-row">
        <input id="busca-cidade" v-model="termo" type="search" placeholder="Ex.: Campinas" autocomplete="off" />
        <button type="submit" class="btn btn-primary">Buscar</button>
      </div>
      <p v-if="erroValidacao" class="field-error" role="alert">{{ erroValidacao }}</p>
    </form>

    <div class="search-results" aria-live="polite">
      <StatePanel v-if="loading" kind="loading" message="Buscando cidades…" />
      <StatePanel v-else-if="error" kind="error" :message="error" @retry="emit('retry')" />
      <StatePanel
        v-else-if="buscou && !resultados.length"
        kind="empty"
        :message="`Nenhuma cidade encontrada para “${termoBuscado}”.`"
      />
      <ul v-else-if="resultados.length" class="result-list">
        <li v-for="cidade in resultados" :key="cidade.id">
          <button
            type="button"
            class="result-item"
            :class="{ ativa: cidade.id === selecionadaId }"
            @click="emit('selecionar', cidade)"
          >
            <span>{{ cidade.nome }}</span>
            <small>{{ cidade.estado }}<template v-if="cidade.regiao"> · {{ cidade.regiao }}</template></small>
          </button>
        </li>
      </ul>
      <p v-else class="muted small hint-search">Digite ao menos 3 letras para localizar qualquer município atendido pelo CPTEC.</p>
    </div>
  </section>
</template>
