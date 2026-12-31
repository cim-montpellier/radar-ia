import { z } from 'zod';

export const ProjectSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  creator: z.string().min(1),
  category: z.enum([
    'games-action',
    'racing-flight',
    'worlds-3d',
    'science-physics',
    'cad-hardware',
    'business-saas',
    'cinema-audio',
    'dev-agents-cyber',
  ]),
  primaryModel: z.enum([
    'Claude Opus 5.6',
    'Claude Fable 5.2',
    'GPT-6.3 Astra',
    'Gemini 4 Neon',
    'Gemini 4 Carbon',
    'Kimi K3.2 Flash',
    'Kimi K3.1 Pro',
    'DeepSeek-V4.1-Flash',
    'Multi-modèles',
  ]),
  stack: z.array(z.string()).default([]),
  url: z.string().url(),
  urlType: z.enum(['github', 'social-post', 'live-demo', 'app', 'download', 'article']),
  repoUrl: z.string().optional(),
  sourcePlatform: z.string().min(1),
  imageUrl: z.string().url().nullable().optional(),
  tags: z.array(z.string()).default([]),
  metric: z.string().default(''),
  score: z.number().min(0).max(100),
  tier: z.enum(['S', 'A', 'B', 'C']),
  scoreBreakdown: z
    .object({
      craft: z.number().min(0).max(100),
      originality: z.number().min(0).max(100),
      utility: z.number().min(0).max(100),
      proof: z.number().min(0).max(100),
      momentum: z.number().min(0).max(100),
    })
    .optional(),
  publishedAt: z.string().min(1),
  isNew48h: z.boolean().optional(),
  revenueNote: z.string().optional(),
  metrics: z
    .object({
      revenueNote: z.string().optional(),
    })
    .optional(),
  shortDescription: z.string().min(1),
  shortDescriptionEn: z.string().min(1),
});

export const CatalogSchema = z.array(ProjectSchema);

export function validateWithAntiRegression(nextItems, previousItems = []) {
  const parsed = CatalogSchema.safeParse(nextItems);
  if (!parsed.success) {
    return {
      ok: false,
      reason: `Zod validation failed (${parsed.error.issues.length} issues)`,
      items: previousItems,
    };
  }
  const minAllowed = Math.floor(previousItems.length * 0.5);
  if (previousItems.length > 0 && parsed.data.length < minAllowed) {
    return {
      ok: false,
      reason: `Anti-regression guard triggered: ${parsed.data.length} < ${minAllowed} (50% of ${previousItems.length})`,
      items: previousItems,
    };
  }
  return { ok: true, items: parsed.data };
}
