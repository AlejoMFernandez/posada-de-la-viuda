// Posada de la Viuda · demo liviana (experimento A, Rocha)
import { montarMapas } from '../kit/mapa.js';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const d = document.documentElement;
const celu = () => matchMedia('(max-width: 899px)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WA = '59898193136';
const ICO = {
  izq: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>',
  der: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>',
};
const irA = (el, block = 'start') => el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block });
const cargaImg = (im, box) => { const ok = () => { im.classList.add('ok'); box?.classList.remove('carga-f'); }; if (im.complete && im.naturalWidth) ok(); else { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', ok, { once: true }); } };

/* =================== INTRO =================== */
(function intro() {
  const hero = $('.hero');
  const entrar = () => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('dentro'); io.unobserve(e.target); } }), { threshold: 0.2 });
    io.observe(hero);
  };
  if (!d.classList.contains('con-intro')) { $('#intro')?.remove(); hero.classList.add('dentro'); return; }
  const foto = $('.ha-foto img');
  const lista = foto.complete ? Promise.resolve() : new Promise(r => { foto.addEventListener('load', r, { once: true }); foto.addEventListener('error', r, { once: true }); });
  const t0 = performance.now();
  Promise.race([Promise.all([document.fonts ? document.fonts.ready : 0, lista]), new Promise(r => setTimeout(r, 1600))]).then(() => {
    setTimeout(() => {
      d.classList.add('listo'); entrar();
      setTimeout(() => { $('#intro')?.remove(); d.classList.remove('con-intro'); }, 900);
    }, Math.max(0, (celu() ? 1350 : 1500) - (performance.now() - t0)));
  });
})();

/* =================== ENTRADAS AL SCROLL =================== */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: 0.18 });
$$('.rv').forEach(el => io.observe(el));
let pendRv = false;
addEventListener('scroll', () => {
  if (pendRv) return; pendRv = true;
  requestAnimationFrame(() => { pendRv = false; $$('.rv:not(.visto)').forEach(el => { if (el.getBoundingClientRect().top < innerHeight * 0.92) { el.classList.add('visto'); io.unobserve(el); } }); });
}, { passive: true });

/* =================== BARRA, MENÚ Y BOTÓN FIJO =================== */
(function barra() {
  const b = $('[data-barra]');
  let vHero = true;
  const pintar = () => { b.classList.toggle('ver', !vHero); };
  new IntersectionObserver(([e]) => { vHero = e.isIntersecting; pintar(); }, { rootMargin: '0px 0px -55% 0px' }).observe($('.hero'));
  window.__pintarFijo = pintar;

  const menu = $('[data-menu]');
  const abrir = () => { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('on')); document.body.style.overflow = 'hidden'; $$('[data-menu-abrir]').forEach(x => x.setAttribute('aria-expanded', 'true')); $('[data-menu-cerrar]').focus(); };
  const cerrar = () => { menu.classList.remove('on'); document.body.style.overflow = ''; $$('[data-menu-abrir]').forEach(x => x.setAttribute('aria-expanded', 'false')); setTimeout(() => { menu.hidden = true; }, 320); };
  $$('[data-menu-abrir]').forEach(x => x.addEventListener('click', abrir));
  $('[data-menu-cerrar]').addEventListener('click', cerrar);
  $$('a', menu).forEach(a => a.addEventListener('click', cerrar));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) cerrar(); });
})();

