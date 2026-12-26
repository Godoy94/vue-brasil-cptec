<script setup lang="ts">
import type { CapitalClima } from "../types/clima";
import { formatarTemperatura, iconeCondicao } from "../utils/clima";

defineProps<{
  capital: CapitalClima;
  selecionada: boolean;
  favorita: boolean;
}>();

const emit = defineEmits<{ selecionar: [capital: CapitalClima]; favoritar: [capital: CapitalClima] }>();
</script>

<template>
  <article class="capital-card" :class="{ selecionada }" :data-id="capital.id">
    <button type="button" class="capital-open" :aria-pressed="selecionada" @click="emit('selecionar', capital)">
      <span class="capital-icon" aria-hidden="true">{{ iconeCondicao(capital.condicao) }}</span>
      <span class="capital-info">
        <strong>{{ capital.nome }}</strong>
        <small>{{ capital.estado }} · {{ capital.regiao }}</small>
        <small class="capital-desc">{{ capital.descricao }}</small>
      </span>
      <span class="capital-temp">
        <template v-if="capital.temp !== undefined">{{ formatarTemperatura(capital.temp) }}</template>
        <template v-else>
          <span class="t-max">{{ formatarTemperatura(capital.max) }}</span>
          <span class="t-min">{{ formatarTemperatura(capital.min) }}</span>
        </template>
      </span>
    </button>
    <button
      type="button"
      class="star-btn"
      :class="{ ativa: favorita }"
      :aria-label="favorita ? `Remover ${capital.nome} das favoritas` : `Favoritar ${capital.nome}`"
      :aria-pressed="favorita"
      @click="emit('favoritar', capital)"
    >
      {{ favorita ? "★" : "☆" }}
    </button>
  </article>
</template>
