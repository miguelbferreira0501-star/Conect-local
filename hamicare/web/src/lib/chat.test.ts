import { describe, expect, it } from 'vitest';
import { autoAskDue, factMemory, GET_TO_KNOW, nextQuestion, reactTo, reactToFact } from './chat';
import { dayDiff } from './util';
import type { State } from '../types';

const st = (talk?: State['talk']) => ({ talk, pet: { name: 'Lumbi' } }) as unknown as State;

describe('o Lumbi reage ao que a pessoa escreve', () => {
  it('dia bom deixa ele feliz', () => {
    expect(reactTo('Foi ótimo, consegui terminar tudo!').mood).toBe('risada');
    expect(reactTo('foi bom demais').mood).toBe('risada');
  });
  it('dia ruim recebe acolhimento', () => {
    expect(reactTo('Foi péssimo, estou muito cansada').mood).toBe('manha');
    expect(reactTo('não foi bom').mood).toBe('manha');
    expect(reactTo('nada bem hoje').mood).toBe('manha');
    expect(reactTo('Hoje foi bem difícil, briguei com minha mãe').mood).toBe('manha');
  });
  it('"também" e "obrigado" não são confundidos com bem/briga', () => {
    expect(reactTo('eu também').mood).toBe('feliz');
    expect(reactTo('obrigada lumbi').mood).toBe('feliz');
  });
  it('comenta o assunto (escola, amigos…) quando o dia foi bom', () => {
    expect(reactTo('foi legal, saí com meus amigos').text).toMatch(/Amigos/);
  });
  it('sinal de risco: acolhe e mostra o CVV 188', () => {
    const r = reactTo('às vezes eu quero morrer');
    expect(r.care).toBe(true);
    expect(r.text).toMatch(/188/);
    expect(reactToFact('sonho', 'quero me matar').care).toBe(true);
  });
  it('fala de si no feminino quando a Lumbi é menina', () => {
    expect(reactTo('quero morrer', 'menina').text).toMatch(/^Obrigada/);
    expect(reactTo('quero morrer', 'menino').text).toMatch(/^Obrigado/);
  });
});

describe('perguntas da conversa', () => {
  const today = '2026-12-11';
  it('primeiro a pergunta do dia; depois as de conhecer, sem repetir', () => {
    const night = new Date('2026-12-11T20:00:00');
    expect(nextQuestion(st(), today, night).id).toBe('dia:noite');
    const q = nextQuestion(st({ day: today, asked: ['dia:noite'] }), today, night);
    expect(GET_TO_KNOW.map((x) => x.id)).toContain(q.id);
  });
  it('não pergunta de novo uma coisa favorita que já sabe', () => {
    const facts = Object.fromEntries(['comida', 'musica', 'lugar', 'sonho', 'hobby', 'filme', 'cor'].map((k) => [k, { text: 'x', date: today }]));
    for (let i = 0; i < 20; i++) {
      const q = nextQuestion(st({ day: today, asked: ['dia:noite'], facts }), today, new Date('2026-12-11T20:00:00'), [String(i)]);
      expect(q.fact === undefined || q.fact === 'animal').toBe(true);
    }
  });
  it('"Como foi o seu dia?" abre sozinho só à noite e uma vez', () => {
    expect(autoAskDue(st(), today, new Date('2026-12-11T15:00:00'))).toBe(false);
    expect(autoAskDue(st(), today, new Date('2026-12-11T20:00:00'))).toBe(true);
    expect(autoAskDue(st({ day: today, asked: ['dia:noite'] }), today, new Date('2026-12-11T21:00:00'))).toBe(false);
  });
  it('lembra do que a pessoa contou alguns dias depois', () => {
    const s = st({ facts: { comida: { text: 'Pizza', date: '2026-12-05' } } });
    expect(factMemory(s, today, dayDiff)?.text).toMatch(/ama pizza/);
    expect(factMemory(st({ facts: { comida: { text: 'Pizza', date: '2026-12-10' } } }), today, dayDiff)).toBeNull();
  });
});
