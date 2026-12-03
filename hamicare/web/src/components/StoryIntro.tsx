// História do começo: o filhotinho da caixa de papelão. Numa esquina fria, à noite, embaixo de um
// poste, alguém deixou uma caixinha com um bilhete "me leva?". Dentro está um filhote bem pequeno,
// tremendo e triste. A pessoa chega perto, faz carinho devagar (ele tem medo no começo), ele confia,
// a chuva para e ele fica esperando, abanando o rabinho tímido. Só quando a pessoa leva ele para casa
// ele explode de alegria. É o mesmo filhote do começo ao fim. Ilustração plana própria; o texto aparece
// letra por letra.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { StoryPup, type PupState } from './StoryPup';
import { Leaf } from './StoryArt';
import { play, startLoop } from '../lib/sound';
import { rain } from '../lib/particles';
import { StormClouds } from './StormClouds';
import { prefersReducedMotion } from '../lib/util';

type Scene = 'rua' | 'caixa' | 'medo' | 'confia' | 'espera' | 'casa';
const PUP: Record<Scene, PupState> = { rua: 'triste', caixa: 'triste', medo: 'medo', confia: 'confia', espera: 'espera', casa: 'feliz' };

/** Texto que aparece letra por letra. */
function useTyped(text: string, speed = 34) {
  const [n, setN] = useState(prefersReducedMotion() ? text.length : 0);
  useEffect(() => setN(prefersReducedMotion() ? text.length : 0), [text]);
  useEffect(() => {
    if (n >= text.length) return;
    const t = setTimeout(() => setN((v) => v + 1), n === 0 ? 450 : speed);
    return () => clearTimeout(t);
  }, [n, text, speed]);
  return { shown: text.slice(0, n), done: n >= text.length };
}

const LINES: Record<Scene, string> = {
  rua: 'Numa esquina fria, alguém deixou uma caixinha de papelão…',
  caixa: 'Dentro dela, um filhotinho. Sozinho, com frio e com fome. Faz dias que ninguém para.',
  medo: 'Ele está com medo… Faça carinho bem devagar.',
  confia: 'Mais um pouquinho…',
  espera: 'A chuva parou. Ele não tira os olhinhos de você… como quem pergunta: você vai me levar?',
  casa: 'Vai sim! Agora ele tem uma casa. E tem você.',
};

/** A rua de noite: muro de tijolinho, janelas acesas ao longe, calçada e o poste com a luz amarela. */
function Street({ lit }: { lit: boolean }) {
  return (
    <svg className="sb-street" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141a3a" />
          <stop offset="1" stopColor="#2a2f5c" />
        </linearGradient>
        <radialGradient id="sb-lamp" cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#FFE7A3" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="#FFE7A3" stopOpacity="0.12" />
          <stop offset="1" stopColor="#FFE7A3" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="390" height="844" fill="url(#sb-sky)" />
      {[[40, 60], [120, 110], [300, 70], [350, 150], [210, 40], [80, 190]].map(([x, y], i) => (
        <circle key={i} className="od-star" style={{ animationDelay: `${i * 0.5}s` }} cx={x} cy={y} r="1.6" fill="#FFFFFF" />
      ))}
      {/* prédios ao longe */}
      <path d="M0 330 V230 H70 V190 H130 V250 H190 V170 H260 V220 H320 V200 H390 V330Z" fill="#232850" />
      {[[16, 250], [40, 280], [90, 210], [150, 270], [206, 190], [230, 230], [280, 240], [340, 220], [360, 260]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="12" height="14" rx="2" fill={i % 3 ? '#3A4070' : '#F6D27A'} opacity={i % 3 ? 1 : 0.8} />
      ))}
      {/* muro de tijolinho */}
      <rect x="0" y="330" width="390" height="330" fill="#7A4E4E" />
      {Array.from({ length: 11 }, (_, r) =>
        Array.from({ length: 9 }, (_, c) => <rect key={`${r}-${c}`} x={c * 48 - (r % 2 ? 24 : 0)} y={334 + r * 30} width="44" height="26" rx="3" fill={(r + c) % 4 ? '#865858' : '#8F6262'} />),
      )}
      <rect x="0" y="640" width="390" height="22" fill="#5E3C40" />
      {/* calçada */}
      <rect x="0" y="660" width="390" height="184" fill="#8C8FA8" />
      <path d="M0 660 H390" stroke="#A9ACC2" strokeWidth="6" />
      {[70, 190, 310].map((x) => (
        <path key={x} d={`M${x} 664 L${x - 40} 844`} stroke="#7B7E98" strokeWidth="3" />
      ))}
      {/* poste */}
      <rect x="318" y="250" width="12" height="412" rx="4" fill="#3B3F5E" />
      <path d="M324 254 Q324 220 280 218 H262" stroke="#3B3F5E" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M244 214 H282 L276 232 H250Z" fill="#3B3F5E" />
      <ellipse cx="263" cy="234" rx="12" ry="5" fill={lit ? '#FFE7A3' : '#C9B98A'} />
      {lit && <path className="sb-cone" d="M250 234 L276 234 L370 700 L150 700Z" fill="url(#sb-lamp)" />}
      <ellipse cx="263" cy="704" rx="120" ry="20" fill="#FFE7A3" opacity={lit ? 0.18 : 0.06} />
    </svg>
  );
}

