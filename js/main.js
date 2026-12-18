document.documentElement.classList.add('js');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

// Bucle continuo por píxel: evita saltos al reiniciar una keyframe.
const heroMarqueeStates = [];
function syncHeroMarquees() {
  document.querySelectorAll('.hero__marquee-track').forEach((track, index) => {
    const groups = [...track.querySelectorAll('.hero__marquee-group')];

    groups.forEach(group => {
      const sampleLogo = group.querySelector('img');
      if (!sampleLogo) return;

      const logosNeeded = Math.max(48, Math.ceil((window.innerWidth * 5) / Math.max(1, sampleLogo.getBoundingClientRect().width)));
      const logos = [...group.querySelectorAll('img')];

      while (logos.length < logosNeeded) {
        const clone = logos[0].cloneNode(true);
        group.appendChild(clone);
        logos.push(clone);
      }

      while (logos.length > logosNeeded) {
        logos.pop().remove();
      }
    });

    const firstGroup = track.querySelector('.hero__marquee-group');
    if (!firstGroup) return;

    const width = firstGroup.getBoundingClientRect().width;
    const direction = track.closest('.hero__marquee--right') ? 1 : -1;
    let state = heroMarqueeStates[index];

    if (!state) {
      state = { width: 0, position: direction > 0 ? -width : 0, lastTime: 0 };
      heroMarqueeStates[index] = state;
    }

    state.width = width;
    if (direction > 0) state.position = Math.max(-width, Math.min(0, state.position));
    else state.position = Math.max(-width, Math.min(0, state.position));
    track.style.transform = `translate3d(${state.position}px,0,0)`;
  });
}

function runHeroMarquees(time) {
  if (!reduce.matches) {
    document.querySelectorAll('.hero__marquee-track').forEach((track, index) => {
      const state = heroMarqueeStates[index];
      if (!state || state.width === 0) return;

      if (!state.lastTime) state.lastTime = time;
      const elapsed = Math.min(32, time - state.lastTime);
      state.lastTime = time;

      const direction = track.closest('.hero__marquee--right') ? 1 : -1;
      state.position += direction * elapsed * 0.055;

      if (direction < 0 && state.position <= -state.width) state.position += state.width;
      if (direction > 0 && state.position >= 0) state.position -= state.width;

      track.style.transform = `translate3d(${state.position}px,0,0)`;
    });
  }

  window.requestAnimationFrame(runHeroMarquees);
}

syncHeroMarquees();
window.addEventListener('resize', syncHeroMarquees);
window.addEventListener('load', syncHeroMarquees);
window.requestAnimationFrame(runHeroMarquees);

// Menú móvil
const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => e.target.closest('a') && setMenu(false));
document.addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

// Entrada escalonada en escritorio; cada proyecto se activa por separado en celular.
const mobileViewport = window.matchMedia('(max-width: 48rem)');

if (mobileViewport.matches) {
  const mobileProjectCards = document.querySelectorAll('#proyectos .reveal');
  const mobileProjectObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.style.transitionDelay = '0ms';
      entry.target.classList.add('visible');
      mobileProjectObserver.unobserve(entry.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

  mobileProjectCards.forEach(card => mobileProjectObserver.observe(card));
} else {
  const observer = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    [...target.children].forEach((card, i) => {
      card.style.transitionDelay = `${i * 180}ms`;
      card.classList.add('visible');
    });
    observer.unobserve(target);
  }), { threshold: 0.05 });
  document.querySelectorAll('.grid').forEach(grid => observer.observe(grid));
}
const intro = document.querySelector('.intro');
const introObserver = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  intro.classList.add('visible');
  introObserver.disconnect();
}, { threshold: 0.2 });
introObserver.observe(intro);

// Tilt 3D
const MAX = 6; // grados máximos de inclinación
document.querySelectorAll('.card, .intro__card').forEach(card => {
  let frame = 0;
  card.addEventListener('pointermove', e => {
    if (reduce.matches || !finePointer.matches || e.pointerType === 'touch') return;
    cancelAnimationFrame(frame); // como máximo un cálculo por cuadro
    frame = requestAnimationFrame(() => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      // x/ancho va de 0 a 1; restando 0.5 queda de -0.5 a 0.5 (el centro es 0)
      const px = x / r.width - 0.5, py = y / r.height - 0.5;
      card.style.setProperty('--ry', `${px * MAX * 2}deg`);  // mouse horizontal gira el eje Y
      card.style.setProperty('--rx', `${-py * MAX * 2}deg`); // mouse vertical gira el eje X
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
    });
  });
  card.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  });
});

