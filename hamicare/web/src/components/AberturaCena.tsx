// O cenário da abertura: manhã no campo, em cores chapadas. Tudo é desenhado a partir do pé do Lumbi (0,0), então
// em qualquer celular ele pisa na estradinha. O sol vem da direita: o lado direito das copas é mais claro e as
// sombras caem para a esquerda. Fica parado, para o olho seguir o Lumbi.
const R = 900;

function Copa({ x, y, s = 1, c = ['#57a463', '#6bb872', '#86cb84'] }: { x: number; y: number; s?: number; c?: [string, string, string] | string[] }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="-10" cy="1" rx="24" ry="4" fill="#2f6b45" opacity="0.16" />
      <path d="M-4 0Q-2-18-4-34H4Q2-18 5 0Z" fill="#a8764f" />
      <path d="M0-92C18-92 29-78 28-64C38-56 34-34 18-32H-18C-35-33-38-56-28-64C-29-79-17-92 0-92Z" fill={c[0]} />
      <path d="M2-92C19-91 29-78 28-64C38-56 34-36 19-33C9-37 4-46 8-55C-3-61-6-79 2-92Z" fill={c[1]} />
      <path d="M12-84C20-81 24-74 24-67C17-66 11-74 12-84Z" fill={c[2]} />
    </g>
  );
}
function Pinheiro({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3" y="-12" width="6" height="12" fill="#8f6a4c" />
      <path d="M0-80Q3-80 5-76L23-15Q25-9 18-9H-18Q-25-9-23-15L-5-76Q-3-80 0-80Z" fill="#5a9f78" />
      <path d="M0-80Q3-80 5-76L23-15Q25-9 18-9H5Q-3-40 0-80Z" fill="#6fb189" />
    </g>
  );
}
function Nuvem({ x, y, s = 1, o = 1 }: { x: number; y: number; s?: number; o?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <path d="M-58 0C-74 0-76-22-58-25C-56-46-30-52-19-38C-8-58 26-54 28-31C44-38 60-26 55-12C66-10 65 0 55 0Z" fill="#ffffff" />
      <path d="M-58 0C-68 0-72-9-68-16C-48-8 34-6 57-11C65-9 64 0 55 0Z" fill="#dceffa" />
    </g>
  );
}
function Flor({ x, y, s = 1, c = '#ffffff', m = '#ffd257' }: { x: number; y: number; s?: number; c?: string; m?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0Q-1 9 1 19" fill="none" stroke="#4d9457" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M1 14Q8 13 10 7Q3 7 1 14Z" fill="#4d9457" />
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-5.4" rx="3.9" ry="5" fill={c} transform={`rotate(${a})`} />)}
      <circle r="3.2" fill={m} />
    </g>
  );
}
function Tufo({ x, y, s = 1, c = '#5fa964' }: { x: number; y: number; s?: number; c?: string }) {
  return <path d="M-16 0Q-15-12-20-19Q-9-15-7-6Q-7-19-1-28Q5-18 5-6Q9-15 19-18Q14-9 15 0Z" transform={`translate(${x} ${y}) scale(${s})`} fill={c} />;
}
/** A casinha dele, lá no morro: telhado quentinho, chaminé e a janela com cortina. */
function Casinha({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="-14" cy="1" rx="50" ry="5" fill="#2f6b45" opacity="0.16" />
      <rect x="16" y="-76" width="11" height="26" rx="2" fill="#c98f78" />
      <rect x="14" y="-79" width="15" height="6" rx="3" fill="#b57a66" />
      <path d="M-32-42H34V0H-32Z" fill="#fff3dc" />
      <path d="M-32-42H-10V0H-32Z" fill="#f3dfc0" />
      <path d="M-42-37Q-45-41-41-44L-4-70Q1-73 6-70L43-44Q47-41 44-37Q42-35 39-36H-38Q-41-35-42-37Z" fill="#e58a70" />
      <path d="M-42-37Q-45-41-41-44L-4-70Q-1-72 1-72L-14-36H-38Q-41-35-42-37Z" fill="#d4775f" />
      <path d="M-4 0V-17Q-4-27 6-27Q16-27 16-17V0Z" fill="#9b6a4a" />
      <circle cx="12" cy="-12" r="1.6" fill="#ffd257" />
      <rect x="-27" y="-29" width="14" height="14" rx="3" fill="#ffffff" />
      <rect x="-25" y="-27" width="10" height="10" rx="1.5" fill="#a5dbf2" />
      <circle cx="26" cy="-26" r="4.6" fill="#ffffff" />
      <circle cx="26" cy="-26" r="3" fill="#a5dbf2" />
    </g>
  );
}

