// "Contar como foi o dia": quando a pessoa conclui as tarefas de hoje, um botão leva a conquista para fora do
// app (status do WhatsApp, stories), com o link do Lumbi marcado como ?ref=compartilhar. Lição do Finch: o
// público jovem posta rotina, e cada post é divulgação de graça. Nunca mostra peso, calorias, humor nem diário;
// não aparece para quem tem até 12 anos.
import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { ILUSTRA } from '../lib/ilustra';
import { useApp } from '../lib/store';
import { refLink, shareOut } from '../lib/shareOut';
import { isNativeApp } from '../lib/native';
import { toast } from './ui';

const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((ok, bad) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = bad;
    i.src = src;
  });

/** Cartão 1080×1350 (formato de post) com a arte do Lumbi e a conquista do dia. */
async function dayCard(done: number, pet: string): Promise<File | null> {
  try {
    const c = document.createElement('canvas');
    c.width = 1080;
    c.height = 1350;
    const g = c.getContext('2d')!;
    const bg = g.createLinearGradient(0, 0, 0, 1350);
    bg.addColorStop(0, '#FFF3E2');
    bg.addColorStop(1, '#FFE0C2');
    g.fillStyle = bg;
    g.fillRect(0, 0, 1080, 1350);
    const art = await loadImg(ILUSTRA.tarefasFeitas);
    const w = 760;
    const h = (art.height / art.width) * w;
    g.drawImage(art, (1080 - w) / 2, 150, w, Math.min(h, 760));
    g.textAlign = 'center';
    g.fillStyle = '#2B2240';
    g.font = '900 72px Nunito, sans-serif';
    g.fillText(done === 1 ? 'Fiz 1 tarefa de autocuidado' : `Fiz ${done} tarefas de autocuidado`, 540, 1020, 980);
    g.font = '800 52px Nunito, sans-serif';
    g.fillStyle = '#6B5E7B';
    g.fillText(`e o ${pet} ficou orgulhoso 🐶`, 540, 1100, 980);
    g.font = '900 44px Nunito, sans-serif';
    g.fillStyle = '#E8875A';
    g.fillText('Lumbi: Self-Care', 540, 1260);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'));
    return blob ? new File([blob], 'meu-dia-lumbi.png', { type: 'image/png' }) : null;
  } catch {
    return null;
  }
}

export function ShareDay({ done }: { done: number }) {
  const s = useApp();
  const [busy, setBusy] = useState(false);
  if (s.profile.ageGroup === 'ate12' || done < 1) return null;
  const pet = s.pet.name || 'Lumbi';
  const go = async () => {
    if (busy) return;
    setBusy(true);
    const text = `Hoje eu fiz ${done === 1 ? '1 tarefa' : `${done} tarefas`} de autocuidado e o ${pet}, meu cachorrinho virtual, ficou orgulhoso. Vem cuidar de você também:`;
    const file = isNativeApp() ? undefined : ((await dayCard(done, pet)) ?? undefined);
    const msg = await shareOut({ title: 'Meu dia no Lumbi', text, url: refLink('compartilhar'), file });
    if (msg) toast(msg);
    setBusy(false);
  };
  return (
    <button className="hc-share-day" onClick={go} disabled={busy} data-sound="none">
      <Share2 size={18} strokeWidth={2.8} /> Contar como foi meu dia
    </button>
  );
}