/* =================== HABITACIONES (datos) =================== */
const HAB = {
  bal: { nombre: 'Doble con balcón', corto: 'Doble con balcón', k: 'Balcón propio', fotos: 7,
    s: [['bal-s1', 0], ['bal-s2', 2], ['bal-s3', 4], ['bal-s4', 6]],
    desc: 'Cabecero turquesa, acolchado floreado y balcón propio con mesa y sillas mirando al jardín y la pileta. Con heladerita, tele y pava.',
    tags: ['1 cama doble', 'Balcón propio', 'Aire acondicionado', 'Baño privado'] },
  est: { nombre: 'Doble estándar', corto: 'Doble estándar', k: 'Tablas pintadas', fotos: 4,
    desc: 'Cabecero de tablas pintadas con los colores de la costa, lámparas cálidas y un rincón de madera para el mate.',
    tags: ['1 cama doble', 'Baño privado', 'Wi-Fi', 'Desayuno incluido'] },
  peq: { nombre: 'Doble pequeña', corto: 'Doble pequeña', k: 'La más chica', fotos: 5,
    desc: 'Chica y cálida: cabecero verde agua, estante de madera, tele y aire acondicionado. Ideal para una escapada.',
    tags: ['1 cama doble', 'Baño privado', 'Tele', 'Aire acondicionado'] },
};
const est = { u: 'bal', cant: 1, llega: null, sale: null };
const oyentes = [];
const setHab = u => { est.u = u; oyentes.forEach(f => f()); };