// Validación en tiempo real
const form = document.querySelector('form');
const fields = [...form.querySelectorAll('input, textarea')];
const errors = { nombre: 'Escribe al menos 2 letras.', email: 'Revisa el email, por ejemplo nombre@correo.com.', mensaje: 'Cuéntame un poco más (15 caracteres o más).' };
function validate(field) {
  const n = field.value.trim().length;
  const ok = field.validity.valid && n >= (field.minLength > 0 ? field.minLength : 1);
  field.setAttribute('aria-invalid', !ok);
  document.getElementById(`${field.id}-msg`).textContent = ok ? '✓ Listo' : errors[field.id];
  return ok;
}
fields.forEach(f => f.addEventListener('input', () => validate(f)));
form.addEventListener('submit', e => {
  e.preventDefault();
  const invalid = fields.filter(f => !validate(f));
  if (invalid.length) return invalid[0].focus();
  const [nombre, email, mensaje] = fields.map(f => f.value.trim());
  const text = `Hola Jota, soy ${nombre} (${email}). ${mensaje}`;
  window.open(`https://wa.me/5493777754905?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});

// Carrusel de servicios: rueda del mouse y gesto táctil horizontal.
const servicesCarousel = document.querySelector('[data-services-carousel]');
if (servicesCarousel) {
  const viewport = servicesCarousel.querySelector('.services-carousel__viewport');
  const track = servicesCarousel.querySelector('.services-carousel__track');
  const slides = track ? [...track.children] : [];
  const TRANSITION_MS = 1200; // Duración suave sin cambios bruscos entre tarjetas.

  if (!viewport || !track || slides.length === 0) {
    console.error('El carrusel de servicios requiere un contenedor y al menos una tarjeta.');
  } else {
    let activeIndex = 0;
    let isAnimating = false;
    let pointerStart = null;

    servicesCarousel.style.setProperty('--services-carousel-duration', `${TRANSITION_MS}ms`);

    function updateSlides(position = activeIndex, updateAccessibility = true) {
      const cardWidth = slides[activeIndex].getBoundingClientRect().width;
      const offsetStep = cardWidth * 0.78;
      const centeredIndex = Math.round(position);

      slides.forEach((slide, index) => {
        const offset = index - position;
        const distance = Math.abs(offset);
        const title = slide.querySelector('h3').textContent.trim();
        const hidden = distance >= 1.7;
        const opacity = distance <= 1
          ? 1 - distance * 0.26
          : Math.max(0, 0.74 * (1.7 - distance) / 0.7);
        const depth = distance <= 1
          ? 32 - distance * 72
          : -40 - (distance - 1) * 40;

        slide.classList.toggle('is-active', index === centeredIndex);
        slide.style.setProperty('--slide-x', `${offset * offsetStep}px`);
        slide.style.setProperty('--slide-rotate', `${Math.max(-42, Math.min(42, -offset * 24))}deg`);
        slide.style.setProperty('--slide-scale', `${Math.max(0.68, 1 - distance * 0.18)}`);
        slide.style.setProperty('--slide-z-depth', `${depth}px`);
        slide.style.setProperty('--slide-opacity', `${opacity}`);
        slide.style.setProperty('--slide-blur', `${Math.min(7, distance * 2.8)}px`);
        slide.style.setProperty('--slide-z', `${Math.round(10 - distance * 4)}`);
        slide.style.setProperty('--slide-pointer', hidden ? 'none' : 'auto');

        if (updateAccessibility) {
          const outsideRange = Math.abs(index - activeIndex) > 1;
          slide.setAttribute('aria-hidden', String(outsideRange));
          slide.setAttribute('aria-label', title);
          if ('inert' in slide) slide.inert = outsideRange;
        }
      });

    }

    function goTo(index) {
      if (isAnimating || index < 0 || index >= slides.length || index === activeIndex) return;

      activeIndex = index;
      isAnimating = true;
      updateSlides();

      const lockDuration = reduce.matches ? 0 : TRANSITION_MS;
      window.setTimeout(() => {
        isAnimating = false;
      }, lockDuration);
    }

    viewport.addEventListener('wheel', event => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(delta) < 18) return;

      const direction = Math.sign(delta);
      if ((direction < 0 && activeIndex === 0) || (direction > 0 && activeIndex === slides.length - 1)) return;

      event.preventDefault();
      goTo(activeIndex + direction);
    }, { passive: false });

    viewport.addEventListener('pointerdown', event => {
      if (isAnimating || event.pointerType === 'mouse' || event.target.closest('a, button') || !slides[activeIndex].contains(event.target)) return;

      pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
      viewport.classList.add('is-dragging');
      viewport.setPointerCapture(event.pointerId);
    });

    viewport.addEventListener('pointermove', event => {
      if (!pointerStart || pointerStart.id !== event.pointerId) return;

      const deltaX = event.clientX - pointerStart.x;
      const deltaY = event.clientY - pointerStart.y;
      if (Math.abs(deltaX) > 6 && Math.abs(deltaX) > Math.abs(deltaY)) {
        const cardWidth = slides[activeIndex].getBoundingClientRect().width;
        const position = Math.max(0, Math.min(slides.length - 1, activeIndex - deltaX / (cardWidth * 0.78)));
        updateSlides(position, false);
      }
    });

    viewport.addEventListener('pointerup', event => {
      if (!pointerStart || pointerStart.id !== event.pointerId) return;

      const deltaX = event.clientX - pointerStart.x;
      const deltaY = event.clientY - pointerStart.y;
      pointerStart = null;
      viewport.classList.remove('is-dragging');

      if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
        goTo(activeIndex + (deltaX < 0 ? 1 : -1));
      } else {
        updateSlides(activeIndex);
      }
    });

    viewport.addEventListener('pointercancel', () => {
      pointerStart = null;
      viewport.classList.remove('is-dragging');
      updateSlides(activeIndex);
    });

    window.addEventListener('resize', () => updateSlides());
    updateSlides();
    window.requestAnimationFrame(() => servicesCarousel.classList.add('is-ready'));
  }
}
