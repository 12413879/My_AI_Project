/* ============================================
   PrepAI — particles.js
   Floating star particles background
   ============================================ */

(function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], RAF;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function Particle() {
    this.reset = function () {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.r  = Math.random() * 1.4 + 0.3;
      this.vx = (Math.random() - 0.5) * 0.25;
      this.vy = (Math.random() - 0.5) * 0.25;
      this.a  = Math.random() * 0.5 + 0.1;
      this.da = (Math.random() * 0.004 + 0.001) * (Math.random() < 0.5 ? 1 : -1);
      // purple or gold
      this.hue = Math.random() < 0.75
        ? `hsla(270,${60+Math.random()*40}%,${60+Math.random()*20}%,`
        : `hsla(45,${80+Math.random()*20}%,${65+Math.random()*20}%,`;
    };
    this.reset();
  }

  function init() {
    const N = Math.min(120, Math.floor(W * H / 12000));
    particles = Array.from({ length: N }, () => new Particle());
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.a += p.da;
      if (p.a > 0.6) p.da = -Math.abs(p.da);
      if (p.a < 0.05) p.da = Math.abs(p.da);
      p.x += p.vx; p.y += p.vy;
      if (p.x < -5) p.x = W + 5;
      if (p.x > W + 5) p.x = -5;
      if (p.y < -5) p.y = H + 5;
      if (p.y > H + 5) p.y = -5;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.hue + p.a + ')';
      ctx.fill();
    });
    RAF = requestAnimationFrame(draw);
  }

  resize(); init(); draw();
  window.addEventListener('resize', () => { resize(); init(); });
  window.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(RAF);
    else { resize(); draw(); }
  });
})();
