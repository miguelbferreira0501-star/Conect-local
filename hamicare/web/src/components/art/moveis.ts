// Móveis pintados (arte nova feita com IA e recortada): cada arquivo em assets/moveis vira a ilustração do
// item com o mesmo id. Alguns itens antigos ganham a arte nova por um "apelido" (ALIAS).
const files = import.meta.glob('../../assets/moveis/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const BY_NAME: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) BY_NAME[path.split('/').pop()!.replace('.webp', '')] = url;

/** Itens que já existiam e agora usam um desenho novo com outro nome de arquivo. */
const ALIAS: Record<string, string> = {
  'k-relogio-madeira': 'relogio-cuco',
  'cama-estrelas': 'cama-foguete',
  'poltrona-moderna': 'sofa-moderno',
};

/** A imagem nova do item (pelo id, ou pela chave de arte "art:<id>"), se existir. */
export function paintedFor(item: { id: string; art?: string } | null | undefined): string | null {
  if (!item) return null;
  const key = ALIAS[item.id] ?? item.id;
  return BY_NAME[key] ?? (item.art?.startsWith('art:') ? (BY_NAME[item.art.slice(4)] ?? null) : null);
}

/** Onde as peças novas ficam quando a pessoa coloca na casa (o resto vai para o chão). */
export const PAINT_PLACE: Record<string, 'parede' | 'tapete'> = {
  'prateleira-cafe': 'parede',
  'prateleira-chocolate': 'parede',
  'bandeira-rock': 'parede',
  'relogio-cuco': 'parede',
  'tapete-neve': 'tapete',
  'tapete-tropical': 'tapete',
};
