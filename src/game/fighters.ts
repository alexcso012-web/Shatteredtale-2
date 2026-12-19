// Sprites de batalha 24x32 (metade esquerda espelhada) com rostos e poses desenhados por estado.
type Who = 'blue' | 'zack' | 'undyne' | 'toriel' | 'flowey' | 'alphys' | 'mettaton' | 'asgore' | 'asriel';
export type Face = 'neutral' | 'serious' | 'angry' | 'surprised' | 'tired' | 'happy' | 'sad';
const C: Record<string, string> = {
  s: '#f4c48a', S: '#d08a58', h: '#1e1b2e', H: '#453d74', i: '#e8a0b0', j: '#4f74b8', J: '#2f4a7c', w: '#ffffff', W: '#c8cede',
  l: '#2a2c3c', L: '#454961', b: '#3a2618', B: '#76502f', a: '#cdd6e4', A: '#7d89a3', g: '#e8c255', r: '#e8413a', R: '#96202a',
  u: '#4fb4dc', U: '#2a719f', f: '#e0362f', F: '#ff8a4a', q: '#f7f3ee', Q: '#cfc6d6', p: '#6a3fa0', P: '#3f2368', y: '#ffd42a', Y: '#e09a12', G: '#24702f', e: '#3fae4a', o: '#ff4fa8', d: '#191724', T: '#f2d24e', t: '#c99a2a', c: '#f2b632', Z: '#3f8f5a', m: '#566284', M: '#2f3955', n: '#9aa8c8', k: '#d8d8e4',
};
const ART: Record<Who, string[]> = {
  blue: `...h........ ...hh....... ...hih...... ...hiih..... ...hiHhhhhhh ..hhHHHHhhhh ..hhHHhhhHHh .hhhhhhhhhhh .hhhhsshhhss .hhsssssssss ..hsssssssss ...sssssssss ...Ssssssssss ....Ssssssss .....SSsssss .......Sssss ....JJJjSSss ...JjjjJjSSs ..JjjjjjJwJj .JjjjjjjjwJj .JjJjjjjjwJj .JjJjjjjjjjj .JjJjJJJJJJj .JjJjJjjjjjj .sSJjJJJJJJJ .ss.JJJJJJJJ .....llllLLl .....llllL.. .....llll... .....llll... ....kkkkk... ...wkkkkk...`.split(' '),
  zack: `............ ........bbbb ......bbBBBB ....bbBBBBbb ...bBBBbbbbb ...bBbbbbbbb ..bbbbbbbbbb ..bbbbbsbbbs ..bbbsssssss ..bbssssssss ..bsssssssss ...sssssssss ...Ssssssssss ....Ssssssss .....SSsssss ...rrrrrrrrr ..rrrrRRrrrr .aAArrrrRRrr aaaaAArrrrrr aaWaAaaaRRrg AaaaAaaaaagG .AAAAaaaaaag .aaAAaaaaaaa .aa.AAAAAAAA .sS.AggggggG .ss.aaaaaaaa .....llllLLl .....llllL.. .....llll... .....aaaa... ....AaaaaA.. ...AAAAAAA..`.split(' '),
  undyne: `............ .......fffff .....ffFFFFF ....fFFFffff ...fFFffffff ..ffffffffff ..fffffuufff ..ffffuuuuuu .fffuuuuuuuu .ffuuuuuuuuu .ff.uuuuuuuu fff.uuuuuuuu fff.Uuuuuuuu ff...Uuuuuuu f.....UUuuuu .......Uuuuu ..nnnmmmUuuu .nnnnnmmmmmm nnWnnMmmnnmm nnnnMMmmmnnn .nnMMmmmmmmn .uu.Mmmmmmmm .uu.MMMMMMMM .uu.MnnnnnnM .UU.MmmmmmmM .....mmmmmmm .....llllLLl .....llllL.. .....llll... .....mmmm... ....nmmmmn.. ...MMMMMMM..`.split(' '),
  toriel: `............ ......nn.... .....nn..... .....nnnqqq. ......qqqqqq .....qqqqqqq ....Qqqqqqqq ...QQqqqqqqq ...QQqqqqqqq ...QQqqqqqqq ...QQqqqqqqq ....QQqqqqqq .....QQqqqqq ......Qqqqqq .......Qqqqq ...pppppqqqq ..pppppppwww .ppppppppwgw .ppPpppppwgg ppPPpppppwgw qPPppppppwgw qPPpppppppww .PPppppppppw ..Pppppppppp ..Pppppppppp .pPPpppppppp .pPPpppppppp .pPPPppppppp .PPPPPpppppp PPPPPPPPPPPP .....qqqq... ....qqqqq...`.split(' '),
  flowey: `............ .........yyy ....yy...yyy ...yyyy.yyyy ...yyyyyYYYY ....yyYqqqqq ..yyyYqqqqqq .yyyYqqqqqqq .yyyYqqqqqqq .yYYqqqqqqqq ..yyYqqqqqqq .yyyYqqqqqqq .yyyyYqqqqqq ..yyy.Yqqqqq ....yyyYYqqq ...yyyyyYYYY ...yyy..yyyy .........yye ..........ee ...eee....ee ..eeeee...ee .eeGGeee..ee .eGGGGeee.ee ...GGGGeeeee ......GGeeee ..........ee ..........eG ..........eG .........eeG ........eeGG ............ ............`.split(' '),
  alphys: `............ ............ .........TTT .....t..TTTT .....tt.TTTT ......tTTTTT ....tTTTTTTT ...TTTTTTTTT ...TTTTTTTTT ..TTTTTTTTTT ..TTTTTTTTTT ..TTTTTTTTTT ..tTTTTTTTTT ...tTTTTTTTT ....ttTTTTTT .....wwwttTT ....wwwwWfff ...wwwwwWfff ..wwwwwwWfff ..wWwwwwWwff .TwWwwwwWwwf .TTWwwwwWwww ...WwwwwWwww ...Wwwwwwwww ...Wwwwwwwww ..Wwwwwwwwww ..Wwwwwwwwww ..WWWWWWWWWW .......TT... .......TT... .....TTTT... ............`.split(' '),
  mettaton: `............ ......dddddd ....dddddddd ...ddddddddd ..dddddddddd ..ddddqqqqqq ..dddqqqqqqq ..ddqqqqqqqq ..ddqqqqqqqq ..ddqqqqqqqq ..ddqqqqqqqq ..d.qqqqqqqq ....qqqqqqqq .....Qqqqqqq ......QQqqqq ..........nn oooo..dddnnn ooooooddnnyy .ooooodnnyyy .dd.oodnnyyy .dd...ddnnyy .nn....ddnnn .nn.....dddd .nn....ooooo ......dddddd .....ddd.... .....dd..... ....ddd..... ....dd...... ...ooo...... ..oooo...... ..oo........`.split(' '),
  asgore: `..n......... .nn......... .nn......g.g .nnn....gggg ..nnn.cccccc ...nnccccccc ....ccssssss ...cccssssss ..ccccssssss ..cccsssssss ..cccsssssss ..ccccssssss ...cccccssss ..cccccccccc ..Aaccccccca AAaaaccccccc AaaaaaAccccc AaaaaPPAAccc .aaaPPPPPAAg .aaPpPPPPPgg .ssPppPPPPPg .ssPppPPPPPP ..PppPPPPPPP ..PpppPPPPPP .PPpppPPPPPP .PPppppPPPPP PPPppppPPPPP PPPpppppPPPP PPPPPPPPPPPP ....AAAAA... ...AAAAAA... ............`.split(' '),
  asriel: `............ ............ ............ ........qqqq ......qqqqqq .....qqqqqqq ....qqqqqqqq ...Qqqqqqqqq ..QQqqqqqqqq .QQ.qqqqqqqq .QQ.qqqqqqqq QQ..qqqqqqqq QQ..Qqqqqqqq .....Qqqqqqq ......QQqqqq ........Qqqq .....ZZZZqqq ....ZZZZZZZZ ...ZZZZZZZZZ ...yyyyyyyyy ...ZZZZZZZZZ ...yyyyyyyyy ..qqZZZZZZZZ ..qqZZZZZZZZ .....ZZZZZZZ .....llllLLl .....llllL.. .....llll... .....llll... ....qqqqq... ...qqqqqq... ............`.split(' '),
};

