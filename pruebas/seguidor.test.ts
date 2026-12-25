import { describe, expect, it } from 'vitest';
import '../js/seguidor.js';
import '../js/sonidos.js';
import '../js/cuentos.js';

const { palabras, crearSeguidor, crearOyente } = (globalThis as any).Seguidor;
const { buscar, SONIDOS } = (globalThis as any).Sonidos;
const CUENTOS = (globalThis as any).CUENTOS;

const texto = palabras('Era de noche en la granja. El perro ladró y la vaca dijo muuu. Entonces el gallo cantó en la puerta.');
const en = (w: string) => texto.indexOf(w);

describe('seguidor de lectura', () => {
  it('avanza palabra a palabra y no repite al reenviarse la frase', () => {
    const s = crearSeguidor(texto);
    expect(s.oir(0, 'era de')).toEqual([0, 1]);
    expect(s.oir(0, 'era de noche')).toEqual([2]);
    for (let i = 0; i < 20; i++) expect(s.oir(0, 'era de noche')).toEqual([]);
    expect(s.pos).toBe(3);
  });
  it('tolera tildes y palabras mal oídas', () => {
    const s = crearSeguidor(texto);
    const v = s.oir(0, 'era de noche en la granja el pero ladro y la baca dijo');
    expect(v).toContain(en('perro'));
    expect(v).toContain(en('vaca'));
    expect(s.pos).toBe(en('dijo') + 1);
  });
  it('no avanza con conversación ajena', () => {
    const s = crearSeguidor(texto);
    s.oir(0, 'mamá quiero agua por favor el vaso azul');
    expect(s.pos).toBe(0);
  });
  it('se reubica si el lector salta una frase, sin disparar lo saltado', () => {
    const s = crearSeguidor(texto);
    s.oir(0, 'era de noche');
    const v = s.oir(1, 'entonces el gallo cantó');
    expect(v).not.toContain(en('vaca'));
    expect(v).toContain(en('gallo'));
  });
  it('soporta las frases acumuladas de Android', () => {
    const s = crearSeguidor(texto);
    s.oir(0, 'era de noche');
    s.oir(1, 'era de noche en la granja');
    s.oir(2, 'era de noche en la granja el perro');
    expect(s.pos).toBe(en('perro') + 1);
  });
  it('volver atrás permite que los sonidos se repitan', () => {
    const s = crearSeguidor(texto);
    s.oir(0, 'era de noche en la granja');
    s.irA(0);
    expect(s.oir(0, 'era de noche en la granja')).toEqual([]);
    expect(s.oir(1, 'era de noche')).toEqual([0, 1, 2]);
  });
  it('adelanta los sonidos sin salirse de la página', () => {
    const { porSonar } = (globalThis as any).Seguidor;
    expect(porSonar([0], 1, 10, 2)).toEqual([0, 1, 2]);
    expect(porSonar([8], 9, 10, 2)).toEqual([8, 9]);
    expect(porSonar([], 4, 10, 2)).toEqual([]);
  });
  it('sigue cada cuento incluido completo', () => {
    for (const c of CUENTOS) {
      const t = palabras(c.paginas.join(' '));
      const s = crearSeguidor(t);
      const vistas: number[] = [];
      for (let i = 0; i < t.length; i += 9)
        for (let k = 1; k <= 9; k++) vistas.push(...s.oir(i / 9, t.slice(i, i + k).join(' ')));
      expect(s.pos).toBe(t.length);
      expect(vistas).toEqual(t.map((_: string, i: number) => i));
    }
  });
});

describe('modo libre y sonidos', () => {
  it('cada mención suena una sola vez', () => {
    const o = crearOyente(buscar);
    expect(o.oir(0, 'había un perro')).toEqual(['perro']);
    expect(o.oir(0, 'había un perro y un gato')).toEqual(['gato']);
    expect(o.oir(0, 'había un perro y un gato y otro perro')).toEqual(['perro']);
    expect(o.oir(1, 'el perro')).toEqual(['perro']);
  });
  it('reconoce onomatopeyas alargadas', () => {
    expect(buscar('muuuuu')).toBe('vaca');
    expect(buscar('miaaau')).toBe('gato');
    expect(buscar('mesa')).toBeUndefined();
    expect(buscar('olla')).toBeUndefined(); // no es «ola»
  });
  it('hay 32 cuentos, sin repetir y con tema y tapa válidos', () => {
    expect(new Set(CUENTOS.map((c: any) => c.id)).size).toBe(32);
    for (const c of CUENTOS) {
      expect(['dormir', 'animales', 'aventura', 'magia', 'risa']).toContain(c.tema);
      c.tapa.forEach((id: string) => expect(SONIDOS[id], c.id).toBeDefined());
    }
  });
  it('toda página de los cuentos tiene algún sonido', () => {
    for (const c of CUENTOS) for (const p of c.paginas) {
      const ids = palabras(p).map(buscar).filter(Boolean);
      expect(ids.length, p).toBeGreaterThan(0);
      ids.forEach((id: string) => expect(SONIDOS[id]).toBeDefined());
    }
  });
});

describe('aplicación instalable', () => {
  it('guarda sin conexión todas las grabaciones', async () => {
    const { readFileSync, readdirSync } = await import('node:fs');
    const raiz = new URL('..', import.meta.url);
    const lista = readFileSync(new URL('sw.js', raiz), 'utf8').match(/AUDIOS = '([^']+)'/)![1].split(' ').sort();
    expect(lista).toEqual([...(globalThis as any).Sonidos.GRABADOS].sort());
    expect(lista).toEqual(readdirSync(new URL('audio', raiz)).map((f) => f.replace('.mp3', '')).sort());
  });
});