/* =================== RESERVAS =================== */
const sumar = (f, n) => { const x = new Date(f); x.setDate(x.getDate() + n); return x; };
const fmtDia = f => f.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
const fmtLargo = f => f.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
(function reservas() {
  // habitación
  const elige = $('[data-hab-elige]');
  elige.innerHTML = Object.entries(HAB).map(([id, H]) => `<button class="hab-op" type="button" role="radio" data-u="${id}" aria-checked="false"><img src="img/u/${id}-1-t.webp" alt="" width="56" height="44" loading="lazy" decoding="async"><span><b>${H.nombre}</b><small>${H.k} · para 2</small></span></button>`).join('');
  const pintarU = () => { $$('.hab-op', elige).forEach(b => b.setAttribute('aria-checked', String(b.dataset.u === est.u))); render(); };
  oyentes.push(pintarU);
  elige.addEventListener('click', e => { const b = e.target.closest('.hab-op'); if (b) setHab(b.dataset.u); });
  $('[data-ver-det]').addEventListener('click', e => { e.preventDefault(); irAHab(est.u); });

  // cantidad
  const pintarCant = () => { $('[data-cant]').textContent = est.cant; $('[data-menos]').disabled = est.cant <= 1; $('[data-mas]').disabled = est.cant >= 4; render(); };
  $('[data-menos]').addEventListener('click', () => { est.cant = Math.max(1, est.cant - 1); pintarCant(); });
  $('[data-mas]').addEventListener('click', () => { est.cant = Math.min(4, est.cant + 1); pintarCant(); });

  // calendario (abierto todo el año)
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const fin = sumar(hoy, 365);
  const mesMin = new Date(hoy.getFullYear(), hoy.getMonth(), 1), mesMax = new Date(fin.getFullYear(), fin.getMonth(), 1);
  let mes = new Date(mesMin);
  const cont = $('[data-meses]');
  const fmtMes = f => f.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }).replace(' de ', ' ');
  function htmlMes(m) {
    const pri = (m.getDay() + 6) % 7, dias = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    let h = `<div class="mes"><h3>${fmtMes(m)}</h3><div class="sem" aria-hidden="true"><span>lu</span><span>ma</span><span>mi</span><span>ju</span><span>vi</span><span>sá</span><span>do</span></div><div class="grilla">`;
    for (let k = 0; k < pri; k++) h += '<span></span>';
    for (let n = 1; n <= dias; n++) {
      const f = new Date(m.getFullYear(), m.getMonth(), n);
      const off = f < hoy || f > fin;
      let c = 'dia';
      if (+f === +hoy) c += ' hoy';
      if (est.llega && +f === +est.llega) c += est.sale ? ' llega' : ' llega sola';
      else if (est.sale && +f === +est.sale) c += ' sale';
      else if (est.llega && est.sale && f > est.llega && f < est.sale) c += ' en';
      h += `<button type="button" class="${c}" data-t="${+f}" ${off ? 'disabled' : ''} aria-label="${fmtLargo(f)}">${n}</button>`;
    }
    return h + '</div></div>';
  }
  function pintarCal() {
    const m2 = new Date(mes.getFullYear(), mes.getMonth() + 1, 1);
    cont.innerHTML = htmlMes(mes) + (!celu() && m2 <= mesMax ? htmlMes(m2) : '');
    $('[data-prev]').disabled = mes <= mesMin;
    $('[data-next]').disabled = (celu() ? mes : m2) >= mesMax;
    $('[data-ayuda]').textContent = !est.llega ? 'Tocá el día que llegás' : !est.sale ? 'Ahora tocá el día que te vas' : 'Listo · tocá otro día para cambiar';
  }
  cont.addEventListener('click', e => {
    const b = e.target.closest('.dia'); if (!b || b.disabled) return;
    const f = new Date(+b.dataset.t);
    if (!est.llega || est.sale || f <= est.llega) { est.llega = f; est.sale = null; } else est.sale = f;
    pintarCal(); render();
    if (est.sale && celu()) setTimeout(() => irA($('.ficha'), 'center'), 260);
  });
  const limpiarPre = () => $$('.dia.pre, .dia.pre-fin, .dia.previendo', cont).forEach(d => d.classList.remove('pre', 'pre-fin', 'previendo'));
  cont.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch' || !est.llega || est.sale) return;
    const b = e.target.closest('.dia'); limpiarPre();
    if (!b || b.disabled) return;
    const t = +b.dataset.t, t0 = +est.llega; if (t <= t0) return;
    $$('.dia', cont).forEach(d => { const x = +d.dataset.t; if (x > t0 && x < t) d.classList.add('pre'); else if (x === t) d.classList.add('pre-fin'); else if (x === t0) d.classList.add('previendo'); });
  });
  cont.addEventListener('pointerleave', limpiarPre);
  $('[data-prev]').addEventListener('click', () => { mes = new Date(mes.getFullYear(), mes.getMonth() - 1, 1); pintarCal(); });
  $('[data-next]').addEventListener('click', () => { mes = new Date(mes.getFullYear(), mes.getMonth() + 1, 1); pintarCal(); });
  let ancho = celu(); addEventListener('resize', () => { if (celu() !== ancho) { ancho = celu(); pintarCal(); } }, { passive: true });

  function render() {
    $('[data-r-llega]').textContent = est.llega ? fmtDia(est.llega) : '—';
    $('[data-r-sale]').textContent = est.sale ? fmtDia(est.sale) : '—';
    const noches = est.llega && est.sale ? Math.round((est.sale - est.llega) / 864e5) : 0;
    $('[data-r-noches]').textContent = noches || '—';
    const H = HAB[est.u];
    $('[data-r-nota]').textContent = noches
      ? `${est.cant > 1 ? est.cant + ' habitaciones' : '1 habitación'} ${H.nombre.toLowerCase()} · ${noches} ${noches === 1 ? 'noche' : 'noches'} con desayuno. Te pasamos la tarifa directa, sin comisión de plataforma.`
      : 'Todas las habitaciones son dobles, con desayuno incluido. Precio directo, sin comisión de plataforma.';
    $('[data-reservar]').disabled = !noches;
    est.noches = noches;
  }
  pintarCal(); pintarCant(); pintarU();

  // popup
  const capa = $('[data-modal]'), form = $('form', capa);
  let y0 = 0;
  const abrir = () => {
    const H = HAB[est.u];
    $('[data-modal-res]').textContent = `${est.cant > 1 ? est.cant + ' × ' : ''}${H.nombre} · del ${fmtDia(est.llega)} al ${fmtDia(est.sale)} · ${est.noches} ${est.noches === 1 ? 'noche' : 'noches'}`;
    capa.hidden = false; y0 = scrollY;
    document.body.style.cssText = `position:fixed;top:-${y0}px;left:0;right:0;width:100%`; document.body.classList.add('modal-on'); window.__pintarFijo?.();
    requestAnimationFrame(() => capa.classList.add('on'));
    setTimeout(() => { if (!celu()) $('#mNombre').focus(); }, 300);
  };
  const cerrar = () => {
    capa.classList.remove('on'); document.body.classList.remove('modal-on');
    setTimeout(() => { capa.hidden = true; document.body.style.cssText = ''; d.style.scrollBehavior = 'auto'; scrollTo(0, y0); d.style.scrollBehavior = ''; window.__pintarFijo?.(); }, 300);
  };
  $('[data-reservar]').addEventListener('click', abrir);
  $('[data-modal-x]').addEventListener('click', cerrar);
  capa.addEventListener('click', e => { if (e.target === capa) cerrar(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !capa.hidden) cerrar(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const nombre = form.nombre.value.trim();
    if (!nombre) { $('[data-modal-err]').textContent = 'Poné tu nombre así sabemos a quién responder.'; form.nombre.focus(); return; }
    $('[data-modal-err]').textContent = '';
    const H = HAB[est.u];
    const l = [`¡Hola! Soy ${nombre} y quiero reservar en la Posada de la Viuda:`,
      `• ${est.cant > 1 ? est.cant + ' habitaciones' : '1 habitación'} ${H.nombre.toLowerCase()}`,
      `• Llego el ${fmtLargo(est.llega)} y me voy el ${fmtLargo(est.sale)} (${est.noches} ${est.noches === 1 ? 'noche' : 'noches'})`];
    if (form.nota.value.trim()) l.push(form.nota.value.trim());
    l.push('¿Tienen disponibilidad y cuál es la tarifa directa?');
    const a = document.createElement('a'); a.href = `https://wa.me/${WA}?text=${encodeURIComponent(l.join('\n'))}`; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    cerrar();
  });
})();

