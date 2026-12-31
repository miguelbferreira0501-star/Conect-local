// Os cartões do Crescer: o Lumbi vestido para cada assunto, segurando o objeto dele (desenho nosso, chapado e sem
// contorno, como as portas da Loja). Tudo parado.
import { memo } from 'react';
import type { Outfit } from '../types';
import { Hamster } from './Hamster';
import { heart, star } from './art/kit';

export type CrescerId = 'missoes' | 'rotinas' | 'mexer' | 'diario' | 'testes' | 'planejar' | 'evolucao';

const O = (roupa: string, mais: Partial<Outfit> = {}): Outfit => ({ chapeu: null, oculos: null, acessorio: null, efeito: null, ...mais, roupa });

export const CRESCER: Record<CrescerId, { cor: string; borda: string; outfit: Outfit }> = {
  missoes: { cor: '#45b56b', borda: '#2c8f4e', outfit: O('n-jardineira-jeans') },
  rotinas: { cor: '#8d6bef', borda: '#6a4bcf', outfit: O('n-pijama-azul') },
  mexer: { cor: '#ff8a65', borda: '#de6340', outfit: O('n-listrada-azul', { chapeu: 'b-esportivo-azul' }) },
  diario: { cor: '#ff8a65', borda: '#de6340', outfit: O('n-sueter-coracao-creme') },
  testes: { cor: '#4a9deb', borda: '#2c79c4', outfit: O('n-colete-marrom', { oculos: 'n-redondo-preto' }) },
  planejar: { cor: '#17a8bf', borda: '#0e8497', outfit: O('n-polo-amarela', { chapeu: 'b-jornaleiro-caramelo' }) },
  evolucao: { cor: '#f2679b', borda: '#cc497c', outfit: O('n-moletom-lilas') },
};

