<script setup lang="ts">
import type { Cidade, Previsao } from "../types/clima";
import { formatarData, formatarTemperatura, iconeCondicao } from "../utils/clima";
import StatePanel from "./StatePanel.vue";

defineProps<{
  cidade: Cidade | null;
  previsao: Previsao | null;
  loading: boolean;
  error: string | null;
  favorita: boolean;
}>();

const emit = defineEmits<{ retry: []; favoritar: [] }>();
</script>

<template>
  <section class="panel forecast" aria-labelledby="titulo-previsao" aria-live="polite">
    <div class="forecast-head">
      <div>
        <p class="eyebrow">Previsão para 4 dias</p>
        <h2 id="titulo-previsao">
          <template v-if="cidade">{{ cidade.nome }} <span class="uf">{{ cidade.estado }}</span></template>
          <template v-else>Selecione uma cidade</template>
        </h2>
        <p v-if="previsao" class="muted small">Atualizado pelo CPTEC em {{ formatarData(previsao.atualizado_em) }}</p>
      </div>
      <button
        v-if="cidade"
        type="button"
        class="btn"
        :class="{ 'btn-accent': favorita }"
        :aria-pressed="favorita"
        @click="emit('favoritar')"
      >
        {{ favorita ? "★ Favorita" : "☆ Favoritar" }}
      </button>
    </div>

    <StatePanel v-if="loading" kind="loading" message="Carregando previsão…" />
    <StatePanel v-else-if="error" kind="error" :message="error" @retry="emit('retry')" />
    <div v-else-if="previsao && previsao.clima.length" class="days">
      <article v-for="(dia, i) in previsao.clima" :key="dia.data" class="day" :class="{ hoje: i === 0 }">
        <p class="day-label">{{ i === 0 ? "Amanhã" : formatarData(dia.data) }}</p>
        <p v-if="i === 0" class="day-sub muted">{{ formatarData(dia.data) }}</p>
        <span class="day-icon" aria-hidden="true">{{ iconeCondicao(dia.condicao) }}</span>
        <p class="day-desc">{{ dia.condicao_desc }}</p>
        <p class="day-temps">
          <span class="t-max">{{ formatarTemperatura(dia.max) }}</span>
          <span class="t-min">{{ formatarTemperatura(dia.min) }}</span>
        </p>
        <p v-if="dia.indice_uv > 0" class="day-uv muted small">UV {{ dia.indice_uv }}</p>
      </article>
    </div>
    <StatePanel v-else-if="previsao" kind="empty" message="O CPTEC não retornou dias de previsão para esta cidade." />
    <StatePanel v-else kind="empty" message="Escolha uma capital ou busque uma cidade para ver a previsão." />
  </section>
</template>
