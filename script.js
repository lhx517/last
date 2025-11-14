(function(){
  const sideNav = document.getElementById('sideNav');
  const edge = document.getElementById('edgeDetector');
  const navItems = Array.from(document.querySelectorAll('#navList li'));
  let open = false;
  let openTimeout = null;
  let touchStartX = null;

  function openNav(){
    if(open) return;
    open = true;
    sideNav.classList.remove('closed');
    sideNav.classList.add('open');
    sideNav.setAttribute('aria-hidden','false');
    // stagger items from top to bottom
    navItems.forEach((li, i)=>{
      li.classList.remove('show');
      // delay each item
      setTimeout(()=> li.classList.add('show'), 80 + i * 80);
    });
  }

  function closeNav(){
    if(!open) return;
    open = false;
    sideNav.classList.remove('open');
    sideNav.classList.add('closed');
    sideNav.setAttribute('aria-hidden','true');
    // hide items immediately
    navItems.forEach(li => li.classList.remove('show'));
  }

  // Mouse enters the left edge detector
  edge.addEventListener('mouseenter', ()=>{
    // small delay so accidental passes don't open
    openTimeout = setTimeout(openNav, 140);
  });
  edge.addEventListener('mouseleave', ()=>{
    if(openTimeout){ clearTimeout(openTimeout); openTimeout = null }
  });

  // If cursor moves into nav area, keep it open. When leaving nav, close.
  sideNav.addEventListener('mouseenter', ()=>{ if(openTimeout){ clearTimeout(openTimeout); openTimeout=null } openNav(); });
  sideNav.addEventListener('mouseleave', ()=>{ closeNav(); });

  // keyboard support
  document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape'){ closeNav(); } });

  // touch support: swipe from left edge to open
  document.addEventListener('touchstart', (e)=>{
    const t = e.touches[0];
    touchStartX = t.clientX;
  }, {passive:true});
  document.addEventListener('touchmove', (e)=>{
    if(touchStartX === null) return;
    const t = e.touches[0];
    const dx = t.clientX - touchStartX;
    // if starting near the left edge and swiped right enough
    if(touchStartX < 40 && dx > 40){ openNav(); touchStartX = null }
  }, {passive:true});
  document.addEventListener('touchend', ()=>{ touchStartX = null });

  // accessibility: clicking overlay/dim could close - we don't have overlay but allow clicking outside
  // keep track when interacting inside submenu to avoid accidental close
  let interactingInside = false;

  document.addEventListener('click', (e)=>{
    if(!open) return;
    if(!sideNav.contains(e.target) && !interactingInside) closeNav();
  });

  // submenu behavior for 淡江大學
  const submenuParent = document.querySelector('.has-submenu');
  if(submenuParent){
  const toggle = submenuParent.querySelector('.submenu-toggle');
  const submenu = submenuParent.querySelector('.submenu');
  const link = submenuParent.querySelector('.submenu-link');

    // mouse hover to open
    submenuParent.addEventListener('mouseenter', ()=>{
      submenuParent.classList.add('open');
      toggle.setAttribute('aria-expanded','true');
      submenu.setAttribute('aria-hidden','false');
    });
    submenuParent.addEventListener('mouseleave', ()=>{
      submenuParent.classList.remove('open');
      toggle.setAttribute('aria-expanded','false');
      submenu.setAttribute('aria-hidden','true');
    });

    // click the toggle button to open/close submenu (link still navigates)
    if(toggle){
      toggle.addEventListener('click', (ev)=>{
        ev.stopPropagation();
        const isOpen = submenuParent.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(!!isOpen));
        submenu.setAttribute('aria-hidden', String(!isOpen));
      });
    }

    // when interacting inside submenu, mark flag to avoid closing nav on outside click
    submenu.addEventListener('pointerdown', ()=>{ interactingInside = true });
    submenu.addEventListener('pointerup', ()=>{ setTimeout(()=> interactingInside = false, 50) });
  }

})();