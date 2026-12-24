document.documentElement.classList.add('js');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

// Bucle continuo por píxel: reinicia cada grupo sin saltos visibles.
const heroMarqueeStates = [];
function syncHeroMarquees() {
  document.querySelectorAll('.hero__marquee-track').forEach((track, index) => {
    const groups = [...track.querySelectorAll('.hero__marquee-group')];

    groups.forEach(group => {
      const sampleLogo = group.querySelector('img');
      if (!sampleLogo) return;

      const logoWidth = Math.max(1, sampleLogo.getBoundingClientRect().width);
      const containerWidth = track.parentElement.getBoundingClientRect().width;
      const logosNeeded = Math.max(2, Math.ceil(window.innerWidth / logoWidth) + 1);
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
    state.position = Math.max(-width, Math.min(0, state.position));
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
      state.position += direction * elapsed * 0.05;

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

const familyTravelVideo = document.querySelector('.project__video');
if (familyTravelVideo) {
  function syncFamilyTravelVideo() {
    if (reduce.matches) {
      familyTravelVideo.pause();
      familyTravelVideo.currentTime = 0;
      return;
    }

    familyTravelVideo.play().catch(error => {
      if (error.name === 'NotAllowedError') {
        familyTravelVideo.controls = true;
        return;
      }
      console.error('No se pudo reproducir el video de Family Travel.', error);
    });
  }

  syncFamilyTravelVideo();
  reduce.addEventListener('change', syncFamilyTravelVideo);
}

const workflowSteps = document.querySelector('.workflow__steps');
if (workflowSteps) {
  const stepCards = [...workflowSteps.querySelectorAll('.workflow-step')];
  let pinnedStep = -1;
  let hoveredStep = -1;

  function setActiveStep(activeIndex) {
    stepCards.forEach((card, index) => {
      const active = index === activeIndex;
      card.classList.toggle('is-active', active);
      card.querySelector('.workflow-step__trigger').setAttribute('aria-expanded', String(active));
      card.querySelector('.workflow-step__content').hidden = !active;
    });
  }

  stepCards.forEach((card, index) => {
    card.addEventListener('pointerenter', () => {
      if (!finePointer.matches) return;
      hoveredStep = index;
      if (pinnedStep === -1) setActiveStep(index);
    });

    card.addEventListener('pointerleave', () => {
      if (!finePointer.matches) return;
      hoveredStep = -1;
      if (pinnedStep === -1) setActiveStep(-1);
    });
  });

  workflowSteps.addEventListener('click', event => {
    const trigger = event.target.closest('.workflow-step__trigger');
    if (!trigger) return;
    const index = stepCards.indexOf(trigger.closest('.workflow-step'));

    if (pinnedStep === index) {
      pinnedStep = -1;
      setActiveStep(finePointer.matches ? hoveredStep : -1);
    } else {
      pinnedStep = index;
      setActiveStep(index);
    }
  });

  setActiveStep(-1);
}

const introCard = intro.querySelector('.intro__card');
if (introCard) {
  let introGlowFrame = 0;

  introCard.addEventListener('click', () => {
    if (reduce.matches) return;
    cancelAnimationFrame(introGlowFrame);
    introCard.classList.remove('is-bursting');
    introGlowFrame = window.requestAnimationFrame(() => introCard.classList.add('is-bursting'));
  });

  introCard.addEventListener('animationend', event => {
    if (event.animationName === 'intro-glow-burst') introCard.classList.remove('is-bursting');
  });
}

// Carrusel de servicios: posición controlada por el desplazamiento de la página.
const servicesCarousel = document.querySelector('[data-services-carousel]');
if (servicesCarousel) {
  const viewport = servicesCarousel.querySelector('.services-carousel__viewport');
  const track = servicesCarousel.querySelector('.services-carousel__track');
  const slides = track ? [...track.querySelectorAll('.services-carousel__slide')] : [];
  const TRANSITION_MS = 150; // Duración suave sin cambios bruscos entre tarjetas.
  const section = document.querySelector('#servicios');
  const sticky = section ? section.querySelector('.services-sticky') : null;
  const header = document.querySelector('header');

  if (!viewport || !track || !section || !sticky || !header || slides.length === 0) {
    console.error('El carrusel de servicios requiere un contenedor y al menos una tarjeta.');
  } else {
    let activeIndex = 0;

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

    function getStartScrollPosition() {
      const position = sticky.style.position;
      sticky.style.position = 'static';
      const sectionRect = section.getBoundingClientRect();
      const viewportRect = viewport.getBoundingClientRect();
      const sectionDocumentTop = sectionRect.top + window.scrollY;
      const viewportDocumentBottom = viewportRect.bottom + window.scrollY;
      const viewportFits = viewportRect.height <= window.innerHeight - header.offsetHeight;
      const sectionEntry = sectionDocumentTop - header.offsetHeight;
      const viewportEntry = viewportDocumentBottom - window.innerHeight;
      sticky.style.position = position;

      return Math.max(sectionEntry, viewportFits ? viewportEntry : sectionEntry);
    }

    let startScrollPosition = getStartScrollPosition();
    let ticking = false;

    function onScroll() {
      const sectionRect = section.getBoundingClientRect();
      const stickyRect = sticky.getBoundingClientRect();
      const stickyTop = parseFloat(getComputedStyle(sticky).top) || 0;
      const endScrollPosition = sectionRect.bottom + window.scrollY - stickyRect.height - stickyTop;
      const scrollRange = endScrollPosition - startScrollPosition;
      const progress = scrollRange > 0
        ? Math.min(1, Math.max(0, (window.scrollY - startScrollPosition) / scrollRange))
        : 0;
      const position = progress * (slides.length - 1);

      activeIndex = Math.round(position);
      updateSlides(position);
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }, { passive: true });

    window.addEventListener('resize', () => {
      if (section.getBoundingClientRect().top > header.offsetHeight) {
        startScrollPosition = getStartScrollPosition();
      }
      onScroll();
    });
    onScroll();
    updateSlides();
    window.requestAnimationFrame(() => servicesCarousel.classList.add('is-ready'));
  }
}
