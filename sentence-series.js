(() => {
  const menu = document.querySelector('.menu-toggle');
  if (!document.querySelector('[data-ss-carousel]') && menu) {
    const nav = document.getElementById(menu.getAttribute('aria-controls'));
    menu.addEventListener('click', () => {
      menu.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
    });
  }
  const carousel = document.querySelector('[data-ss-carousel]');
  if (!carousel) return;
  const slides = [...carousel.querySelectorAll('[data-ss-slide]')];
  if (slides.length < 2) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const play = carousel.querySelector('[data-ss-play]');
  const position = carousel.querySelector('[data-ss-position]');
  let index = 0, timer;
  let playing = !motion.matches;
  let hovered = false, focused = false;
  function updateTimer() {
    clearInterval(timer);
    play.textContent = playing ? '일시정지' : '자동 넘김 시작';
    if (playing && !hovered && !focused && !document.hidden) timer = setInterval(() => show(index + 1), 7000);
  }
  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== index; });
    position.textContent = `${index + 1} / ${slides.length}`;
  }
  function move(delta) { show(index + delta); updateTimer(); }
  carousel.querySelector('[data-ss-prev]').addEventListener('click', () => move(-1));
  carousel.querySelector('[data-ss-next]').addEventListener('click', () => move(1));
  play.addEventListener('click', () => { playing = !playing; updateTimer(); });
  carousel.addEventListener('mouseenter', () => { hovered = true; updateTimer(); });
  carousel.addEventListener('mouseleave', () => { hovered = false; updateTimer(); });
  carousel.addEventListener('focusin', () => { focused = true; updateTimer(); });
  carousel.addEventListener('focusout', (event) => { focused = carousel.contains(event.relatedTarget); updateTimer(); });
  document.addEventListener('visibilitychange', updateTimer);
  motion.addEventListener('change', () => { if (motion.matches) playing = false; updateTimer(); });
  show(0);
  updateTimer();
  carousel.querySelector('.ss-controls').hidden = false;
})();