const rows = (who: Who) => ART[who].map((half) => { const h = half.slice(0, 12); return [...h, ...[...h].reverse()]; });
type Ctx = CanvasRenderingContext2D;

function paint(ctx: Ctx, who: Who, left: number, top: number, s: number, x0: number, x1: number, y1: number, pal: Record<string, string> = C) {
  const g = rows(who);
  const on = (x: number, y: number) => !!pal[g[y]?.[x] ?? '.'];
  for (let y = 0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const color = on(x, y) ? pal[g[y][x]] : on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1) ? '#0d0812' : '';
      if (color) { ctx.fillStyle = color; ctx.fillRect(left + (x - x0) * s, top + y * s, s, s); }
    }
}

/** (col, linha) na grade 24x32. */
function face(ctx: Ctx, who: Who, f: Face, left: number, top: number, s: number) {
  const r = (x: number, y: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(left + x * s, top + y * s, w * s, h * s); };
  const eyes = who === 'undyne' ? [7] : [7, 14];
  const ink = '#1a0f18';
  for (const x of eyes) {
    const inner = x < 12 ? 1 : -1;
    if (f === 'happy') { r(x, 10, 1, 1, ink); r(x + 1, 9, 1, 1, ink); r(x + 2, 10, 1, 1, ink); continue; }
    if (f === 'tired') { r(x, 10, 3, 1, ink); r(x, 12, 3, 1, '#b57a70'); continue; }
    const tall = f === 'surprised' ? 3 : 2;
    r(x, 9, 3, tall, '#ffffff');
    r(x + 1, f === 'surprised' ? 10 : 9, 1, f === 'surprised' ? 1 : 2, who === 'blue' && f === 'angry' ? '#5ff0ff' : who === 'undyne' ? '#ffd21f' : ink);
    if (f === 'angry' || f === 'serious') { // sobrancelhas inclinadas para o centro
      r(x + (inner > 0 ? 0 : 1), f === 'angry' ? 7 : 8, 2, 1, ink);
      r(x + (inner > 0 ? 2 : 0), 8, 1, 1, ink);
    } else r(x, f === 'surprised' ? 7 : 8, 3, 1, ink);
  }
  if (who === 'alphys') for (const x of [6, 13]) { r(x, 8, 5, 1, ink); r(x, 11, 5, 1, ink); r(x, 8, 1, 4, ink); r(x + 4, 8, 1, 4, ink); r(11, 9, 2, 1, ink); }
  if (who === 'mettaton') { r(5, 6, 6, 7, '#191724'); r(15, 9, 1, 2, '#ff4fa8'); r(9, 13, 6, 1, '#ff4fa8'); }
  if (f === 'sad') for (const x of eyes) { r(x < 12 ? x + 2 : x, 7, 1, 1, ink); r(x + 1, 8, 1, 1, ink); }
  if (who === 'undyne') { r(14, 8, 4, 4, '#141019'); r(13, 7, 2, 1, '#141019'); r(18, 11, 2, 1, '#141019'); }
  if (f === 'happy') { r(9, 12, 6, 2, ink); r(10, 12, 4, 1, '#ffffff'); }
  else if (f === 'surprised') r(11, 12, 2, 2, ink);
  else if (f === 'angry') { r(9, 12, 6, 2, ink); for (let x = 9; x < 15; x += 2) r(x, 12, 1, 1, '#ffffff'); }
  else if (f === 'sad') { r(10, 12, 4, 1, ink); r(9, 13, 1, 1, ink); r(14, 13, 1, 1, ink); }
  else r(10, 13, f === 'tired' ? 3 : 4, 1, ink);
}

