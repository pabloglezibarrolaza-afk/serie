/* Al tocar un nivel se ve en grande, con la aparición del paquete (.is-changing en marca.css) */
(() => {
  const botones = [...document.querySelectorAll('.fila-niveles button')],
    caja = document.querySelector('.grande');
  if (!caja) return;
  const img = document.getElementById('g-img'),
    nombre = document.getElementById('g-nombre'),
    pide = document.getElementById('g-pide');
  let t;
  botones.forEach((b) =>
    b.addEventListener('click', () => {
      botones.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const n = b.querySelector('b').textContent,
        p = b.querySelector('small').textContent;
      img.src = `marca/mascota/${b.dataset.img}.webp`;
      img.alt = `Nivel ${n}`;
      caja.style.setProperty('--v-level-scale', b.dataset.escala);
      nombre.textContent = n;
      pide.textContent = p[0].toUpperCase() + p.slice(1);
      caja.classList.remove('is-changing');
      void caja.offsetWidth;
      caja.classList.add('is-changing');
      clearTimeout(t);
      t = setTimeout(() => caja.classList.remove('is-changing'), 450);
      // en el móvil, si la vista grande ha quedado arriba, se trae a la pantalla
      const v = document.querySelector('.vitrina');
      if (v.getBoundingClientRect().top < 0)
        v.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }),
  );
})();
