(function(){
  const canvas = document.getElementById('bgCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');

  // device pixel ratio support for crisp rendering
  function setSize(){
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  // particles: circles and squares
  let particles = [];
  const AREA = window.innerWidth * window.innerHeight;
  // doubled previously; double again to increase lines
  const BASE = Math.max(160, Math.floor(AREA / 35000) * 4); // controls overall count (doubled twice)
  const COLORS = [
    '#ff6b6b', '#ffd166', '#6bf178', '#6bd3ff', '#a28bff', '#ff8bd6'
  ];
  // slightly larger connect threshold to keep lines dense
  const MAX_DIST = 260; // connect threshold

  function rand(min, max){ return Math.random() * (max - min) + min }

  function makeParticle(){
    const type = Math.random() < 0.55 ? 'circle' : 'square';
    const baseR = rand(1.8, 4.6);
    return {
      x: rand(0, window.innerWidth),
      y: rand(0, window.innerHeight),
      // much slower motion for a calmer feel
      vx: rand(-0.12, 0.12),
      vy: rand(-0.12, 0.12),
      // make circles 5x larger; keep squares original size
      r: type === 'circle' ? baseR * 5 : baseR,
      color: COLORS[Math.floor(rand(0, COLORS.length))],
      type
    };
  }

  function init(){
    setSize();
    particles = [];
    for(let i=0;i<BASE;i++) particles.push(makeParticle());
  }

  // mouse interaction
  let mouse = {x: -9999, y: -9999, active: false};
  window.addEventListener('pointermove', (e)=>{ mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; });
  window.addEventListener('pointerleave', ()=>{ mouse.active = false; mouse.x = -9999; mouse.y = -9999; });

  function step(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const w = window.innerWidth, h = window.innerHeight;

    // draw colorful lines between near particles
    for(let i=0;i<particles.length;i++){
      const a = particles[i];
      for(let j=i+1;j<particles.length;j++){
        const b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx*dx + dy*dy;
        if(d2 < MAX_DIST*MAX_DIST){
          const alpha = 0.16 * (1 - d2/(MAX_DIST*MAX_DIST));
          // blend colors by simple average (hex -> rgb)
          const ca = hexToRgb(a.color); const cb = hexToRgb(b.color);
          const r = Math.round((ca.r+cb.r)/2), g = Math.round((ca.g+cb.g)/2), bcol = Math.round((ca.b+cb.b)/2);
          ctx.strokeStyle = `rgba(${r},${g},${bcol},${alpha})`;
          // thicker lines for bolder look
          ctx.lineWidth = 12;
          ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
        }
      }
    }

    // update and draw shapes
    for(const p of particles){
      // simple motion
      p.x += p.vx; p.y += p.vy;
      // wrap
      if(p.x < -20) p.x = w + 20;
      if(p.x > w + 20) p.x = -20;
      if(p.y < -20) p.y = h + 20;
      if(p.y > h + 20) p.y = -20;

      // mouse repulsion
      if(mouse.active){
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const dist = Math.sqrt(dx*dx+dy*dy);
        if(dist < 120){
          // push away
          const force = (120 - dist) / 120 * 0.9;
          p.vx += (dx/dist) * force;
          p.vy += (dy/dist) * force;
        }
      }

      // damp velocities a bit
      p.vx *= 0.995; p.vy *= 0.995;

      // draw
      if(p.type === 'circle'){
        const grd = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*6);
        const col = hexToRgba(p.color, 0.95);
        grd.addColorStop(0, col);
        grd.addColorStop(0.6, hexToRgba(p.color, 0.45));
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
      } else {
        // square
        ctx.fillStyle = hexToRgba(p.color, 0.9);
        ctx.fillRect(p.x - p.r, p.y - p.r, p.r*2, p.r*2);
      }
    }

    requestAnimationFrame(step);
  }

  // helpers
  function hexToRgb(hex){
    const m = hex.replace('#','');
    const bigint = parseInt(m,16);
    return {r:(bigint>>16)&255,g:(bigint>>8)&255,b:bigint&255};
  }
  function hexToRgba(hex, a){ const c = hexToRgb(hex); return `rgba(${c.r},${c.g},${c.b},${a})`; }

  // respect reduced motion
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  if(media && media.matches){
    // static colorful dots
    setSize();
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for(let i=0;i<50;i++){
      const x = rand(0,window.innerWidth), y = rand(0,window.innerHeight), r = rand(2,6);
      ctx.fillStyle = COLORS[Math.floor(rand(0,COLORS.length))];
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    }
  } else {
    init();
    window.addEventListener('resize', ()=>{ init(); });
    requestAnimationFrame(step);
  }

})();
