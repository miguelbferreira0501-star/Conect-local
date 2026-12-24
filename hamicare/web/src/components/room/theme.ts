// Acabamento de cada parede: lambri (meia-parede), rodapé, moldura do teto e a cortina da janela.
export interface WallTrim {
  /** Cor do lambri (meia-parede de baixo). null = parede inteira com o papel. */
  wainscot: string | null;
  /** Rodapé e friso. */
  trim: string;
  curtain: string;
  curtain2: string;
  /** Janela: clássica (retangular), arco (redonda em cima) ou vigia (redonda). */
  window: 'classica' | 'arco' | 'vigia';
}

const W = (wainscot: string | null, trim: string, curtain: string, curtain2: string, window: WallTrim['window'] = 'classica'): WallTrim => ({ wainscot, trim, curtain, curtain2, window });

export const WALL_TRIM: Record<string, WallTrim> = {
  'p-natal': W('#FFFFFF', '#5E9C7C', '#D9485A', '#FFF1E8'),
  'p-futebol': W('#FFFFFF', '#6C9FD6', '#4A7FC0', '#F2C14E'),
  'p-arraia': W('#FFF1D6', '#D9985A', '#E4574F', '#F2C14E'),
  'p-musica': W('#FFFFFF', '#A98FE0', '#8A6FD0', '#FFE3F7'),
  'p-jogos': W('#FFFFFF', '#A493EA', '#8FB8F0', '#F4A7BE'),
  'p-biblioteca': W('#6E4429', '#8A5A38', '#E3AC4A', '#FFF1D6'),
  'p-roca': W('#FFFFFF', '#8FC0B0', '#F0B48A', '#FFF6E4'),
  'p-festa': W('#FFFFFF', '#F7A9C4', '#8FCDEB', '#FFFFFF'),
  'p-plantas': W('#FFFFFF', '#D9A066', '#9CC49A', '#FFF6E4'),
  'p-rosinha': W('#FFFFFF', '#F2B8C8', '#F49BB0', '#FFF0F4', 'arco'),
  'p-azulzinho': W(null, '#9CC3DD', '#FFFFFF', '#FFFFFF'),
  'p-menta': W('#FFFFFF', '#8FD0A8', '#FF9FC2', '#FFE3EC', 'arco'),
  'p-creme': W('#FFFFFF', '#E9C7A6', '#FF9FC2', '#FFD6E4'),
  'p-listras': W('#FFFFFF', '#F4B6C8', '#FF86AC', '#FFE3EA', 'arco'),
  'p-bolinhas': W('#FFFFFF', '#9ED7BA', '#6FD8C0', '#E9FAF1'),
  'p-ceu': W(null, '#9CCBEB', '#FFFFFF', '#DDF0FF', 'arco'),
  'p-folhas': W('#F2FAF2', '#8FC9A0', '#7CC39A', '#E6F7E9'),
  'p-lavanda': W('#FFFFFF', '#C9B5F0', '#B399F0', '#EFE6FF', 'arco'),
  'p-cinza': W('#FFFFFF', '#C3C8D2', '#7FB8F0', '#E6F1FB'),
  'p-estrelas': W('#3A3F7A', '#5A5FA6', '#FFD34D', '#FFF0B3', 'vigia'),
  'p-xadrez': W('#FFFFFF', '#F4A9BC', '#FF6F91', '#FFE3EA'),
  'p-coracoes': W('#FFFFFF', '#F4A9BC', '#FF86AC', '#FFF0F4', 'arco'),
  'p-arco-iris': W('#FFFFFF', '#E9C7A6', '#A57CF0', '#FFE7C7', 'arco'),
  'p-tijolo': W(null, '#A8644A', '#F2C14E', '#FFF1C2'),
  'p-madeira': W(null, '#8E5E3C', '#E2547A', '#FFD6E0'),
  'p-praia': W(null, '#E8C98E', '#FFFFFF', '#BFE3FF', 'vigia'),
  'p-girassois': W('#FFFFFF', '#E8C35A', '#FFD34D', '#FFF7D6'),
  'p-galaxia': W('#2C2660', '#5A4FA6', '#B399F0', '#E6D2FF', 'vigia'),
  // Arenas
  'p-jardim': W('#FFFFFF', '#9ED08A', '#FF9FC2', '#FFF0F5', 'arco'),
  'p-vila': W('#FFFFFF', '#E58A5C', '#F0525F', '#FFF1D6'),
  'p-floresta': W('#EAF7E4', '#6DB97A', '#FFB347', '#FFF1D6', 'arco'),
  'p-tropical': W('#FFFFFF', '#E8C98E', '#FF8FB1', '#FFF0C2'),
  'p-chale': W('#FFFFFF', '#D46F62', '#D7263D', '#F7E3C8'),
  'p-cidade': W('#2E3654', '#5A6390', '#FF6FD8', '#FFE3F7'),
  'p-mar': W('#2F7FB8', '#1F5E8C', '#FFFFFF', '#BFE9F5', 'vigia'),
  'p-sonhos': W('#FFFFFF', '#E8B3E0', '#FFB3D9', '#FFF0FA', 'arco'),
  'p-castelo': W('#B9AFD0', '#8E83AE', '#B3263D', '#F6C445', 'arco'),
  'p-espaco': W('#2A2F66', '#5A5FA6', '#A57CF0', '#E6D2FF', 'vigia'),
  'p-celeste': W('#FFFFFF', '#F2C94C', '#FFF3C9', '#FFFFFF', 'arco'),
  'p-lua': W(null, '#A7AACB', '#A7AACB', '#D9DCEF', 'vigia'),
};

export const trimOf = (wallpaper: string) => WALL_TRIM[wallpaper] ?? WALL_TRIM['p-creme'];

/** Altura da parede (o resto é chão), em % da altura do cômodo. */
export const WALL_H = 60;
