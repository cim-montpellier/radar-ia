import type {
  BadgeFilter,
  Locale,
  ModelFamily,
  ProjectCategory,
  ProjectItem,
  ProjectUrlType,
} from '../types/catalog';

export const CATEGORY_ORDER: Array<ProjectCategory | 'all'> = [
  'all',
  'games-action',
  'racing-flight',
  'worlds-3d',
  'science-physics',
  'cad-hardware',
  'business-saas',
  'cinema-audio',
  'dev-agents-cyber',
];

export const CATEGORY_LABELS: Record<Locale, Record<ProjectCategory | 'all', string>> = {
  fr: {
    all: 'Tous',
    'games-action': 'Jeux & Action',
    'racing-flight': 'Course, Sport & Vol',
    'worlds-3d': 'Mondes & Villes 3D',
    'science-physics': 'Science & Physique',
    'cad-hardware': 'CAD, 3D & Hardware',
    'business-saas': 'Business & SaaS',
    'cinema-audio': 'Vidéo, Audio & Anim',
    'dev-agents-cyber': 'Agents, Dev & Cyber',
  },
  en: {
    all: 'All',
    'games-action': 'Games & Action',
    'racing-flight': 'Racing, Sport & Flight',
    'worlds-3d': '3D Worlds & Cities',
    'science-physics': 'Science & Physics',
    'cad-hardware': 'CAD, 3D & Hardware',
    'business-saas': 'Business & SaaS',
    'cinema-audio': 'Video, Audio & Anim',
    'dev-agents-cyber': 'Agents, Dev & Cyber',
  },
};

export const MODEL_ORDER: ModelFamily[] = [
  'Claude Opus 5.6',
  'Claude Fable 5.2',
  'GPT-6.3 Astra',
  'Gemini 4 Neon',
  'Gemini 4 Carbon',
  'Kimi K3.2 Flash',
  'Kimi K3.1 Pro',
  'DeepSeek-V4.1-Flash',
  'Multi-modèles',
];

export const MODEL_ACCENTS: Record<ModelFamily, string> = {
  'Claude Opus 5.6': '#F59E0B',
  'Claude Fable 5.2': '#D97706',
  'GPT-6.3 Astra': '#10B981',
  'Gemini 4 Neon': '#3B82F6',
  'Gemini 4 Carbon': '#0EA5E9',
  'Kimi K3.2 Flash': '#A855F7',
  'Kimi K3.1 Pro': '#8B5CF6',
  'DeepSeek-V4.1-Flash': '#06B6D4',
  'Multi-modèles': '#EC4899',
};

export const CTA_LABELS: Record<Locale, Record<ProjectUrlType, string>> = {
  fr: {
    github: 'Code / Télécharger',
    'live-demo': 'Jouer / Démo',
    app: 'Ouvrir / Site',
    download: 'Télécharger',
    'social-post': 'Voir sur X',
    article: 'Lire / Source',
  },
  en: {
    github: 'Code / Download',
    'live-demo': 'Play / Demo',
    app: 'Open / Site',
    download: 'Download',
    'social-post': 'View on X',
    article: 'Read / Source',
  },
};

export const SHORT_CTA_LABELS: Record<Locale, Record<ProjectUrlType, string>> = {
  fr: {
    github: 'Code',
    'live-demo': 'Jouer',
    app: 'Site',
    download: 'Télécharger',
    'social-post': 'Post X',
    article: 'Source',
  },
  en: {
    github: 'Code',
    'live-demo': 'Play',
    app: 'Site',
    download: 'Download',
    'social-post': 'Post X',
    article: 'Source',
  },
};

/** Honest CTA label (e.g. "Annuaire" / "Explorer" for TrustMRR / Product Hunt directory entries). */
export function getProjectCtaLabel(project: ProjectItem, locale: Locale, short = false): string {
  const numId = Number(project.id);
  if (numId >= 33 && numId <= 36) return locale === 'fr' ? 'Annuaire' : 'Directory';
  if (numId === 37 || numId === 38) return locale === 'fr' ? 'Explorer' : 'Explore';
  return short ? SHORT_CTA_LABELS[locale][project.urlType] : CTA_LABELS[locale][project.urlType];
}

export const BADGE_LABELS: Record<Locale, Record<string, string>> = {
  fr: {
    'revenue-verified': 'Revenu vérifié',
    'open-source': 'Open-Source',
    'prompt-public': 'Prompt public',
    '3d-printable': '3D / Hardware',
    'local-model': 'Modèle local',
    downloadable: 'Téléchargeable',
    playable: 'Jouable',
    free: 'Gratuit',
    new48h: 'Nouveau 48h',
    favorites: 'Mes favoris',
  },
  en: {
    'revenue-verified': 'Verified revenue',
    'open-source': 'Open-Source',
    'prompt-public': 'Public prompt',
    '3d-printable': '3D / Hardware',
    'local-model': 'Local model',
    downloadable: 'Downloadable',
    playable: 'Playable',
    free: 'Free',
    new48h: 'New 48h',
    favorites: 'My bookmarks',
  },
};

export const BADGE_FILTER_ORDER: BadgeFilter[] = [
  'all',
  'open-source',
  'playable',
  'downloadable',
  'revenue-verified',
  'prompt-public',
  '3d-printable',
  'local-model',
  'favorites',
];