/* =================== CARRUSEL (dedo y mouse, desde cualquier punto) =================== */
function carrusel(box, pista, n, alTocar) {
  let i = 0;
  const ir = k => { i = Math.max(0, Math.min(n - 1, k)); pista.style.transform = `translateX(${-i * 100}%)`; $$('.puntos i', box).forEach((p, j) => p.classList.toggle('on', j === i)); const c = $('.cont', box); if (c) c.textContent = `${i + 1} / ${n}`; };
  let x0 = null, y0 = 0, dx = 0, horiz = null, w = 1, id = null;
  box.addEventListener('dragstart', e => e.preventDefault());
  box.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; y0 = e.clientY; dx = 0; horiz = null; w = box.clientWidth; id = e.pointerId; });
  box.addEventListener('pointermove', e => {
    if (x0 === null) return;
    const mx = e.clientX - x0, my = e.clientY - y0;
    if (horiz === null && (Math.abs(mx) > 6 || Math.abs(my) > 6)) { horiz = Math.abs(mx) > Math.abs(my); if (horiz) { box.setPointerCapture(id); box.classList.add('arrastra'); } }
    if (!horiz) return;
    dx = mx; pista.style.transform = `translateX(calc(${-i * 100}% + ${dx}px))`;
  });
  const fin = () => {
    if (x0 === null) return;
    box.classList.remove('arrastra');
    if (horiz) { if (Math.abs(dx) > w * 0.16) ir(i + (dx < 0 ? 1 : -1)); else ir(i); }
    else if (horiz === null && alTocar) alTocar(i);
    x0 = null;
  };
  box.addEventListener('pointerup', fin);
  box.addEventListener('pointercancel', () => { x0 = null; box.classList.remove('arrastra'); ir(i); });
  $('.fl.izq', box)?.addEventListener('click', e => { e.stopPropagation(); ir(i - 1); });
  $('.fl.der', box)?.addEventListener('click', e => { e.stopPropagation(); ir(i + 1); });
  box.tabIndex = 0;
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') ir(i + 1); if (e.key === 'ArrowLeft') ir(i - 1); if (e.key === 'Enter' && alTocar) alTocar(i); });
  ir(0);
  return { get i() { return i; } };
}

