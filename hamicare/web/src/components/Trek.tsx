// Viagem do dia (estilo Finch): o Lumbi passeia de mochilinha, com o cenário da arena
// onde mora (ou da Lua) passando atrás. Barra de progresso até o "?" e presente na volta.
import { LumiBag, LumiIcon } from './art/lumi';
import { WalkLumbi } from './WalkLumbi';
import { useEffect, useState, type ReactNode } from 'react';
import { RotateCw, Zap } from 'lucide-react';
import { furById } from '../data/fur';
import { itemById } from '../data/items';
import { gameCfg } from '../lib/game';
import { finishTrek, startTrek, trekMissing, trekPlaceOf, trekReady, useApp, TREK, TREK_TALES, type TrekResult } from '../lib/store';
import { shade } from './Furniture';
import { Glyph } from './art';
import { PetAct } from './LivePet';
import { SouvenirCard } from './SouvenirCard';
import { TripScene } from './TripScene';
import { PlaceScene, isPlace } from './lugares/PlaceScene';
import type { State } from '../types';
import { ILUSTRA, furLikeArt } from '../lib/ilustra';


// ---------- Cenários de viagem: um por arena, mais a Lua ----------

type Prop =
  | 'arvore'
  | 'arbusto'
  | 'flor'
  | 'casa'
  | 'pinheiro'
  | 'cogumelo'
  | 'pedra'
  | 'palmeira'
  | 'concha'
  | 'pinheiro-neve'
  | 'boneco'
  | 'predio'
  | 'poste'
  | 'coral'
  | 'alga'
  | 'nuvem'
  | 'estrela'
  | 'torre'
  | 'bandeira'
  | 'planeta'
  | 'cratera'
  | 'foguete'
  | 'templo'
  | 'cerejeira'
  | 'cristal';
interface Theme {
  sky: [string, string];
  far: string;
  ground: string;
  props: Prop[];
  night?: boolean;
  extra?: 'bolhas' | 'neve' | 'estrelas' | 'terra';
}
export const TREK_THEMES: Record<string, Theme> = {
  casinha: { sky: ['#8FD0FF', '#E3F6FF'], far: '#A9DBA0', ground: '#8CC47A', props: ['arvore', 'arbusto', 'casa', 'flor'] },
  jardim: { sky: ['#9FDFFF', '#F4FFE6'], far: '#B9E6A4', ground: '#86C98A', props: ['flor', 'arbusto', 'arvore', 'flor'] },
  vila: { sky: ['#FFCF9F', '#FFF1DD'], far: '#D9B48C', ground: '#C29A70', props: ['casa', 'arvore', 'poste', 'casa'] },
  floresta: { sky: ['#7C86C8', '#C3D996'], far: '#5E9A5A', ground: '#8AB66A', props: ['pinheiro', 'arvore', 'cogumelo', 'pedra'] },
  tropical: { sky: ['#7FD6FF', '#D9F6FF'], far: '#6EC6D8', ground: '#E7C984', props: ['palmeira', 'pedra', 'palmeira', 'concha'] },
  neve: { sky: ['#A9C8F5', '#EEF5FF'], far: '#D5E4F7', ground: '#C9D9EE', props: ['pinheiro-neve', 'boneco', 'pinheiro-neve', 'pedra'], extra: 'neve' },
  cidade: { sky: ['#8FA6D8', '#DBE4F7'], far: '#7D8DB0', ground: '#8E98B0', props: ['predio', 'poste', 'predio', 'arvore'] },
  centro: { sky: ['#8FD0FF', '#E3F5FF'], far: '#C7D0F2', ground: '#CFC8DC', props: ['casa', 'poste', 'arvore', 'casa'] },
  shopping: { sky: ['#FFF6F1', '#F7ECF4'], far: '#E3D6E6', ground: '#EAE2F3', props: ['predio', 'arvore', 'predio', 'poste'] },
  predios: { sky: ['#9CC9FF', '#FFE3EE'], far: '#B9C4EE', ground: '#D3CFE0', props: ['predio', 'poste', 'predio', 'arvore'] },
  mar: { sky: ['#2F7FB8', '#7FD3E8'], far: '#2A6F9F', ground: '#CDB57A', props: ['coral', 'alga', 'concha', 'coral'], extra: 'bolhas' },
  sonhos: { sky: ['#C9A8FF', '#FFD5EC'], far: '#F2D9FF', ground: '#EFA9D2', props: ['nuvem', 'estrela', 'nuvem', 'flor'] },
  castelo: { sky: ['#9D8BE0', '#E9DDFF'], far: '#B9A3E6', ground: '#9A7FD6', props: ['torre', 'arvore', 'bandeira', 'torre'] },
  espaco: { sky: ['#14183F', '#3B2F73'], far: '#2A2F6B', ground: '#5A4F9A', props: ['planeta', 'estrela', 'cratera', 'foguete'], night: true, extra: 'estrelas' },
  celeste: { sky: ['#9FD6FF', '#FFF3C9'], far: '#DFF1FF', ground: '#E3CB93', props: ['nuvem', 'templo', 'estrela', 'nuvem'] },
  cerejeiras: { sky: ['#FFC2DA', '#FFF2F7'], far: '#F5B5D0', ground: '#A6D48C', props: ['cerejeira', 'arbusto', 'cerejeira', 'flor'] },
  aurora: { sky: ['#14214F', '#49B4A2'], far: '#2E4C7C', ground: '#BCD0EA', props: ['pinheiro-neve', 'cristal', 'pinheiro-neve', 'pedra'], night: true, extra: 'estrelas' },
  cristais: { sky: ['#4A3492', '#A98CE6'], far: '#6A4FB0', ground: '#8C73CC', props: ['cristal', 'pedra', 'cristal', 'cogumelo'], night: true },
  lua: { sky: ['#0D1030', '#262A5C'], far: '#3A3F73', ground: '#8E94AE', props: ['cratera', 'pedra', 'bandeira', 'foguete'], night: true, extra: 'terra' },
};

