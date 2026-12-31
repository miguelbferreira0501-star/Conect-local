// Poses do Lumbi: jeitos de deitar e umas graças que ele faz do nada (pescar na praia, cavar, plantar bananeira…).
// Mesma cabeça, mesmas cores e mesmas formas lisas do boneco de pé; o movimento é só de CSS (poses.css).
import { useId, type ReactNode } from 'react';
import { Cabeca, NO_OUTFIT, colorsOf, mix } from '../Hamster';
import { furById } from '../../data/fur';
import { CORPO, PERNA_D, PERNA_E, membro, BRACO_D, BRACO_E } from '../boneco/forma';
import { REPOUSO, type Quadro } from '../boneco/motor';
import type { Outfit, PetMood } from '../../types';

export type PoseId = 'brucos' | 'rosquinha' | 'barriga' | 'tapete' | 'pescando' | 'bronze' | 'cavando' | 'bananeira';
interface P { fur?: string; outfit?: Outfit; width?: number }

function useLumbi(furId = 'caramelo', outfit: Outfit = NO_OUTFIT) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const fur = furById(furId);
  const C = colorsOf(fur);
  const membroC = mix(C.body, C.rim ?? C.body, 0.34);
  const fundo = mix(membroC, C.rim ?? membroC, 0.3);
  /** A cabeça de sempre, no lugar, giro e tamanho pedidos (o centro dela vai para x, y). */
  const cabeca = (x: number, y: number, k: number, giro: number, mood: PetMood, q: Partial<Quadro> = {}, frente?: ReactNode, o: Partial<Outfit> = {}) => (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${k}) translate(-97.7 -60)`}>
      <Cabeca {...{ C, fur, uid, mood }} costume={null} nova={null} outfit={{ ...NO_OUTFIT, chapeu: outfit.chapeu, oculos: outfit.oculos, ...o } as Outfit} q={{ ...REPOUSO, ...q }} />
      {frente}
    </g>
  );
  return { uid, fur, C, membroC, fundo, cabeca };
}
const Quadrinho = ({ w, h, width, children, label }: { w: number; h: number; width: number; children: ReactNode; label: string }) => (
  <svg viewBox={`0 0 ${w} ${h}`} width={width} height={(width * h) / w} role="img" aria-label={label} className="pz">{children}</svg>
);
/** Perna ou braço esticado: um traço gordinho de ponta redonda. */
const Tubo = ({ d, c, w }: { d: string; c: string; w: number }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const ALMOFADA = '#F6A98F';
const Almofadas = ({ x, y, s = 1, r = 0 }: { x: number; y: number; s?: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={ALMOFADA} opacity=".85"><ellipse cy="2.6" rx="5.6" ry="4.2" /><circle cx="-6.4" cy="-3" r="2.1" /><circle cy="-5.4" r="2.2" /><circle cx="6.4" cy="-3" r="2.1" /></g>
);
const Lingua = ({ x, y, r = 0, s = 1 }: { x: number; y: number; r?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d="M-5.4 0H5.4V8.6A5.4 5.4 0 0 1 -5.4 8.6Z" fill="#F0848C" /><path d="M0 1V7" stroke="#D9666F" strokeWidth="1.6" strokeLinecap="round" /></g>
);
/** Óculos de sol redondinhos, no lugar dos olhos. */
const OculosSol = () => (
  <g>
    <path d="M44 58Q56 53 69 60M126 60Q140 53 151 58M82 62Q97.7 55 113 62" fill="none" stroke="#E5605A" strokeWidth="4.4" strokeLinecap="round" />
    {[69.2, 126.2].map((x) => <g key={x}><circle cx={x} cy="63" r="15.4" fill="#3B3550" stroke="#E5605A" strokeWidth="4.4" /><path d={`M${x - 8} 60Q${x - 6} 54 ${x} 53`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".75" /></g>)}
  </g>
);
/** Chapéu de palha de pescador. */
const ChapeuPalha = () => (
  <g transform="rotate(-5 98 24)"><path d="M66 24C66 -4 82 -14 98 -14C114 -14 130 -4 130 24Z" fill="#F0CE84" /><path d="M65 24C65 18 66 13 67 9Q98 17 129 9C130 13 131 18 131 24Q98 33 65 24Z" fill="#E5605A" /><path d="M42 27C46 20 58 20 66 22Q98 31 130 22C138 20 150 20 154 27C156 33 130 38 98 38C66 38 40 33 42 27Z" fill="#E6BC68" /><path d="M78 -2Q98 4 118 -2" fill="none" stroke="#DDB25C" strokeWidth="2.6" strokeLinecap="round" /></g>
);
/** Os zzz sobem e somem, um de cada vez. */
const Zzz = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke="#9C8FD8" strokeLinecap="round" strokeLinejoin="round">
    {[[0, 0, 1], [11, -14, 1.35], [25, -31, 1.75]].map(([dx, dy, k], i) => <g key={i} transform={`translate(${dx} ${dy}) scale(${k})`}><path className="pz-z" style={{ animationDelay: `${i * 0.7}s` }} d="M0 0H6L0 7H6" strokeWidth="2.4" /></g>)}
  </g>
);

/** Dormindo de bruços: o queixo nas patinhas, o corpo comprido e o bumbum fofo atrás. */
export function Brucos({ fur, outfit, width = 200 }: P) {
  const { C, membroC, fundo, cabeca } = useLumbi(fur, outfit);
  return (
    <Quadrinho w={230} h={140} width={width} label="Dormindo de bruços">
      <g className="pz-rabo-manso" style={{ transformOrigin: '200px 112px' }}><Tubo d="M196 114C216 116 222 101 214 88" c={C.ear} w={19} /></g>
      <Tubo d="M60 121H40" c={fundo} w={17} />
      <g className="pz-respira" style={{ transformOrigin: '130px 130px' }}>
        <path d="M66 130C58 92 84 68 122 64C162 58 204 72 210 104C213 122 204 130 190 130Z" fill={C.body} />
        <path d="M150 122C146 98 162 84 180 86C200 88 210 104 206 122Z" fill={membroC} />
      </g>
      <Tubo d="M148 122H176" c={fundo} w={17} />
      <Tubo d="M82 121H112" c={membroC} w={18} />
      <g className="pz-cabeca" style={{ transformOrigin: '84px 118px' }}>{cabeca(80, 78, 0.86, -7, 'dormindo', { oe: 36, oec: -34, od: 30, odc: -26 })}</g>
      <Zzz x={128} y={44} />
    </Quadrinho>
  );
}

/** Enroladinho como uma rosquinha, com o rabo de cobertor. */
export function Rosquinha({ fur, outfit, width = 200 }: P) {
  const { C, membroC, cabeca } = useLumbi(fur, outfit);
  return (
    <Quadrinho w={220} h={150} width={width} label="Dormindo enroladinho">
      <g className="pz-respira" style={{ transformOrigin: '118px 142px' }}>
        <path d="M34 112C30 74 74 54 118 54C166 54 204 78 204 108C204 134 170 142 118 142C66 142 36 136 34 112Z" fill={C.body} />
        <path d="M128 142C116 112 138 82 168 84C194 86 206 104 203 114C198 136 164 141 128 142Z" fill={membroC} />
      </g>
      <Tubo d="M60 134H82" c={membroC} w={17} />
      <g className="pz-cabeca" style={{ transformOrigin: '80px 130px' }}>{cabeca(80, 84, 0.84, -12, 'dormindo', { oe: 30, oec: -28, od: 34, odc: -40 })}</g>
      <g className="pz-rabo-manso" style={{ transformOrigin: '176px 128px' }}><Tubo d="M180 124C164 138 132 138 108 127" c={C.ear} w={21} /></g>
      <Zzz x={126} y={44} />
    </Quadrinho>
  );
}

/** De barriga para cima, todo largado: patas moles no ar, língua de fora. */
function Largado({ fur, outfit, mood = 'dormindo', frente = <Lingua x={105} y={83} r={-22} s={1.3} /> }: P & { mood?: PetMood; frente?: ReactNode }) {
  const { C, membroC, fundo, cabeca } = useLumbi(fur, outfit);
  return (
    <g>
      <Tubo d="M196 138C214 144 226 142 234 134" c={C.ear} w={18} />
      <g className="pz-pata" style={{ transformOrigin: '182px 116px', animationDelay: '-.8s' }}><Tubo d="M182 118C184 96 188 84 198 74" c={fundo} w={23} /></g>
      <g className="pz-pata" style={{ transformOrigin: '128px 108px', animationDelay: '-1.4s' }}><Tubo d="M130 112C130 92 136 80 150 76" c={fundo} w={18} /></g>
      <g className="pz-respira" style={{ transformOrigin: '146px 150px' }}>
        <path d="M78 150C68 126 84 106 110 104C136 100 150 86 176 90C206 94 218 118 210 138C207 147 200 150 190 150Z" fill={C.body} />
      </g>
      <g className="pz-pata" style={{ transformOrigin: '196px 124px' }}><Tubo d="M192 130C198 110 208 100 222 96" c={membroC} w={24} /><Almofadas x={223} y={95} r={62} s={1.1} /></g>
      <g className="pz-cabeca" style={{ transformOrigin: '70px 140px' }}>{cabeca(66, 102, 0.86, -58, mood, { oe: 112, oec: 30, od: 62, odc: -56 }, frente)}</g>
      <g className="pz-pata" style={{ transformOrigin: '116px 124px', animationDelay: '-.4s' }}><Tubo d="M116 126C116 108 122 96 136 94" c={membroC} w={19} /></g>
    </g>
  );
}
export function Barriga(p: P) {
  return (
    <Quadrinho w={250} h={160} width={p.width ?? 220} label="Largado de barriga para cima">
      <Largado {...p} />
      <Zzz x={132} y={46} />
    </Quadrinho>
  );
}

/** Virou tapete: esticado no chão, patas para a frente e para trás. */
export function Tapete({ fur, outfit, width = 220 }: P) {
  const { C, membroC, fundo, cabeca } = useLumbi(fur, outfit);
  return (
    <Quadrinho w={270} h={120} width={width} label="Esticado no chão">
      <g className="pz-rabo" style={{ transformOrigin: '196px 74px' }}><Tubo d="M194 76C204 62 206 50 198 38" c={C.ear} w={18} /></g>
      <Tubo d="M192 98C214 92 232 96 246 90" c={fundo} w={21} />
      <g className="pz-respira" style={{ transformOrigin: '150px 112px' }}><path d="M70 112C62 82 92 66 130 66C170 62 212 70 216 96C217 108 210 112 200 112Z" fill={C.body} /></g>
      <Tubo d="M190 102C210 104 226 104 240 104" c={membroC} w={22} /><Almofadas x={243} y={103} r={84} />
      <Tubo d="M70 103H28" c={fundo} w={18} />
      {cabeca(92, 66, 0.86, 3, 'calmo', { oe: 78, oec: -62, od: 74, odc: -60 }, <Lingua x={97.7} y={86} s={1.1} />)}
      <Tubo d="M118 104H88" c={membroC} w={18} />
    </Quadrinho>
  );
}

/** Pescando: chapéu de palha, vara na patinha… e o que vem é uma bota. */
export function Pescando({ fur, outfit, width = 240 }: P) {
  const { uid, C, membroC, cabeca } = useLumbi(fur, outfit);
  const Pe = ({ x }: { x: number }) => <g><ellipse cx={x} cy="180.6" rx="17.6" ry="12.4" fill={membroC} /><Almofadas x={x} y={181} s={1.05} /></g>;
  return (
    <Quadrinho w={270} h={250} width={width} label="Pescando na praia">
      {/* baldinho */}
      <g transform="translate(26 160)"><path d="M0 0H36L31 32Q18 36 5 32Z" fill="#F2766B" /><path d="M-2 -2H38V5H-2Z" fill="#FF9A8C" /><path d="M2 -2Q18 -30 34 -2" fill="none" stroke="#C9CED8" strokeWidth="3" /><g className="pz-peixe" style={{ transformOrigin: '18px 0' }}><path d="M12 -2C9 -10 12 -17 18 -20C24 -17 27 -10 24 -2Z" fill="#6FB6E8" /><path d="M18 -18L9 -27Q18 -25 27 -27Z" fill="#4F9AD2" stroke="#4F9AD2" strokeWidth="2" strokeLinejoin="round" /></g></g>
      <g transform="translate(0 4)">
        <path d={membro({ ...REPOUSO_RABO }, 98, 30)} fill={C.ear} />
        {/* caixote */}
        <path d="M58 170H142V196H58Z" fill="#C98F5A" /><path d="M58 170H142V177H58Z" fill="#E0AC75" /><path d="M58 186H142" stroke="#AD7543" strokeWidth="2.4" />
        <path d={CORPO} fill={C.body} />
        <clipPath id={`pc${uid}`}><path d={CORPO} /></clipPath>
        <g clipPath={`url(#pc${uid})`}><ellipse cx="100" cy="66" rx="58" ry="46" fill={membroC} opacity=".8" /></g>
        <g className="pz-cabeca" style={{ transformOrigin: '100px 101px' }}>{cabeca(100, 60, 1, 3, 'feliz', { rx: 5, ry: 3 }, <ChapeuPalha />)}</g>
        <Pe x={76} /><Pe x={124} />
        {/* vara e linha */}
        <g className="pz-vara" style={{ transformOrigin: '118px 146px' }}>
          <path d="M92 158L224 66" stroke="#A9713F" strokeWidth="5.4" strokeLinecap="round" /><path d="M92 158L122 137" stroke="#6E4527" strokeWidth="8" strokeLinecap="round" />
          <circle cx="146" cy="125" r="7" fill="#5B6478" /><circle cx="146" cy="125" r="2.6" fill="#C9CED8" />
          <g className="pz-linha" style={{ transformOrigin: '224px 66px' }}>
            <path className="pz-fio" style={{ transformOrigin: '224px 66px' }} d="M224 66V240" stroke="#fff" strokeWidth="1.8" />
            <g className="pz-boia"><circle cx="224" cy="242" r="6.6" fill="#fff" /><path d="M217.4 242A6.6 6.6 0 0 1 230.6 242Z" fill="#EE5A5A" /></g>
            <g className="pz-bota"><g transform="translate(0 28)"><path d="M212 222h16v17l14 5q5 2 4 8h-34z" fill="#7A5A48" stroke="#7A5A48" strokeWidth="3" strokeLinejoin="round" /><path d="M210 222h20" stroke="#A07F69" strokeWidth="6" strokeLinecap="round" /><path d="M211 253h36" stroke="#4E382D" strokeWidth="5" strokeLinecap="round" /></g></g>
          </g>
        </g>
        <Tubo d="M126 114C136 128 134 138 124 142" c={membroC} w={17} />
        <Tubo d="M74 114C64 132 76 146 96 154" c={membroC} w={17} />
      </g>
    </Quadrinho>
  );
}
const REPOUSO_RABO = { x: 134, y: 168, lado: 1 as const, comp: 34, larg: [7.6, 9.6, 11, 10.4] as [number, number, number, number] };

