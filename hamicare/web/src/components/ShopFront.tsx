// Fachada de cada lojinha: a arte do Lumbi de vendedor atrás do balcão (1200 x 700, quadro 360 x 210).
// Tocar nele faz um som e mostra uma fala. A roupa de cada loja (outfit) aparece nas portinhas da Loja.
import { useState } from 'react';
import { play, type SoundId } from '../lib/sound';
import { todayKey, useApp } from '../lib/store';
import { hashStr } from '../lib/util';
import type { Outfit } from '../types';
import vendinha from '../assets/lojas/vendinha.webp';
import roupas from '../assets/lojas/roupas.webp';
import casa from '../assets/lojas/casa.webp';
import comida from '../assets/lojas/comida.webp';
import baus from '../assets/lojas/baus.webp';

export type ShopId = 'vendinha' | 'roupas' | 'casa' | 'comida' | 'baus';

const ART: Record<ShopId, string> = { vendinha, roupas, casa, comida, baus };

const O = (chapeu: string | null, roupa: string, acessorio: string | null = null): Outfit => ({ chapeu, oculos: null, roupa, acessorio, efeito: null });

interface ShopLook {
  name: string;
  outfit: Outfit;
  /** Cor do toldo da arte: pinta a faixa atrás da barra do celular. */
  awning: string;
  sound: SoundId;
  lines: string[];
}

export const SHOPS: Record<ShopId, ShopLook> = {
  vendinha: {
    name: 'Vendinha do {pet}',
    outfit: O(null, 'avental-vendinha'),
    awning: '#E87493',
    sound: 'risada',
    lines: [
      'Oi! Separei a coleção do dia pra você dar uma olhadinha.',
      'A coleção do dia muda à meia-noite. Amanhã tem mais!',
      'Guardar lumis também é ótimo, viu? Sem pressa.',
      'Cuidar de si também merece um mimo de vez em quando.',
    ],
  },
  roupas: {
    name: 'Ateliê do {pet}',
    outfit: O('boina-lilas', 'avental-costura'),
    awning: '#CDA0F3',
    sound: 'vestir',
    lines: [
      'Tirei as medidas: tudo aqui serve certinho em você!',
      'Experimenta no provador antes de levar. É de graça!',
      'Costurei umas fantasias novas, olha só!',
      'Um look novo pra começar o dia sorrindo.',
    ],
  },
  casa: {
    name: 'Marcenaria do {pet}',
    outfit: O('capacete-obra', 'colete-obra'),
    awning: '#FEC852',
    sound: 'colocar',
    lines: [
      'Bora deixar a casinha ainda mais aconchegante?',
      'Toc, toc! Tô pregando uma prateleira nova.',
      'Dá pra ver o móvel na sua casa antes de comprar!',
      'Cada móvel sai da oficina lixadinho e cheiroso.',
    ],
  },
  comida: {
    name: 'Cozinha do {pet}',
    outfit: O('chef', 'dolma'),
    awning: '#FB696D',
    sound: 'cozinhar',
    lines: [
      'Comidinha fresquinha saindo agora!',
      'Hoje o cardápio tá caprichado.',
      'Lavou as patinhas? Então pode escolher!',
      'Uma comidinha deixa a barriguinha feliz.',
    ],
  },
  baus: {
    name: 'Porto dos Baús',
    outfit: O('pirata', 'casaco-capitao'),
    awning: '#2FABC6',
    sound: 'bau-treme',
    lines: [
      'Ahoy! Todo baú mostra as chances antes de abrir.',
      'Achei esse mapa na praia… será que tem tesouro?',
      'Peça repetida vira fragmento pra Oficina.',
      'Sem pressa, marujo: o baú grátis sempre volta.',
    ],
  },
};

