<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";

type LocaleCode = "en" | "es" | "pt" | "fr";

const props = withDefaults(
  defineProps<{
    videoId?: string;
    title?: string;
    subtitle?: string;
  }>(),
  {
    videoId: "z7JmIlhiaOs",
  },
);

const { lang } = useData();

const locale = computed<LocaleCode>(() => {
  const code = (lang.value || "en").slice(0, 2).toLowerCase();
  if (code === "es" || code === "pt" || code === "fr") return code;
  return "en";
});

const COPY: Record<
  LocaleCode,
  {
    tag: string;
    defaultTitle: string;
    defaultSubtitle: string;
    formatLabel: string;
    formatVal: string;
    durationLabel: string;
    pipelineLabel: string;
    cta: string;
  }
> = {
  en: {
    tag: "LIVE TEST · 9:16 SHORTS",
    defaultTitle: "The time machine that won't let you return",
    defaultSubtitle:
      "Real test video assembled in Storia Studio (9:16 vertical, 1m 22s) with animated narrative, dynamic subtitles, music, and SFX.",
    formatLabel: "Format",
    formatVal: "9:16 Vertical",
    durationLabel: "Duration",
    pipelineLabel: "Pipeline",
    cta: "Watch on YouTube Shorts",
  },
  es: {
    tag: "PRUEBA REAL · 9:16 SHORTS",
    defaultTitle: "La máquina del tiempo que te impide regresar",
    defaultSubtitle:
      "Video de prueba ensamblado en Storia Studio (9:16 vertical, 1m 22s) con narrativa animada, subtítulos dinámicos, música y SFX.",
    formatLabel: "Formato",
    formatVal: "9:16 Vertical",
    durationLabel: "Duración",
    pipelineLabel: "Pipeline",
    cta: "Ver en YouTube Shorts",
  },
  pt: {
    tag: "TESTE REAL · 9:16 SHORTS",
    defaultTitle: "A máquina do tempo que impede você de voltar",
    defaultSubtitle:
      "Vídeo real de teste montado no Storia Studio (9:16 vertical, 1m 22s) com narrativa animada, legendas dinâmicas, música e SFX.",
    formatLabel: "Formato",
    formatVal: "9:16 Vertical",
    durationLabel: "Duração",
    pipelineLabel: "Pipeline",
    cta: "Ver no YouTube Shorts",
  },
  fr: {
    tag: "TEST RÉEL · 9:16 SHORTS",
    defaultTitle: "La machine à remonter le temps sans retour",
    defaultSubtitle:
      "Vidéo de test réelle assemblée dans Storia Studio (9:16 vertical, 1m 22s) avec narration animée, sous-titres dynamiques, musique et SFX.",
    formatLabel: "Format",
    formatVal: "9:16 Vertical",
    durationLabel: "Durée",
    pipelineLabel: "Pipeline",
    cta: "Voir sur YouTube Shorts",
  },
};

const t = computed(() => COPY[locale.value]);
const resolvedTitle = computed(() => props.title || t.value.defaultTitle);
const resolvedSubtitle = computed(() => props.subtitle || t.value.defaultSubtitle);

const embedUrl = `https://www.youtube-nocookie.com/embed/${props.videoId}?rel=0&modestbranding=1`;
const shortsUrl = `https://www.youtube.com/shorts/${props.videoId}`;
</script>

<template>
  <div class="st-demo-card">
    <div class="st-demo-player-col">
      <div class="st-demo-frame">
        <iframe
          :src="embedUrl"
          :title="resolvedTitle"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
        />
      </div>
    </div>

    <div class="st-demo-info">
      <span class="st-demo-tag">{{ t.tag }}</span>
      <h3 class="st-demo-title">{{ resolvedTitle }}</h3>
      <p class="st-demo-desc">{{ resolvedSubtitle }}</p>

      <div class="st-demo-specs">
        <div class="st-demo-spec">
          <span>{{ t.formatLabel }}</span>
          <strong>{{ t.formatVal }}</strong>
        </div>
        <div class="st-demo-spec">
          <span>{{ t.durationLabel }}</span>
          <strong>01:22</strong>
        </div>
        <div class="st-demo-spec">
          <span>{{ t.pipelineLabel }}</span>
          <strong>Storia Studio + MCP</strong>
        </div>
      </div>

      <a
        class="st-demo-link"
        :href="shortsUrl"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span>{{ t.cta }}</span>
        <span aria-hidden="true">↗</span>
      </a>
    </div>
  </div>
</template>

<style scoped>
.st-demo-card {
  display: grid;
  grid-template-columns: minmax(0, 270px) minmax(0, 1fr);
  gap: 28px;
  align-items: center;
  margin: 24px 0;
  padding: 22px;
  background: var(--st-surface-subtle);
  border: 1px solid var(--st-border);
  border-radius: 14px;
}

.st-demo-player-col {
  width: 100%;
  display: flex;
  justify-content: center;
}

.st-demo-frame {
  width: 100%;
  max-width: 270px;
  aspect-ratio: 9 / 16;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--st-border-strong);
  background: #09090b;
}

.st-demo-frame iframe {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}

.st-demo-info {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.st-demo-tag {
  display: inline-block;
  align-self: flex-start;
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--st-ink-muted);
  background: var(--st-surface);
  border: 1px solid var(--st-border);
  padding: 3px 9px;
  border-radius: 999px;
}

.st-demo-title {
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: 1.25rem !important;
  line-height: 1.3 !important;
  letter-spacing: -0.025em;
  color: var(--st-ink);
}

.st-demo-desc {
  margin: 0 !important;
  font-size: 14px;
  line-height: 1.6;
  color: var(--st-ink-muted);
}

.st-demo-specs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  padding: 12px 0;
  border-top: 1px solid var(--st-border);
  border-bottom: 1px solid var(--st-border);
}

.st-demo-spec {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.st-demo-spec span {
  font-size: 11px;
  color: var(--st-ink-subtle);
}

.st-demo-spec strong {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--st-ink);
}

.st-demo-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  align-self: flex-start;
  min-height: 40px;
  padding: 0 16px;
  border-radius: 9px;
  font-size: 13.5px;
  font-weight: 500;
  text-decoration: none !important;
  background: var(--st-btn-primary-bg);
  color: var(--st-btn-primary-fg) !important;
  border: 1px solid var(--st-btn-primary-bg);
  transition: background-color 0.16s ease, border-color 0.16s ease;
}

.st-demo-link:hover {
  background: var(--st-btn-primary-hover);
  border-color: var(--st-btn-primary-hover);
}

@media (max-width: 720px) {
  .st-demo-card {
    grid-template-columns: 1fr;
    padding: 16px;
    gap: 18px;
  }

  .st-demo-frame {
    max-width: 280px;
  }

  .st-demo-specs {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .st-demo-spec {
    flex-direction: row;
    justify-content: space-between;
    align-items: baseline;
  }

  .st-demo-link {
    width: 100%;
    min-height: 44px;
  }
}
</style>
