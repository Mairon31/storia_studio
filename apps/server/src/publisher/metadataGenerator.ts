import crypto from "node:crypto";
import type { SQLRecord } from "node:sqlite";
import {
  ContentLanguage,
  ContentTone,
  GeneratedPlatformMetadata,
  getProjectDuration,
  MetadataTemplateRecord,
  PLATFORM_CAPABILITIES,
  Project,
  SocialPlatform,
} from "@storia/schema";
import { PublisherDatabase, safeJsonParse } from "./db.js";

const LANG_COPY: Record<
  ContentLanguage,
  {
    explainedIn: (topic: string, sec: number) => string;
    viralHook: (topic: string) => string;
    storyLead: (topic: string) => string;
    proLead: (topic: string) => string;
    newsLead: (topic: string) => string;
    ctas: Record<ContentTone, string>;
    baseTags: string[];
  }
> = {
  en: {
    explainedIn: (topic, sec) => `${topic} Explained in ${sec} Seconds`,
    viralHook: (topic) => `${topic}: It Didn't Happen the Way You Think`,
    storyLead: (topic) => `The untold story behind ${topic}...`,
    proLead: (topic) => `Key Strategic Insights From ${topic}`,
    newsLead: (topic) => `Breaking Breakdown: What ${topic} Means Today`,
    ctas: {
      educational: "Subscribe & save this breakdown for your next deep dive.",
      viral: "Comment your take below — which story should we animate next?",
      professional: "What takeaway stood out most to your team? Share in the comments.",
      storytelling: "Save this story and follow for the next animated episode.",
      news: "Follow for rapid visual briefings every day.",
    },
    baseTags: ["#AnimatedStory", "#ShortForm", "#StoriaStudio"],
  },
  es: {
    explainedIn: (topic, sec) => `${topic} explicado en ${sec} segundos`,
    viralHook: (topic) => `${topic} no ocurrió como creías`,
    storyLead: (topic) => `La historia que cambió todo: ${topic}...`,
    proLead: (topic) => `Claves estratégicas detrás de ${topic}`,
    newsLead: (topic) => `Resumen visual: por qué ${topic} importa hoy`,
    ctas: {
      educational: "Guarda este video y suscríbete para más explicaciones visuales.",
      viral: "¿Qué opinas? Comenta qué historia quieres que animemos mañana.",
      professional: "¿Qué aprendizaje aplicarías hoy? Te leo en los comentarios.",
      storytelling: "Guarda este episodio y síguenos para la siguiente parte.",
      news: "Síguenos para resúmenes animados claros cada día.",
    },
    baseTags: ["#Animacion", "#HistoriaVisual", "#StoriaStudio"],
  },
  pt: {
    explainedIn: (topic, sec) => `${topic} explicado em ${sec} segundos`,
    viralHook: (topic) => `${topic} não aconteceu como você imagina`,
    storyLead: (topic) => `A história por trás de ${topic}...`,
    proLead: (topic) => `Lições estratégicas sobre ${topic}`,
    newsLead: (topic) => `Resumo rápido: o impacto de ${topic}`,
    ctas: {
      educational: "Salve este vídeo e inscreva-se para mais explicações animadas.",
      viral: "Comente abaixo qual história devemos animar a seguir!",
      professional: "Qual insight chamou mais atenção? Compartilhe nos comentários.",
      storytelling: "Salve e siga para o próximo capítulo animado.",
      news: "Siga para atualizações visuais diárias.",
    },
    baseTags: ["#Animacao", "#Historia", "#StoriaStudio"],
  },
  ja: {
    explainedIn: (topic, sec) => `${sec}秒でわかる「${topic}」`,
    viralHook: (topic) => `意外な真実：${topic}の裏側`,
    storyLead: (topic) => `歴史を変えた物語：${topic}...`,
    proLead: (topic) => `${topic}から学ぶ重要ポイント`,
    newsLead: (topic) => `速報解説：${topic}の要点まとめ`,
    ctas: {
      educational: "保存して後で見返しましょう。チャンネル登録もぜひ！",
      viral: "次にアニメ化してほしいテーマをコメントで教えてください！",
      professional: "一番印象に残ったポイントをコメントで共有してください。",
      storytelling: "フォローして次回エピソードをお見逃しなく。",
      news: "毎日のビジュアル解説をフォローしてチェック！",
    },
    baseTags: ["#アニメ解説", "#ショート動画", "#StoriaStudio"],
  },
  fr: {
    explainedIn: (topic, sec) => `${topic} expliqué en ${sec} secondes`,
    viralHook: (topic) => `${topic} : la vérité que peu connaissent`,
    storyLead: (topic) => `L'histoire fascinante de ${topic}...`,
    proLead: (topic) => `Les leçons clés de ${topic}`,
    newsLead: (topic) => `Décryptage rapide : ${topic}`,
    ctas: {
      educational: "Enregistrez cette vidéo et abonnez-vous pour d'autres analyses.",
      viral: "Dites en commentaire quelle histoire nous devons animer ensuite !",
      professional: "Quel enseignement retenez-vous ? Partagez votre avis.",
      storytelling: "Abonnez-vous pour ne pas manquer le prochain épisode.",
      news: "Suivez-nous pour des synthèses visuelles quotidiennes.",
    },
    baseTags: ["#Animation", "#Histoire", "#StoriaStudio"],
  },
  de: {
    explainedIn: (topic, sec) => `${topic} in ${sec} Sekunden erklärt`,
    viralHook: (topic) => `${topic} geschah anders als du denkst`,
    storyLead: (topic) => `Die Geschichte hinter ${topic}...`,
    proLead: (topic) => `Wichtige Erkenntnisse aus ${topic}`,
    newsLead: (topic) => `Kurz erklärt: Was ${topic} heute bedeutet`,
    ctas: {
      educational: "Speichern & abonnieren für weitere visuelle Erklärungen.",
      viral: "Schreib in die Kommentare, welche Story wir als Nächstes animieren sollen!",
      professional: "Welche Erkenntnis überzeugt dich am meisten? Diskutiere mit.",
      storytelling: "Folge uns für die nächste animierte Episode.",
      news: "Folge für tägliche kompakte Video-Briefings.",
    },
    baseTags: ["#Animation", "#Erklaervideo", "#StoriaStudio"],
  },
};