/** Pegando um bronze: largado na toalha, óculos escuros e água de coco. */
export function Bronze(p: P) {
  return (
    <Quadrinho w={260} h={170} width={p.width ?? 230} label="Tomando sol na toalha">
      <path d="M6 150H238L254 164H-6Z" fill="#FF9F8C" /><path d="M46 150H70L66 164H36ZM112 150H136L138 164H110ZM178 150H202L212 164H184Z" fill="#FFE3D6" />
      <Largado {...p} mood="feliz" frente={<OculosSol />} />
      <g className="pz-gole" style={{ transformOrigin: '150px 70px' }}><path d="M158 74L168 48L178 44" fill="none" stroke="#FF7F8E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><path d="M134 78C134 97 144 106 154 106C166 106 176 96 176 78Z" fill="#7DBB62" /><ellipse cx="155" cy="78" rx="21" ry="7" fill="#F7F3E4" /><ellipse cx="155" cy="78" rx="15" ry="4.2" fill="#CFE9EE" /></g>
    </Quadrinho>
  );
}

/** Cavando: só dá para ver o bumbum e o rabo. */
export function Cavando({ fur, outfit, width = 200 }: P) {
  const { C, membroC } = useLumbi(fur, outfit);
  return (
    <Quadrinho w={220} h={170} width={width} label="Cavando um buraco na areia">
      {[[62, 0], [50, 0.25], [74, 0.45], [156, 0.12], [168, 0.36], [146, 0.55]].map(([x, d], i) => <circle key={i} className={x < 110 ? 'pz-areia-e' : 'pz-areia-d'} style={{ animationDelay: `${d}s` }} cx={x} cy="120" r={i % 2 ? 6 : 8} fill="#D9AE63" />)}
      <g className="pz-bumbum" style={{ transformOrigin: '110px 140px' }}>
        <path d="M62 150C52 96 74 58 110 58C146 58 168 96 158 150Z" fill={C.body} />
        <g className="pz-rabo-feliz" style={{ transformOrigin: '110px 78px' }}><Tubo d="M110 80C108 58 116 44 130 36" c={C.ear} w={21} /></g>
      </g>
      <g className="pz-pe-e" style={{ transformOrigin: '68px 136px' }}><ellipse cx="66" cy="134" rx="19" ry="17" fill={membroC} /><Almofadas x={66} y={134} s={1.25} /></g>
      <g className="pz-pe-d" style={{ transformOrigin: '152px 136px' }}><ellipse cx="154" cy="134" rx="19" ry="17" fill={membroC} /><Almofadas x={154} y={134} s={1.25} /></g>
      <path d="M8 164C24 138 58 150 78 146C96 142 124 142 142 146C166 150 196 138 212 164Z" fill="#EBC67F" /><path d="M8 164C40 154 70 160 110 158C150 160 182 154 212 164Z" fill="#D6AA5E" />
    </Quadrinho>
  );
}

