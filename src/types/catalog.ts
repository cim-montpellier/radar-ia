export type Locale = 'fr' | 'en';
export type ThemeMode = 'dark' | 'light';
export type ViewMode = 'grid' | 'list';
export type SortOption = 'score' | 'recent' | 'title';

export type ProjectCategory =
  | 'games-action'
  | 'racing-flight'
  | 'worlds-3d'
  | 'science-physics'
  | 'cad-hardware'
  | 'business-saas'
  | 'cinema-audio'
  | 'dev-agents-cyber';

export type ModelFamily =
  | 'Claude Opus 5.6'
  | 'Claude Fable 5.2'
  | 'GPT-6.3 Astra'
  | 'Gemini 4 Neon'
  | 'Gemini 4 Carbon'
  | 'Kimi K3.2 Flash'
  | 'Kimi K3.1 Pro'
  | 'DeepSeek-V4.1-Flash'
  | 'Multi-modèles';

export type ProjectUrlType =
  | 'github'
  | 'social-post'
  | 'live-demo'
  | 'app'
  | 'download'
  | 'article';

export type ProjectTier = 'S' | 'A' | 'B' | 'C';

export interface ScoreBreakdown {
  craft: number;
  originality: number;
  utility: number;
  proof: number;
  momentum: number;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  creator: string;
  category: ProjectCategory;
  primaryModel: ModelFamily;
  stack: string[];
  url: string;
  urlType: ProjectUrlType;
  repoUrl?: string;
  sourcePlatform: string;
  imageUrl?: string | null;
  tags: string[];
  metric: string;
  score: number;
  tier: ProjectTier;
  scoreBreakdown?: ScoreBreakdown;
  publishedAt: string;
  isNew48h?: boolean;
  revenueNote?: string;
  metrics?: {
    revenueNote?: string;
  };
  shortDescription: string;
  shortDescriptionEn: string;
}

export interface SourceHealthItem {
  id: string;
  name: string;
  status: 'ok' | 'degraded' | 'cache';
  itemsCount: number;
  latencyMs: number;
  endpoint: string;
  error?: string;
}

export interface SourcesHealth {
  generatedAt: string;
  timezone: string;
  scheduleLabel: string;
  cron: string;
  sources: SourceHealthItem[];
  blockedExcluded: string[];
}

export interface CatalogStats {
  generatedAt: string;
  totalProjects: number;
  modelsCount: number;
  categoriesCount: number;
  tierSCount: number;
  tierACount: number;
  directLinksCount: number;
  socialPostsCount: number;
  byModel: Array<{ label: string; count: number; color: string }>;
  byCategory: Array<{ id: string; count: number }>;
}

export interface CatalogMeta {
  generatedAt: string;
  totalProjects: number;
  modelsCount: number;
  enrichmentMode: 'gemini' | 'deterministic';
  enrichmentModel: string | null;
  batchSize: number;
  modelCascade: string[];
  cron: string;
  timezone: string;
  scheduleLabel: string;
  storageBranch: string;
  validation: string;
  fallbackUsed: boolean;
}

export interface CollectionTrack {
  id: string;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  slugs: string[];
  bonusLinks?: Array<{
    title: string;
    url: string;
    labelFr: string;
    labelEn: string;
  }>;
}

export interface MegaCatalog {
  title: string;
  url: string;
  metric: string;
  noteFr: string;
  noteEn: string;
}

export interface ScienceSpotlight {
  titleFr: string;
  titleEn: string;
  subtitleFr: string;
  subtitleEn: string;
  highlights: Array<{
    titleFr: string;
    titleEn: string;
    model: string;
    detailFr: string;
    detailEn: string;
  }>;
}

export interface CollectionsData {
  tracks: CollectionTrack[];
  megaCatalogs: MegaCatalog[];
  scienceSpotlight: ScienceSpotlight;
}

export type BadgeFilter =
  | 'all'
  | 'open-source'
  | 'playable'
  | 'downloadable'
  | 'revenue-verified'
  | 'prompt-public'
  | '3d-printable'
  | 'local-model'
  | 'favorites';

export interface CatalogFilters {
  query: string;
  category: ProjectCategory | 'all';
  model: ModelFamily | 'all';
  urlType: ProjectUrlType | 'all';
  badge: BadgeFilter;
  sort: SortOption;
}

export type AppRoute =
  | { view: 'explore' }
  | { view: 'collections' }
  | { view: 'favorites' }
  | { view: 'pipeline' }
  | { view: 'detail'; slug: string };