/* =================== HABITACIONES (tarjetas) =================== */
function irAHab(u) { const c = $(`.u-card[data-u="${u}"]`); irA(c); c.classList.add('brilla'); setTimeout(() => c.classList.remove('brilla'), 1800); }
function irAReserva(u) { setHab(u); irA($('#reservar')); }
const cuadros = id => HAB[id].s || Array.from({ length: HAB[id].fotos }, (_, k) => [`${id}-${k + 1}-t`, k]);
(function habitaciones() {
  const cont = $('[data-unidades]');
  cont.innerHTML = Object.entries(HAB).map(([id, H]) => `
    <article class="u-card rv" data-u="${id}">
      <div class="u-fotos" role="group" aria-roledescription="carrusel" aria-label="Fotos de la habitación ${H.nombre}">
        <div class="pista">${cuadros(id).map(([f], k) => `<div class="marco carga-f"><img class="img-f" src="img/u/${f}.webp" alt="${H.nombre}, foto ${k + 1}" width="760" height="570" loading="lazy" decoding="async" draggable="false"></div>`).join('')}</div>
        <span class="cont"></span><div class="puntos">${'<i></i>'.repeat(cuadros(id).length)}</div>
        <button class="fl izq" type="button" aria-label="Foto anterior">${ICO.izq}</button><button class="fl der" type="button" aria-label="Foto siguiente">${ICO.der}</button>
      </div>
      <div class="u-info">
        <p class="u-k">${H.k} · para 2</p>
        <h3>${H.nombre}</h3>
        <p>${H.desc}</p>
        <ul class="u-tags">${H.tags.map(t => `<li>${t}</li>`).join('')}</ul>
        <div class="u-acc"><button class="btn-ola" type="button" data-fechas><span>Ver fechas</span></button><button class="link-ola" type="button" data-todas>Ver las ${H.fotos} fotos</button></div>
      </div>
    </article>`).join('');
  $$('.u-card', cont).forEach(card => {
    const id = card.dataset.u, H = HAB[id], box = $('.u-fotos', card);
    $$('img', box).forEach(im => cargaImg(im, im.parentElement));
    const fotos = Array.from({ length: H.fotos }, (_, k) => `img/u/${id}-${k + 1}.webp`);
    const cs = cuadros(id);
    const car = carrusel(box, $('.pista', box), cs.length, i => abrirVisor(H.nombre, fotos, cs[i][1], id));
    $('[data-todas]', card).addEventListener('click', () => abrirVisor(H.nombre, fotos, cs[car.i][1], id));
    $('[data-fechas]', card).addEventListener('click', () => irAReserva(id));
    io.observe(card);
  });
})();

