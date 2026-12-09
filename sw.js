/* Ingeniería de producto · avisos a operadores (09/12/2026)
   Este archivo va en la raíz del repositorio, junto a index.html. Recibe las notificaciones aunque el
   aplicativo esté cerrado (basta con el navegador abierto) y confirma al servidor que se mostraron. */
const ICONO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAACxUlEQVR42u2bT6ryQAzAM2lFav2HoIj0AK7EhStP4C08mEvP8ZZduVI8guBCFBT/ayff4mPkaas+fVOftgkUF51OzW8yyZQkwrZtgpiJEAKICIrFIpir1QriKpZlgRlERwgROWWJCIjozAIQ0Q/g+8A4iA8AIkI+n4/cnvc8D+bzuW9xze+KSymhXC5Dr9cDy7KAiD5+O0gpARFhPB5Do9GAzWZz2gJXLaBYLEIikYiUFez3+8DFNIMGHw4HME0zUhZwOBx+5gMuI8GnA1C6XNMDIebCAOIOwNTlaC7jq2EYWk9xUkrf3kbE9wCg44/cc2Q6gWoHMBgMYLlcnh0w6vU6pFKpX6+8EAIWiwUMh8OTJyciKBQKUK1WtYRqAgBCRAIAchyH1us1ERFJKemWqPu1Wo3UPOrq9/tEROR5Hj0rx+ORiIi+vr5887darbMx10S9fzQaUSqVOtO1VCqRFgtIJpOAiGAYBniep/38gIhn1/F4hGQy+T5bQDkpIYTPWek80d1yuhwGGQADYAAMgAEwAAbAABgAA2AADIABMAAGwAAYAANgAAyAATAABnBPzLAmllKC53kPJTFUNinsZOtLAKTTaTAMI7Ss7tsDaLfbkMlkfpy9VWk1x3Gg0+m8rDYpNACu6z71XKVSeWl1WmgAHjV9VaiZy+U+bwuochVEPDm8R7O3qkb5Wnb5MkWuy0K0ANjtdiCl/FVqXD273W4D713Ov9vt/h6AWoVut+srkXlmLiICy7JOYVD9NhoNcF3XVyKjI2RqsYBarRbK/lQKZ7NZaDabN8f8KQCdFRtB5W9cJhdimRx/DDEA/hq8fiiJQvPUPV0CASQSici0zynnea0FyAwKaZPJJHJNU9PpNNAKBPyvvT0LaVFvm1OnzlKpFGwBs9ksvk4wDq2zNwHEoXVW6SelBNO27djFfuUD0uk0/ANMCvaruOgyugAAAABJRU5ErkJggg==';

function acuse(datos, tipo) {
  if (!datos || !datos.acuse || !datos.token) return Promise.resolve();
  return fetch(datos.acuse, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + datos.clave, apikey: datos.clave },
    body: JSON.stringify({ accion: 'acuse', token: datos.token, tipo })
  }).catch(() => {});
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', ev => ev.waitUntil(self.clients.claim()));

self.addEventListener('push', ev => {
  let datos = {};
  try { datos = ev.data ? ev.data.json() : {}; } catch (e) { datos = { titulo: 'Ingeniería de producto', cuerpo: ev.data ? ev.data.text() : '' }; }
  const titulo = datos.titulo || 'Ingeniería de producto';
  ev.waitUntil(Promise.all([
    self.registration.showNotification(titulo, {
      body: (datos.cuerpo || '') + '\nHaz clic para abrir el aplicativo.',
      icon: ICONO, badge: ICONO,
      tag: 'aviso-' + (datos.token || Date.now()),
      renotify: true,
      data: datos
    }).then(() => acuse(datos, 'recibido')),
    // si el aplicativo está abierto, que recargue la lista de archivos
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(lista => lista.forEach(c => c.postMessage({ tipo: 'aviso-push', datos: { titulo, cuerpo: datos.cuerpo } })))
  ]));
});

self.addEventListener('notificationclick', ev => {
  ev.notification.close();
  const datos = ev.notification.data || {};
  const destino = self.registration.scope;
  ev.waitUntil(Promise.all([
    acuse(datos, 'abierto'),
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(lista => {
      const abierta = lista.find(c => c.url.startsWith(destino));
      if (abierta) { abierta.postMessage({ tipo: 'abrir-corte' }); return abierta.focus(); }
      return self.clients.openWindow(destino);
    })
  ]));
});
