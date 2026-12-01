<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    videoId?: string;
    title?: string;
    subtitle?: string;
  }>(),
  {
    videoId: "z7JmIlhiaOs",
    title: "La máquina del tiempo que te impide regresar",
    subtitle:
      "Video de prueba ensamblado en Storia Studio (9:16 vertical, 1m 22s) con narrativa animada, subtítulos dinámicos, música y SFX.",
  },
);

const embedUrl = `https://www.youtube-nocookie.com/embed/${props.videoId}?rel=0&modestbranding=1`;
const shortsUrl = `https://www.youtube.com/shorts/${props.videoId}`;
</script>

<template>
  <div class="st-demo-card">
    <div class="st-demo-player-col">
      <div class="st-demo-frame">
        <iframe
          :src="embedUrl"
          :title="title"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
        />
      </div>
    </div>

    <div class="st-demo-info">
      <span class="st-demo-tag">PRUEBA REAL · 9:16 SHORTS</span>
      <h3 class="st-demo-title">{{ title }}</h3>
      <p class="st-demo-desc">{{ subtitle }}</p>

      <div class="st-demo-specs">
        <div class="st-demo-spec">
          <span>Formato</span>
          <strong>9:16 Vertical</strong>
        </div>
        <div class="st-demo-spec">
          <span>Duración</span>
          <strong>01:22</strong>
        </div>
        <div class="st-demo-spec">
          <span>Pipeline</span>
          <strong>Storia Studio + MCP</strong>
        </div>
      </div>

      <a
        class="st-demo-link"
        :href="shortsUrl"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span>Ver en YouTube Shorts</span>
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
