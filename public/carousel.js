(() => {
  const hero=document.querySelector('.hero');
  if(!hero)return;
  const images=[...hero.querySelectorAll('.carousel-images img')];
  const dots=[...hero.querySelectorAll('[data-index]')];
  const pause=hero.querySelector('[data-pause]');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0,paused=motion.matches,timer,start;
  function schedule(){clearTimeout(timer);if(images.length>1&&!paused&&!document.hidden)timer=setTimeout(()=>show(index+1),Number(document.querySelector('#carousel-settings').dataset.seconds)*1000);}
  function show(next){index=(next+images.length)%images.length;if(!images.length)return;images.forEach((img,i)=>img.hidden=i!==index);dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===index)));hero.classList.toggle('poster',images[index].dataset.fit==='contain');hero.querySelector('h1').textContent=images[index].dataset.title;hero.querySelector('.hero-copy>p').textContent=images[index].dataset.text;schedule();}
  function updatePause(){pause.textContent=paused?'播放':'暫停';pause.setAttribute('aria-pressed',String(paused));schedule();}
  hero.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>show(index+Number(b.dataset.step))));
  dots.forEach(b=>b.addEventListener('click',()=>show(Number(b.dataset.index))));
  pause.addEventListener('click',()=>{paused=!paused;updatePause();});
  hero.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1));}});
  hero.tabIndex=0;hero.setAttribute('role','region');hero.setAttribute('aria-roledescription','輪播');hero.setAttribute('aria-label','金三燒肉精選照片');
  hero.addEventListener('touchstart',e=>{start=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
  hero.addEventListener('touchend',e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)show(index+(dx<0?1:-1));start=null;},{passive:true});
  hero.addEventListener('touchcancel',()=>start=null);
  document.addEventListener('visibilitychange',schedule);
  motion.addEventListener('change',()=>{paused=motion.matches;updatePause();});
  updatePause();show(0);
})();
