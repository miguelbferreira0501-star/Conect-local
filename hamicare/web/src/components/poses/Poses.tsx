// Duas poses do Lumbi: largado de barriga para cima (é assim que ele dorme) e pescando na praia.
// Mesma cabeça, mesmas cores e mesmas roupas do boneco de pé; o movimento é só de CSS (poses.css).
import { useContext, useId } from 'react';
import { Cabeca, Hamster, NO_OUTFIT, PetMotion, colorsOf, mix, shadeHex } from '../Hamster';
import { furById } from '../../data/fur';
import { costumeOf } from '../Wear';
import { NovaCorpo, costumeLook, novaOf, novaSleeve } from '../novo/roupas';
import { PecaDeitada, pecaManga, pecaOf, pecaPerna, tapaShort } from '../novo/atelier';
import { ShortDeitado, shortOf } from '../novo/shorts';
import { calcadoOf, corCalcado } from '../novo/calcados';
import { REPOUSO } from '../boneco/motor';
import type { Outfit } from '../../types';

interface P { fur?: string; outfit?: Outfit; width?: number; still?: boolean; label?: string }

/** Perna ou braço esticado: um traço gordinho de ponta redonda. A manga ou a calça veste o começo dele. */
function Tubo({ d, c, w, veste, ate = 72 }: { d: string; c: string; w: number; veste?: string | null; ate?: number }) {
  const [x, y] = d.slice(1).split(/[ C]/).map(Number);
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" />
      {veste && <circle cx={x} cy={y} r={w / 2 + 0.6} fill={veste} />}
      {veste && <path d={d} stroke={veste} strokeWidth={w + 1.2} pathLength={100} strokeDasharray={`${ate} 200`} />}
    </g>
  );
}

const COSTAS = 'M78 150C68 126 84 106 110 104C136 100 150 86 176 90C206 94 218 118 210 138C207 147 200 150 190 150Z';

/** Dormindo todo largado: de barriga para cima, patas moles no ar e a língua de fora. */
export function Largado({ fur: furId = 'caramelo', outfit = NO_OUTFIT, width = 160, still, label }: P) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const motion = useContext(PetMotion);
  const fur = furById(furId);
  const C = colorsOf(fur);
  const membro = mix(C.body, C.rim ?? C.body, 0.34);
  const fundo = mix(membro, C.rim ?? membro, 0.3);
  const peca = pecaOf(outfit.roupa);
  const nova = peca ? null : novaOf(outfit.roupa);
  const costume = nova || peca ? null : costumeOf(outfit.roupa);
  const pele = costumeLook(nova)?.body ?? costume?.c1 ?? null;
  const short = pele || tapaShort(outfit.roupa) ? null : shortOf(outfit.short);
  const manga = pele ?? (peca ? pecaManga(peca) : novaSleeve(nova));
  const calca = pecaPerna(peca);
  const perna = pele ?? calca?.c ?? short?.c1 ?? null;
  const pernaAte = pele || (calca && calca.ate > 0.6) ? 74 : 38;
  const pe = calcadoOf(outfit.calcado);
  const longe = (c: string | null) => c && shadeHex(c, 0.12);
  return (
    <svg viewBox="0 0 250 160" width={width} height={(width * 160) / 250} role="img" aria-label={label ?? 'Mascote'} className={`pz${motion && !still ? '' : ' is-parado'}`}>
      <defs><clipPath id={`lg${uid}`}><path d={COSTAS} /></clipPath></defs>
      <Tubo d="M196 138C214 144 226 142 234 134" c={pele ?? C.ear} w={18} />
      <g className="pz-pata" style={{ transformOrigin: '182px 116px', animationDelay: '-.8s' }}><Tubo d="M182 118C184 96 188 84 198 74" c={fundo} w={23} veste={longe(perna)} ate={pernaAte} />{pe && <path d="M192 83L198 74" stroke={shadeHex(corCalcado(pe), 0.1)} strokeWidth="25.4" strokeLinecap="round" />}</g>
      <g className="pz-pata" style={{ transformOrigin: '128px 108px', animationDelay: '-1.4s' }}><Tubo d="M130 112C130 92 136 80 150 76" c={fundo} w={18} veste={longe(manga)} /></g>
      <g className="pz-respira" style={{ transformOrigin: '146px 150px' }}>
        <path d={COSTAS} fill={C.body} />
        {(peca || nova || costume || short) && (
          <g clipPath={`url(#lg${uid})`}>
            {/* a roupa deitada foi desenhada num corpo menor: aqui ela cresce até cobrir a barriga toda */}
            <g transform="translate(-25.7 9) scale(1.32)">
              {costume && <rect width="200" height="130" fill={costume.c1} />}
              {nova && <NovaCorpo n={nova} pose="dorme" w={194} h={126.5} uid={uid} />}
              {short && <ShortDeitado u={short} uid={uid} />}
              {peca && <PecaDeitada u={peca} uid={uid} />}
            </g>
          </g>
        )}
      </g>
      <g className="pz-pata" style={{ transformOrigin: '196px 124px' }}>
        <Tubo d="M192 130C198 110 208 100 222 96" c={membro} w={24} veste={perna && shadeHex(perna, 0.05)} ate={pernaAte} />
        {pe && <path d="M212 99L222 96" stroke={corCalcado(pe)} strokeWidth="26.4" strokeLinecap="round" />}
        {pe ? <ellipse cx="224.6" cy="95.4" rx="6.4" ry="8.6" transform="rotate(-18 224.6 95.4)" fill={pe.m.sola?.(pe.a, pe.b) ?? shadeHex(corCalcado(pe), 0.08)} /> : <g transform="translate(223 95) rotate(62) scale(1.1)" fill="#F6A98F" opacity=".85"><ellipse cy="2.6" rx="5.6" ry="4.2" /><circle cx="-6.4" cy="-3" r="2.1" /><circle cy="-5.4" r="2.2" /><circle cx="6.4" cy="-3" r="2.1" /></g>}
      </g>
      <g className="pz-cabeca" style={{ transformOrigin: '70px 140px' }}>
        <g transform="translate(66 102) rotate(-58) scale(0.86) translate(-97.7 -60)">
          <Cabeca {...{ C, fur, outfit, uid, costume, nova }} mood="dormindo" q={{ ...REPOUSO, oe: 112, oec: 30, od: 62, odc: -56 }} />
          <g transform="translate(105 83) rotate(-22) scale(1.3)"><path d="M-5.4 0H5.4V8.6A5.4 5.4 0 0 1 -5.4 8.6Z" fill="#F0848C" /><path d="M0 1V7" stroke="#D9666F" strokeWidth="1.6" strokeLinecap="round" /></g>
        </g>
      </g>
      <g className="pz-pata" style={{ transformOrigin: '116px 124px', animationDelay: '-.4s' }}><Tubo d="M116 126C116 108 122 96 136 94" c={membro} w={19} veste={manga && shadeHex(manga, 0.05)} /></g>
    </svg>
  );
}

