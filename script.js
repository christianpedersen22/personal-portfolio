(() => {
  // Entrances: stagger the parts of each section once as it enters.
  window.__revealReady = true;
  document.documentElement.classList.add('js');
  const revealAll = () => document.querySelectorAll('.reveal:not(.in)').forEach((el) => el.classList.add('in'));
  window.addEventListener('beforeprint', revealAll);
  document.addEventListener('focusin', (e) => e.target.closest && e.target.closest('.reveal') && e.target.closest('.reveal').classList.add('in'));
  const groups = new Map();
  document.querySelectorAll('.reveal').forEach((el) => {
    const section = el.closest('section') || document.body;
    const n = groups.get(section) || 0;
    el.style.setProperty('--i', n);
    groups.set(section, n + 1);
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    // Whatever is already on screen shows without waiting for the observer,
    // and a scroll listener backs the observer up where it is throttled.
    const revealInView = () => document.querySelectorAll('.reveal:not(.in)').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) el.classList.add('in');
    });
    revealInView();
    window.addEventListener('scroll', revealInView, { passive: true });
    window.addEventListener('hashchange', () => setTimeout(revealInView, 50));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
  }

  // Skill filter: pick a skill, see which roles at 84.51° used it.
  const ledger = document.querySelector('.ledger');
  const roles = [...document.querySelectorAll('.role')];
  const buttons = [...document.querySelectorAll('.skills button[data-skill]')];
  const status = document.getElementById('filter-status');
  const clear = document.getElementById('clear-filter');
  const skillsPanel = document.getElementById('skills');
  skillsPanel.hidden = false;
  status.hidden = false;
  const defaultStatus = status.textContent;
  buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));

  function apply(skill, label) {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.skill === skill)));
    if (!skill) {
      ledger.classList.remove('filtered');
      roles.forEach((r) => r.classList.remove('match'));
      status.textContent = defaultStatus;
      clear.hidden = true;
      return;
    }
    let count = 0;
    roles.forEach((r) => {
      const hit = r.dataset.skills.split(' ').includes(skill);
      r.classList.toggle('match', hit);
      if (hit) count++;
    });
    ledger.classList.add('filtered');
    const strong = document.createElement('strong');
    strong.textContent = label;
    status.replaceChildren(strong, ` in ${count} of ${roles.length} roles.`);
    clear.hidden = false;
  }

  buttons.forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') === 'true';
    const label = b.firstChild.textContent.trim();
    apply(on ? null : b.dataset.skill, label);
    if (!on && window.matchMedia('(max-width: 720px)').matches) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      ledger.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  }));
  clear.addEventListener('click', () => {
    const prev = buttons.find((b) => b.getAttribute('aria-pressed') === 'true');
    apply(null);
    (prev || buttons[0]).focus();
  });
  skillsPanel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ledger.classList.contains('filtered')) clear.click();
  });
})();
