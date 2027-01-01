// O Lumbi pescando na praia.
// Mesma cabeça, mesmas cores e mesmas roupas do boneco de pé; o movimento é só de CSS (poses.css).
import { useContext } from 'react';
import { Hamster, NO_OUTFIT, PetMotion, colorsOf, mix } from '../Hamster';
import { furById } from '../../data/fur';
import { costumeOf } from '../Wear';
import { costumeLook, novaOf } from '../novo/roupas';
import type { Outfit } from '../../types';

interface P { fur?: string; outfit?: Outfit; width?: number; still?: boolean; label?: string }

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