/** Temas com vegetação (moitas e flores entre as árvores). */
const GREEN = new Set(['casinha', 'jardim', 'vila', 'floresta', 'castelo', 'cerejeiras']);
/** O que passa em primeiro plano em cada tema. */
const NEAR: Record<string, 'grama' | 'praia' | 'neve' | 'pedra' | 'nuvem'> = {
  casinha: 'grama',
  jardim: 'grama',
  vila: 'grama',
  floresta: 'grama',
  castelo: 'grama',
  tropical: 'praia',
  mar: 'praia',
  neve: 'neve',
  cidade: 'pedra',
  centro: 'pedra',
  shopping: 'pedra',
  predios: 'pedra',
  espaco: 'pedra',
  lua: 'pedra',
  sonhos: 'nuvem',
  celeste: 'nuvem',
  cerejeiras: 'grama',
  aurora: 'neve',
  cristais: 'pedra',
};

/** Tema da viagem: a arena onde o Lumbi mora (ou a Lua). */
export const trekThemeOf = (s: State): string => trekPlaceOf(s);

function PropArt({ kind, x, t }: { kind: Prop; x: number; t: Theme }) {
  const g = (children: ReactNode) => <g transform={`translate(${x} 0)`}>{children}</g>;
  const dark = shade(t.far, 0.25);
  switch (kind) {
    case 'arvore':
      return g(
        <>
          <rect x="-6" y="-70" width="12" height="70" rx="4" fill="#8C5A3A" />
          <circle cx="0" cy="-92" r="36" fill="#5FA85A" />
          <circle cx="-22" cy="-74" r="22" fill="#6FB868" />
          <circle cx="22" cy="-76" r="24" fill="#4F9A52" />
        </>,
      );
    case 'arbusto':
      return g(
        <>
          <circle cx="-14" cy="-12" r="16" fill="#5FA85A" />
          <circle cx="6" cy="-18" r="20" fill="#6FB868" />
          <circle cx="24" cy="-10" r="14" fill="#4F9A52" />
        </>,
      );
    case 'flor':
      return g(
        <>
          <rect x="-1.5" y="-26" width="3" height="26" fill="#4F9A52" />
          <circle cx="0" cy="-30" r="9" fill="#FF9FC2" />
          <circle cx="0" cy="-30" r="4" fill="#FFE27A" />
          <rect x="16" y="-18" width="3" height="18" fill="#4F9A52" />
          <circle cx="17.5" cy="-22" r="7" fill="#FFE27A" />
          <circle cx="17.5" cy="-22" r="3" fill="#FF9F6B" />
        </>,
      );
    case 'casa':
      return g(
        <>
          <rect x="-34" y="-52" width="68" height="52" rx="6" fill="#FFE9C9" />
          <path d="M-42 -50 L0 -88 L42 -50 Z" fill="#E0685F" />
          <rect x="-10" y="-30" width="20" height="30" rx="4" fill="#B97A4A" />
          <rect x="14" y="-40" width="14" height="14" rx="3" fill="#9FD6FF" />
        </>,
      );
    case 'pinheiro':
      return g(
        <>
          <rect x="-5" y="-30" width="10" height="30" fill="#7A4F33" />
          <path d="M0 -130 L34 -70 H-34 Z" fill="#3F8A54" />
          <path d="M0 -100 L40 -34 H-40 Z" fill="#357A4A" />
        </>,
      );
    case 'cogumelo':
      return g(
        <>
          <rect x="-6" y="-20" width="12" height="20" rx="5" fill="#FFF3E0" />
          <path d="M-22 -18 C-22 -42 22 -42 22 -18 Z" fill="#E0554F" />
          <circle cx="-8" cy="-28" r="4" fill="#FFF" />
          <circle cx="8" cy="-24" r="3" fill="#FFF" />
        </>,
      );
    case 'pedra':
      return g(
        <>
          <path d="M-26 0 C-28 -20 -8 -30 8 -26 C24 -22 30 -10 26 0 Z" fill={t.night ? '#6D7392' : '#A9A9B4'} />
          <path d="M-14 -16 C-8 -22 4 -22 10 -18" stroke="#FFF" strokeOpacity="0.35" strokeWidth="4" strokeLinecap="round" fill="none" />
        </>,
      );
    case 'palmeira':
      return g(
        <>
          <path d="M-4 0 C-10 -40 0 -80 8 -110" stroke="#B98251" strokeWidth="12" strokeLinecap="round" fill="none" />
          <path
            d="M8 -110 C-20 -130 -44 -118 -54 -100 M8 -110 C30 -136 58 -124 66 -104 M8 -110 C-6 -140 -30 -146 -44 -138 M8 -110 C26 -140 48 -146 60 -138"
            stroke="#3FA060"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
        </>,
      );
    case 'concha':
      return g(
        <>
          <path d="M-14 0 C-18 -18 18 -18 14 0 Z" fill="#FFC6DD" />
          <path d="M0 0 V-13 M-7 0 L-5 -11 M7 0 L5 -11" stroke="#F072A8" strokeWidth="2" />
        </>,
      );
    case 'pinheiro-neve':
      return g(
        <>
          <rect x="-5" y="-30" width="10" height="30" fill="#7A4F33" />
          <path d="M0 -130 L34 -70 H-34 Z" fill="#4F8F7A" />
          <path d="M0 -100 L40 -34 H-40 Z" fill="#437F6C" />
          <path d="M0 -130 L16 -102 H-16 Z M-22 -70 H22 L30 -58 H-30 Z" fill="#FFFFFF" />
        </>,
      );
    case 'boneco':
      return g(
        <>
          <circle cx="0" cy="-18" r="20" fill="#FFFFFF" />
          <circle cx="0" cy="-48" r="14" fill="#FFFFFF" />
          <circle cx="-4" cy="-50" r="2" fill="#3A2016" />
          <circle cx="5" cy="-50" r="2" fill="#3A2016" />
          <path d="M0 -46 l12 3 l-12 3 Z" fill="#FF9F4D" />
          <rect x="-12" y="-40" width="24" height="5" rx="2.5" fill="#E0554F" />
        </>,
      );
    case 'predio':
      return g(
        <>
          <rect x="-30" y="-140" width="60" height="140" rx="6" fill={dark} />
          {[0, 1, 2, 3].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={-20 + c * 24} y={-128 + r * 30} width="16" height="18" rx="3" fill="#FFE9A8" opacity={(r + c) % 2 ? 0.9 : 0.45} />))}
        </>,
      );
    case 'poste':
      return g(
        <>
          <rect x="-3" y="-90" width="6" height="90" rx="3" fill="#5A5F78" />
          <circle cx="0" cy="-96" r="11" fill="#FFE9A8" />
          <circle cx="0" cy="-96" r="18" fill="#FFE9A8" opacity="0.3" />
        </>,
      );
    case 'coral':
      return g(
        <>
          <path d="M0 0 V-50 M0 -24 C-16 -30 -20 -46 -18 -58 M0 -34 C16 -40 22 -54 20 -68 M0 -50 C-4 -62 0 -74 4 -80" stroke="#FF8FA8" strokeWidth="10" strokeLinecap="round" fill="none" />
        </>,
      );
    case 'alga':
      return g(
        <>
          <path d="M-8 0 C-18 -24 2 -40 -8 -70 M8 0 C18 -20 0 -36 10 -56" stroke="#3FB88A" strokeWidth="8" strokeLinecap="round" fill="none" />
        </>,
      );
    case 'nuvem':
      return g(
        <>
          <circle cx="-20" cy="-70" r="18" fill="#FFFFFF" />
          <circle cx="2" cy="-80" r="24" fill="#FFFFFF" />
          <circle cx="26" cy="-70" r="18" fill="#FFFFFF" />
          <rect x="-36" y="-72" width="78" height="20" rx="10" fill="#FFFFFF" />
        </>,
      );
    case 'estrela':
      return g(<path d="M0 -120 l6 14 15 2 -11 10 3 15 -13 -8 -13 8 3 -15 -11 -10 15 -2 Z" fill="#FFE27A" />);
    case 'torre':
      return g(
        <>
          <rect x="-20" y="-110" width="40" height="110" fill="#E9DDFF" />
          <path d="M-26 -108 L0 -150 L26 -108 Z" fill="#7E5BD9" />
          <rect x="-7" y="-80" width="14" height="22" rx="7" fill="#5A4196" />
          <path d="M-20 -110 h8 v-8 h8 v8 h8 v-8 h8 v8 h8" stroke="#C9B6FF" strokeWidth="4" fill="none" />
        </>,
      );
    case 'bandeira':
      return g(
        <>
          <rect x="-2" y="-70" width="4" height="70" fill={t.night ? '#D5D8E6' : '#8C5A3A'} />
          <path d="M2 -70 H34 L26 -58 L34 -46 H2 Z" fill="#FF8FA8" />
        </>,
      );
    case 'planeta':
      return g(
        <>
          <circle cx="0" cy="-110" r="22" fill="#FFB86B" />
          <ellipse cx="0" cy="-110" rx="36" ry="8" fill="none" stroke="#FFE27A" strokeWidth="4" transform="rotate(-16 0 -110)" />
        </>,
      );
    case 'cratera':
      return g(
        <>
          <ellipse cx="0" cy="-4" rx="34" ry="9" fill={shade(t.ground, 0.22)} />
          <ellipse cx="0" cy="-6" rx="24" ry="5" fill={shade(t.ground, 0.38)} />
        </>,
      );
    case 'foguete':
      return g(
        <>
          <path d="M0 -96 C16 -76 16 -40 12 -16 H-12 C-16 -40 -16 -76 0 -96 Z" fill="#F4F5F8" />
          <circle cx="0" cy="-58" r="8" fill="#7FB8F0" />
          <path d="M-12 -30 L-26 -8 H-12 Z M12 -30 L26 -8 H12 Z" fill="#E0554F" />
          <path d="M0 -96 C8 -86 10 -80 11 -74 H-11 C-10 -80 -8 -86 0 -96 Z" fill="#E0554F" />
        </>,
      );
    case 'cerejeira':
      // cerejeira florida: tronco torto e a copa cor-de-rosa em bolinhas, com pétalas caindo
      return g(
        <>
          <path d="M-5 0 C-6 -30 -2 -48 -10 -66 M2 -40 C10 -52 16 -58 24 -66" stroke="#8C5A4A" strokeWidth="10" strokeLinecap="round" fill="none" />
          <circle cx="-4" cy="-96" r="34" fill="#F7A8C8" />
          <circle cx="-30" cy="-78" r="22" fill="#FBBED6" />
          <circle cx="24" cy="-80" r="24" fill="#F296BB" />
          <circle cx="-12" cy="-110" r="14" fill="#FFD3E4" />
          <circle cx="14" cy="-100" r="8" fill="#FFE3EE" />
          <ellipse cx="34" cy="-36" rx="4" ry="2.6" fill="#FBBED6" transform="rotate(30 34 -36)" />
          <ellipse cx="-34" cy="-30" rx="4" ry="2.6" fill="#F7A8C8" transform="rotate(-20 -34 -30)" />
        </>,
      );
    case 'cristal':
      // tufo de cristais: três pontas com uma face clara e outra escura
      return g(
        <>
          <path d="M-26 0 L-30 -34 L-20 -50 L-12 -30 L-12 0 Z" fill="#B9A2FF" />
          <path d="M-20 -50 L-12 -30 L-12 0 L-18 0 Z" fill="#8F75E8" />
          <path d="M-10 0 L-12 -60 L2 -88 L14 -58 L12 0 Z" fill="#D8C9FF" />
          <path d="M2 -88 L14 -58 L12 0 L2 0 Z" fill="#A890F5" />
          <path d="M14 0 L16 -28 L28 -42 L34 -22 L30 0 Z" fill="#9FE3F2" />
          <path d="M28 -42 L34 -22 L30 0 L24 0 Z" fill="#6FC6DC" />
          <path d="M-4 -64 L0 -76" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        </>,
      );
    case 'templo':
      return g(
        <>
          <rect x="-36" y="-14" width="72" height="14" fill="#FFF7E2" />
          <path d="M-40 -70 L0 -96 L40 -70 Z" fill="#FFE7A3" />
          {[-28, -10, 8, 26].map((cx) => (
            <rect key={cx} x={cx - 4} y="-70" width="8" height="56" fill="#FFFFFF" />
          ))}
        </>,
      );
  }
}

