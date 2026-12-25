/* Cada sonido usa su grabación de la carpeta audio/. Si no hay o no cargó,
   suena una versión fabricada con Web Audio (la receta de la lista).
   Para agregar uno: nombre, palabras que lo activan (sin tildes) y receta. */
(() => {
  // Curva: [[segundo, valor], ...] unida con rectas.
  const curva = (param, t, pts) => {
    param.setValueAtTime(pts[0][1], t + pts[0][0]);
    for (const [s, v] of pts.slice(1)) param.linearRampToValueAtTime(v, t + s);
  };
  const fin = (pts) => pts[pts.length - 1][0];

  const ruidos = new WeakMap();
  function bufferRuido(x) {
    if (!ruidos.has(x)) {
      const b = x.createBuffer(1, x.sampleRate * 2, x.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      ruidos.set(x, b);
    }
    return ruidos.get(x);
  }

  // Herramientas que recibe cada receta
  function taller(x, sale, t0) {
    const filtro = (tipo, f, q) => {
      const n = x.createBiquadFilter();
      n.type = tipo; n.Q.value = q;
      Array.isArray(f) ? curva(n.frequency, t0, f) : (n.frequency.value = f);
      return n;
    };
    const volumen = (g) => {
      const n = x.createGain();
      n.gain.value = 0;
      curva(n.gain, t0, g);
      n.connect(sale);
      return n;
    };
    return {
      tono(tipo, f, g) {
        const o = x.createOscillator();
        o.type = tipo;
        curva(o.frequency, t0, f);
        o.connect(volumen(g));
        o.start(t0 + g[0][0]); o.stop(t0 + fin(g) + 0.02);
      },
      ruido(tipo, f, q, g) {
        const s = x.createBufferSource();
        s.buffer = bufferRuido(x); s.loop = true;
        s.connect(filtro(tipo, f, q)).connect(volumen(g));
        s.start(t0 + g[0][0], Math.random()); s.stop(t0 + fin(g) + 0.02);
      },
      // Garganta: una onda áspera que pasa por la "boca" (formantes)
      voz(f, g, boca, temblor = 0) {
        const o = x.createOscillator();
        o.type = 'sawtooth';
        curva(o.frequency, t0, f);
        const v = volumen(g);
        if (temblor) {
          const l = x.createOscillator(), a = x.createGain();
          l.frequency.value = temblor; a.gain.value = f[0][1] * 0.12;
          l.connect(a).connect(o.frequency);
          l.start(t0 + g[0][0]); l.stop(t0 + fin(g) + 0.02);
        }
        for (const [bf, q] of boca) o.connect(filtro('bandpass', bf, q)).connect(v);
        o.start(t0 + g[0][0]); o.stop(t0 + fin(g) + 0.02);
      },
    };
  }

  const golpe = (s, g, d) => [[s, 0], [s + 0.005, g], [s + d, 0]];
  const veces = (n, paso, f) => { for (let i = 0; i < n; i++) f(i * paso, i); };
  const azar = (a, b) => a + Math.random() * (b - a);

  const LISTA = [
    ['perro', 'Perro', 'perro perros perra perrito perritos perrita cachorro guau ladro ladra ladraba ladrido ladridos', 0.8, (h) =>
      veces(2, 0.36, (s) => {
        h.voz([[s, 260], [s + 0.05, 420], [s + 0.2, 180]], [[s, 0], [s + 0.02, 1], [s + 0.12, 0.7], [s + 0.22, 0]], [[700, 3], [1300, 4]]);
        h.ruido('bandpass', 1100, 1.5, golpe(s, 0.35, 0.12));
      })],
    ['gato', 'Gato', 'gato gatos gata gatito gatitos gatita miau maullo maullaba maullido', 0.9, (h) =>
      h.voz([[0, 480], [0.25, 760], [0.85, 430]], [[0, 0], [0.1, 0.7], [0.5, 0.8], [0.85, 0]], [[[[0, 700], [0.35, 1700], [0.85, 800]], 4], [2800, 6]], 6)],
    ['vaca', 'Vaca', 'vaca vacas vaquita muu mugio mugido ternero', 1.7, (h) =>
      h.voz([[0, 115], [0.4, 155], [1.6, 105]], [[0, 0], [0.2, 1], [1.2, 0.9], [1.6, 0]], [[[[0, 250], [0.5, 600], [1.6, 350]], 3], [1000, 6]])],
    ['oveja', 'Oveja', 'oveja ovejas ovejita ovejitas cordero corderito balido balo', 1.1, (h) =>
      veces(9, 0.11, (s) => h.voz([[s, 330], [s + 0.1, 300]], [[s, 0.1], [s + 0.04, 0.8], [s + 0.11, 0.1]], [[900, 3], [1800, 5]]))],
    ['gallo', 'Gallo', 'gallo gallos quiquiriqui kikiriki', 1.7, (h) =>
      [[0, 0.16, 620, 700], [0.22, 0.14, 700, 780], [0.42, 0.24, 780, 950], [0.72, 0.85, 1000, 560]].forEach(([s, d, a, b]) =>
        h.voz([[s, a], [s + d * 0.4, b > a ? b : a * 1.05], [s + d, b]], [[s, 0], [s + 0.03, 0.8], [s + d * 0.7, 0.7], [s + d, 0]], [[1200, 2], [2600, 4]]))],
    ['pato', 'Pato', 'pato patos patito patitos pata cuac cua', 0.9, (h) =>
      veces(3, 0.28, (s) => h.voz([[s, 260], [s + 0.17, 190]], [[s, 0], [s + 0.02, 0.9], [s + 0.12, 0.7], [s + 0.18, 0]], [[1100, 5], [2100, 6]]))],
    ['pajaro', 'Pájaro', 'pajaro pajaros pajarito pajaritos pio trino ave aves', 1.2, (h) =>
      veces(5, 0.21, (s) => { const f = azar(2400, 3300); h.tono('sine', [[s, f], [s + 0.06, f * 1.3], [s + 0.14, f * 0.9]], golpe(s, 0.3, 0.15)); })],
    ['leon', 'León', 'leon leones leona rugio rugido rugidos rugir ruge', 1.9, (h) => {
      h.voz([[0, 75], [0.4, 125], [1.8, 55]], [[0, 0], [0.25, 1], [1, 0.9], [1.8, 0]], [[[[0, 300], [0.5, 750], [1.8, 300]], 2], [1300, 4]], 24);
      h.ruido('lowpass', [[0, 300], [0.5, 1100], [1.8, 250]], 1, [[0, 0], [0.3, 0.45], [1.8, 0]]);
    }],
    ['lobo', 'Lobo', 'lobo lobos loba lobito aullo aullaba aullido aullidos auu', 2.5, (h) => {
      h.tono('triangle', [[0, 290], [0.5, 560], [1.6, 540], [2.4, 330]], [[0, 0], [0.3, 0.45], [1.7, 0.4], [2.4, 0]]);
      h.voz([[0, 290], [0.5, 560], [1.6, 540], [2.4, 330]], [[0, 0], [0.4, 0.35], [2.4, 0]], [[650, 5]], 5);
    }],
    ['rana', 'Rana', 'rana ranas ranita ranitas sapo sapos sapito croac croo', 1, (h) =>
      veces(2, 0.48, (s) => veces(9, 0.035, (r) => h.voz([[s + r, 150], [s + r + 0.03, 190]], golpe(s + r, 2.2, 0.034), [[800 + r * 1500, 4]])))],
    ['abeja', 'Abeja', 'abeja abejas abejita abejitas abejorro zumbido zumbaba zumbo bzz mosca', 1.6, (h) =>
      h.voz([[0, 190], [0.5, 240], [1, 200], [1.5, 260]], [[0, 0], [0.4, 0.7], [1, 0.4], [1.5, 0]], [[600, 1], [1800, 2]], 28)],
    ['buho', 'Búho', 'buho buhos lechuza lechuzas uhu', 1.6, (h) =>
      [[0, 0.25], [0.45, 0.9]].forEach(([s, d]) => h.tono('sine', [[s, 330], [s + d * 0.3, 380], [s + d, 310]], [[s, 0], [s + 0.07, 0.7], [s + d * 0.6, 0.6], [s + d, 0]]))],
    ['caballo', 'Caballo', 'caballo caballos caballito yegua potrillo galope galopaba galopo relincho', 1.8, (h) =>
      veces(4, 0.42, (s) => [0, 0.11, 0.22].forEach((r, i) => {
        h.ruido('bandpass', 700 + i * 220, 6, golpe(s + r, 1, 0.07));
        h.tono('sine', [[s + r, 260], [s + r + 0.06, 130]], golpe(s + r, 0.5, 0.07));
      }))],
    ['raton', 'Ratón', 'raton ratones ratoncito ratoncitos ratona', 0.6, (h) =>
      veces(3, 0.17, (s) => h.tono('triangle', [[s, 2100], [s + 0.05, 2900], [s + 0.11, 2300]], golpe(s, 0.35, 0.12)))],
    ['lluvia', 'Lluvia', 'lluvia lluvias llover llueve llovia llovio aguacero gotas gotitas', 6, (h) => {
      h.ruido('highpass', 1800, 0.5, [[0, 0], [1, 0.16], [4.5, 0.16], [6, 0]]);
      veces(38, 0.15, (s) => { const f = azar(900, 2400), r = s + azar(0, 0.1); h.tono('sine', [[r, f], [r + 0.04, f * 1.6]], golpe(r, azar(0.04, 0.14), 0.05)); });
    }],
    ['trueno', 'Trueno', 'trueno truenos relampago relampagos rayo rayos tormenta tormentas', 3.4, (h) => {
      h.ruido('highpass', 900, 0.5, golpe(0, 0.5, 0.18));
      h.ruido('lowpass', [[0, 900], [0.6, 220], [3.3, 70]], 1, [[0, 0], [0.04, 1.6], [0.5, 0.9], [0.8, 1.5], [1.6, 0.8], [3.3, 0]]);
    }],
    ['viento', 'Viento', 'viento vientos brisa soplo soplaba soplar ventarron', 4.5, (h) =>
      h.ruido('bandpass', [[0, 300], [1.2, 850], [2.2, 420], [3.2, 950], [4.4, 280]], 5, [[0, 0], [1, 1.3], [2.2, 0.6], [3.2, 1.2], [4.4, 0]])],
    ['mar', 'Mar', 'mar mares ola olas oceano playa', 5.6, (h) =>
      veces(2, 2.6, (s) => h.ruido('lowpass', [[s, 300], [s + 1.1, 1900], [s + 2.9, 350]], 0.5, [[s, 0], [s + 1.1, 0.6], [s + 2.9, 0]]))],
    ['fuego', 'Fuego', 'fuego fogata hoguera chimenea llamas', 4, (h) => {
      h.ruido('lowpass', 420, 0.5, [[0, 0], [0.5, 0.35], [3.3, 0.35], [4, 0]]);
      veces(26, 0.14, (s) => h.ruido('bandpass', azar(1500, 4500), 3, golpe(s + azar(0, 0.12), azar(0.2, 0.9), 0.025)));
    }],
    ['noche', 'Grillos', 'noche grillo grillos anochecer', 3.6, (h) =>
      veces(6, 0.6, (s) => veces(4, 0.055, (r) => h.tono('sine', [[s + r, 4300], [s + r + 0.04, 4200]], golpe(s + r, 0.16, 0.045))))],
    ['campana', 'Campana', 'campana campanas campanita campanada tilin talan timbre', 2.6, (h) =>
      veces(2, 0.8, (s) => [[1, 0.35], [2, 0.2], [2.76, 0.16], [5.4, 0.07]].forEach(([m, g]) => h.tono('sine', [[s, 520 * m], [s + 1.7, 520 * m]], [[s, 0], [s + 0.005, g], [s + 0.4, g * 0.4], [s + 1.7, 0]])))],
    ['puerta', 'Puerta', 'puerta puertas toc golpeo golpearon', 0.8, (h) =>
      veces(3, 0.23, (s) => { h.tono('sine', [[s, 210], [s + 0.09, 90]], golpe(s, 1, 0.1)); h.ruido('bandpass', 850, 2, golpe(s, 0.6, 0.04)); })],
    ['pasos', 'Pasos', 'pasos pisadas caminaba caminaban caminando camino caminaron', 2, (h) =>
      veces(4, 0.48, (s) => { h.tono('sine', [[s, 120], [s + 0.09, 55]], golpe(s, 0.9, 0.11)); h.ruido('lowpass', 1300, 1, golpe(s + 0.03, 0.4, 0.12)); })],
    ['tren', 'Tren', 'tren trenes trencito locomotora chucu chu vagon vagones', 3.2, (h) => {
      [[0, 0.35], [0.45, 0.8]].forEach(([s, d]) => [392, 494, 587].forEach((f) => h.tono('triangle', [[s, f * 0.97], [s + 0.08, f]].concat([[s + d, f]]), [[s, 0], [s + 0.05, 0.22], [s + d * 0.8, 0.2], [s + d, 0]])));
      veces(8, 0.22, (s, i) => h.ruido('bandpass', i % 4 ? 900 : 1500, 1, golpe(1.4 + s, i % 4 ? 0.5 : 0.9, 0.16)));
    }],
    ['auto', 'Auto', 'auto autos coche coches bocina camion camiones bus', 1, (h) =>
      [[0, 0.2], [0.32, 0.5]].forEach(([s, d]) => [415, 523].forEach((f) => h.voz([[s, f], [s + d, f]], [[s, 0], [s + 0.02, 0.6], [s + d - 0.04, 0.6], [s + d, 0]], [[1000, 1]])))],
    ['magia', 'Magia', 'magia magico magica magicas magicos hada hadas varita hechizo mago maga estrella estrellas', 1.8, (h) =>
      veces(12, 0.09, (s, i) => { const f = 1046 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5)); h.tono('sine', [[s, f], [s + 0.5, f]], golpe(s, 0.2, 0.6)); })],
    ['aplauso', 'Aplausos', 'aplauso aplausos aplaudieron aplaudio aplaudian aplaudir bravo viva', 2.6, (h) =>
      veces(90, 0.026, (s) => h.ruido('bandpass', azar(900, 2300), 1.5, golpe(s + azar(0, 0.05), azar(0.15, 0.55) * Math.min(1, (2.6 - s) / 1), 0.035)))],
    ['tambor', 'Tambor', 'tambor tambores tamborcito', 1.3, (h) =>
      [0, 0.3, 0.6, 0.75, 0.9].forEach((s) => { h.tono('sine', [[s, 190], [s + 0.25, 70]], golpe(s, 1, 0.3)); h.ruido('lowpass', 1500, 1, golpe(s, 0.3, 0.05)); })],
    ['corazon', 'Corazón', 'corazon corazones corazoncito latia latidos latido', 2.4, (h) =>
      veces(3, 0.8, (s) => [[0, 1], [0.2, 0.7]].forEach(([r, g]) => h.tono('sine', [[s + r, 105], [s + r + 0.14, 48]], golpe(s + r, g, 0.17))))],
    ['sueno', 'Ronquido', 'dormia dormido dormida dormidos dormidas durmio durmieron roncaba ronco ronquido ronquidos ronca', 2.7, (h) => {
      h.voz([[0, 62], [1.1, 82]], [[0, 0], [0.5, 0.7], [1.1, 0]], [[420, 2], [1100, 4]], 20);
      h.ruido('bandpass', [[1.4, 900], [2.6, 500]], 1.5, [[1.4, 0], [1.8, 0.4], [2.6, 0]]);
    }],
  ];

  const SONIDOS = {};
  const LEXICO = new Map();
  for (const [id, nombre, activa, dura, receta] of LISTA) {
    SONIDOS[id] = { id, nombre, dura, receta };
    activa.split(' ').forEach((w) => LEXICO.set(w, id));
  }
  // "muuuu" o "miaaau" también valen
  const buscar = (w) => LEXICO.get(w) || LEXICO.get(w.replace(/(.)\1{2,}/g, '$1$1')) || LEXICO.get(w.replace(/([aeiou])\1+/g, '$1'));

  // Se descargan y descifran al abrir la app, para que suenen sin espera.
  const GRABADOS = 'perro gato vaca oveja pajaro leon rana caballo lluvia trueno viento mar fuego noche campana puerta pasos tren auto magia aplauso tambor corazon'.split(' ');
  const grabaciones = {};
  function cargar() {
    const AC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
    if (!AC) return Promise.resolve();
    const d = new AC(1, 1, 44100);
    return Promise.all(GRABADOS.map(async (id) => {
      try {
        const r = await fetch(`audio/${id}.mp3`);
        if (r.ok) grabaciones[id] = await d.decodeAudioData(await r.arrayBuffer());
      } catch { /* queda la versión fabricada */ }
    }));
  }

  let x, maestro, nivel = 0.8;
  const sonando = new Map();

  function preparar() {
    if (!x) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return false;
      x = new AC();
      maestro = x.createGain();
      maestro.gain.value = nivel;
      const tope = x.createDynamicsCompressor();
      maestro.connect(tope).connect(x.destination);
    }
    if (x.state !== 'running') x.resume().catch(() => {});
    return true;
  }

  function sonar(id) {
    if (!SONIDOS[id] || !preparar()) return false;
    if (sonando.has(id)) return false; // no encimar el mismo sonido
    const s = SONIDOS[id];
    const g = x.createGain();
    g.connect(maestro);
    const b = grabaciones[id];
    if (b) {
      const f = x.createBufferSource();
      f.buffer = b;
      f.connect(g);
      f.start();
    } else s.receta(taller(x, g, x.currentTime + 0.02));
    const reloj = setTimeout(() => { sonando.delete(id); g.disconnect(); }, (b ? b.duration : s.dura) * 1000 + 200);
    sonando.set(id, { g, reloj });
    return true;
  }

  function callar() {
    for (const { g, reloj } of sonando.values()) { clearTimeout(reloj); g.disconnect(); }
    sonando.clear();
  }

  function volumen(v) { nivel = v; if (maestro) maestro.gain.value = v; }

  globalThis.Sonidos = { SONIDOS, buscar, sonar, callar, volumen, preparar, taller, cargar, grabaciones, GRABADOS };
})();