/* =================== VISOR (foto completa en pantalla) =================== */
const visor = $('[data-visor]'), vp = $('[data-vpista]');
let vFotos = [], vY = 0;
function abrirVisor(tit, fotos, i = 0, hab = null) {
  vFotos = fotos;
  vp.innerHTML = fotos.map((f, k) => `<figure><img src="${f}" alt="${tit}, foto ${k + 1}" decoding="async" draggable="false"></figure>`).join('');
  $('[data-vtit]').textContent = tit;
  const r = $('[data-vreservar]'); r.hidden = !hab;
  r.onclick = hab ? e => { e.preventDefault(); cerrarVisor(); setTimeout(() => irAReserva(hab), 60); } : null;
  visor.hidden = false; vY = scrollY; document.body.classList.add('modal-on'); window.__pintarFijo?.();
  document.body.style.cssText = `position:fixed;top:-${vY}px;left:0;right:0;width:100%`;
  requestAnimationFrame(() => { vp.scrollLeft = i * vp.clientWidth; contar(); });
  $('[data-vx]').focus();
}
const contar = () => { const i = Math.round(vp.scrollLeft / Math.max(1, vp.clientWidth)); $('[data-vcont]').textContent = `${i + 1} / ${vFotos.length}`; };
vp.addEventListener('scroll', () => requestAnimationFrame(contar), { passive: true });
function cerrarVisor() { sacarZoom(); visor.hidden = true; document.body.classList.remove('modal-on'); document.body.style.cssText = ''; d.style.scrollBehavior = 'auto'; scrollTo(0, vY); d.style.scrollBehavior = ''; window.__pintarFijo?.(); }
$('[data-vx]').addEventListener('click', cerrarVisor);
$('[data-vprev]').addEventListener('click', () => vp.scrollBy({ left: -vp.clientWidth, behavior: 'smooth' }));
$('[data-vnext]').addEventListener('click', () => vp.scrollBy({ left: vp.clientWidth, behavior: 'smooth' }));
visor.addEventListener('click', e => {
  if (e.target.tagName === 'IMG' && vp.contains(e.target)) { alternarZoom(e.target, e); return; }
  if (visor.classList.contains('zoom')) { sacarZoom(); return; }
  if (e.target === visor || e.target.tagName === 'FIGURE') cerrarVisor();
});
addEventListener('keydown', e => {
  if (visor.hidden) return;
  if (e.key === 'Escape') { visor.classList.contains('zoom') ? sacarZoom() : cerrarVisor(); return; }
  if (visor.classList.contains('zoom')) return;
  if (e.key === 'ArrowRight') $('[data-vnext]').click();
  if (e.key === 'ArrowLeft') $('[data-vprev]').click();
});
function origen(img, x, y) {
  const r = img.getBoundingClientRect(), s = img.closest('figure').classList.contains('z') ? 2.4 : 1;
  const bw = r.width / s, bh = r.height / s, l = r.left + (r.width - bw) / 2, t = r.top + (r.height - bh) / 2;
  img.style.transformOrigin = `${Math.max(0, Math.min(100, (x - l) / bw * 100))}% ${Math.max(0, Math.min(100, (y - t) / bh * 100))}%`;
}
function alternarZoom(img, e) { const f = img.closest('figure'); if (f.classList.contains('z')) { sacarZoom(); return; } origen(img, e.clientX, e.clientY); f.classList.add('z'); visor.classList.add('zoom'); $('[data-vayuda]').textContent = 'Mové para recorrer · tocá para alejar'; }
function sacarZoom() { $('figure.z', vp)?.classList.remove('z'); visor.classList.remove('zoom'); $('[data-vayuda]').textContent = 'Tocá la foto para acercar'; }
vp.addEventListener('pointermove', e => { if (!visor.classList.contains('zoom')) return; const img = $('figure.z img', vp); if (img) origen(img, e.clientX, e.clientY); });
vp.addEventListener('touchmove', e => { if (!visor.classList.contains('zoom')) return; e.preventDefault(); const img = $('figure.z img', vp), t = e.touches[0]; if (img && t) origen(img, t.clientX, t.clientY); }, { passive: false });
vp.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || visor.classList.contains('zoom')) return;
  e.preventDefault();
  const x0 = e.clientX, s0 = vp.scrollLeft, w = vp.clientWidth, i0 = Math.round(s0 / w);
  vp.style.scrollSnapType = 'none'; let movio = false;
  const m = ev => { const dx = ev.clientX - x0; if (Math.abs(dx) > 4) movio = true; vp.scrollLeft = s0 - dx; };
  const u = ev => {
    removeEventListener('pointermove', m); removeEventListener('pointerup', u);
    const dx = ev.clientX - x0, i = Math.max(0, Math.min(vFotos.length - 1, i0 + (dx < -60 ? 1 : dx > 60 ? -1 : 0)));
    vp.scrollTo({ left: i * w, behavior: 'smooth' }); setTimeout(() => { vp.style.scrollSnapType = ''; }, 420);
    if (movio) vp.addEventListener('click', ev2 => ev2.stopPropagation(), { capture: true, once: true });
  };
  addEventListener('pointermove', m); addEventListener('pointerup', u);
});