/** Cenário com três camadas que passam em velocidades diferentes (o Lumbi fica no meio, andando). */
export function TrekScene({ theme, height = 430, children, still = false }: { theme: string; height?: number; children?: ReactNode; still?: boolean }) {
  if (isPlace(theme)) return <PlaceScene place={theme} height={height} stroll={!still}>{children}</PlaceScene>;
  const t = TREK_THEMES[theme] ?? TREK_THEMES.casinha;
  const W = 800;
  const hills = `M0 60 Q100 10 200 44 T400 40 T600 46 T800 60 V120 H0 Z`;
  const strip = (
    <>
      {/* fileira de trás (menor) e fileira da frente */}
      <g transform="scale(0.72)" opacity="0.8">
        {[...t.props].reverse().map((k, i) => (
          <PropArt key={i} kind={k} x={(190 + i * 200) / 0.72} t={t} />
        ))}
      </g>
      {t.props.map((k, i) => (
        <PropArt key={i} kind={k} x={90 + i * 200} t={t} />
      ))}
      {/* entre uma coisa e outra: moitas e flores (onde tem vegetação) */}
      {GREEN.has(theme) &&
        [0, 1, 2, 3].map((i) => (
          <g key={`f${i}`} transform={`translate(${190 + i * 200} 0) scale(0.75)`}>
            <PropArt kind={i % 2 ? 'flor' : 'arbusto'} x={0} t={t} />
          </g>
        ))}
    </>
  );
  // primeiro plano (passa mais rápido): grama e flores, conchas, neve, pedrinhas…
  const near = (
    <>
      {Array.from({ length: 8 }, (_, i) => {
        const x = 30 + i * 100 + ((i * 37) % 40);
        const kind = NEAR[theme] ?? 'grama';
        let art: ReactNode = null;
        if (kind === 'grama')
          art = (
            <>
              <path d="M-12 0 q3 -16 6 0 q3 -22 6 0 q3 -15 6 0 q3 -19 6 0" fill={shade(t.ground, 0.22)} />
              {i % 2 === 0 && (
                <g transform="translate(16 -10)">
                  <path d="M0 0 V10" stroke="#3E9E58" strokeWidth="2" />
                  {[0, 72, 144, 216, 288].map((a) => (
                    <ellipse key={a} cx="0" cy="-4" rx="3.2" ry="4.4" fill={['#FF8FB8', '#FFD34D', '#FFFFFF', '#B9A3F0'][i % 4]} transform={`rotate(${a})`} />
                  ))}
                  <circle r="2.4" fill="#FFD34D" />
                </g>
              )}
            </>
          );
        else if (kind === 'praia') art = i % 3 === 0 ? <path d="M-9 0 C-9 -11 9 -11 9 0Z" fill="#FFB3CF" /> : <ellipse cx="0" cy="-3" rx="7" ry="4" fill={shade(t.ground, 0.15)} />;
        else if (kind === 'neve') art = <ellipse cx="0" cy="-4" rx="16" ry="7" fill="#FFFFFF" />;
        else if (kind === 'pedra') art = <path d="M-10 0 Q-10 -9 0 -10 Q10 -9 10 0Z" fill={shade(t.ground, 0.25)} />;
        else if (kind === 'nuvem')
          art = (
            <g fill="#FFFFFF" opacity="0.9">
              <circle cx="-8" cy="-4" r="8" />
              <circle cx="6" cy="-6" r="10" />
            </g>
          );
        return (
          <g key={i} transform={`translate(${x} 0) scale(2)`}>
            {art}
          </g>
        );
      })}
    </>
  );
  return (
    <div className={`trek ${still ? 'is-still' : ''}`} style={{ height, ['--tg' as string]: t.ground, background: `linear-gradient(180deg, ${t.sky[0]}, ${t.sky[1]} 62%)` }}>
      {t.extra === 'estrelas' || t.extra === 'terra' ? <div className="trek-stars" aria-hidden="true" /> : null}
      {t.extra === 'terra' && <div className="trek-earth" aria-hidden="true" />}
      {t.extra === 'bolhas' && (
        <div className="trek-bubbles" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
      {t.extra === 'neve' && (
        <div className="trek-snow" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
      {!t.night && t.extra !== 'bolhas' && <div className="trek-sun" aria-hidden="true" />}
      {/* morros ao fundo */}
      <div className="trek-layer trek-far" aria-hidden="true">
        <svg viewBox={`0 0 ${W * 2} 120`} preserveAspectRatio="none">
          <path d={hills} fill={t.far} />
          <path d={hills} fill={t.far} transform={`translate(${W} 0)`} />
        </svg>
      </div>
      {/* árvores, casas e outras coisas do caminho */}
      <div className="trek-layer trek-mid" aria-hidden="true">
        <svg viewBox={`0 -160 ${W * 2} 160`} preserveAspectRatio="xMidYMax meet">
          {strip}
          <g transform={`translate(${W} 0)`}>{strip}</g>
        </svg>
      </div>
      {/* chão: a mesma cor do resto da tela */}
      <div className="trek-ground" aria-hidden="true">
        <div className="trek-marks" />
      </div>
      <div className="trek-pet">{children}</div>
      <div className="trek-layer trek-near" aria-hidden="true">
        <svg viewBox={`0 -56 ${W * 2} 56`} preserveAspectRatio="xMidYMax meet">
          {near}
          <g transform={`translate(${W} 0)`}>{near}</g>
        </svg>
      </div>
    </div>
  );
}

// ---------- Barra de progresso e textos ----------

const clock = (ms: number) => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
function backText(endsAt: number) {
  const d = new Date(endsAt);
  const tomorrow = d.toDateString() !== new Date().toDateString();
  return `volta ${tomorrow ? 'amanhã ' : ''}às ${clock(endsAt)}`;
}
function countdown(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function TrekTrack({ pct, fur }: { pct: number; fur: string }) {
  const f = furById(fur);
  return (
    <div className="trek-track" aria-hidden="true">
      <span className="trek-energy">
        <Zap size={18} fill="#fff" strokeWidth={0} />
      </span>
      <span className="trek-dots">
        <span className="trek-head" style={{ left: `${Math.min(100, Math.max(0, pct * 100))}%`, background: f.body }}>
          <i />
          <i />
        </span>
      </span>
      <span className="trek-q">?</span>
    </div>
  );
}

/** Faixa do Início durante a viagem: "Aventurando · volta às 04:25" com a trilha pontilhada. */
export function TrekBar({ now }: { now: number }) {
  const s = useApp();
  const t = s.trek;
  if (!t) return null;
  const pct = (now - t.startedAt) / Math.max(1, t.endsAt - t.startedAt);
  const back = now >= t.endsAt;
  if (back) return null;
  return (
    <section className="trek-bar" aria-label="Viagem do dia">
      <p>
        <b>{back ? `${s.pet.name} voltou!` : 'Aventurando'}</b> {back ? 'Ele trouxe uma coisa para você.' : backText(t.endsAt)}
      </p>
      <TrekTrack pct={back ? 1 : pct} fur={s.pet.fur} />
      {!back && <small>Cada missão feita traz ele {TREK.perTaskMin} min mais cedo.</small>}
    </section>
  );
}

/** Cartão do Início antes da viagem: quanto falta ou o botão de começar. */
export function TrekCard({ onStarted }: { onStarted: () => void }) {
  const s = useApp();
  if (s.trek) return null;
  const missing = trekMissing(s);
  const ready = trekReady(s);
  if (!ready && (missing <= 0 || s.pet.sleeping || s.adventure)) return null;
  return (
    <section className={`trek-card ${ready ? 'is-ready' : ''}`} aria-label="Viagem do dia">
      <span className="trek-card-pet" aria-hidden="true">
        <WalkLumbi fur={s.pet.fur} width={42} walking={ready} />
      </span>
      <span className="min-w-0 flex-1">
        <b>{ready ? `${s.pet.name} está pronto para explorar!` : `Viagem do ${s.pet.name}`}</b>
        <small>{ready ? 'Ele sai andando e volta com lumis e uma surpresa para você.' : `Faça mais ${missing} ${missing === 1 ? 'missão' : 'missões'} hoje para ele sair e trazer lumis.`}</small>
        {!ready && (
          <span className="trek-card-steps" aria-hidden="true">
            {Array.from({ length: TREK.needs }, (_, i) => (
              <i key={i} className={i < TREK.needs - missing ? 'is-on' : ''} />
            ))}
          </span>
        )}
      </span>
      {ready && (
        <button className="trek-card-btn" data-sound="enviar" onClick={() => startTrek() && onStarted()}>
          Começar
        </button>
      )}
    </section>
  );
}

/** Tela cheia logo depois de começar: "Nova aventura começou!". */
export function TrekStart({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useApp();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [open]);
  if (!open || !s.trek) return null;
  const theme = trekThemeOf(s);
  const t = TREK_THEMES[theme] ?? TREK_THEMES.casinha;
  return (
    <div className="trek-start" role="dialog" aria-modal="true" aria-label="Nova aventura começou" style={{ background: t.ground, color: inkOn(t.ground) }}>
      <TrekScene theme={theme} height={Math.round(window.innerHeight * 0.48)}>
        <WalkLumbi fur={s.pet.fur} width={84} />
      </TrekScene>
      <div className="trek-start-body">
        <h2>Nova aventura começou!</h2>
        <TrekTrack pct={0.03} fur={s.pet.fur} />
        <p>
          {s.pet.name} vai ter uma coisa para te mostrar quando voltar da aventura de hoje, em <b className="tabular-nums">{countdown(s.trek.endsAt - now)}</b>
        </p>
        <button className="trek-start-btn" onClick={onClose}>
          Entendi!
        </button>
      </div>
    </div>
  );
}

/** Texto escuro em chão claro, branco em chão escuro. */
export function inkOn(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return l > 0.62 ? '#4A3423' : '#FFFFFF';
}

/** A mala que o Lumbi traz da viagem. */
export function Suitcase({ size = 90 }: { size?: number }) {
  return (
    <svg viewBox="0 0 100 110" width={size} height={(size * 110) / 100} aria-hidden="true">
      <ellipse cx="50" cy="104" rx="34" ry="5" fill="#000" opacity="0.16" />
      <path d="M36 18 V10 C36 5 40 3 44 3 H56 C60 3 64 5 64 10 V18" stroke="#C0562B" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="12" y="16" width="76" height="80" rx="16" fill="#F58A3C" stroke="#C0562B" strokeWidth="3.5" />
      <rect x="22" y="26" width="56" height="34" rx="9" fill="#8E7BE0" stroke="#6A56C4" strokeWidth="3" />
      <path d="M28 34 C34 30 44 30 50 33" stroke="#fff" strokeOpacity="0.45" strokeWidth="4" strokeLinecap="round" fill="none" />
      <rect x="20" y="68" width="60" height="6" rx="3" fill="#FFB36B" />
      <rect x="20" y="80" width="60" height="6" rx="3" fill="#FFB36B" />
      <circle cx="30" cy="77" r="3" fill="#C0562B" />
      <circle cx="50" cy="77" r="3" fill="#C0562B" />
      <circle cx="70" cy="77" r="3" fill="#C0562B" />
      <rect x="22" y="94" width="14" height="8" rx="4" fill="#5A4636" />
      <rect x="64" y="94" width="14" height="8" rx="4" fill="#5A4636" />
    </svg>
  );
}

const PLACE_NAME: Record<string, string> = { lua: 'Lua' };
const placeName = (id: string) => PLACE_NAME[id] ?? gameCfg().arenas.find((a) => a.id === id)?.name ?? 'Passeio';

function Confetti() {
  const colors = ['#F5B82E', '#E0554F', '#6CB84F', '#5B8BD6', '#F29BB2', '#8E7BE0'];
  return (
    <div className="unp-confetti" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, background: colors[i % colors.length], animationDelay: `${(i % 7) * 0.12}s`, transform: `rotate(${i * 40}deg)` }} />
      ))}
    </div>
  );
}

