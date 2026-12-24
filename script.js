const WHATSAPP_NUMBER = '919500385021';

// Mobile menu
const menuBtn = document.querySelector('.menu-btn');
const menu = document.getElementById('menu');

function setMenu(open) {
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'Close' : 'Menu';
}

menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', (e) => {
  if (e.target.closest('a')) setMenu(false);
});

// Choosing a plan or trainer fills in the enquiry form
const form = document.getElementById('enquiryForm');
const note = document.getElementById('formMessage');

document.querySelectorAll('[data-plan]').forEach((link) => {
  link.addEventListener('click', () => { form.elements.plan.value = link.dataset.plan; });
});

document.querySelectorAll('[data-trainer]').forEach((link) => {
  link.addEventListener('click', () => {
    const goal = form.elements.goal;
    const typed = goal.value.replace(/^I want to train with .*?\. ?/, '');
    goal.value = `I want to train with ${link.dataset.trainer}. ${typed}`;
  });
});

// The enquiry opens WhatsApp with the message already written
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const lines = [
    'Hi FitZone, I would like to join.',
    `Name: ${data.get('name')}`,
    `Phone: ${data.get('phone')}`,
    data.get('email') && `Email: ${data.get('email')}`,
    `Plan: ${data.get('plan')}`,
    data.get('goal').trim() && `Goal: ${data.get('goal').trim()}`,
  ].filter(Boolean);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;

  window.open(url, '_blank', 'noopener');

  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Open WhatsApp';
  note.replaceChildren('Your message is ready in WhatsApp. Press send there to finish. Nothing opened? ', link);
});

// Hide the floating button while the contact form is on screen
const floatBtn = document.querySelector('.whatsapp-float');
new IntersectionObserver(([entry]) => {
  floatBtn.hidden = entry.isIntersecting;
}).observe(document.getElementById('contact'));

/* ---------- Motion ---------- */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mark things as they scroll into view; the CSS does the rest
const reveal = new IntersectionObserver((entries) => {
  entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    reveal.unobserve(target);
    target.classList.add('in');
    if (target.dataset.count && !calm) countUp(target);
  });
}, { threshold: 0.2 });

document
  .querySelectorAll('h2, .trainers h3, .sleeve, .features div, [data-count]')
  .forEach((el) => reveal.observe(el));

function countUp(el) {
  const end = Number(el.dataset.count);
  const finalText = el.textContent;
  const start = performance.now();
  (function step(now) {
    const t = Math.min(Math.max((now - start) / 1200, 0), 1);
    if (t === 1) { el.textContent = finalText; return; }
    el.textContent = Math.round(end * (1 - (1 - t) ** 3));
    requestAnimationFrame(step);
  })(start);
}

// Scroll progress line and the sideways strip
const progress = document.querySelector('.progress');
const strip = document.querySelector('.strip');
let ticking = false;

function onScroll() {
  ticking = false;
  const room = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${room > 0 ? scrollY / room : 0})`;
  if (calm) return;
  const box = strip.getBoundingClientRect();
  if (box.bottom < 0 || box.top > innerHeight) return;
  const through = (innerHeight - box.top) / (innerHeight + box.height);
  strip.firstElementChild.style.transform = `translateX(${-through * 30}%)`;
}
addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
}, { passive: true });
addEventListener('resize', onScroll);
onScroll();

// The barbell: the bar bends, the plates leave the floor, then it drops
const barbell = document.querySelector('.barbell');
const shafts = barbell.querySelectorAll('.shaft');
const sides = barbell.querySelectorAll('.side');
const dust = barbell.querySelector('.dust');
const liftBtn = document.querySelector('.lift');
const heroText = document.querySelector('.hero h1');
const BAR_Y = 190;
const HEIGHT = 56;   // how far the plates leave the floor
let lifting = false;
let reps = 0;

function drawBar(up, bend) {
  shafts.forEach((path) => {
    const end = BAR_Y + Number(path.dataset.o) - up;
    path.setAttribute('d', `M330 ${end}Q720 ${end - bend * 2} 1110 ${end}`);
  });
  sides.forEach((side) => {
    const left = side.dataset.side === 'l';
    const tilt = (left ? -1 : 1) * bend * 0.08;
    side.setAttribute('transform', `translate(0 ${-up}) rotate(${tilt} ${left ? 330 : 1110} ${BAR_Y})`);
  });
}

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

// Returns [height, bend] at a given moment of the lift, in milliseconds
function pose(ms) {
  if (ms < 260) return [0, 26 * ease(ms / 260)];
  if (ms < 900) {
    const t = (ms - 260) / 640;
    return [HEIGHT * ease(t), 26 - 10 * t];
  }
  if (ms < 1350) {
    const t = (ms - 900) / 450;
    return [HEIGHT, 16 + 9 * Math.sin(t * 12) * (1 - t)];
  }
  if (ms < 1620) {
    const t = (ms - 1350) / 270;
    return [HEIGHT * (1 - t * t), 16 * (1 - t)];
  }
  const t = (ms - 1620) / 700;
  const fade = (1 - t) ** 2;
  return [20 * Math.abs(Math.sin(t * Math.PI * 2.5)) * fade, -20 * Math.cos(t * 22) * fade];
}

function puff() {
  [[225, -1], [1215, 1]].forEach(([x]) => {
    for (let i = 0; i < 12; i++) {
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('cx', x + (Math.random() - 0.5) * 150);
      dot.setAttribute('cy', 372);
      dot.setAttribute('r', 5 + Math.random() * 15);
      dot.setAttribute('fill', '#fff');
      dust.append(dot);
      dot.animate(
        [
          { transform: 'translate(0, 0)', opacity: 0.85 },
          { transform: `translate(${(Math.random() - 0.5) * 300}px, ${-20 - Math.random() * 90}px)`, opacity: 0 },
        ],
        { duration: 600 + Math.random() * 500, easing: 'cubic-bezier(0.1, 0.7, 0.3, 1)', fill: 'forwards' },
      ).onfinish = () => dot.remove();
    }
  });
}

function impact() {
  puff();
  heroText.animate(
    [
      { transform: 'none' },
      { transform: 'translateY(9px) scaleY(0.94)' },
      { transform: 'translateY(-5px) scaleY(1.02)' },
      { transform: 'none' },
    ],
    { duration: 380, easing: 'ease-out' },
  );
}

function lift() {
  if (lifting || calm) return;
  lifting = true;
  let landed = false;
  const start = performance.now();
  requestAnimationFrame(function frame(now) {
    const ms = Math.max(now - start, 0);
    if (ms >= 1620 && !landed) { landed = true; impact(); }
    if (ms >= 2320) { drawBar(0, 0); lifting = false; return; }
    drawBar(...pose(ms));
    requestAnimationFrame(frame);
  });
}

liftBtn.addEventListener('click', () => {
  if (lifting) return;
  reps += 1;
  liftBtn.firstElementChild.textContent = reps === 1 ? '1 rep. Again?' : `${reps} reps. Again?`;
  lift();
});

// One lift by itself once the plates are on
setTimeout(lift, 1500);
