<script setup lang="ts">
import type { CidadeFavorita } from "../types/clima";

defineProps<{
  favoritas: CidadeFavorita[];
  selecionadaId: number | null;
}>();

const emit = defineEmits<{ abrir: [cidade: CidadeFavorita]; remover: [id: number]; limpar: [] }>();
</script>

<template>
  <section class="panel favorites" aria-labelledby="titulo-favoritas">
    <div class="side-head">
      <h2 id="titulo-favoritas">★ Cidades favoritas</h2>
      <span class="count">{{ favoritas.length }}</span>
    </div>
    <p v-if="!favoritas.length" class="empty-side muted">
      Nenhuma favorita ainda. Toque na estrela de uma capital ou da previsão para acompanhar suas cidades aqui.
    </p>
    <template v-else>
      <ul class="fav-list">
        <li v-for="cidade in favoritas" :key="cidade.id" class="fav-item" :class="{ active: cidade.id === selecionadaId }">
          <button type="button" class="fav-open" @click="emit('abrir', cidade)">
            <span class="fav-title">{{ cidade.nome }}</span>
            <small class="muted">{{ cidade.estado }}</small>
          </button>
          <button
            type="button"
            class="icon-btn"
            :aria-label="`Remover ${cidade.nome} das favoritas`"
            @click="emit('remover', cidade.id)"
          >
            ✕
          </button>
        </li>
      </ul>
      <button type="button" class="link-btn" @click="emit('limpar')">Limpar favoritas</button>
    </template>
  </section>
</template>