/**
 * A mala da volta (estilo Catzy): toca na mala, vira o cartão de lembrança, escolhe o fim da
 * historinha e depois vê os presentes, um de cada vez.
 */
export function TrekUnpack({ result, onClose }: { result: TrekResult | null; onClose: () => void }) {
  const s = useApp();
  const [step, setStep] = useState<'mala' | 'verso' | 'frente' | 'fim' | 'volta'>('mala');
  const [pick, setPick] = useState<0 | 1 | null>(null);
  const [flipping, setFlipping] = useState(false);
  useEffect(() => {
    if (result) (setStep('mala'), setPick(null), setFlipping(false));
  }, [result]);
  if (!result) return null;
  const tale = TREK_TALES[Math.abs(result.tale) % TREK_TALES.length] ?? TREK_TALES[0];
  const food = itemById(result.food);
  const dark = step === 'frente' || step === 'fim';
  const home = step === 'volta';
  // Na volta pra casa entra a ilustração pintada quando a pelagem é a mesma do desenho.
  const art = furLikeArt(s.pet.fur);
  const card = <SouvenirCard place={result.place} count={result.cards} fur={s.pet.fur} flipped big />;

  return (
    <div className={`unp ${dark ? 'is-dark' : ''} ${home ? 'is-home' : ''} ${home && art ? 'is-art' : ''}`} role="dialog" aria-modal="true" aria-label="A mala da viagem">
      {!dark && !home && (
        <div className="unp-top" aria-hidden="true">
          <TripScene theme={result.place} height={120} still />
        </div>
      )}
      {step === 'mala' && (
        <button className="unp-body unp-tap" onClick={() => setStep('verso')}>
          <h2>{s.pet.name} voltou com a mala cheia!</h2>
          <span className="unp-mala is-big">
            <Suitcase size={150} />
          </span>
          <p>Toque na mala para abrir</p>
        </button>
      )}
      {step === 'verso' && (
        <div className="unp-body">
          <h2>{s.pet.name} trouxe um cartão de lembrança</h2>
          <p className="unp-sub">Toda vez que ele volta de uma viagem, você ganha 1 cartão do lugar por onde ele passou.</p>
          <SouvenirCard place={result.place} count={result.cards} fur={s.pet.fur} flipped={flipping} />
          <p className="unp-plus">
            Cartão de lembrança +1 · você tem {result.cards} de {placeName(result.place)}
          </p>
          <span className="unp-mala">
            <Suitcase size={70} />
          </span>
          <button
            className="unp-btn"
            data-sound="conquista"
            disabled={flipping}
            onClick={() => {
              // vira a carta em 3D e só depois mostra a historinha
              setFlipping(true);
              window.setTimeout(() => setStep('frente'), 1300);
            }}
          >
            <RotateCw size={18} strokeWidth={2.4} /> Virar o cartão
          </button>
        </div>
      )}
      {step === 'frente' && (
        <div className="unp-body">
          <p className="unp-story">{tale.s}</p>
          {card}
          <h2>
            {s.pet.name} {tale.q}
          </h2>
          <div className="grid w-full gap-3">
            {tale.a.map((a, i) => (
              <button key={a} className="unp-btn" onClick={() => (setPick(i as 0 | 1), setStep('fim'))}>
                {a}
              </button>
            ))}
          </div>
        </div>
      )}
      {step === 'fim' && (
        <div className="unp-body">
          <p className="unp-story">Cartão de lembrança · {placeName(result.place)}</p>
          {card}
          <h2>{tale.r[pick ?? 0]}</h2>
          <p className="unp-sub">Hoje ele {result.story}.</p>
          <span className="unp-chip">+{result.xp} XP</span>
          <button className="unp-btn" onClick={() => setStep('volta')}>
            Continuar
          </button>
        </div>
      )}
      {step === 'volta' && (
        // A volta pra casa: o Lumbi comemorando no meio de raios de sol, e o que veio na mala aparecendo um a um.
        <div className={`unp-body unp-volta ${art ? 'has-art' : ''}`}>
          <Confetti />
          {art ? (
            <img className="unp-volta-art" src={ILUSTRA.voltaCasa} alt="" draggable={false} />
          ) : (
            <>
              <span className="unp-rays" aria-hidden="true" />
              <PetAct t="comemora" size={190} className="unp-hero" />
            </>
          )}
          <h2>{s.pet.name} voltou pra casa!</h2>
          <p className="unp-sub">Que viagem boa em {placeName(result.place)}. Olha o que veio na mala:</p>
          <div className="unp-gifts">
            {result.treasure > 0 && (
              <span className="unp-gift is-tesouro">
                <LumiBag size={52} />
                <span>
                  <b>Ele achou um tesouro!</b>
                  <small>+{result.treasure} lumis</small>
                </span>
              </span>
            )}
            <span className="unp-gift" style={{ animationDelay: '0.15s' }}>
              <i>{food && food.id !== 'maca' ? <Glyph e={food.art ?? food.emoji} size={40} /> : <img className="unp-gift-img" src={ILUSTRA.iconeMaca} alt="" draggable={false} />}</i>
              <b>{food?.name ?? 'Comidinha'}</b>
              <small>+1</small>
            </span>
            <span className="unp-gift" style={{ animationDelay: '0.35s' }}>
              <i>
                <LumiIcon className="unp-gift-img" size={50} />
              </i>
              <b>Lumis</b>
              <small>+{result.coins}</small>
            </span>
            <span className="unp-gift" style={{ animationDelay: '0.55s' }}>
              <i>
                <Glyph e="✨" size={36} />
              </i>
              <b>Experiência</b>
              <small>+{result.xp} XP</small>
            </span>
            <span className="unp-gift" style={{ animationDelay: '0.75s' }}>
              <i>
                <img className="unp-gift-img" src={ILUSTRA.iconeCartao} alt="" draggable={false} />
              </i>
              <b>Cartão</b>
              <small>{result.cards} de {placeName(result.place)}</small>
            </span>
          </div>
          <button className="unp-btn" data-sound="conquista" onClick={onClose}>
            Que viagem! Voltar pra casa
          </button>
        </div>
      )}
    </div>
  );
}

export { finishTrek };
