// Por onde os Lumbis andam lá fora (coordenadas do desenho, 400×866). O chão livre é um "funil": perto da casa só a
// parte do caminho (à esquerda tem o lago) e, mais para a frente, a largura toda.
export interface Ponto {
  x: number;
  y: number;
  /** Para que lado ele olha: 1 = como no desenho, -1 = virado. */
  vira: 1 | -1;
  /** Duração da caminhada até aqui (ms). */
  t: number;
}

export const passeio = {
  /** Velocidade, em unidades do desenho por segundo. */
  veloz: 46,
  /** Duração de um passinho (ms). */
  passo: 420,
};

// `alto`: quanto conta a distância para cima e para baixo (menos de 1 = a plaquinha de um não cobre o de trás).
/** Quantos amigos cabem e a distância mínima entre dois Lumbis: em tela baixa, menos gente e mais juntinha (senão ninguém anda). */
export const lotacao = (fundo: number) => (fundo < 620 ? { amigos: 3, espaco: 80, alto: 1.15 } : fundo < 680 ? { amigos: 4, espaco: 84, alto: 1.1 } : { amigos: 4, espaco: 96, alto: 0.8 });

/** De que x até que x dá para pisar na altura y. */
export function largura(y: number, lado = 0): [number, number] {
  const esq = y < 560 ? 214 : y < 590 ? 214 - ((y - 560) / 30) * 156 : 58;
  return [Math.max(esq, lado + 58), Math.min(346, 400 - lado - 58)];
}

/** Lugares de partida: o primeiro (o seu Lumbi) no meio, os amigos em volta. */
export function vagas(fundo: number): { x: number; y: number }[] {
  const f = Math.max(588, fundo);
  const m = (u: number) => Math.round(Math.min(f, 540 + (f - 540) * u));
  return [
    { x: 196, y: m(0.72) },
    { x: 318, y: m(0.36) },
    { x: 84, y: m(0.9) },
    { x: 238, y: 512 },
    { x: 322, y: m(1) },
  ];
}

export function novoPonto(quem: string, todos: Record<string, Ponto>, o: { fundo: number; lado?: number }, sorte: () => number = Math.random): Ponto {
  const eu = todos[quem];
  const f = Math.max(588, o.fundo);
  const { espaco, alto } = lotacao(f);
  for (let i = 0; i < 14; i++) {
    const y = Math.round(500 + sorte() * (f - 500));
    const [a, b] = largura(y, o.lado);
    const x = Math.round(a + sorte() * (b - a));
    const d = Math.hypot(x - eu.x, y - eu.y);
    if (d < 40 || d > 190) continue;
    const livre = Object.entries(todos).every(([id, p]) => id === quem || Math.hypot(p.x - x, (p.y - y) * alto) > espaco);
    // sem atravessar o lago: o meio do caminho também precisa ser chão
    const [ma, mb] = largura((y + eu.y) / 2, o.lado);
    const mx = (x + eu.x) / 2;
    if (!livre || mx < ma || mx > mb) continue;
    return { x, y, vira: x === eu.x ? eu.vira : x > eu.x ? -1 : 1, t: Math.round((d / passeio.veloz) * 1000) };
  }
  return eu;
}
