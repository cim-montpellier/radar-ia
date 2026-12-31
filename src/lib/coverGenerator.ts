import type { ProjectItem } from '../types/catalog';
import { MODEL_ACCENTS } from '../data/taxonomy';
import { escapeXml } from './security';

/** Deterministic DJB2 hash used to guarantee distinct artwork even for same category + model. */
export function hashSeed(input: string): number {
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = ((hash << 5) + hash + input.charCodeAt(i)) >>> 0;
  }
  return Math.abs(hash);
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16) || 59;
  const g = Number.parseInt(clean.slice(2, 4), 16) || 130;
  const b = Number.parseInt(clean.slice(4, 6), 16) || 246;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export interface CoverConfig {
  accent: string;
  accentMid: string;
  accentSoft: string;
  bgStart: string;
  bgEnd: string;
  seed: number;
  cx: number;
  cy: number;
  angle: number;
  density: number;
  gridStep: number;
  offsetX: number;
  offsetY: number;
  variant: number;
  mirror: boolean;
}

export function getCoverConfig(project: ProjectItem): CoverConfig {
  const accent = MODEL_ACCENTS[project.primaryModel] ?? '#3B82F6';
  const seed = hashSeed(`${project.id}:${project.title}`);
  const seedB = hashSeed(`${project.slug}:${project.creator}:${project.category}`);
  const cx = 80 + (seed % 240);
  const cy = 55 + (seedB % 120);
  const hueShift = (seed % 4) * 5;
  return {
    accent,
    accentMid: hexToRgba(accent, 0.44),
    accentSoft: hexToRgba(accent, 0.16),
    bgStart: `rgb(${10 + hueShift}, ${12 + hueShift}, ${18 + hueShift})`,
    bgEnd: `rgb(${17 + (seedB % 10)}, ${20 + (seed % 10)}, ${31 + (seedB % 12)})`,
    seed,
    cx,
    cy,
    angle: (seed % 40) - 20,
    density: 4 + (seedB % 5),
    gridStep: 26 + (seed % 18),
    offsetX: (seed % 70) - 35,
    offsetY: (seedB % 44) - 22,
    variant: (seed + Number.parseInt(project.id, 10)) % 4,
    mirror: (seedB & 1) === 1,
  };
}

/** Generates a standalone XSS-safe deterministic SVG data URL (for unit tests & previews). */
export function generateCoverSvg(project: ProjectItem): string {
  const cfg = getCoverConfig(project);
  const safeAccent = escapeXml(cfg.accent);
  const safeCategory = escapeXml(project.category);
  const safeBgStart = escapeXml(cfg.bgStart);
  const safeBgEnd = escapeXml(cfg.bgEnd);
  const body = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${safeBgStart}"/>
        <stop offset="100%" stop-color="${safeBgEnd}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="250" fill="url(#g)"/>
    <g transform="rotate(${cfg.angle} 200 125)">
      <circle cx="${cfg.cx}" cy="${cfg.cy}" r="${44 + (cfg.seed % 48)}" fill="none" stroke="${safeAccent}" stroke-opacity="0.45"/>
      <line x1="${20 + cfg.offsetX}" y1="${cfg.cy}" x2="${380 + cfg.offsetX}" y2="${cfg.cy}" stroke="${safeAccent}" stroke-opacity="0.22"/>
    </g>
    <text x="20" y="226" fill="${safeAccent}" font-size="11" font-family="monospace">${safeCategory}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(body)}`;
}