/* =================== WOW: la casa, de arriba a abajo =================== */
(function casa() {
  const torre = $('#caTorre'), gav = $('#caGav');
  let pend = false;
  const mover = () => {
    pend = false;
    const r = torre.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (innerHeight * 0.5 - r.top) / r.height));
    gav.style.transform = `translateY(${(p * (r.height - 40)).toFixed(1)}px) rotate(${(Math.sin(p * 18) * 6).toFixed(2)}deg)`;
  };
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(mover); } }, { passive: true });
  addEventListener('resize', mover, { passive: true });
  mover();
  // tocar una foto la abre completa (opcional), con las fotos de su piso
  $$('.piso', torre).forEach(piso => {
    const imgs = $$('.pf img', piso), tit = $('.pz-h', piso).textContent;
    imgs.forEach((im, k) => { im.closest('.pf').classList.add('carga-f'); cargaImg(im, im.closest('.pf')); im.closest('.pf-btn').addEventListener('click', () => abrirVisor(tit, imgs.map(x => x.dataset.full || x.getAttribute('src')), k)); });
  });
})();

/* =================== GALERÍA =================== */
(function galeria() {
  const G = [{ id: 'pileta', n: 'La pileta', f: 9 }, { id: 'desayuno', n: 'El desayuno', f: 5 }, { id: 'jardin', n: 'Jardín y noches', f: 12 }, { id: 'jacuzzi', n: 'Jacuzzi y tina', f: 5 }];
  const chips = $('[data-chips]'), mos = $('[data-mosaico]'), ver = $('[data-gal-ver]');
  let act = 0, movido = false;
  chips.innerHTML = G.map((g, i) => `<button class="chip" type="button" role="tab" aria-selected="${!i}" data-i="${i}">${g.n}<small>${g.f}</small></button>`).join('');
  function pintar(anim) {
    const g = G[act], n = celu() ? g.f : Math.min(5, g.f);
    mos.innerHTML = Array.from({ length: n }, (_, k) => `<button class="g-f carga-f${anim ? ' entra' : ''}" type="button" data-k="${k}" style="--dl:${k * 70}ms" aria-label="${g.n}, foto ${k + 1}"><img class="img-f" src="img/g/${g.id}-${k + 1}${!celu() && k === 0 ? '-g' : '-t'}.webp" alt="" width="640" height="480" loading="lazy" decoding="async">${!celu() && k === 4 && g.f > 5 ? `<span class="g-mas">+${g.f - 5} fotos</span>` : ''}</button>`).join('');
    $$('img', mos).forEach(im => cargaImg(im, im.parentElement));
    ver.textContent = `Ver las ${g.f} fotos`; mos.scrollLeft = 0;
    $$('.chip', chips).forEach((b, i) => b.setAttribute('aria-selected', String(i === act)));
  }
  const abrir = k => { const g = G[act]; abrirVisor(g.n, Array.from({ length: g.f }, (_, i) => `img/g/${g.id}-${i + 1}.webp`), k); };
  chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b || +b.dataset.i === act) return; act = +b.dataset.i; pintar(true); });
  mos.addEventListener('click', e => { if (movido) return; const f = e.target.closest('.g-f'); if (f) abrir(+f.dataset.k); });
  ver.addEventListener('click', () => abrir(0));
  mos.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || mos.scrollWidth <= mos.clientWidth) return;
    const x0 = e.clientX, s0 = mos.scrollLeft; movido = false; mos.style.scrollSnapType = 'none';
    const m = ev => { const dx = ev.clientX - x0; if (Math.abs(dx) > 4) movido = true; mos.scrollLeft = s0 - dx; };
    const u = () => { mos.style.scrollSnapType = ''; removeEventListener('pointermove', m); removeEventListener('pointerup', u); setTimeout(() => { movido = false; }, 0); };
    addEventListener('pointermove', m); addEventListener('pointerup', u);
  });
  let anc = celu(); addEventListener('resize', () => { if (celu() !== anc) { anc = celu(); pintar(); } }, { passive: true });
  pintar();
})();

/* =================== MAPA =================== */
montarMapas();
