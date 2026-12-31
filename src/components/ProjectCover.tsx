import { useState } from 'react';
import type { Locale, ProjectItem } from '../types/catalog';
import { MODEL_ACCENTS } from '../data/taxonomy';
import { getPrimaryBadge } from '../lib/meta';
import { CoverArtwork } from './CoverArtwork';

interface ProjectCoverProps {
  project: ProjectItem;
  locale: Locale;
  aspectClass?: string;
  compact?: boolean;
  showOverlays?: boolean;
}

const BADGE_TONE_CLASS = {
  emerald: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/35',
  amber: 'bg-amber-950/80 text-amber-300 border-amber-500/35',
  sky: 'bg-sky-950/80 text-sky-300 border-sky-500/35',
  violet: 'bg-violet-950/80 text-violet-300 border-violet-500/35',
  slate: 'bg-slate-950/80 text-slate-200 border-white/20',
} as const;

export function ProjectCover({
  project,
  locale,
  aspectClass = 'aspect-[16/10]',
  compact = false,
  showOverlays = true,
}: ProjectCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const accent = MODEL_ACCENTS[project.primaryModel] ?? '#3B82F6';
  const badge = getPrimaryBadge(project, locale);
  const useRemoteImg = Boolean(project.imageUrl && !imgFailed);
  const isGithubOg = Boolean(project.imageUrl?.includes('opengraph.githubassets.com'));

  return (
    <div
      className={`relative w-full ${aspectClass} overflow-hidden rounded-lg select-none ${
        useRemoteImg && isGithubOg ? 'bg-white' : 'bg-[#0D1017]'
      }`}
    >
      {useRemoteImg ? (
        <img
          src={project.imageUrl ?? undefined}
          alt={project.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${
            isGithubOg ? 'object-contain bg-white p-1' : 'object-cover'
          }`}
        />
      ) : (
        <CoverArtwork project={project} compact={compact} />
      )}

      {showOverlays && !compact && (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/60 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 to-transparent" />

          <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-md border border-white/20 bg-black/70 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-white backdrop-blur-xs">
              {project.tier} · {project.score}
            </span>
          </div>

          <div className="absolute right-2.5 top-2.5">
            <span
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-xs ${BADGE_TONE_CLASS[badge.tone]}`}
            >
              {badge.label}
            </span>
          </div>

          <div className="absolute inset-x-2.5 bottom-2.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/75 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: accent }}
                aria-hidden="true"
              />
              <span className="truncate max-w-[130px]">{project.primaryModel}</span>
            </span>
            {project.metric && (
              <span className="inline-flex items-center rounded-md border border-white/15 bg-black/70 px-2 py-0.5 font-mono text-[10px] text-slate-200 backdrop-blur-xs truncate max-w-[170px]">
                {project.metric}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
