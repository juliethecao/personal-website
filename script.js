// ── COW WALKER — Minecraft-style state machine ──
(function () {
  const walker  = document.getElementById('cow-walker');
  const cowHead = walker.querySelector('.cow-head');
  const stage   = walker.parentElement;
  const COW_W   = 60;

  const S_WALK  = 'walk';
  const S_GRAZE = 'graze';
  const S_PAUSE = 'pause';

  let state    = S_WALK;
  let x        = 30;
  let dir      = 1;
  let speed    = rand(0.18, 0.28);
  let stateEnd = now() + rand(2500, 6000);

  function now()         { return performance.now(); }
  function rand(lo, hi)  { return lo + Math.random() * (hi - lo); }

  // dir=-1 means walker is scaleX(-1), so negate angle so dip stays downward
  function setHeadAngle(deg, animate) {
    if (animate) {
      cowHead.style.transition = 'transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)';
    } else {
      cowHead.style.transition = 'none';
    }
    cowHead.style.transform = `rotate(${deg * dir}deg)`;
  }

  function setState(s) {
    state = s;

    if (s === S_GRAZE) {
      setHeadAngle(65, true);   // smooth dip down toward ground
      stateEnd = now() + rand(2500, 5500);
    } else {
      setHeadAngle(0, true);    // smooth return up
      if (s === S_WALK) {
        if (Math.random() < 0.45) dir *= -1;
        speed    = rand(0.16, 0.28);
        stateEnd = now() + rand(3000, 8000);
      } else {
        stateEnd = now() + rand(400, 900);
      }
    }

    const pause = s !== S_WALK;
    walker.querySelectorAll('.leg').forEach(l => {
      l.style.animationPlayState = pause ? 'paused' : 'running';
    });
  }

  function tick() {
    const t    = now();
    const maxX = stage.clientWidth - COW_W - 4;

    if (state === S_WALK) {
      x += speed * dir;
      if (x >= maxX) { x = maxX; dir = -1; setState(S_PAUSE); }
      else if (x <= 0) { x = 0; dir =  1; setState(S_PAUSE); }
      else if (t > stateEnd) {
        const roll = Math.random();
        if (roll < 0.55)      setState(S_GRAZE);
        else if (roll < 0.75) setState(S_PAUSE);
        else                  setState(S_WALK);
      }
    } else if (state === S_GRAZE) {
      if (t > stateEnd) setState(S_PAUSE);
    } else if (state === S_PAUSE) {
      if (t > stateEnd) setState(S_WALK);
    }

    walker.style.transform = `translateX(${x}px) scaleX(${dir})`;
    requestAnimationFrame(tick);
  }

  tick();
})();

// Active nav link on scroll
const sections = document.querySelectorAll('.section');
const navLinks = document.querySelectorAll('.nav-link');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => link.classList.remove('active'));
        const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  },
  { rootMargin: '-30% 0px -60% 0px' }
);

sections.forEach((s) => observer.observe(s));

// Contact form — sends via mailto fallback (replace with your backend/EmailJS later)
const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const email   = document.getElementById('sender-email').value.trim();
  const subject = document.getElementById('subject').value.trim();
  const message = document.getElementById('message').value.trim();

  // TODO: replace 'placeholder@email.com' with your real email
  // and swap this mailto fallback for EmailJS / your own API endpoint
  const to = 'placeholder@email.com';
  const body = `From: ${email}\n\n${message}`;
  const mailtoLink = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  window.location.href = mailtoLink;

  status.textContent = "Opening your mail client... (replace with an email API for seamless delivery)";
  status.className = 'form-note success';
});