export function StoryIntro({ fur, onDone, onLogin, entrance }: { fur: string; onDone: () => void; onLogin?: () => void; entrance?: boolean }) {
  const [scene, setScene] = useState<Scene>('rua');
  const [hearts, setHearts] = useState(0);
  const typed = useTyped(LINES[scene]);
  const still = prefersReducedMotion();
  // Chegando da tela de boas-vindas: as nuvens que fecharam a tela se abrem mostrando a rua.
  const [clouds, setClouds] = useState(!!entrance);
  // Chuva de verdade (canvas): forte no começo, fraquinha quando ele começa a confiar e para quando ele pula.
  const rainCv = useRef<HTMLCanvasElement>(null);
  const rainFx = useRef<ReturnType<typeof rain> | null>(null);
  useEffect(() => {
    if (still || !rainCv.current) return;
    rainFx.current = rain(rainCv.current, { ground: 0.8 });
    const stopSound = startLoop('chuva');
    return () => {
      rainFx.current?.stop();
      stopSound();
    };
  }, [still]);
  useEffect(() => {
    rainFx.current?.setLevel(scene === 'espera' || scene === 'casa' ? 0 : scene === 'confia' ? 0.35 : 1);
  }, [scene]);

  // A rua aparece e a câmera "chega" na caixinha sozinha.
  useEffect(() => {
    if (scene !== 'rua') return;
    const t = window.setTimeout(() => setScene('caixa'), still ? 0 : entrance ? 6000 : 4600);
    return () => clearTimeout(t);
  }, [scene, still, entrance]);

  const [petting, setPetting] = useState(0);
  const tapPup = () => {
    if (scene === 'medo' || scene === 'confia' || scene === 'espera') setPetting((n) => n + 1);
    if (scene === 'medo') {
      play('choro');
      setScene('confia');
    } else if (scene === 'confia') {
      play('coracao');
      setHearts((h) => h + 1);
      setScene('espera');
    } else if (scene === 'espera') {
      play('coracao');
      setHearts((h) => h + 1);
    } else if (scene === 'casa') {
      play('latido');
      setHearts((h) => h + 3);
    }
  };

  // Levar para casa: aí sim ele explode de alegria (latidos, chuva de coraçõezinhos) e a tela esquenta.
  const [leaving, setLeaving] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;
  const takeHome = () => {
    play('pulo');
    setScene('casa');
    setHearts((h) => h + 8);
    window.setTimeout(() => play('latido'), 350);
    window.setTimeout(() => play('latido'), 900);
  };
  useEffect(() => {
    if (scene !== 'casa' || !typed.done) return;
    const a = window.setTimeout(() => setLeaving(true), still ? 400 : 1700);
    const b = window.setTimeout(() => done.current(), still ? 500 : 2600);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [scene, typed.done, still]);

  const close = scene !== 'rua';

  return createPortal(
    <div className={`sx sb sb-${scene}`} role="dialog" aria-modal="true" aria-label="Como tudo começou">
      <div className={`sb-world ${close ? 'is-close' : ''}`} aria-hidden="true">
        <Street lit />
      </div>
      <canvas ref={rainCv} className="sb-rain" aria-hidden="true" />
      {!still && (
        <div className="sb-wind" aria-hidden="true">
          {[46, 62, 52, 70, 58].map((y, i) => (
            <span key={i} className="sb-leaf" style={{ top: `${y}%`, animationDelay: `${i * 1.4}s` }}>
              <Leaf size={18 + (i % 2) * 6} color={i % 2 ? '#B9824A' : '#D49A55'} />
            </span>
          ))}
        </div>
      )}

      <div className={`sb-box ${close ? 'is-close' : ''}`}>
        {/* o mesmo filhote do começo ao fim, montado em partes e animado */}
        <StoryPup fur={fur} state={PUP[scene]} petting={petting} />
        <button className="sb-pup-hit" onClick={tapPup} disabled={scene === 'rua' || scene === 'caixa'} aria-label="Fazer carinho no filhote">
          {(scene === 'medo' || scene === 'confia') && <span className="sb-tap" aria-hidden="true" />}
        </button>
        <div className="sb-hearts" aria-hidden="true">
          {Array.from({ length: Math.min(hearts, 14) }, (_, i) => {
            const n = hearts - i;
            return (
              <span
                key={n}
                className="sb-heart"
                style={{ left: `${n % 2 ? 2 + ((n * 13) % 22) : 72 + ((n * 11) % 22)}%`, top: `${-28 + ((n * 23) % 36)}%`, fontSize: 18 + ((n * 7) % 16), animationDelay: `${(i % 8) * 0.09}s` }}
              >
                ♥
              </span>
            );
          })}
        </div>
        {/* tigelinha vazia */}
        <svg className="sb-bowl" viewBox="0 0 60 26" aria-hidden="true">
          <path d="M4 8 H56 Q54 24 30 24 Q6 24 4 8Z" fill="#9AA0BE" />
          <ellipse cx="30" cy="8" rx="26" ry="5" fill="#B8BDD6" />
          <ellipse cx="30" cy="8" rx="19" ry="3" fill="#7E84A2" />
        </svg>
      </div>

      <p className="sx-text" aria-live="polite">
        {typed.shown}
        <span className="sx-caret" aria-hidden="true" />
      </p>

      {onLogin && (
        <button className="sx-login" onClick={onLogin}>
          Já tenho conta
        </button>
      )}
      <button className="sx-skip" onClick={onDone}>
        Pular
      </button>

      <div className="sx-actions">
        {scene === 'caixa' && typed.done && (
          <button className="sx-btn" onClick={() => (play('pulo'), setScene('medo'))}>
            Chegar perto
          </button>
        )}
        {scene === 'espera' && typed.done && (
          <button className="sx-btn sb-home-btn" onClick={takeHome}>
            Levar ele para casa
          </button>
        )}
      </div>
      <div className={`sb-glow ${scene === 'casa' ? 'is-on' : ''} ${leaving ? 'is-full' : ''}`} aria-hidden="true" />
      {clouds && <StormClouds mode="abrir" onDone={() => setClouds(false)} />}
    </div>,
    document.body,
  );
}