/** Cores de cada lojinha (quadradinhos, botões e abas). */
export const SHOP_COLORS: Record<ShopId, { tile: string; edge: string; label: string; title: string }> = {
  vendinha: { tile: '#FF8A65', edge: '#DE6340', label: 'Vendinha', title: 'Vendinha' },
  roupas: { tile: '#F2679B', edge: '#CC497C', label: 'Roupas', title: 'Ateliê' },
  casa: { tile: '#17A8BF', edge: '#0E8497', label: 'Casa', title: 'Marcenaria' },
  comida: { tile: '#F68B3D', edge: '#D56A1E', label: 'Comida', title: 'Cozinha' },
  baus: { tile: '#8D6BEF', edge: '#6A4BCF', label: 'Baús', title: 'Porto dos Baús' },
};

/** Ícone de cada lojinha (quadro 40 x 40), para a placa, as abas e as portas. */
export function ShopIconShape({ id, c = '#7A4A2E' }: { id: ShopId; c?: string }) {
  switch (id) {
    case 'vendinha':
      return (
        <g>
          <path d="M14 15 Q14 6 20 6 Q26 6 26 15" stroke={c} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M9 14 H31 L33 35 H7 Z" fill={c} />
          <path d="M20 31 C14 27 15 21 20 24 C25 21 26 27 20 31 Z" fill="#FFFFFF" opacity="0.9" />
        </g>
      );
    case 'roupas':
      return (
        <g>
          <path d="M20 9 v-2 q0 -3 3 -3" stroke={c} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M7 15 L20 9 L33 15" stroke={c} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 13 H25 L24 20 L32 36 H8 L16 20 Z" fill={c} />
          <path d="M16 20 H24" stroke="#FFFFFF" strokeWidth="2" opacity="0.8" />
        </g>
      );
    case 'casa':
      return (
        <g>
          <path d="M5 21 L20 8 L35 21" stroke={c} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 19 V35 H31 V19 L20 10 Z" fill={c} />
          <path d="M17 35 V27 Q20 24 23 27 V35 Z" fill="#FFFFFF" opacity="0.9" />
        </g>
      );
    case 'comida':
      return (
        <g>
          <circle cx="20" cy="9" r="2.8" fill={c} />
          <path d="M6 29 A14 14 0 0 1 34 29 Z" fill={c} />
          <rect x="3" y="29" width="34" height="4" rx="2" fill={c} />
          <path d="M12 23 Q14 17 19 15" stroke="#FFFFFF" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.8" />
        </g>
      );
    case 'baus':
      return (
        <g>
          <path d="M6 17 Q6 8 20 8 Q34 8 34 17 Z" fill={c} />
          <rect x="6" y="17" width="28" height="17" rx="3" fill={c} />
          <path d="M6 20 H34" stroke="#FFFFFF" strokeWidth="2" opacity="0.7" />
          <rect x="17" y="16" width="6" height="8" rx="1.6" fill="#FFD34D" />
        </g>
      );
  }
}

export function ShopIcon({ id, size = 28, c }: { id: ShopId; size?: number; c?: string }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className="block">
      <ShopIconShape id={id} c={c} />
    </svg>
  );
}

/** O Lumbi de vendedor da loja, com o fundo e o balcão. Tocar nele faz ele balançar e falar outra coisa.
 *  `immersive`: versão da tela cheia da loja (placa redonda com o ícone e a fala só aparece ao tocar). */
export function ShopFront({ shop }: { shop: ShopId }) {
  const s = useApp();
  const look = SHOPS[shop];
  const pet = s.pet.name || 'Lumbi';
  const start = hashStr(`${s.seed}:${todayKey()}:${shop}`) % look.lines.length;
  const [taps, setTaps] = useState(0);
  const line = look.lines[(start + taps) % look.lines.length];
  return (
    <section className="shop-front" aria-label={look.name.replace('{pet}', pet)}>
      <div className="sf-scene">
        <img className="sf-art" src={ART[shop]} width={1200} height={700} alt="" draggable={false} />
        <button
          className="sf-keeper"
          data-sound="none"
          aria-label={`${pet}, vendedor da loja. Tocar para conversar`}
          onClick={() => {
            play(look.sound);
            setTaps((t) => t + 1);
          }}
        />
        {taps > 0 && (
          <p key={taps} className="sf-bubble" aria-live="polite">
            {line}
          </p>
        )}
      </div>
    </section>
  );
}