export function drawFighter(ctx: Ctx, enemyId: string, cx: number, cy: number, time: number, hurt: boolean, spareable: boolean, mood: string): boolean {
  const who = ({ blue_boss: 'blue', zack_boss: 'zack', undyne_boss: 'undyne', toriel_boss: 'toriel', flowey_tutorial: 'flowey',
    mettaton_boss: 'mettaton', mettaton_neo: 'mettaton', asgore_boss: 'asgore', asriel_boss: 'asriel' } as Record<string, Who>)[enemyId];
  if (who === 'asriel' && mood === 'god') return false; // a forma divina original é preservada
  if (!who) return false;
  const isNeo = enemyId === 'mettaton_neo';
  const undying = mood.startsWith('undying');
  const attacking = mood === 'attacking' || mood === 'undying_attack';
  const f: Face = isNeo ? 'serious' : undying ? 'angry' : hurt ? 'surprised' : mood === 'angry' || mood === 'wicked' ? 'angry' : attacking ? 'serious'
    : mood === 'tired' ? 'tired' : spareable || mood === 'blush' ? (who === 'blue' ? 'tired' : 'happy') : 'neutral';
  const left = Math.round(cx) - 24;
  const top = Math.round(cy) - 32 + (attacking ? -2 : Math.sin(time * 2) > 0 ? 0 : 1);
  const r = (x: number, y: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  if (isNeo) {
    // Silhueta Mettaton NEO: asas metálicas largas, aura vermelha contida e canhão no braço direito.
    const wingY = Math.round(Math.sin(time * 3) * 1.5);
    ctx.fillStyle = `rgba(255,56,96,${0.12 + 0.06 * Math.sin(time * 5)})`;
    ctx.fillRect(left - 24, top - 8, 96, 74);
    // Asa esquerda
    r(-22, 6 + wingY, 22, 4, '#0d0812'); r(-20, 7 + wingY, 18, 2, '#d93860');
    r(-18, 11 + wingY, 18, 6, '#0d0812'); r(-16, 12 + wingY, 15, 4, '#242033');
    r(-12, 17 + wingY, 14, 7, '#0d0812'); r(-10, 18 + wingY, 11, 5, '#3b1c2e');
    r(-6, 24 + wingY, 8, 6, '#242033');
    // Asa direita
    r(48, 6 + wingY, 22, 4, '#0d0812'); r(50, 7 + wingY, 18, 2, '#d93860');
    r(48, 11 + wingY, 18, 6, '#0d0812'); r(49, 12 + wingY, 15, 4, '#242033');
    r(46, 17 + wingY, 14, 7, '#0d0812'); r(47, 18 + wingY, 11, 5, '#3b1c2e');
    r(46, 24 + wingY, 8, 6, '#242033');
    const neoPal = { ...C, o: '#ff2e63', d: '#12101a', n: '#484d68', q: '#e6e8f4', y: '#ff2e63', Y: '#7a1230' };
    paint(ctx, 'mettaton', left, top, 2, 0, 24, 32, neoPal);
    face(ctx, 'mettaton', 'serious', left, top, 2);
    // Visor brilhante e canhão de braço
    r(29, 18, 6, 4, '#ff2e63'); r(30, 19, 3, 2, '#ffffff');
    r(18, 30, 12, 8, '#12101a'); r(20, 32, 8, 4, Math.sin(time * 7) > 0 ? '#ff2e63' : '#ffe44d');
    r(-10, 28, 13, 8, '#12101a'); r(-9, 29, 11, 6, '#484d68'); r(-12, 30, 3, 4, '#ff2e63');
    return true;
  }
  if (who === 'blue') { // cauda e orelhas de lobo animadas, sempre com brilho de meia-alma
    const wag = Math.round(Math.sin(time * 3.5) * 2);
    r(36, 44 + wag, 14, 10, '#0d0812'); r(37, 45 + wag, 12, 8, '#2b2745');
    r(44, 36 + wag, 12, 13, '#0d0812'); r(45, 37 + wag, 10, 11, '#453d74');
    r(48, 31 + wag, 7, 8, '#d8d8e4');
  }
  if (undying) { // aura dourada pulsante atrás do corpo
    ctx.fillStyle = `rgba(255,210,58,${0.18 + 0.1 * Math.sin(time * 8)})`;
    ctx.fillRect(left - 6, top - 4, 60, 70);
    for (let k = 0; k < 10; k++) { ctx.fillStyle = '#ffd23a'; ctx.fillRect(left + ((k * 11 + time * 20) % 48), top + 66 - ((time * 40 + k * 17) % 72), 2, 2); }
  }
  if (who === 'mettaton' && mood === 'limbs_off') {
    // Mettaton EX sem braços/pernas: núcleo de coração brilhante + faíscas nos encaixes!
    ctx.fillStyle = `rgba(255,79,168,${0.22 + 0.12 * Math.sin(time * 9)})`;
    ctx.fillRect(left - 4, top - 4, 56, 56);
    paint(ctx, who, left, top, 2, 4, 20, 22, C);
    face(ctx, who, attacking ? 'serious' : 'surprised', left, top, 2);
    const pulse = Math.sin(time * 10) > 0;
    r(18, 28, 12, 10, '#191724');
    r(20, 30, 8, 6, pulse ? '#ff4fa8' : '#ffe44d');
    r(4, 22, 5, 5, '#474354'); r(39, 22, 5, 5, '#474354');
    r(14, 42, 5, 5, '#474354'); r(29, 42, 5, 5, '#474354');
    if (pulse) { r(2, 20, 2, 2, '#ffe44d'); r(42, 24, 2, 2, '#ffe44d'); r(16, 46, 2, 2, '#5cf2ff'); r(32, 46, 2, 2, '#ffe44d'); }
    return true;
  }
  paint(ctx, who, left, top, 2, 0, 24, 32, undying ? { ...C, n: '#ffd34a', m: '#c78a1c', M: '#7a4b10', W: '#fff2a0', f: '#fff2a0', F: '#ffd23a' } : C);
  face(ctx, who, f, left, top, 2);
  if (who === 'blue') {
    // Olho esquerdo escuro tipo Sans + olho direito brilhando ciano/dourado da meia-alma
    r(14, 18, 6, 5, '#0d0812');
    r(28, 18, 6, 5, '#0d0812');
    if (attacking || mood === 'angry') {
      r(29, 19, 4, 3, Math.floor(time * 8) % 2 === 0 ? '#5cf2ff' : '#ffe44d');
      r(30, 20, 2, 1, '#ffffff');
    } else if (mood !== 'tired') {
      r(16, 19, 2, 2, '#d8e9ff');
      r(30, 19, 2, 2, '#5cf2ff');
    }
  }
  if (who === 'mettaton') {
    // Holofotes dinâmicos glamourosos, dança sutil e núcleo de coração pulsante no peito!
    const beat = Math.sin(time * 6) > 0;
    const sweep = Math.round(Math.sin(time * 3.1) * 14);
    ctx.fillStyle = spareable ? 'rgba(255,228,77,0.18)' : 'rgba(255,102,178,0.17)';
    ctx.beginPath();
    ctx.moveTo(left + 24 + sweep, top - 28);
    ctx.lineTo(left - 8, top + 68);
    ctx.lineTo(left + 56, top + 68);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(92,242,255,0.10)';
    ctx.beginPath();
    ctx.moveTo(left + 24 - sweep, top - 28);
    ctx.lineTo(left - 14, top + 68);
    ctx.lineTo(left + 62, top + 68);
    ctx.closePath();
    ctx.fill();
    r(20, 32, 8, 6, beat ? '#ff4fa8' : '#ff99cc');
    r(22, 34, 4, 2, spareable ? '#ffe44d' : '#ffffff');
    // Estrelinhas flutuantes no palco
    for (let s = 0; s < 4; s++) {
      const sx = -8 + ((s * 19 + Math.floor(time * 12)) % 64);
      const sy = 6 + ((s * 13 + Math.floor(time * 8)) % 44);
      r(sx, sy, 2, 2, s % 2 === 0 ? '#ffe44d' : '#ff99dd');
    }
  }
  if (who === 'zack') {
    // Lenço vermelho tremulando + aura de determinação azul/laranja
    const flutter = Math.round(Math.sin(time * 7) * 2);
    r(46, 30 + flutter, 10, 4, '#e84338');
    r(52, 34 + flutter, 6, 4, '#c42e25');
    if (spareable) {
      ctx.fillStyle = 'rgba(255,228,77,0.14)';
      ctx.fillRect(left, top + 2, 48, 62);
    }
  }
  if (who === 'flowey' && mood === 'hesitant') {
    // Reflexo sutil do conflito interno Asriel/Flowey
    ctx.fillStyle = 'rgba(255,228,77,0.22)';
    ctx.fillRect(left + 6, top + 6, 36, 30);
  }
  if (who === 'undyne' && mood === 'blush') {
    r(12, 22, 6, 3, '#ff7b9c');
    r(30, 22, 6, 3, '#ff7b9c');
  }
  if (who === 'toriel' && (mood === 'sad' || mood === 'tired')) {
    ctx.fillStyle = 'rgba(130, 90, 190, 0.14)';
    ctx.fillRect(left + 2, top + 4, 44, 58);
  }
  if (who === 'asgore' && spareable) {
    ctx.fillStyle = 'rgba(255, 228, 77, 0.14)';
    ctx.fillRect(left + 2, top - 2, 44, 66);
  }
  if (attacking) {
    const pulse = 2 + Math.round(Math.abs(Math.sin(time * 9)) * 2);
    if (who === 'blue') { // alma e espada mágica
      r(-8, 26, 8, 8, '#5ff0ff'); r(-6, 28, 4, 4, '#ffffff'); r(-6, 4, 4, 22, '#bff8ff'); r(-10, 24, 12, 3, '#5ff0ff'); r(-9 - pulse, 30, 2, 2, '#5ff0ff');
    } else if (who === 'zack') { // osso erguido, alternando azul e laranja
      const c = Math.floor(time * 2) % 2 ? '#38b6ff' : '#ffa52a';
      r(-4, 2, 5, 40, c); r(-7, 0, 11, 5, c); r(-7, 40, 11, 5, c); r(-4, 38, 10, 7, '#cdd6e4');
    } else if (who === 'toriel' || who === 'asriel' || who === 'flowey') { // chamas ou pétalas mágicas
      const c = who === 'flowey' ? '#ffffff' : who === 'toriel' ? '#ff8a3a' : '#7ae0ff';
      for (const side of [-8, 50]) { r(side, 30 - pulse, 7, 8, c); r(side + 2, 26 - pulse * 2, 3, 5, '#fff2a0'); }
    } else if (who === 'asgore') { // tridente
      r(-6, -2, 3, 66, '#ff5a3a'); r(-12, -6, 3, 14, '#ff5a3a'); r(0, -6, 3, 14, '#ff5a3a'); r(-12, 8, 15, 3, '#ffd83d');
    } else if (who === 'mettaton') { // holofotes + laser lateral glam
      for (const side of [-10, 52]) { r(side, 4 + pulse * 2, 6, 6, '#ffe04a'); r(side + 2, 2 + pulse * 2, 2, 10, '#ffffff'); }
      r(-16, 26 - pulse, 10, 3, '#ff4fa8'); r(54, 26 + pulse, 10, 3, '#5cf2ff');
    } else if (who === 'undyne') { // lança pronta para o lançamento
      r(-6, -2, 3, 66, undying ? '#ffd23a' : '#38e0ff'); r(-8, -6, 7, 6, '#ffffff'); r(-7, -10, 5, 4, undying ? '#ffd23a' : '#38e0ff'); r(-6, 34, 12, 8, '#4fb4dc'); r(-6 - pulse, -6, 2, 2, '#38e0ff'); r(-1 + pulse, -8, 2, 2, '#38e0ff');
    }
  }
  return true;
}

export function drawFighterPortrait(ctx: Ctx, portrait: string, x: number, y: number): boolean {
  const who = portrait.split('_')[0] as Who;
  if (!ART[who] || portrait === 'mettaton_box' || portrait === 'asriel_god' || portrait.startsWith('toriel_home')) return false;
  const faces: Record<string, Face> = {
    serious: 'serious', determined: 'serious', fierce: 'angry', anxious: 'surprised', shocked: 'surprised', flustered: 'surprised',
    blush: 'happy', happy: 'happy', warm: 'happy', excited: 'happy', sad: 'sad', worried: 'sad', hesitant: 'sad', nervous: 'surprised', shy: 'tired', wicked: 'angry', smug: 'happy', proud: 'happy', smirk: 'happy', calm: 'tired', empathetic: 'tired', confident: 'happy',
  };
  const gold = portrait.endsWith('_undying');
  paint(ctx, who, x + 1, y, 2, 3, 21, 19, gold ? { ...C, n: '#ffd34a', m: '#c78a1c', M: '#7a4b10', f: '#fff2a0', F: '#ffd23a' } : C);
  face(ctx, who, gold ? 'angry' : faces[portrait.split('_')[1] ?? ''] ?? 'neutral', x - 5, y, 2);
  if (who === 'asriel') { ctx.fillStyle = '#cfc6d6'; ctx.fillRect(x + 1, y + 14, 4, 14); ctx.fillRect(x + 33, y + 14, 4, 14); }
  if (/blush|flustered/.test(portrait)) { ctx.fillStyle = '#ff7f9f'; ctx.fillRect(x + 7, y + 23, 4, 2); ctx.fillRect(x + 27, y + 23, 4, 2); }
  return true;
}
