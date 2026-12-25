{
  const { palabras, crearSeguidor, crearOyente } = Seguidor;
  const { SONIDOS, buscar } = Sonidos;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const vista = $('vista');

  // ---- Guardado en este navegador (puede no estar disponible) ----
  const leer = (k, si) => { try { return JSON.parse(localStorage.getItem('cuentos.' + k)) ?? si; } catch { return si; } };
  const guardar = (k, v) => { try { localStorage.setItem('cuentos.' + k, JSON.stringify(v)); return true; } catch { return false; } };
  let propios = leer('propios', []);
  const todos = () => [...propios, ...CUENTOS];

  let modo = 'biblioteca';
  let adelanto = leer('adelanto', 2), sonadas = new Set();
  let cuento, texto, inicios, seguidor, pagina, giro; // lectura
  let oyente, enEscena = []; // modo libre

  const idsDe = (s) => [...new Set(palabras(s).map(buscar).filter(Boolean))];

  // ---- Sonidos y animación ----
  // Salta el dibujo (o la tecla) y, al leer, solo la palabra `i` que se acaba de decir.
  function sonar(id, i) {
    Sonidos.sonar(id);
    document.querySelectorAll(`.figura[data-sonido="${id}"],[data-tecla="${id}"],.p[data-i="${i}"]`).forEach((el) => {
      el.classList.remove('suena');
      void el.getBoundingClientRect();
      el.classList.add('suena');
      setTimeout(() => el.classList.remove('suena'), 1500);
    });
  }

  // ---- Micrófono ----
  const Rec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
  let dictado = null, conDictado = false; // el dictado de Claude, si la app se abre ahí
  const hayVoz = () => !!(Rec || dictado);
  const ayuda = () => hayVoz()
    ? 'Toca «Empezar» y lee en voz alta. También puedes tocar las palabras amarillas.'
    : 'Este navegador no puede escuchar la voz (prueba Chrome, Edge o Safari). Toca las palabras amarillas o los dibujos para que suenen.';
  const ERRORES = {
    'not-allowed': 'No hay permiso para usar el micrófono. Actívalo en el navegador, o toca las palabras amarillas para que suenen.',
    'service-not-allowed': 'El reconocimiento de voz no está disponible aquí. Toca las palabras amarillas para que suenen.',
    'audio-capture': 'No se encontró un micrófono. Toca las palabras amarillas para que suenen.',
    network: 'El reconocimiento de voz necesita internet. Revisa la conexión y vuelve a intentar.',
    'language-not-supported': 'Este navegador no reconoce español. Prueba con Chrome.',
  };
  let rec, quiere = false, cortes = 0, partio = 0, pantalla;
  const decir = (s) => { $('estado').textContent = s; };

  function pintarMicro() {
    $('micro').hidden = !hayVoz();
    $('micro').setAttribute('aria-pressed', quiere);
    $('micro').textContent = quiere ? 'Pausar micrófono' : modo === 'libre' ? 'Empezar a inventar' : 'Empezar a leer';
  }

  function apagar(msg) {
    quiere = false;
    const r = rec; rec = null;
    try { r?.abort(); } catch {}
    if (dictado?.active()) dictado.stop().catch(() => {});
    pantalla?.release().catch(() => {}); pantalla = null;
    pintarMicro();
    if (msg) decir(msg);
  }

  function arrancar() {
    const r = rec = new Rec();
    r.lang = 'es-CL'; r.continuous = true; r.interimResults = true;
    (seguidor || oyente)?.nuevaSesion();
    partio = Date.now();
    r.onstart = () => { if (rec === r) decir('Te escucho…'); };
    r.onresult = (e) => {
      if (rec !== r) return;
      cortes = 0;
      for (let i = e.resultIndex; i < e.results.length; i++) oir(i, e.results[i][0].transcript);
    };
    r.onerror = (e) => {
      if (rec !== r || !ERRORES[e.error]) return;
      if (dictado && /not-allowed/.test(e.error)) {
        conDictado = true;
        return apagar('Toca «Empezar» otra vez para usar el dictado de Claude.');
      }
      apagar(ERRORES[e.error]);
    };
    // El navegador corta tras un silencio: se vuelve a encender solo.
    r.onend = () => {
      if (rec !== r || !quiere) return;
      cortes = Date.now() - partio < 1500 ? cortes + 1 : 0;
      if (cortes > 4) return apagar('El micrófono se detuvo. Toca «Empezar» para seguir.');
      setTimeout(() => { if (rec === r && quiere) arrancar(); }, 200);
    };
    try { r.start(); } catch { apagar(ERRORES['service-not-allowed']); }
  }

  // ---- Dictado de Claude (dentro de Claude el micrófono del navegador está bloqueado) ----
  const FINES = {
    not_granted: 'No hay permiso para el dictado. Actívalo en los permisos de esta página, o toca las palabras amarillas.',
    dismissed: 'Falta aceptar el permiso. Toca «Empezar» para intentarlo de nuevo.',
    unavailable: 'El dictado no está disponible aquí. Toca las palabras amarillas para que suenen.',
    rate_limited: 'El dictado está ocupado. Espera un momento y vuelve a intentar.',
    upstream_error: 'El dictado falló. Toca «Empezar» para seguir.',
  };
  let frase = 0;
  function arrancarDictado() {
    frase = 0;
    (seguidor || oyente)?.nuevaSesion();
    dictado.start({ language: 'es' }).then(
      () => { if (quiere) decir('Te escucho…'); else dictado.stop().catch(() => {}); },
      (e) => { if (quiere) apagar(FINES[e?.code] || 'En pausa.'); });
  }
  globalThis.claude?.use?.('dictation').then((d) => {
    if (!d) return;
    dictado = d;
    conDictado = !Rec || /Electron|Claude/i.test(navigator.userAgent);
    d.onPartial(({ text }) => { if (quiere && conDictado && text) oir(frase, text); });
    d.onFinal(({ text }) => { if (quiere && conDictado && text.trim()) { oir(frase, text); frase++; } });
    d.onState(({ state, reason }) => {
      if (state === 'idle' && quiere && conDictado) apagar(FINES[reason] || 'En pausa. Toca «Empezar» para seguir.');
    });
    pintarMicro();
    if (!Rec && !quiere && (modo === 'leer' || modo === 'libre')) decir('Toca «Empezar» y habla en voz alta.');
  }).catch(() => {});

  $('micro').onclick = () => {
    if (quiere) return apagar('En pausa.');
    quiere = true; cortes = 0;
    Sonidos.preparar();
    decir('Preparando el micrófono…');
    pintarMicro();
    conDictado ? arrancarDictado() : arrancar();
    navigator.wakeLock?.request('screen').then((w) => { quiere ? pantalla = w : w.release(); }).catch(() => {});
  };

  function oir(n, frase) {
    const cola = frase.trim().split(/\s+/).slice(-9).join(' ');
    if (cola) decir('Escuché: ' + cola);
    if (modo === 'leer') {
      const nuevas = seguidor.oir(n, frase);
      if (!nuevas.length) return;
      avanzar();
      Seguidor.porSonar(nuevas, seguidor.pos, finDe(pagina), adelanto).forEach((i) => {
        const id = buscar(texto[i]);
        if (!id || sonadas.has(i)) return;
        sonadas.add(i);
        sonar(id, i);
      });
    } else if (modo === 'libre') {
      oyente.oir(n, frase).forEach(aparecer);
    }
  }

  function dibujar() {
    const el = vista.querySelector('.lamina');
    if (!el) return;
    const [ids, cielo] = modo === 'leer'
      ? [idsDe(cuento.paginas[pagina]), cuento.cielo]
      : [enEscena, enEscena.includes('noche') ? 'noche' : 'dia'];
    el.innerHTML = Dibujos.escena(ids, cielo, 420 * el.clientWidth / el.clientHeight);
  }
  addEventListener('resize', dibujar);

  // ---- Lectura ----
  const finDe = (p) => inicios[p + 1] ?? texto.length;

  function abrir(c) {
    cuento = c;
    texto = []; inicios = [];
    c.paginas.forEach((t) => { inicios.push(texto.length); texto.push(...palabras(t)); });
    seguidor = crearSeguidor(texto);
    sonadas = new Set();
    vista.innerHTML = `<div class="libro"><div class="lamina"></div><div class="pagina"></div></div>
      <label class="ajuste">Adelantar los sonidos <select id="adelanto">${['No', '1 palabra', '2 palabras', '3 palabras', '4 palabras'].map((n, i) => `<option value="${i}"${i === adelanto ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
    $('adelanto').onchange = (e) => { adelanto = +e.target.value; guardar('adelanto', adelanto); };
    ponerPagina(0);
    decir(ayuda());
  }

  function ponerPagina(p) {
    clearTimeout(giro); giro = null;
    pagina = p;
    const t = cuento.paginas[p];
    dibujar();
    let i = inicios[p];
    const cuerpo = t.replace(/[\p{L}\p{N}]+|[^\p{L}\p{N}]+/gu, (w) => {
      if (!/[\p{L}\p{N}]/u.test(w)) return esc(w);
      const id = buscar(Seguidor.normalizar(w));
      return `<span class="p${id ? ' con' : ''}" data-i="${i++}"${id ? ` data-sonido="${id}" role="button" tabindex="0"` : ''}>${esc(w)}</span>`;
    });
    vista.querySelector('.pagina').innerHTML =
      `<div class="titulo"><h1>${esc(cuento.titulo)}</h1><span class="nota">Página ${p + 1} de ${cuento.paginas.length}</span></div>${cuerpo}`;
    $('anterior').disabled = p === 0;
    $('siguiente').disabled = p === cuento.paginas.length - 1;
    marcar();
  }

  function marcar() {
    vista.querySelectorAll('.p').forEach((el) => {
      el.classList.toggle('leida', +el.dataset.i < seguidor.pos);
      el.classList.toggle('aqui', +el.dataset.i === seguidor.pos);
    });
  }

  function avanzar() {
    const pos = seguidor.pos;
    // Si ya va leyendo otra página, cambiar de inmediato; si terminó esta, dar un respiro.
    let p = pagina;
    while (p < inicios.length - 1 && pos > finDe(p)) p++;
    if (p !== pagina) ponerPagina(p); else marcar();
    if (pos === texto.length) return apagar('Colorín colorado, este cuento se ha acabado.');
    if (pos === finDe(pagina) && !giro) {
      const q = pagina + 1;
      giro = setTimeout(() => { giro = null; if (modo === 'leer') ponerPagina(q); }, 1800);
    }
  }

  function saltarA(i) {
    seguidor.irA(i);
    sonadas = new Set([...sonadas].filter((k) => k < i));
  }
  function irA(p) {
    if (modo !== 'leer' || p < 0 || p >= inicios.length) return;
    saltarA(inicios[p]);
    ponerPagina(p);
  }
  $('anterior').onclick = () => irA(pagina - 1);
  $('siguiente').onclick = () => irA(pagina + 1);

  // ---- Inventar ----
  function aparecer(id) {
    if (!enEscena.includes(id)) {
      enEscena = [...enEscena, id].slice(-5);
      pintarEscena();
    }
    sonar(id);
  }
  function pintarEscena() {
    dibujar();
  }

  // ---- Pantallas ----
  const TEMAS = { todos: 'Todos', dormir: 'Para dormir', animales: 'Animales', aventura: 'Aventuras', magia: 'Magia', risa: 'Para reír', propios: 'Míos' };
  let tema = 'todos';
  const delTema = (c) => tema === 'todos' || (tema === 'propios' ? propios.includes(c) : c.tema === tema);
  const PANTALLAS = {
    biblioteca() {
      if (tema === 'propios' && !propios.length) tema = 'todos';
      vista.innerHTML = `
        <div class="portada"><h1>Tú lees, el cuento suena</h1>
        <p>Elige un cuento y léelo en voz alta. Cuando digas «perro», ladra. Cuando digas «lluvia», llueve.</p></div>
        <div class="temas" role="group" aria-label="Temas">${Object.entries(TEMAS).filter(([t]) => t !== 'propios' || propios.length).map(([t, n]) => `<button type="button" data-tema="${t}" aria-pressed="${t === tema}">${n}</button>`).join('')}</div>
        <ul class="estante">${todos().filter(delTema).map((c) => `<li><a class="tapa" href="#leer-${esc(c.id)}">${Dibujos.escena(c.tapa || idsDe(c.titulo + ' ' + c.paginas.join(' ')).slice(0, 4), c.cielo).replaceAll('#cielo', '#cielo-' + c.id).replace('id="cielo"', `id="cielo-${esc(c.id)}"`).replace(/ role="(button|group)"| tabindex="0"| aria-label="[^"]*"/g, '').replace('<svg', '<svg aria-hidden="true"')}<h2>${esc(c.titulo)}</h2></a>
          ${propios.includes(c) ? `<div class="propio"><button class="suave" type="button" data-editar="${esc(c.id)}">Editar</button><button class="suave" type="button" data-borrar="${esc(c.id)}">Borrar</button></div>` : ''}</li>`).join('')}</ul>
        <p class="nota pie">El micrófono solo se enciende cuando lo pides. La app no graba nada, pero la voz se envía al servicio del navegador, o al de Claude si la abres ahí, para convertirla en texto.</p>`;
    },
    libre() {
      enEscena = [];
      oyente = crearOyente(buscar);
      vista.innerHTML = `<div class="portada"><h1>Inventa un cuento</h1><p>Cuenta lo que quieras. Lo que nombres aparece y suena. También puedes tocar los sonidos.</p></div>
        <div class="libro"><div class="lamina"></div></div>
        <div class="teclas">${Object.values(SONIDOS).map((s) => `<button type="button" data-tecla="${s.id}" data-sonido="${s.id}">${Dibujos.icono(s.id)}${s.nombre}</button>`).join('')}</div>`;
      pintarEscena();
      decir(hayVoz() ? 'Toca «Empezar» y cuenta tu historia.' : 'Este navegador no puede escuchar la voz. Toca los sonidos de abajo.');
    },
    crear() {
      const b = leer('borrador', {});
      vista.innerHTML = `<form><h1>${b.id ? 'Editar cuento' : 'Escribe tu cuento'}</h1>
        <label>Título<input id="f-titulo" maxlength="80" required value="${esc(b.titulo || '')}"></label>
        <label>Cuento<textarea id="f-texto" required placeholder="Había una vez un gato que quería ver el mar…">${esc(b.texto || '')}</textarea></label>
        <p class="nota">Deja una línea en blanco para pasar a otra página.</p>
        <label>Cielo<select id="f-cielo">${[['dia', 'De día'], ['tarde', 'Atardecer'], ['noche', 'De noche'], ['gris', 'Nublado']].map(([v, n]) => `<option value="${v}"${b.cielo === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <p id="f-suena" role="status"></p>
        <div><button>Guardar y leer</button> ${b.id ? '<button class="suave" type="button" id="f-nuevo">Empezar uno nuevo</button>' : ''}</div></form>`;
      const f = vista.querySelector('form');
      const datos = () => ({ id: b.id, titulo: $('f-titulo').value, texto: $('f-texto').value, cielo: $('f-cielo').value });
      const contar = () => {
        const ids = idsDe($('f-texto').value);
        $('f-suena').textContent = ids.length
          ? 'Va a sonar: ' + ids.map((i) => SONIDOS[i].nombre.toLowerCase()).join(', ') + '.'
          : 'Todavía no hay palabras con sonido. Prueba con perro, lluvia, tren, puerta o magia.';
      };
      contar();
      f.oninput = () => { guardar('borrador', datos()); contar(); };
      if (b.id) $('f-nuevo').onclick = () => { guardar('borrador', {}); PANTALLAS.crear(); };
      f.onsubmit = (e) => {
        e.preventDefault();
        const d = datos();
        const paginas = d.texto.split(/\n\s*\n/).map((s) => s.trim()).filter((s) => palabras(s).length);
        if (!paginas.length || !d.titulo.trim()) { $('f-suena').textContent = 'Falta el título o el texto del cuento.'; return; }
        const c = { id: d.id || 'mio-' + Date.now().toString(36), titulo: d.titulo.trim(), cielo: d.cielo, paginas };
        propios = propios.some((x) => x.id === c.id) ? propios.map((x) => (x.id === c.id ? c : x)) : [c, ...propios];
        if (guardar('propios', propios)) guardar('borrador', {});
        location.hash = 'leer-' + c.id;
      };
    },
  };

  function ruta() {
    apagar(); Sonidos.callar(); clearTimeout(giro); giro = null;
    seguidor = oyente = null;
    const h = location.hash.slice(1);
    const c = h.startsWith('leer-') && todos().find((x) => 'leer-' + x.id === h);
    modo = c ? 'leer' : PANTALLAS[h] ? h : 'biblioteca';
    const barra = modo === 'leer' || modo === 'libre';
    $('barra').hidden = !barra;
    document.body.classList.toggle('leyendo', barra);
    $('anterior').hidden = $('siguiente').hidden = modo !== 'leer';
    $('micro').style.gridColumn = modo === 'leer' ? '2' : '1/-1';
    document.querySelectorAll('nav a').forEach((a) =>
      a.hash === '#' + (modo === 'leer' ? 'biblioteca' : modo) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    pintarMicro();
    c ? abrir(c) : PANTALLAS[modo]();
    scrollTo(0, 0);
  }

  // ---- Toques y teclado ----
  vista.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tema]');
    if (t) {
      tema = t.dataset.tema;
      PANTALLAS.biblioteca();
      vista.querySelector(`[data-tema="${tema}"]`).focus({ preventScroll: true });
      return;
    }
    const b = e.target.closest('[data-editar],[data-borrar]');
    if (b?.dataset.editar) {
      const c = propios.find((x) => x.id === b.dataset.editar);
      guardar('borrador', { ...c, texto: c.paginas.join('\n\n'), paginas: undefined });
      location.hash = 'crear';
      return;
    }
    if (b) {
      if (!b.dataset.seguro) { b.dataset.seguro = 1; b.textContent = '¿Seguro? Toca otra vez para borrar'; return; }
      propios = propios.filter((x) => x.id !== b.dataset.borrar);
      guardar('propios', propios);
      if (leer('borrador', {}).id === b.dataset.borrar) guardar('borrador', {});
      return PANTALLAS.biblioteca();
    }
    if (e.target.closest('a')) return;
    const w = e.target.closest('.p');
    if (w) {
      clearTimeout(giro); giro = null;
      saltarA(+w.dataset.i);
      marcar();
    }
    const s = e.target.closest('[data-sonido]');
    if (s) modo === 'libre' ? aparecer(s.dataset.sonido) : sonar(s.dataset.sonido, s.dataset.i);
  });
  addEventListener('keydown', (e) => {
    if (e.target.matches('input,textarea,select')) return;
    if (e.key === 'ArrowRight') irA(pagina + 1);
    else if (e.key === 'ArrowLeft') irA(pagina - 1);
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]')) {
      e.preventDefault();
      e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
  });

  Sonidos.cargar();
  const v = leer('volumen', 0.8);
  $('volumen').value = v; Sonidos.volumen(v);
  $('volumen').oninput = (e) => { Sonidos.volumen(+e.target.value); guardar('volumen', +e.target.value); };
  // ---- Aplicación instalable ----
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  let oferta;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); oferta = e; $('instalar').hidden = false; });
  addEventListener('appinstalled', () => { $('instalar').hidden = true; });
  $('instalar').onclick = () => { $('instalar').hidden = true; oferta?.prompt(); oferta = null; };

  addEventListener('hashchange', ruta);
  addEventListener('pagehide', () => apagar());
  ruta();
}