/** O objeto de cada cartão, num quadro de 64 × 64. */
function Objeto({ id }: { id: CrescerId }) {
  switch (id) {
    case 'missoes':
      return (
        <g transform="rotate(-6 32 34)">
          <rect x="11" y="9" width="42" height="52" rx="8" fill="#c98d5e" />
          <rect x="16" y="15" width="32" height="41" rx="4.5" fill="#fffdf7" />
          <path d="M23 6.5h18a4 4 0 0 1 4 4v5a3 3 0 0 1-3 3H22a3 3 0 0 1-3-3v-5a4 4 0 0 1 4-4Z" fill="#ffd25a" />
          <circle cx="32" cy="11.5" r="2.6" fill="#e2a52b" />
          {[25, 36, 47].map((y, i) => (
            <g key={y}>
              <rect x="20" y={y - 3.6} width="8" height="8" rx="2.6" fill={i < 2 ? '#5cc97c' : '#e4e0ee'} />
              {i < 2 && <path d={`M22 ${y + 0.4}l1.6 1.7 2.8-3.4`} fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />}
              <rect x="31" y={y - 1.2} width={i === 1 ? 10 : 13} height="3.2" rx="1.6" fill="#d8d2e6" />
            </g>
          ))}
        </g>
      );
    case 'rotinas':
      return (
        <g>
          <path d="M18 55l-5 6M46 55l5 6" stroke="#d64f7c" strokeWidth="5" strokeLinecap="round" />
          {/* os sininhos são orelhinhas caídas */}
          <path d="M23 13C14 7 4 14 4 25c0 8 3 12 7 11 5-1 6-13 12-23Z" fill="#b4693a" />
          <path d="M41 13c9-6 19 1 19 12 0 8-3 12-7 11-5-1-6-13-12-23Z" fill="#b4693a" />
          <circle cx="32" cy="37" r="23" fill="#ff7fa6" />
          <circle cx="32" cy="37" r="17.5" fill="#fffdf7" />
          <g fill="#d8d2e6">
            <circle cx="32" cy="23.5" r="1.6" />
            <circle cx="45.5" cy="37" r="1.6" />
            <circle cx="32" cy="50.5" r="1.6" />
            <circle cx="18.5" cy="37" r="1.6" />
          </g>
          <path d="M32 37V27.5M32 37l7 4.5" stroke="#5a4a7e" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="32" cy="37" r="2.8" fill="#ff7fa6" />
        </g>
      );
    case 'mexer':
      // um peso de academia em forma de osso
      return (
        <g transform="rotate(-10 32 36)">
          <path d="M15 34h34v9H15Z" fill="#fff3dc" />
          <g fill="#fff3dc">
            <circle cx="11" cy="31" r="8.6" />
            <circle cx="11" cy="46" r="8.6" />
            <circle cx="53" cy="31" r="8.6" />
            <circle cx="53" cy="46" r="8.6" />
          </g>
          <path d="M3.4 49.8a8.6 8.6 0 0 0 16-1.8c.2-1.8.3-3 .6-5h24c.3 2 .4 3.2.6 5a8.6 8.6 0 0 0 16 1.8 8.6 8.6 0 0 1-15.2 1.2c-1.4-2.6-1.8-4.6-3.4-4.6H22c-1.6 0-2 2-3.4 4.6A8.6 8.6 0 0 1 3.4 49.8Z" fill="#ecd3a8" />
          <rect x="24" y="31.5" width="16" height="14" rx="5" fill="#6a4bcf" />
          <path d="M28.5 34.5v8M32 34.5v8M35.5 34.5v8" stroke="#9c82ee" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      );
    case 'diario':
      return (
        <g transform="rotate(-6 32 34)">
          <rect x="12" y="9" width="42" height="51" rx="7" fill="#7a55d8" />
          <rect x="17" y="13" width="35" height="43" rx="4" fill="#fffdf7" />
          <rect x="10" y="7" width="40" height="50" rx="7" fill="#a98bf2" />
          <path d="M17 7h5v50h-5a7 7 0 0 1-7-7V14a7 7 0 0 1 7-7Z" fill="#8669d9" />
          <path d={heart(35.5, 32, 9)} fill="#ffd3e1" />
        </g>
      );
    case 'testes':
      return (
        <g>
          <path d="M42 45l13 13" stroke="#b4693a" strokeWidth="9" strokeLinecap="round" />
          <path d="M40 43l5 5" stroke="#ffd25a" strokeWidth="9" />
          <circle cx="27" cy="28" r="23" fill="#ffd25a" />
          <circle cx="27" cy="28" r="17.5" fill="#e6f5ff" />
          <path d={heart(27, 29.5, 10.5)} fill="#ff6f91" />
          <path d="M14.5 24c1.5-5 5-8 9.5-9" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
        </g>
      );
    case 'planejar':
      return (
        <g transform="rotate(-5 32 34)">
          <rect x="7" y="12" width="50" height="48" rx="9" fill="#fffdf7" />
          <path d="M16 12h32a9 9 0 0 1 9 9v6H7v-6a9 9 0 0 1 9-9Z" fill="#ff6f91" />
          <path d="M20 7v10M44 7v10" stroke="#8a4a2c" strokeWidth="4.6" strokeLinecap="round" />
          {[0, 1, 2, 3].map((c) =>
            [0, 1, 2].map((l) => {
              const marcado = c === 2 && l === 1;
              return marcado ? null : <rect key={`${c}${l}`} x={12.5 + c * 10.4} y={32 + l * 8.6} width="7.4" height="5.8" rx="2.2" fill={c + l < 3 ? '#9fdcb0' : '#e4e0ee'} />;
            }),
          )}
          <path d={heart(37, 43.8, 6.4)} fill="#ff6f91" />
        </g>
      );
    case 'evolucao':
      // os degraus vão crescendo até a estrela
      return (
        <g>
          <rect x="4" y="44" width="16" height="17" rx="4.5" fill="#ffd25a" />
          <rect x="23" y="33" width="16" height="28" rx="4.5" fill="#7bd389" />
          <rect x="42" y="22" width="16" height="39" rx="4.5" fill="#6fb7ff" />
          <g fill="#fff" opacity="0.45">
            <rect x="7" y="47" width="3" height="8" rx="1.5" />
            <rect x="26" y="36" width="3" height="12" rx="1.5" />
            <rect x="45" y="25" width="3" height="16" rx="1.5" />
          </g>
          <path d={star(50, 10.5, 9, 4.4)} fill="#ffd25a" stroke="#ffd25a" strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
  }
}

export const CrescerArte = memo(function CrescerArte({ id, fur }: { id: CrescerId; fur: string }) {
  return (
    <span className={`gm-art is-${id}`} aria-hidden="true">
      <Hamster idle={false} growth={1} fur={fur} outfit={CRESCER[id].outfit} size={84} mood="feliz" label="" />
      <svg className={`gm-obj is-${id}`} viewBox="0 0 64 64">
        <Objeto id={id} />
      </svg>
    </span>
  );
});
