/* Un dibujo por sonido, en un cuadro de 100x100, y los fondos de las escenas. */
(() => {
  const T = '#2a1533';
  const c = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
  const o = (x, y, a, b, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
  const p = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
  const l = (d, col = T, w = 3) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ojos = (x1, x2, y, r = 3.4) => [x1, x2].map((x) => c(x, y, r, T) + c(x + 1, y - 1.2, r / 3, '#fff')).join('');

  // Animal sentado: cola, cuerpo, patas, orejas y cabeza grande
  const animal = ({ piel, sombra, claro, atras = '', orejas, cara, encima = '' }) =>
    atras + o(50, 78, 23, 20, piel) + p('M73 78a23 20 0 0 1-23 20q14-10 12-36 11 6 11 16z', sombra) +
    o(50, 83, 12, 13, claro) + o(38, 95, 9, 5, piel) + o(62, 95, 9, 5, sombra) +
    orejas + o(50, 42, 28, 24, piel) + p('M78 42a28 24 0 0 1-28 24q20-8 20-41 8 7 8 17z', sombra) + cara + encima;

  const nube = (f, s) => o(50, 44, 34, 15, s) + c(34, 36, 15, f) + c(54, 28, 19, f) + c(70, 38, 13, f) + o(50, 42, 34, 12, f);
  const rayado = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  const DIBUJOS = {
    perro: animal({ piel: '#c98145', sombra: '#a9642f', claro: '#f6dcb8', atras: l('M72 82q16-4 14-20', '#a9642f', 7), orejas: '',
      cara: o(50, 52, 15, 11, '#f6dcb8') + ojos(39, 61, 40) + o(50, 47, 5, 3.6, T) + p('M46 56h8v5a4 4 0 0 1-8 0z', '#e4402b') + l('M42 54q4 4 8 0q4 4 8 0'),
      encima: p('M27 24q-14 4-11 28 8 8 14-4z', '#7d4520') + p('M73 24q14 4 11 28-8 8-14-4z', '#7d4520') }),
    gato: animal({ piel: '#f0913a', sombra: '#d5732a', claro: '#ffe6c4', atras: l('M70 88q24-2 16-26', '#d5732a', 7), orejas: p('M25 36l2-27 20 13z', '#f0913a') + p('M75 36l-2-27-20 13z', '#d5732a') + p('M30 27l1-10 8 6z', '#ffb7a8') + p('M70 27l-1-10-8 6z', '#ffb7a8'),
      cara: ojos(38, 62, 41, 4) + p('M46 48h8l-4 5z', '#e4402b') + l('M44 56q4 2 6-3q2 5 6 3', T, 2.4) + l('M31 50l-14-2M31 54l-13 4M69 50l14-2M69 54l13 4', T, 1.8) + l('M50 20v8M43 21l1 6M57 21l-1 6', '#b95a1c') }),
    vaca: animal({ piel: '#fffaf0', sombra: '#e6d9cf', claro: '#ffc9bd', orejas: p('M30 24q-9-6-6-16 8 2 13 12z', '#d9b88a') + p('M70 24q9-6 6-16-8 2-13 12z', '#d9b88a') + o(18, 34, 10, 6, '#fffaf0') + o(82, 34, 10, 6, '#e6d9cf'),
      cara: p('M52 19q24 0 25 20-12 9-20-1-7-8-5-19z', '#4b2f3f') + ojos(38, 62, 38) + c(62, 38, 5.2, '#fff') + c(62, 38, 3.2, T) + o(50, 55, 19, 11, '#ffb0a0') + o(43, 54, 2.4, 3.4, '#a8483f') + o(57, 54, 2.4, 3.4, '#a8483f') }),
    oveja: l('M38 84v12M62 84v12', T, 6) + rayado(9, (i) => c(50 + 27 * Math.cos(i * 0.7), 66 + 17 * Math.sin(i * 0.7), 14, i < 4 ? '#ded3e6' : '#fff')) + o(50, 66, 28, 18, '#fff') + o(29, 40, 9, 5, '#5a4257') + o(71, 40, 9, 5, '#5a4257') + o(50, 44, 17, 20, '#6d5169') + [38, 50, 62].map((x) => c(x, 27, 9, '#fff')).join('') + c(43, 43, 4.6, '#fff') + c(57, 43, 4.6, '#fff') + ojos(43.5, 56.5, 43, 2.6) + l('M45 55q5 4 10 0', '#fff', 2.4),
    gallo: l('M44 84v12M56 84v12M38 96h11M51 96h11', '#f0a11e', 4) + p('M66 66q32 2 28-36-10 2-13 12-6-10-13-4 2 14-2 28z', '#22645a') + p('M22 62q0 26 28 26t27-28q-14 6-22-4L58 30 34 28q0 20-12 34z', '#e4672b') + p('M40 62q14 14 26 2-4 18-18 16-9-4-8-18z', '#b8461c') + p('M34 20q-3-10 4-9 2-8 8-1 7-6 8 3 7 0 4 9z', '#d9291c') + c(46, 28, 13, '#f7a43a') + p('M35 26l-17 5 17 5z', '#ffd23f') + p('M36 38q-5 9 1 12 6-3 3-12z', '#d9291c') + ojos(43, 43, 26, 3),
    pato: l('M44 88v8M56 88v8M37 96h9M50 96h9', '#ef7d1a', 4) + p('M14 62q8 28 40 27 30-1 34-33-14 8-24 2L58 40H36q4 14-2 20-10 6-20 2z', '#ffd23f') + p('M44 66q16 14 32 0-4 18-18 17-12-2-14-17z', '#eab41c') + c(46, 32, 18, '#ffd23f') + p('M30 31q-18-2-20 6 12 6 22 2z', '#ef7d1a') + ojos(41, 41, 27, 3.4),
    pajaro: p('M66 58l28-10-6 14 8 8-28 2z', '#1f6fb2') + c(48, 54, 26, '#3aa0e0') + o(42, 64, 16, 14, '#fff3d6') + p('M52 48q26 2 20 24-20 2-20-24z', '#1f6fb2') + p('M24 48l-16 6 16 6z', '#ffb21f') + ojos(36, 36, 46, 4) + l('M44 80v10M54 80v10', '#ef7d1a', 3) + l('M46 28q-2-10 6-12M50 28q2-8 9-8', '#1f6fb2'),
    leon: animal({ piel: '#f6b840', sombra: '#dd9a24', claro: '#ffe3a1', atras: l('M72 84q18 0 16-20', '#dd9a24', 5) + c(88, 61, 7, '#a8501f'), orejas: rayado(12, (i) => c(50 + 29 * Math.cos(i * 0.5236), 41 + 26 * Math.sin(i * 0.5236), 13, i % 2 ? '#c8622a' : '#a8501f')) + c(28, 22, 8, '#f6b840') + c(72, 22, 8, '#dd9a24'),
      cara: ojos(40, 60, 38) + o(50, 53, 13, 9, '#ffe3a1') + p('M44 46h12l-6 7z', T) + l('M43 57q5 3 7-3q2 6 7 3', T, 2.4) }),
    lobo: animal({ piel: '#8b93a8', sombra: '#6c7389', claro: '#e4e6ee', atras: p('M70 90q26 0 22-30-8 14-24 16z', '#6c7389'), orejas: p('M26 34l0-29 20 17z', '#8b93a8') + p('M74 34l0-29-20 17z', '#6c7389'),
      cara: p('M24 46q14-2 26 10 12-12 26-10-6 20-26 21-20-1-26-21z', '#e4e6ee') + ojos(39, 61, 40) + o(50, 53, 5, 4, T) + l('M43 60q7 4 14 0', T, 2.4) }),
    rana: o(28, 84, 17, 11, '#3f8f35') + o(72, 84, 17, 11, '#357c2d') + o(50, 74, 27, 20, '#58b246') + o(50, 80, 18, 13, '#d5ee9d') + c(33, 38, 12, '#58b246') + c(67, 38, 12, '#58b246') + o(50, 55, 31, 19, '#58b246') + c(33, 37, 8, '#fff') + c(67, 37, 8, '#fff') + ojos(34, 66, 37, 4.4) + l('M29 57q21 14 42 0') + o(38, 95, 10, 4, '#3f8f35') + o(62, 95, 10, 4, '#3f8f35'),
    abeja: o(40, 30, 13, 19, '#d8f1fb', 'transform="rotate(-24 40 30)"') + o(60, 29, 13, 19, '#eefaff', 'transform="rotate(20 60 29)"') + o(52, 58, 30, 21, '#ffc928') + p('M50 37q-8 20 0 42h10q-8-22 0-42zM68 41q-6 17 0 34l8-7q-3-10 0-20z', T) + p('M81 53l11 5-11 6z', T) + ojos(33, 33, 54, 4) + l('M27 65q4 4 9 2') + l('M34 39q-4-12-12-12M42 37q0-10-6-14'),
    buho: p('M22 50Q20 14 24 12l16 8h20l16-8q4 2 2 38 0 44-28 44T22 50z', '#8a5a3c') + p('M78 50q0 44-28 44 18-16 18-60l8-22q4 2 2 38z', '#6e4329') + o(50, 72, 17, 18, '#e8c79c') + l('M42 66l4 4 4-4 4 4 4-4M42 76l4 4 4-4 4 4 4-4', '#8a5a3c') + c(37, 38, 13, '#fff3d6') + c(63, 38, 13, '#fff3d6') + ojos(38, 62, 38, 6.5) + p('M45 46h10l-5 10z', '#ffb21f') + l('M40 94v3M46 94v3M54 94v3M60 94v3', '#ffb21f', 4),
    caballo: l('M26 70v26M38 74v22M60 74v22M71 70v26', '#7c3f22', 7) + p('M20 58Q4 60 10 84q10-8 14-18z', '#3d2230') + p('M18 60q2-12 20-12h18L66 18l20 14 4 12-14 4-4 26q-8 8-30 6-24 0-24-20z', '#a85a30') + p('M66 18l20 14 4 12-14 4 -6-14z', '#bd6c3d') + p('M68 14q-18 4-20 36l8 0q4-16 14-26z', '#3d2230') + p('M70 20l2-12 8 12z', '#a85a30') + ojos(76, 76, 30, 2.8) + c(86, 41, 1.6, T),
    raton: l('M70 88q24 4 20-22', '#e79a94', 4) + c(27, 32, 17, '#a9a3b8') + c(73, 32, 17, '#8f889f') + c(27, 32, 10, '#f5b5ae') + c(73, 32, 10, '#f5b5ae') + o(50, 76, 24, 20, '#a9a3b8') + o(50, 82, 14, 13, '#e9e5ef') + o(50, 50, 23, 19, '#a9a3b8') + ojos(41, 59, 47) + c(50, 56, 4, '#e4402b') + l('M44 62q6 4 12 0M34 57l-12-1M34 60l-11 4M66 57l12-1M66 60l11 4', T, 1.8),
    lluvia: nube('#f4f8fc', '#bccfe0') + rayado(7, (i) => p(`M${22 + i * 9} ${62 + (i % 3) * 10}q-5 8 0 11q5-3 0-11z`, '#3aa0e0')),
    trueno: nube('#7d7396', '#554b70') + p('M54 46L36 72h12l-8 24 26-32H53l9-18z', '#ffd23f'),
    viento: l('M8 38h52q14 0 14-12t-12-11q-9 1-9 9', '#fff', 6) + l('M18 55h62q13 1 12 13t-13 11q-9-1-8-9', '#d6ecf7', 6) + l('M10 72h38q10 1 9 10t-10 8q-6-1-6-6', '#fff', 6),
    mar: p('M2 60q12-14 24 0t24 0 24 0 24 0v36H2z', '#1f8fc4') + p('M2 76q12-12 24 0t24 0 24 0 24 0v20H2z', '#176f9e') + l('M2 60q12-14 24 0t24 0 24 0 24 0', '#fff', 4) + p('M24 52h48l-9 14H33z', '#d9291c') + p('M46 10v38H24z', '#fff') + p('M50 16v32h20z', '#ffd23f') + l('M48 8v44', '#7c3f22'),
    fuego: l('M22 92l56-12M22 80l56 12', '#7c3f22', 9) + p('M50 8q4 16 18 28 14 14 8 34-6 16-26 16T24 70q-6-16 6-30 4 8 9 8-2-22 11-40z', '#e4402b') + p('M52 36q2 10 10 18 8 16-4 26-14 6-22-6-4-10 4-20 3 6 6 6-2-12 6-24z', '#ff9a1f') + p('M50 60q10 10 4 20-8 4-12-4 0-8 8-16z', '#ffe066'),
    noche: p('M62 12a38 38 0 1 0 26 58A34 34 0 0 1 62 12z', '#fff1b8') + ojos(38, 38, 48, 3) + l('M36 62q5 4 10 1') + [[78, 28, 6], [90, 50, 4]].map(([x, y, r]) => p(`M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3}-${r * 0.7} ${r * 0.3}-${r * 0.3} ${r * 0.7}-${r * 0.3}-${r * 0.7}-${r * 0.7}-${r * 0.3} ${r * 0.7}-${r * 0.3}z`, '#fff1b8')).join(''),
    campana: l('M50 8v12', '#7c3f22', 7) + c(50, 84, 9, '#a86a12') + p('M50 16q24 2 25 34 1 16 11 26H14q10-10 11-26 1-32 25-34z', '#ffc928') + p('M50 16q24 2 25 34 1 16 11 26H62q6-34-12-60z', '#e2a214') + l('M38 30q-6 8-6 22', '#fff3c0', 4),
    puerta: p('M20 96V34a30 26 0 0 1 60 0v62z', '#7c3f22') + p('M27 96V36a23 20 0 0 1 46 0v60z', '#c0392b') + p('M50 16a23 20 0 0 1 23 20v60H50z', '#a52c20') + l('M42 20v76M58 20v76', '#8c2219', 2) + c(66, 62, 4, '#ffd23f') + c(50, 38, 8, '#ffe9a8'),
    pasos: p('M20 20h22v36q16 2 16 14v6H20z', '#d9291c') + p('M18 76h42v8H18z', T) + p('M48 32h22v36q18 2 18 14v6H48z', '#ef5a41') + p('M46 88h44v8H46z', T) + p('M48 32h22v7H48zM20 20h22v7H20z', '#ffd23f'),
    tren: p('M8 32h36v44H8z', '#d9291c') + p('M4 24h44v9H4z', T) + p('M14 40h22v16H14z', '#bfe7f7') + p('M44 48h38q10 2 10 14v14H44z', '#ef5a41') + p('M66 26h14l-3 22h-8z', T) + p('M44 62h48v5H44z', '#ffd23f') + [20, 44, 74].map((x) => c(x, 82, 12, T) + c(x, 82, 5, '#ffd23f')).join('') + c(78, 14, 8, '#fff') + c(90, 8, 6, '#fff'),
    auto: p('M6 72q0-18 14-18l12-22h34l16 22q14 2 13 18v8H6z', '#1f8fc4') + p('M28 54l9-16h11v16zM53 38h10l11 16H53z', '#d8f1fb') + p('M6 72h89v8H6z', '#176f9e') + [28, 74].map((x) => c(x, 82, 12, T) + c(x, 82, 5, '#fff')).join('') + c(90, 64, 4, '#ffd23f'),
    magia: l('M18 92L60 46', '#7c3f22', 7) + p('M66 8l8 18 19 2-14 13 4 19-17-10-17 10 4-19L39 28l19-2z', '#ffd23f') + ojos(60, 72, 34, 2.6) + l('M61 41q5 4 10 0', T, 2.4) + c(24, 40, 4, '#fff') + c(86, 74, 4, '#fff') + c(36, 16, 3, '#fff'),
    aplauso: rayado(14, (i) => `<rect x="${8 + (i * 37) % 84}" y="${6 + (i * 23) % 50}" width="7" height="7" rx="1.5" fill="${['#ffd23f', '#e4402b', '#3aa0e0', '#fff'][i % 4]}" transform="rotate(${i * 31} ${11 + (i * 37) % 84} ${9 + (i * 23) % 50})"/>`) + p('M22 60q-6-22 2-22 5 1 7 16 3-20 10-18 6 2 3 22l-2 36H28z', '#f2b98f') + p('M78 60q6-22-2-22-5 1-7 16-3-20-10-18-6 2-3 22l2 36h14z', '#a8683f') + p('M26 86h18v10H26z', '#1f8fc4') + p('M56 86h18v10H56z', '#d9291c'),
    tambor: p('M14 42v36q8 16 36 16t36-16V42z', '#d9291c') + p('M66 90V54l20-12v36q-6 9-20 12z', '#a52c20') + l('M14 50l18 36 18-28 18 28 18-36', '#ffd23f', 3) + o(50, 42, 36, 14, '#fff3d6') + l('M24 10l22 28M80 8L58 36', '#7c3f22', 5) + c(46, 38, 5, '#7c3f22') + c(58, 36, 5, '#7c3f22'),
    corazon: p('M50 90Q8 58 10 34 14 12 34 14q12 2 16 14 4-12 16-14 20-2 24 20 2 24-40 56z', '#e4402b') + p('M50 90q32-34 26-74 14 4 14 18 2 24-40 56z', '#bf2c1c') + l('M22 32q2-8 10-9', '#ffc2b5', 5) + ojos(40, 60, 46) + l('M43 57q7 6 14 0'),
    sueno: p('M4 60h10v36H4z', '#7c3f22') + p('M10 72h84v18H10z', '#a85a30') + o(26, 64, 16, 8, '#fff') + c(30, 54, 13, '#f2b98f') + p('M18 50q4-18 26-12l6-8-2 14q-14-2-30 6z', '#d9291c') + l('M24 56q3 3 6 0M34 56q3 3 6 0', T, 2) + p('M38 62q30-12 56 8v14H38z', '#3aa0e0') + l('M60 36h10L60 48h10M78 12h13L78 28h13', '#fff', 4),
  };

  // Lo que vuela va arriba; lo demás se apoya en el suelo
  const ARRIBA = new Set(['pajaro', 'abeja', 'lluvia', 'trueno', 'viento', 'noche', 'magia', 'corazon', 'aplauso']);

  const CIELOS = {
    dia: ['#8fd8f0', '#e2f6ee', '#7fc56b', '#4f9f4a', '#a9d98a'],
    tarde: ['#ff9d6c', '#ffe0a0', '#6f9a4c', '#47722f', '#e59a5b'],
    noche: ['#33307c', '#7d63a8', '#2f6b62', '#1e4a48', '#554a93'],
    gris: ['#6f88a8', '#c6d2da', '#5f8f6d', '#3f6b50', '#8da3b0'],
  };

  // `ancho` se ajusta a la forma del recuadro para que nada quede cortado (el alto es 420)
  function escena(ids, cielo, ancho = 746) {
    const W = Math.round(Math.max(340, Math.min(1500, ancho)));
    const [a, b, s1, s2, lejos] = CIELOS[cielo] || CIELOS.dia;
    const altos = ids.filter((i) => ARRIBA.has(i)).slice(0, 3);
    const bajos = ids.filter((i) => !ARRIBA.has(i)).slice(0, 4);
    const poner = (id, x, y, t) =>
      `<g transform="translate(${x - t / 2} ${y - t}) scale(${t / 100})"><g class="figura" data-sonido="${id}" role="button" tabindex="0" aria-label="${Sonidos.SONIDOS[id].nombre}"><rect width="100" height="100" fill="transparent"/>${DIBUJOS[id]}</g></g>`;
    const fila = (lista, y, t, dy) => lista.map((id, i) => poner(id, W * (i + 0.5) / lista.length, y + (i % 2 ? dy : 0), Math.min(t, W * 0.92 / lista.length))).join('');
    const tb = altos.length ? 175 : 215;
    return `<svg viewBox="0 0 ${W} 420" preserveAspectRatio="xMidYMax slice" role="group" aria-label="Dibujo de la página">
      <defs><linearGradient id="cielo" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
      <rect width="${W}" height="420" fill="url(#cielo)"/>
      ${cielo === 'noche' ? rayado(26, (i) => c((i * 137) % W, (i * 53) % 190, 1.5 + (i % 3), '#fff1b8')) : ''}
      ${cielo === 'dia' ? c(W - 70, 66, 36, '#ffd23f') : ''}${cielo === 'tarde' ? c(W / 2, 262, 78, '#ffcf5c') : ''}
      <g transform="scale(${W / 800} 1)">${p('M0 290Q130 170 270 260T540 240 800 270V420H0z', lejos)}
      ${p('M0 320Q200 262 420 312T800 290V420H0z', s1)}
      ${p('M0 382Q240 336 480 372T800 356V420H0z', s2)}</g>
      ${fila(altos, bajos.length ? 150 : 270, bajos.length ? 135 : 230, bajos.length ? 14 : 24)}${fila(bajos, 394, tb, -16)}</svg>`;
  }

  const icono = (id) => `<svg viewBox="0 0 100 100" aria-hidden="true">${DIBUJOS[id]}</svg>`;
  globalThis.Dibujos = { escena, icono, DIBUJOS };
})();
