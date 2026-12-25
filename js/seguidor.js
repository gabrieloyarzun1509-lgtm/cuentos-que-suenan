/* Sigue la lectura: compara lo que oye el micrófono con el texto del cuento.
   No usa el DOM, así que se puede probar con vitest. */
(() => {
  const normalizar = (s) =>
    s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const palabras = (s) => (s.match(/[\p{L}\p{N}]+/gu) || []).map(normalizar);

  function distancia(a, b) {
    let fila = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const nueva = [i];
      for (let j = 1; j <= b.length; j++) {
        nueva[j] = Math.min(fila[j] + 1, nueva[j - 1] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      fila = nueva;
    }
    return fila[b.length];
  }

  // El reconocimiento de voz se equivoca un poco: tolera 1 letra en palabras
  // medianas y 2 en largas. Las cortas deben ser iguales.
  function parecidas(a, b) {
    if (a === undefined || b === undefined) return false;
    if (a === b) return true;
    const n = Math.min(a.length, b.length);
    if (n < 4 || Math.abs(a.length - b.length) > 2) return false;
    return distancia(a, b) <= (n >= 7 ? 2 : 1);
  }

  const MIRAR = 30; // cuántas palabras adelante se busca si el lector se salta algo
  const SALTO_CORTO = 4;

  /* Avanza por `texto` desde `base` según lo `oido`.
     Devuelve la nueva posición y los índices de palabras por las que se pasó. */
  function alinear(texto, base, oido) {
    let p = base;
    const pasadas = [];
    for (let i = 0; i < oido.length; i++) {
      const w = oido[i];
      for (let j = p; j < Math.min(texto.length, p + MIRAR); j++) {
        if (!parecidas(w, texto[j])) continue;
        const salto = j - p;
        const cerca = salto <= (w.length < 4 ? 1 : 2);
        const confirmado =
          parecidas(oido[i + 1], texto[j + 1]) &&
          (salto <= 10 || parecidas(oido[i + 2], texto[j + 2]));
        if (!cerca && !confirmado) continue;
        // Si el salto fue corto, las palabras de en medio se leyeron pero se oyeron mal.
        for (let k = salto <= SALTO_CORTO ? p : j; k <= j; k++) pasadas.push(k);
        p = j + 1;
        break;
      }
    }
    return { pos: p, pasadas };
  }

  /* El navegador tarda en reconocer la voz. Para que el sonido caiga justo, se
     dispara cuando faltan `adelanto` palabras para llegar a él. */
  function porSonar(pasadas, pos, limite, adelanto) {
    const r = [...pasadas];
    if (pasadas.length) for (let i = pos; i < Math.min(limite, pos + adelanto); i++) r.push(i);
    return r;
  }

  const empiezaCon = (a, b) => b.length > 0 && a.length >= b.length && b.every((w, i) => a[i] === w);

  /* El navegador reenvía cada frase muchas veces mientras la corrige. Cada tramo
     recuerda dónde empezó, y así repetirlo nunca adelanta el cuento. */
  function crearSeguidor(texto) {
    let pos = 0;
    let tramos = [];
    let vistas = new Set();
    return {
      get pos() { return pos; },
      nuevaSesion() { tramos = []; },
      irA(p) {
        pos = p;
        vistas = new Set([...vistas].filter((i) => i < p));
        tramos.forEach((t) => { t.base = p; t.desde = t.oido.length; });
      },
      oir(n, frase) {
        const oido = palabras(frase);
        if (!tramos[n]) {
          const antes = tramos[n - 1];
          // Chrome en Android repite la frase anterior dentro de la nueva.
          tramos[n] = antes && empiezaCon(oido, antes.oido)
            ? { base: antes.base, desde: antes.desde }
            : { base: pos, desde: 0 };
        }
        const t = tramos[n];
        t.oido = oido;
        const r = alinear(texto, t.base, oido.slice(t.desde));
        pos = Math.max(pos, r.pos);
        const nuevas = r.pasadas.filter((i) => !vistas.has(i));
        nuevas.forEach((i) => vistas.add(i));
        return nuevas;
      },
    };
  }

  /* Modo libre: no hay texto, solo se buscan palabras con sonido. */
  function crearOyente(buscar) {
    let tramos = [];
    return {
      nuevaSesion() { tramos = []; },
      oir(n, frase) {
        const oido = palabras(frase);
        if (!tramos[n]) {
          const antes = tramos[n - 1];
          tramos[n] = { sonados: antes && empiezaCon(oido, antes.oido) ? { ...antes.sonados } : {} };
        }
        const t = tramos[n];
        t.oido = oido;
        const cuenta = {};
        const nuevos = [];
        for (const w of oido) {
          const id = buscar(w);
          if (!id) continue;
          cuenta[id] = (cuenta[id] || 0) + 1;
          if (cuenta[id] > (t.sonados[id] || 0)) {
            t.sonados[id] = cuenta[id];
            nuevos.push(id);
          }
        }
        return nuevos;
      },
    };
  }

  globalThis.Seguidor = { normalizar, palabras, parecidas, alinear, porSonar, crearSeguidor, crearOyente };
})();