function sanitizeHashtag(raw: string): string {
  const clean = raw
    .trim()
    .replace(/^#+/, "")
    .replace(/[^\p{L}\p{N}_]+/gu, "");
  return clean ? `#${clean}` : "";
}

function extractProjectContext(project: Project): {
  topic: string;
  durationSec: number;
  summary: string;
  keywords: string[];
} {
  const topic = project.name.trim() || "Untitled Story";
  const durationSec = Math.max(15, Math.round(getProjectDuration(project)));
  const cueTexts = (project.subtitles?.cues ?? [])
    .map((c) => c.text.trim())
    .filter(Boolean);
  const sceneTitles = project.scenes
    .map((s) => s.name?.trim() ?? "")
    .filter((s) => s && !/^scene\s*\d+$/i.test(s));

  const rawSummary =
    project.description.trim() ||
    cueTexts.slice(0, 4).join(" ") ||
    sceneTitles.slice(0, 4).join(" · ") ||
    `${topic} — animated visual story created in Storia Studio.`;

  const summary = rawSummary.length > 260 ? `${rawSummary.slice(0, 257).trimEnd()}...` : rawSummary;

  const stopWords = new Set([
    "the", "and", "for", "with", "that", "this", "from", "into", "about", "your", "have",
    "para", "como", "esta", "este", "pero", "sobre", "entre", "desde", "porque",
  ]);
  const words = `${topic} ${project.description} ${sceneTitles.join(" ")} ${(project.metadata?.tags ?? []).join(" ")}`
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length >= 3 && !stopWords.has(w));
  const uniqueKeywords = [...new Set([...(project.metadata?.tags ?? []), ...words])].slice(0, 12);

  return { topic, durationSec, summary, keywords: uniqueKeywords };
}