export function AberturaCena() {
  return (
    <svg className="sp-cena" viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`} aria-hidden="true">
      <defs>
        <linearGradient id="spceu" x1="0" y1={-620} x2="0" y2={-190} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#86cdf3" />
          <stop offset="0.6" stopColor="#c4e8f8" />
          <stop offset="1" stopColor="#fdf3dd" />
        </linearGradient>
      </defs>
      <rect x={-R} y={-R} width={R * 2} height={R * 2} fill="url(#spceu)" />
      <circle cx="104" cy="-420" r="88" fill="#fff6cf" opacity="0.28" />
      <circle cx="104" cy="-420" r="62" fill="#fff6cf" opacity="0.42" />
      <circle cx="104" cy="-420" r="39" fill="#ffe89a" />
      <Nuvem x={42} y={-486} s={0.62} o={0.95} />
      <Nuvem x={158} y={-352} s={0.92} />
      <Nuvem x={-12} y={-322} s={0.5} o={0.85} />
      <Nuvem x={-330} y={-420} />
      <Nuvem x={400} y={-470} s={1.2} />
      <Nuvem x={620} y={-360} s={0.8} />
      <Nuvem x={-600} y={-350} s={1.1} />
      {/* serra lá longe e morros, cada um mais claro quanto mais distante */}
      <path d="M-900-190C-760-300-660-290-560-215C-470-300-340-310-240-216C-170-268-110-274-50-220C20-306 110-318 200-222C290-290 390-292 480-214C580-300 720-300 900-190V0H-900Z" fill="#b7dfe0" />
      <path d="M-900-150C-740-232-560-226-420-164C-280-226-130-224 0-168C120-226 270-236 420-164C580-226 760-226 900-150V40H-900Z" fill="#bfe3b4" />
      <Pinheiro x={-46} y={-181} s={0.42} />
      <Pinheiro x={-68} y={-188} s={0.55} />
      <Pinheiro x={-93} y={-192} s={0.46} />
      <Pinheiro x={262} y={-212} s={0.6} />
      <Pinheiro x={288} y={-210} s={0.46} />
      <Pinheiro x={-520} y={-190} s={0.6} />
      <Pinheiro x={560} y={-190} s={0.6} />
      <path d="M-900-70C-700-150-500-140-330-96C-200-66-60-84 40-120C130-150 260-152 380-110C560-60 740-90 900-120V60H-900Z" fill="#a3d68f" />
      <Copa x={78} y={-126} s={0.62} />
      <Casinha x={122} y={-138} s={0.86} />
      <Copa x={186} y={-138} s={0.78} />
      <Copa x={330} y={-118} />
      <Copa x={-420} y={-108} s={0.9} />
      <Copa x={620} y={-86} s={1.1} />
      {/* o gramado da frente e a estradinha onde ele anda */}
      <path d="M-900-52C-600-84-360-54-180-52C-20-50 120-66 300-52C520-38 720-62 900-50V90H-900Z" fill="#8ccb79" />
      <path d="M121-139C123-118 95-110 98-92C102-70 146-66 134-44C130-37 122-32 112-26H192C186-36 182-44 178-54C168-76 126-78 124-94C123-106 138-120 134-139Z" fill="#f3e3c2" />
      <path d="M-900-30C-500-38-200-26 0-30C240-35 520-24 900-31V38C560 30 260 42 0 37C-260 32-560 42-900 34Z" fill="#f3e3c2" />
      <path d="M-900 22C-560 30-260 20 0 25C260 30 560 18 900 24V38C560 30 260 42 0 37C-260 32-560 42-900 34Z" fill="#e6d0a6" />
      <g fill="#e6d0a6">
        <ellipse cx="-128" cy="-10" rx="17" ry="4.5" /><ellipse cx="88" cy="-14" rx="12" ry="3.6" /><ellipse cx="146" cy="6" rx="20" ry="5" />
        <ellipse cx="-66" cy="13" rx="13" ry="3.8" /><ellipse cx="-300" cy="2" rx="19" ry="5" /><ellipse cx="330" cy="-8" rx="17" ry="4.6" />
        <ellipse cx="-480" cy="-8" rx="15" ry="4" /><ellipse cx="520" cy="8" rx="19" ry="5" />
      </g>
      {/* a árvore grande, na beira da tela */}
      <ellipse cx="-206" cy="-38" rx="72" ry="8" fill="#2f6b45" opacity="0.18" />
      <path d="M-202-36C-188-60-184-120-186-200C-187-260-196-310-204-370H-136C-142-318-148-280-147-240C-140-276-122-312-104-352H-82C-98-300-138-236-143-172C-146-120-142-62-126-36Z" fill="#a8764f" />
      <path d="M-160-36C-168-120-168-250-170-370H-136C-142-318-148-280-147-240C-140-276-122-312-104-352H-82C-98-300-138-236-143-172C-146-120-142-62-126-36Z" fill="#bd8a60" />
      <path d="M-190-560C-140-566-104-536-100-500C-62-492-46-452-62-420C-40-388-60-344-98-338C-116-308-160-306-180-324C-220-300-290-316-300-356C-350-376-352-446-306-466C-306-520-250-566-190-560Z" fill="#4f9d60" />
      <path d="M-176-560C-134-560-104-534-100-500C-62-492-46-452-62-420C-40-388-60-344-98-338C-110-319-132-311-152-313C-124-340-130-372-150-386C-120-408-124-450-156-462C-140-496-150-534-176-560Z" fill="#66b46d" />
      <path d="M-118-516C-108-502-108-486-116-472C-136-484-136-506-118-516ZM-76-462C-62-446-62-428-72-414C-90-428-92-448-76-462ZM-82-384C-76-372-80-358-92-350C-104-362-100-378-82-384Z" fill="#86cb84" />
      <g fill="#ffb9c6">
        <circle cx="-134" cy="-424" r="6.5" /><circle cx="-92" cy="-404" r="6" /><circle cx="-172" cy="-352" r="6.5" /><circle cx="-168" cy="-496" r="6" /><circle cx="-116" cy="-366" r="5.5" />
      </g>
      {/* o gramado de perto, com as flores nos cantos */}
      <path d="M-900 44C-600 30-330 48-140 40C20 34 180 50 330 40C560 28 740 46 900 38V900H-900Z" fill="#74bb69" />
      <path d="M-900 128C-560 92-240 150 0 122C240 96 560 148 900 112V900H-900Z" fill="#66ae60" />
      <Tufo x={-160} y={50} s={0.8} /><Tufo x={66} y={48} s={0.62} /><Tufo x={174} y={52} s={0.86} />
      <Tufo x={-330} y={52} /><Tufo x={360} y={48} /><Tufo x={540} y={52} s={0.8} /><Tufo x={-560} y={48} s={0.9} />
      <Flor x={-126} y={68} s={0.9} c="#ffffff" /><Flor x={-96} y={86} s={0.7} c="#ffc4d3" /><Flor x={128} y={72} s={0.86} c="#ffd88a" m="#e8925c" />
      <Flor x={18} y={94} s={0.62} c="#ffffff" /><Flor x={290} y={80} c="#ffc4d3" /><Flor x={-290} y={84} c="#ffd88a" m="#e8925c" /><Flor x={470} y={76} c="#ffffff" />
      <g fill="#549c55">
        <path d="M-236 260C-240 190-226 150-196 126C-184 156-186 184-196 206C-178 178-154 164-128 164C-130 192-148 214-170 228C-146 220-120 224-102 240V420H-236Z" />
        <path d="M236 270C238 208 226 176 204 152C190 176 190 202 198 222C182 200 162 190 142 192C142 214 154 232 172 244C152 238 134 242 120 256V420H236Z" />
      </g>
      <Flor x={-160} y={158} s={1.8} c="#ffc4d3" /><Flor x={-198} y={196} s={1.5} c="#ffffff" /><Flor x={168} y={184} s={1.7} c="#ffffff" /><Flor x={196} y={150} s={1.3} c="#ffd88a" m="#e8925c" />
    </svg>
  );
}
