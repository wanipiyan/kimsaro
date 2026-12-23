(()=>{
  const panel=document.getElementById('dish-photo-preview'),backdrop=document.getElementById('dish-photo-backdrop');
  if(!panel||!backdrop)return;
  const img=panel.querySelector('img'),caption=panel.querySelector('.dish-photo-caption'),error=panel.querySelector('.dish-photo-error'),closeButton=panel.querySelector('.dish-photo-close');
  let active=null,pinned=false,timer=0,restoring=false;
  const hoverCapable=window.matchMedia('(hover: hover) and (pointer: fine)');
  function cancel(){clearTimeout(timer);}
  function hide(restore=false){cancel();const previous=active;if(active)active.setAttribute('aria-expanded','false');active=null;pinned=false;panel.hidden=true;backdrop.hidden=true;panel.classList.remove('is-pinned');panel.removeAttribute('aria-modal');panel.setAttribute('role','region');if(restore&&previous){restoring=true;previous.focus({preventScroll:true});restoring=false;}}
  function schedule(){cancel();if(!pinned)timer=setTimeout(()=>hide(),180);}
  function place(){
    if(!active||panel.hidden||pinned)return;
    const r=active.getBoundingClientRect(),p=panel.getBoundingClientRect(),gap=12,w=window.innerWidth,h=window.innerHeight;
    if(r.bottom<0||r.top>h){hide();return;}
    let x=r.right+gap,y=r.top;
    if(x+p.width>w-gap)x=r.left-gap-p.width;
    if(x<gap){x=Math.max(gap,Math.min(r.left,w-gap-p.width));y=r.bottom+gap;if(y+p.height>h-gap)y=r.top-p.height-gap;}
    panel.style.left=Math.max(gap,Math.min(x,w-p.width-gap))+'px';
    panel.style.top=Math.max(gap,Math.min(y,h-p.height-gap))+'px';
  }
  function show(el,lock=false){
    cancel();if(active!==el){if(active)active.setAttribute('aria-expanded','false');active=el;
      caption.textContent=el.dataset.dishName;img.alt=el.dataset.dishName;img.hidden=false;error.hidden=true;
      if(img.getAttribute('src')!==el.dataset.dishPhoto)img.src=el.dataset.dishPhoto;
    }
    pinned=lock;panel.classList.toggle('is-pinned',lock);backdrop.hidden=!lock;
    panel.setAttribute('role',lock?'dialog':'region');if(lock)panel.setAttribute('aria-modal','true');else panel.removeAttribute('aria-modal');
    panel.hidden=false;el.setAttribute('aria-expanded','true');place();
    if(lock)closeButton.focus({preventScroll:true});
  }
  const findTrigger=target=>target instanceof Element?(target.closest('.dish-photo-trigger')||target.closest('.dish')?.querySelector('.dish-photo-trigger')):null;
  document.addEventListener('pointerover',e=>{const el=findTrigger(e.target);if(e.pointerType==='mouse'&&hoverCapable.matches&&el&&!pinned){if(el!==active||panel.hidden)show(el);else cancel();}});
  document.addEventListener('pointerout',e=>{const el=findTrigger(e.target);if(e.pointerType==='mouse'&&el&&el===active&&el!==findTrigger(e.relatedTarget)&&!panel.contains(e.relatedTarget))schedule();});
  panel.addEventListener('pointerenter',cancel);panel.addEventListener('pointerleave',schedule);
  document.addEventListener('focusin',e=>{const el=e.target instanceof Element?e.target.closest('.dish-photo-trigger'):null;if(el&&!restoring&&!pinned&&el.matches(':focus-visible'))show(el);});
  document.addEventListener('click',e=>{const el=findTrigger(e.target);if(el){if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();show(el,true);return;}if(!panel.contains(e.target)&&active)hide(pinned);});
  closeButton.addEventListener('click',()=>hide(true));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){e.preventDefault();hide(pinned);return;}const el=e.target instanceof Element?e.target.closest('.dish-photo-trigger'):null;if(el&&e.key===' '){e.preventDefault();show(el,true);}if(pinned&&e.key==='Tab'){e.preventDefault();closeButton.focus({preventScroll:true});}});
  img.addEventListener('error',()=>{img.hidden=true;error.hidden=false;place();});
  img.addEventListener('load',()=>{img.hidden=false;error.hidden=true;place();});
  window.addEventListener('resize',place);window.addEventListener('scroll',place,{passive:true,capture:true});
  window.addEventListener('pagehide',()=>hide());
})();