function rowToMetadataTemplate(row: SQLRecord): MetadataTemplateRecord {
  return {
    id: String(row.id),
    name: String(row.name),
    platform: typeof row.platform === "string" ? (row.platform as SocialPlatform) : null,
    tone: String(row.tone) as ContentTone,
    language: String(row.language) as ContentLanguage,
    titleFormula: String(row.title_formula ?? ""),
    captionStructure: String(row.caption_structure ?? ""),
    defaultHashtags: safeJsonParse<string[]>(row.default_hashtags_json, []),
    defaultCta: String(row.default_cta ?? ""),
    bannedWords: safeJsonParse<string[]>(row.banned_words_json, []),
    includeChapters: Number(row.include_chapters ?? 0) === 1,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export class MetadataGeneratorService {
  constructor(private readonly db: PublisherDatabase) {}

  listTemplates(): MetadataTemplateRecord[] {
    return this.db
      .all("SELECT * FROM metadata_templates ORDER BY created_at DESC")
      .map(rowToMetadataTemplate);
  }

  getTemplate(id: string): MetadataTemplateRecord | null {
    const row = this.db.get("SELECT * FROM metadata_templates WHERE id = ?", id);
    return row ? rowToMetadataTemplate(row) : null;
  }

  saveTemplate(input: {
    id?: string;
    name: string;
    platform?: SocialPlatform | null;
    tone: ContentTone;
    language: ContentLanguage;
    titleFormula?: string;
    captionStructure?: string;
    defaultHashtags?: string[];
    defaultCta?: string;
    bannedWords?: string[];
    includeChapters?: boolean;
  }): MetadataTemplateRecord {
    const id = input.id?.trim() || `mtpl_${crypto.randomBytes(6).toString("hex")}`;
    const now = new Date().toISOString();
    this.db.run(
      `INSERT INTO metadata_templates (
        id, name, platform, tone, language, title_formula, caption_structure,
        default_hashtags_json, default_cta, banned_words_json, include_chapters,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        platform = excluded.platform,
        tone = excluded.tone,
        language = excluded.language,
        title_formula = excluded.title_formula,
        caption_structure = excluded.caption_structure,
        default_hashtags_json = excluded.default_hashtags_json,
        default_cta = excluded.default_cta,
        banned_words_json = excluded.banned_words_json,
        include_chapters = excluded.include_chapters,
        updated_at = excluded.updated_at`,
      id,
      input.name.trim(),
      input.platform ?? null,
      input.tone,
      input.language,
      input.titleFormula ?? "",
      input.captionStructure ?? "",
      JSON.stringify((input.defaultHashtags ?? []).map(sanitizeHashtag).filter(Boolean)),
      input.defaultCta ?? "",
      JSON.stringify(input.bannedWords ?? []),
      input.includeChapters ? 1 : 0,
      now,
      now,
    );
    return this.getTemplate(id)!;
  }

  generateForPlatforms(opts: {
    project: Project;
    platforms: SocialPlatform[];
    tone: ContentTone;
    language: ContentLanguage;
    templateId?: string | null;
    customInstructions?: string;
  }): GeneratedPlatformMetadata[] {
    const ctx = extractProjectContext(opts.project);
    const tpl = opts.templateId ? this.getTemplate(opts.templateId) : null;
    const copy = LANG_COPY[opts.language] ?? LANG_COPY.en;

    return opts.platforms.map((platform) => {
      const caps = PLATFORM_CAPABILITIES[platform];
      const warnings: string[] = [];

      // Platform-differentiated hook & title strategy
      let title = "";
      if (tpl?.titleFormula) {
        title = tpl.titleFormula
          .replace(/\{topic\}/gi, ctx.topic)
          .replace(/\{duration\}/gi, String(ctx.durationSec))
          .replace(/\{hook\}/gi, copy.viralHook(ctx.topic));
      } else if (platform === "youtube_shorts") {
        title =
          opts.tone === "educational" || opts.tone === "viral"
            ? copy.explainedIn(ctx.topic, ctx.durationSec)
            : opts.tone === "professional"
              ? copy.proLead(ctx.topic)
              : opts.tone === "news"
                ? copy.newsLead(ctx.topic)
                : copy.storyLead(ctx.topic);
      } else if (platform === "tiktok") {
        title =
          opts.tone === "viral"
            ? copy.viralHook(ctx.topic)
            : opts.tone === "storytelling"
              ? copy.storyLead(ctx.topic)
              : copy.explainedIn(ctx.topic, ctx.durationSec);
      } else if (platform === "instagram_reels" || platform === "facebook_reels") {
        title = opts.tone === "professional" ? copy.proLead(ctx.topic) : copy.storyLead(ctx.topic);
      } else if (platform === "linkedin_video") {
        title = copy.proLead(ctx.topic);
      } else if (platform === "x_video") {
        title = opts.tone === "news" ? copy.newsLead(ctx.topic) : copy.viralHook(ctx.topic);
      } else {
        title = copy.explainedIn(ctx.topic, ctx.durationSec);
      }

      const cta = tpl?.defaultCta?.trim() || copy.ctas[opts.tone];

      // Build platform-specific hashtags
      const platformSpecificTag: Record<SocialPlatform, string[]> = {
        youtube_shorts: ["#Shorts", "#YouTubeShorts"],
        tiktok: ["#fyp", "#LearnOnTikTok"],
        instagram_reels: ["#Reels", "#InstagramReels"],
        facebook_reels: ["#FacebookReels", "#Reels"],
        x_video: ["#Video"],
        linkedin_video: ["#Insights", "#Video"],
        pinterest_video: ["#VideoPin", "#Ideas"],
      };

      const rawTags = [
        ...platformSpecificTag[platform],
        ...(tpl?.defaultHashtags ?? []),
        ...ctx.keywords.slice(0, 5).map(sanitizeHashtag),
        ...copy.baseTags,
      ];
      const uniqueTags: string[] = [];
      const seenLower = new Set<string>();
      for (const t of rawTags) {
        const clean = sanitizeHashtag(t);
        if (!clean || seenLower.has(clean.toLowerCase())) continue;
        seenLower.add(clean.toLowerCase());
        uniqueTags.push(clean);
        if (uniqueTags.length >= Math.min(8, caps.maxHashtags)) break;
      }

      const customNote = opts.customInstructions?.trim() ? `\n${opts.customInstructions.trim()}` : "";
      let caption =
        platform === "x_video"
          ? `${title} — ${ctx.summary.slice(0, 120)} ${uniqueTags.slice(0, 3).join(" ")}`
          : `${title}\n\n${ctx.summary}${customNote}\n\n${cta}`;

      let description =
        platform === "youtube_shorts"
          ? `${ctx.summary}${customNote}\n\n${cta}\n\n${uniqueTags.join(" ")}`
          : `${caption}\n\n${uniqueTags.join(" ")}`;

      // Filter banned words from template
      for (const banned of tpl?.bannedWords ?? []) {
        if (!banned.trim()) continue;
        const re = new RegExp(banned.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
        title = title.replace(re, "").trim();
        caption = caption.replace(re, "").trim();
        description = description.replace(re, "").trim();
      }

      // Enforce per-platform limits cleanly
      if (title.length > caps.maxTitleChars) {
        title = `${title.slice(0, caps.maxTitleChars - 1).trimEnd()}…`;
        warnings.push(`Title trimmed to ${caps.maxTitleChars} chars for ${caps.label}.`);
      }
      if (caption.length > caps.maxCaptionChars) {
        caption = `${caption.slice(0, caps.maxCaptionChars - 1).trimEnd()}…`;
        warnings.push(`Caption trimmed to ${caps.maxCaptionChars} chars for ${caps.label}.`);
      }
      if (description.length > caps.maxDescriptionChars) {
        description = `${description.slice(0, caps.maxDescriptionChars - 1).trimEnd()}…`;
      }

      // Heuristic hook quality score (0..100)
      let hookScore = 76;
      if (title.length >= 24 && title.length <= 72) hookScore += 8;
      if (/\d+/.test(title)) hookScore += 6;
      if (ctx.durationSec <= 65 && (platform === "youtube_shorts" || platform === "tiktok" || platform === "instagram_reels")) {
        hookScore += 6;
      }
      if (uniqueTags.length >= 3) hookScore += 4;
      hookScore = Math.min(99, hookScore);

      return {
        platform,
        title,
        caption,
        description,
        hashtags: uniqueTags,
        keywords: ctx.keywords,
        cta,
        tone: opts.tone,
        language: opts.language,
        hookScore,
        warnings,
      };
    });
  }
}