/** Pescando na praia: sentado no caixote, de vara na mão… e o que vem é uma bota. */
export function Pescando({ fur: furId = 'caramelo', outfit = NO_OUTFIT, width = 160, still, label }: P) {
  const motion = useContext(PetMotion);
  const C = colorsOf(furById(furId));
  const membro = mix(C.body, C.rim ?? C.body, 0.34);
  const k = width / 270;
  const fantasia = !!costumeLook(novaOf(outfit.roupa)) || !!costumeOf(outfit.roupa);
  const veste: Outfit = { ...outfit, acessorio: null, chapeu: outfit.chapeu ?? (fantasia ? null : 'palha') };
  const quadro = { viewBox: '0 0 270 210', width, height: 210 * k, 'aria-hidden': true } as const;
  return (
    <span className={`pz-cena${motion && !still ? '' : ' is-parado'}`} style={{ width, height: 210 * k }} role="img" aria-label={label ?? 'Pescando na praia'}>
      <svg {...quadro} className="pz">
        <g transform="translate(10 168)"><g className="pz-peixe" style={{ transformOrigin: '18px 0' }}><path d="M12 -2C9 -10 12 -17 18 -20C24 -17 27 -10 24 -2Z" fill="#6FB6E8" /><path d="M18 -18L9 -27Q18 -25 27 -27Z" fill="#4F9AD2" stroke="#4F9AD2" strokeWidth="2" strokeLinejoin="round" /></g><path d="M2 0Q18 -30 34 0" fill="none" stroke="#C9CED8" strokeWidth="3" /><path d="M0 0H36L31 32Q18 36 5 32Z" fill="#F2766B" /><path d="M-2 -2H38V5H-2Z" fill="#FF9A8C" /></g>
        <path d="M54 172H146V204H54Z" fill="#C98F5A" /><path d="M54 172H146V180H54Z" fill="#E0AC75" /><path d="M54 192H146" stroke="#AD7543" strokeWidth="2.4" />
      </svg>
      <span className="pz-ele"><Hamster fur={furId} outfit={veste} size={200 * k} pose="sentar" gesto="segurar" idle={!still} growth={1} label="" /></span>
      <svg {...quadro} className="pz pz-frente">
        <g className="pz-vara" style={{ transformOrigin: '100px 152px' }}>
          <path d="M84 163L228 66" stroke="#A9713F" strokeWidth="5.4" strokeLinecap="round" /><path d="M84 163L118 140" stroke="#6E4527" strokeWidth="8" strokeLinecap="round" />
          <circle cx="146" cy="125" r="7" fill="#5B6478" /><circle cx="146" cy="125" r="2.6" fill="#C9CED8" />
          <g className="pz-linha" style={{ transformOrigin: '228px 66px' }}>
            <path className="pz-fio" style={{ transformOrigin: '228px 66px' }} d="M228 66V260" stroke="#fff" strokeWidth="1.8" />
            <g className="pz-bota"><g transform="translate(4 48)"><path d="M212 222h16v17l14 5q5 2 4 8h-34z" fill="#7A5A48" stroke="#7A5A48" strokeWidth="3" strokeLinejoin="round" /><path d="M210 222h20" stroke="#A07F69" strokeWidth="6" strokeLinecap="round" /><path d="M211 253h36" stroke="#4E382D" strokeWidth="5" strokeLinecap="round" /></g></g>
            <g className="pz-boia"><circle cx="228" cy="262" r="6.6" fill="#fff" /><path d="M221.4 262A6.6 6.6 0 0 1 234.6 262Z" fill="#EE5A5A" /></g>
          </g>
        </g>
        <ellipse cx="92" cy="157" rx="9.4" ry="8.4" fill={membro} /><ellipse cx="109" cy="146" rx="9.4" ry="8.4" fill={membro} />
      </svg>
    </span>
  );
}