/** Bananeira de cabeça: orelhas caídas no chão e as perninhas balançando. */
export function Bananeira({ fur, outfit, width = 170 }: P) {
  const { C, membroC, cabeca } = useLumbi(fur, outfit);
  return (
    <Quadrinho w={200} h={210} width={width} label="Plantando bananeira">
      <g transform="rotate(180 100 105)">
        <g className="pz-tomba" style={{ transformOrigin: '98px 14px' }}>
          <path d={membro(REPOUSO_RABO, 60, -30)} fill={C.ear} />
          <g fill={membroC}><path className="pz-perna-e" style={{ transformOrigin: '76px 166px' }} d={PERNA_E} /><path className="pz-perna-d" style={{ transformOrigin: '124px 166px' }} d={PERNA_D} /></g>
          <path d={membro({ ...BRACO_E, comp: 58 }, 122, 24)} fill={membroC} /><path d={membro({ ...BRACO_D, comp: 58 }, 122, 24)} fill={membroC} />
          <path d={CORPO} fill={C.body} />
                    {cabeca(100, 60, 1, 0, 'risada', { oe: 118, oec: -34, od: 118, odc: -34 })}
        </g>
      </g>
    </Quadrinho>
  );
}

export const POSES: Record<PoseId, { nome: string; C: (p: P) => ReactNode }> = {
  brucos: { nome: 'De bruços', C: Brucos }, rosquinha: { nome: 'Rosquinha', C: Rosquinha }, barriga: { nome: 'Largado', C: Barriga }, tapete: { nome: 'Virou tapete', C: Tapete },
  pescando: { nome: 'Pescando', C: Pescando }, bronze: { nome: 'Pegando um bronze', C: Bronze }, cavando: { nome: 'Cavando', C: Cavando }, bananeira: { nome: 'Bananeira', C: Bananeira },
};
