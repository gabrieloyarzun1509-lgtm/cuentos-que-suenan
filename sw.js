/* Guarda la app completa para abrirla sin internet. Responde con lo guardado
   y lo actualiza por detrás: los cambios se ven la siguiente vez que se abre. */
const CAJA = 'cuentos-v1';
const AUDIOS = 'perro gato vaca oveja pajaro leon rana caballo lluvia trueno viento mar fuego noche campana puerta pasos tren auto magia aplauso tambor corazon';
const ARCHIVOS = [
  './', 'estilos.css', 'manifest.webmanifest',
  ...['seguidor', 'sonidos', 'dibujos', 'cuentos', 'app'].map((f) => `js/${f}.js`),
  ...['andika-latin-400', 'andika-latin-700', 'baloo-2-latin-700', 'baloo-2-latin-800'].map((f) => `fuentes/${f}-normal.woff2`),
  ...['180', '192', '512'].map((f) => `iconos/${f}.png`),
  ...AUDIOS.split(' ').map((f) => `audio/${f}.mp3`),
];

addEventListener('install', (e) => {
  e.waitUntil(caches.open(CAJA).then((c) => c.addAll(ARCHIVOS)).then(() => skipWaiting()));
});
addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('cuentos-') && k !== CAJA).map((k) => caches.delete(k))))
    .then(() => clients.claim()));
});
addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CAJA).then(async (c) => {
    const guardado = await c.match(e.request.mode === 'navigate' ? './' : e.request);
    const red = fetch(e.request).then((r) => {
      if (r.ok && e.request.mode !== 'navigate') c.put(e.request, r.clone());
      else if (r.ok) c.put('./', r.clone());
      return r;
    });
    if (!guardado) return red;
    e.waitUntil(red.catch(() => {}));
    return guardado;
  }));
});
