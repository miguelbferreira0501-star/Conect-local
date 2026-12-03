// Partículas desenhadas num <canvas> a cada quadro, com física simples (gravidade, resistência do ar e
// vento). Confete de papel que gira em 3D (estreita e alarga, como papel de verdade virando), bolinhas,
// estrelinhas e serpentinas que enrolam no ar; chuva com respingos no chão.
// Nada de imagens: tudo é calculado na hora, então fica nítido em qualquer tela.

type Kind = 'papel' | 'bola' | 'estrela' | 'fita';
interface Bit {
  k: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number; // tamanho
  rot: number;
  vr: number;
  flip: number; // fase do giro 3D
  vf: number;
  sway: number; // fase do balanço lateral
  color: string;
  life: number;
  trail?: { x: number; y: number }[];
}

const COLORS = ['#FF6B8B', '#FFC93C', '#5BC0EB', '#7ED957', '#B388FF', '#FF9F43', '#FFFFFF', '#FF8FB1'];
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

function fit(canvas: HTMLCanvasElement) {
  const dpr = Math.min(2.5, window.devicePixelRatio || 1);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

/** Confete: `burst` solta uma explosão num ponto; `rain` deixa cair confete do alto por um tempo. */
export function confetti(canvas: HTMLCanvasElement) {
  const bits: Bit[] = [];
  let raf = 0;
  let last = performance.now();
  let rainUntil = 0;
  let rainAcc = 0;

  const make = (x: number, y: number, vx: number, vy: number): Bit => {
    const k: Kind = Math.random() < 0.12 ? 'fita' : Math.random() < 0.2 ? 'bola' : Math.random() < 0.12 ? 'estrela' : 'papel';
    return {
      k,
      x,
      y,
      vx,
      vy,
      r: k === 'fita' ? rnd(3, 4.5) : k === 'bola' ? rnd(3, 5) : rnd(5, 9),
      rot: rnd(0, Math.PI * 2),
      vr: rnd(-8, 8),
      flip: rnd(0, Math.PI * 2),
      vf: rnd(6, 14),
      sway: rnd(0, Math.PI * 2),
      color: pick(COLORS),
      life: 0,
      trail: k === 'fita' ? [] : undefined,
    };
  };

  const step = (now: number) => {
    const dt = Math.min(0.034, (now - last) / 1000);
    last = now;
    const { ctx, w, h } = fit(canvas);
    ctx.clearRect(0, 0, w, h);
    if (now < rainUntil) {
      rainAcc += dt * 22;
      while (rainAcc > 1) {
        rainAcc -= 1;
        bits.push(make(rnd(0, w), -20, rnd(-20, 20), rnd(40, 120)));
      }
    }
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.life += dt;
      // resistência do ar: papel freia muito (flutua), bolinha cai mais rápido
      const drag = b.k === 'bola' ? 1.6 : b.k === 'fita' ? 2.2 : 3.2;
      b.vx -= b.vx * drag * dt;
      b.vy -= b.vy * drag * dt;
      b.vy += (b.k === 'bola' ? 900 : 620) * dt;
      b.sway += dt * 3.2;
      b.x += (b.vx + Math.sin(b.sway) * (b.k === 'papel' ? 38 : 22)) * dt;
      b.y += b.vy * dt;
      b.rot += b.vr * dt;
      b.flip += b.vf * dt;
      if (b.trail) {
        b.trail.unshift({ x: b.x, y: b.y });
        if (b.trail.length > 9) b.trail.pop();
      }
      if (b.y > h + 40 || b.life > 9) {
        bits.splice(i, 1);
        continue;
      }
      const fade = Math.min(1, (9 - b.life) / 1.2);
      ctx.globalAlpha = fade;
      ctx.fillStyle = b.color;
      ctx.strokeStyle = b.color;
      if (b.k === 'fita' && b.trail && b.trail.length > 2) {
        // serpentina: segue o caminho e enrola (onda que anda pela fita)
        ctx.lineWidth = b.r;
        ctx.lineCap = 'round';
        ctx.beginPath();
        b.trail.forEach((p, j) => {
          const off = Math.sin(b.flip - j * 1.1) * 3.5;
          if (j === 0) ctx.moveTo(p.x + off, p.y);
          else ctx.lineTo(p.x + off, p.y);
        });
        ctx.stroke();
        continue;
      }
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      // giro 3D: a peça estreita e alarga, e escurece quando está "de lado"
      const sy = Math.cos(b.flip);
      ctx.scale(1, Math.abs(sy) < 0.08 ? 0.08 : sy);
      if (b.k === 'bola') {
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.k === 'estrela') {
        ctx.beginPath();
        for (let j = 0; j < 10; j++) {
          const a = (j * Math.PI) / 5 - Math.PI / 2;
          const rr = j % 2 ? b.r * 0.45 : b.r;
          ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(-b.r / 2, -b.r * 0.32, b.r, b.r * 0.64);
      }
      if (sy < 0) {
        ctx.globalAlpha = fade * 0.25;
        ctx.fillStyle = '#000';
        ctx.fillRect(-b.r / 2, -b.r * 0.32, b.r, b.r * 0.64);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    raf = bits.length || now < rainUntil ? requestAnimationFrame(step) : 0;
  };
  const kick = () => {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(step);
    }
  };

  return {
    /** Explosão: os pedacinhos saem para todos os lados, mais para cima. */
    burst(x: number, y: number, n = 150, power = 1) {
      for (let i = 0; i < n; i++) {
        const a = rnd(-Math.PI, 0) + rnd(-0.5, 0.5);
        const sp = rnd(260, 980) * power;
        bits.push(make(x + rnd(-10, 10), y + rnd(-10, 10), Math.cos(a) * sp, Math.sin(a) * sp - rnd(80, 260)));
      }
      kick();
    },
    /** Confete caindo do alto por `ms` milissegundos. */
    rain(ms: number) {
      rainUntil = performance.now() + ms;
      kick();
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      bits.length = 0;
    },
  };
}

/** Chuva: riscos inclinados pelo vento e respingos no chão. `setLevel` aumenta/diminui aos poucos. */
export function rain(canvas: HTMLCanvasElement, opts: { ground?: number; wind?: number } = {}) {
  type Drop = { x: number; y: number; v: number; len: number; z: number };
  type Splash = { x: number; y: number; t: number; z: number };
  const drops: Drop[] = [];
  const splashes: Splash[] = [];
  let level = 1;
  let target = 1;
  let raf = 0;
  let last = performance.now();
  const wind = opts.wind ?? -0.22;
  const step = (now: number) => {
    const dt = Math.min(0.034, (now - last) / 1000);
    last = now;
    const { ctx, w, h } = fit(canvas);
    ctx.clearRect(0, 0, w, h);
    level += (target - level) * Math.min(1, dt * 1.2);
    const ground = h * (opts.ground ?? 0.8);
    const want = Math.round(140 * level * (w / 390));
    while (drops.length < want) drops.push({ x: rnd(-60, w + 60), y: rnd(-h, 0), v: rnd(900, 1300), len: rnd(14, 26), z: rnd(0.4, 1) });
    if (drops.length > want) drops.length = want;
    ctx.lineCap = 'round';
    for (const d of drops) {
      d.y += d.v * d.z * dt;
      d.x += d.v * d.z * wind * dt;
      const floor = ground + (d.z - 0.7) * 120; // gotas "mais perto" batem mais embaixo
      if (d.y > floor) {
        if (Math.random() < 0.55) splashes.push({ x: d.x, y: floor, t: 0, z: d.z });
        d.y = rnd(-80, -10);
        d.x = rnd(-60, w + 60);
      }
      ctx.strokeStyle = `rgba(185, 200, 255, ${0.18 + d.z * 0.32})`;
      ctx.lineWidth = 0.8 + d.z * 1.1;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - d.len * d.z * wind, d.y - d.len * d.z);
      ctx.stroke();
    }
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.t += dt;
      if (s.t > 0.32) {
        splashes.splice(i, 1);
        continue;
      }
      const k = s.t / 0.32;
      ctx.strokeStyle = `rgba(200, 212, 255, ${(1 - k) * 0.5 * s.z})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, 2 + k * 9 * s.z, 0.8 + k * 2.4 * s.z, 0, 0, Math.PI * 2);
      ctx.stroke();
      // duas gotinhas pulando
      ctx.fillStyle = `rgba(200, 212, 255, ${(1 - k) * 0.6 * s.z})`;
      const hop = Math.sin(k * Math.PI) * 7 * s.z;
      ctx.fillRect(s.x - 4 - k * 5, s.y - hop, 1.4, 1.4);
      ctx.fillRect(s.x + 3 + k * 5, s.y - hop * 0.8, 1.4, 1.4);
    }
    raf = level > 0.01 || target > 0 ? requestAnimationFrame(step) : 0;
  };
  raf = requestAnimationFrame(step);
  return {
    setLevel(v: number) {
      target = v;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}
