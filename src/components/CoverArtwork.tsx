import { useId } from 'react';
import type { ProjectItem } from '../types/catalog';
import { getCoverConfig } from '../lib/coverGenerator';

interface CoverArtworkProps {
  project: ProjectItem;
  compact?: boolean;
}

export function CoverArtwork({ project }: CoverArtworkProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `cg-${uid}`;
  const glowId = `gw-${uid}`;
  const cfg = getCoverConfig(project);
  const { accent, accentMid, accentSoft, bgStart, bgEnd, cx, cy, seed, variant, angle, density, offsetX, offsetY, mirror } = cfg;
  const flip = mirror ? 'translate(400, 0) scale(-1, 1)' : undefined;

  return (
    <svg
      viewBox="0 0 400 250"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full block transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1={`${(seed % 40)}%`} y1="0%" x2={`${60 + (seed % 40)}%`} y2="100%">
          <stop offset="0%" stopColor={bgStart} />
          <stop offset="100%" stopColor={bgEnd} />
        </linearGradient>
        <radialGradient id={glowId} cx={cx / 400} cy={cy / 250} r={0.54 + ((seed % 25) / 100)}>
          <stop offset="0%" stopColor={accent} stopOpacity="0.38" />
          <stop offset="55%" stopColor={accent} stopOpacity="0.09" />
          <stop offset="100%" stopColor={bgEnd} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="250" fill={`url(#${gradId})`} />
      <rect width="400" height="250" fill={`url(#${glowId})`} />

      <g transform={flip}>
        {project.category === 'cad-hardware' && (
          <g fill="none" stroke={accentMid} strokeWidth="1.15">
            {Array.from({ length: density }).map((_, idx) => {
              const y = 30 + idx * 32;
              const bend = 90 + ((seed + y * 3) % 130);
              return (
                <path key={idx} d={`M 0 ${y} H ${bend} L ${bend + 26} ${y - 14} H 400`} strokeOpacity="0.36" />
              );
            })}
            <rect
              x={118 + offsetX}
              y={60 + offsetY * 0.4}
              width={96 + (variant * 12)}
              height={84}
              rx={variant % 2 === 0 ? '6' : '2'}
              fill={accentSoft}
              stroke={accent}
              strokeOpacity="0.7"
              transform={`rotate(${angle * 0.25} 200 120)`}
            />
            <circle cx={142 + offsetX} cy={86 + offsetY * 0.4} r="5" fill={accent} stroke="none" />
            <circle cx={206 + offsetX} cy={124 + offsetY * 0.4} r="5" stroke={accent} />
          </g>
        )}

        {project.category === 'science-physics' && (
          <g fill="none" stroke={accentMid} strokeWidth="1.1">
            {Array.from({ length: 3 + (variant % 2) }).map((_, i) => (
              <ellipse
                key={i}
                cx={cx}
                cy={cy + 8}
                rx={70 + i * 28}
                ry={24 + i * 11}
                transform={`rotate(${angle + i * 32} ${cx} ${cy + 8})`}
                stroke={i === 1 ? accent : accentMid}
                strokeOpacity={i === 1 ? 0.68 : 0.35}
              />
            ))}
            <circle cx={cx} cy={cy + 8} r="9" fill={accent} stroke="none" opacity="0.88" />
            <circle cx={cx + 76} cy={cy - 4} r="3.5" fill={accent} stroke="none" />
            <circle cx={cx - 60} cy={cy + 32} r="3" fill="#F4F5F7" stroke="none" />
          </g>
        )}

        {project.category === 'worlds-3d' && (
          variant % 2 === 0 ? (
            <g stroke={accentMid} strokeWidth="1">
              {Array.from({ length: 5 + (variant % 3) }).map((_, idx) => {
                const x = 32 + idx * 52 + offsetX * 0.2;
                const h = 42 + ((seed >> (idx % 6)) % 98) + ((idx % 2) * 18);
                const y = 208 - h;
                return (
                  <g key={idx}>
                    <rect x={x} y={y} width="32" height={h} fill={idx === (variant + 1) ? accentSoft : 'rgba(255,255,255,0.03)'} stroke={idx === (variant + 1) ? accent : accentMid} strokeOpacity={idx === (variant + 1) ? 0.72 : 0.36} />
                    <polygon points={`${x},${y} ${x + 12},${y - 10} ${x + 44},${y - 10} ${x + 32},${y}`} fill={accentSoft} opacity="0.5" />
                  </g>
                );
              })}
              <line x1="16" y1="208" x2="384" y2="208" stroke={accent} strokeOpacity="0.45" />
            </g>
          ) : (
            <g fill="none" stroke={accentMid} strokeWidth="1.05">
              {Array.from({ length: density }).map((_, r) => (
                <path key={r} d={`M 20 ${196 - r * 19} L ${200 + offsetX * 0.5} ${122 - r * 13} L 380 ${196 - r * 19}`} stroke={r === 2 ? accent : accentMid} strokeOpacity={r === 2 ? 0.68 : 0.28} />
              ))}
              {Array.from({ length: 7 }).map((_, c) => (
                <line key={c} x1={40 + c * 52} y1="208" x2={200 + offsetX * 0.5} y2={52 + offsetY * 0.3} strokeOpacity="0.22" />
              ))}
              <polygon points={`${200 + offsetX * 0.5},${52 + offsetY * 0.3} ${252 + offsetX * 0.5},138 ${200 + offsetX * 0.5},164 ${148 + offsetX * 0.5},138`} fill={accentSoft} stroke={accent} strokeWidth="1.3" />
            </g>
          )
        )}

        {project.category === 'racing-flight' && (
          variant % 3 === 0 ? (
            <g fill="none" strokeLinecap="round">
              {Array.from({ length: density }).map((_, idx) => {
                const y = 180 - idx * 22;
                const bend = 22 + ((seed + idx * 19) % 38);
                return (
                  <path key={idx} d={`M -10 ${y + 18} C 110 ${y - bend}, 240 ${y + bend * 0.4}, 410 ${y - 34}`} stroke={idx === 2 ? accent : accentMid} strokeWidth={idx === 2 ? '2.2' : '1.1'} strokeOpacity={idx === 2 ? 0.85 : 0.35} />
                );
              })}
              <polygon points={`${246 + offsetX},88 ${298 + offsetX},74 ${278 + offsetX},106`} fill={accentSoft} stroke={accent} strokeWidth="1.2" />
            </g>
          ) : variant % 3 === 1 ? (
            <g fill="none" stroke={accentMid} strokeWidth="1.1">
              {[1, 2, 3, 4].map((r) => (
                <ellipse key={r} cx={200 + offsetX * 0.4} cy={142 + offsetY * 0.3} rx={r * 42} ry={r * 15} stroke={r === 2 ? accent : accentMid} strokeOpacity={r === 2 ? 0.72 : 0.3} />
              ))}
              <path d={`M 48 188 Q ${160 + offsetX} 88 352 ${62 + offsetY * 0.3}`} stroke={accent} strokeWidth="2.1" strokeLinecap="round" />
              <circle cx="352" cy={62 + offsetY * 0.3} r="4.5" fill={accent} stroke="none" />
            </g>
          ) : (
            <g fill="none" stroke={accentMid} strokeWidth="1.1">
              {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => (
                <line key={i} x1={200 + offsetX * 0.5 + i * 10} y1="78" x2={200 + offsetX * 0.5 + i * 54} y2="236" stroke={i === 0 ? accent : accentMid} strokeOpacity={i === 0 ? 0.65 : 0.25} />
              ))}
              {[0, 1, 2, 3, 4].map((j) => (
                <line key={j} x1="0" y1={98 + j * 28} x2="400" y2={98 + j * 28} strokeOpacity="0.26" />
              ))}
              <polygon points={`${200 + offsetX * 0.5},56 ${218 + offsetX * 0.5},86 ${182 + offsetX * 0.5},86`} fill={accentSoft} stroke={accent} strokeWidth="1.2" />
            </g>
          )
        )}

        {project.category === 'business-saas' && (
          <g fill="none">
            {[60, 100, 140, 180].map((y) => (
              <line key={y} x1="28" y1={y} x2="372" y2={y} stroke="rgba(255,255,255,0.08)" />
            ))}
            <path d={`M 28 ${178 - (seed % 16)} L 96 ${154 - (seed % 18)} L 160 ${160 - (seed % 22)} L 228 ${120 - (seed % 16)} L 296 ${88 - (seed % 14)} L 372 ${54 + (seed % 16)} L 372 192 L 28 192 Z`} fill={accentSoft} />
            <path d={`M 28 ${178 - (seed % 16)} L 96 ${154 - (seed % 18)} L 160 ${160 - (seed % 22)} L 228 ${120 - (seed % 16)} L 296 ${88 - (seed % 14)} L 372 ${54 + (seed % 16)}`} stroke={accent} strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="296" cy={88 - (seed % 14)} r="4" fill={accent} />
            <circle cx="372" cy={54 + (seed % 16)} r="4.5" fill="#F4F5F7" stroke={accent} strokeWidth="2" />
          </g>
        )}

        {project.category === 'games-action' && (
          <g fill="none" stroke={accentMid} strokeWidth="1.2">
            <path d={`M 0 184 L ${84 + offsetX * 0.4} ${124 + offsetY * 0.3} L 154 156 L ${236 - offsetX * 0.3} ${92 + offsetY * 0.2} L 318 148 L 400 108 L 400 250 L 0 250 Z`} fill={accentSoft} stroke="none" />
            <circle cx={cx} cy={cy + 14} r={34 + (variant * 6)} stroke={accent} strokeOpacity="0.65" strokeDasharray="6 5" />
            <line x1={cx - 52} y1={cy + 14} x2={cx - 24} y2={cy + 14} stroke={accent} />
            <line x1={cx + 24} y1={cy + 14} x2={cx + 52} y2={cy + 14} stroke={accent} />
            <line x1={cx} y1={cy - 38} x2={cx} y2={cy - 10} stroke={accent} />
            <line x1={cx} y1={cy + 38} x2={cx} y2={cy + 66} stroke={accent} />
            <circle cx={cx} cy={cy + 14} r="3" fill={accent} stroke="none" />
          </g>
        )}

        {project.category === 'cinema-audio' && (
          <g fill="none">
            {Array.from({ length: density + 1 }).map((_, idx) => {
              const amp = 14 + ((seed + idx * 13) % 30);
              const y = 122 + (idx - density / 2) * 14;
              return (
                <path key={idx} d={`M -10 ${y} Q ${95 + offsetX} ${y - amp} 200 ${y} T 410 ${y}`} stroke={idx === 2 || idx === 3 ? accent : accentMid} strokeWidth={idx === 2 ? '2' : '1.1'} strokeOpacity={idx === 2 ? 0.85 : 0.42} />
              );
            })}
          </g>
        )}

        {project.category === 'dev-agents-cyber' && (
          <g fill="none" stroke={accentMid} strokeWidth="1.2" transform={`rotate(${angle * 0.2} 200 125)`}>
            <line x1={88 + offsetX * 0.3} y1="88" x2="196" y2={68 + offsetY * 0.3} strokeOpacity="0.5" />
            <line x1="196" y1={68 + offsetY * 0.3} x2={306 - offsetX * 0.3} y2="112" strokeOpacity="0.5" />
            <line x1={88 + offsetX * 0.3} y1="88" x2="146" y2="162" strokeOpacity="0.45" />
            <line x1="196" y1={68 + offsetY * 0.3} x2="220" y2="152" stroke={accent} strokeOpacity="0.72" />
            <line x1="220" y1="152" x2={306 - offsetX * 0.3} y2="112" strokeOpacity="0.55" />
            <circle cx={88 + offsetX * 0.3} cy="88" r="14" fill={accentSoft} stroke={accent} />
            <circle cx="196" cy={68 + offsetY * 0.3} r="18" fill={accentSoft} stroke={accent} />
            <circle cx={306 - offsetX * 0.3} cy="112" r="15" fill={accentSoft} stroke={accent} />
            <circle cx="146" cy="162" r="11" fill="rgba(255,255,255,0.06)" stroke={accentMid} />
            <circle cx="220" cy="152" r="13" fill={accentSoft} stroke={accent} />
          </g>
        )}
      </g>
    </svg>
  );
}
