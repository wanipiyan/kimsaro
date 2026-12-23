(()=>{
  const panel=document.getElementById('dish-photo-preview');
  if(!panel)return;
  const img=panel.querySelector('img'),caption=panel.querySelector('.dish-photo-caption'),error=panel.querySelector('.dish-photo-error'),closeButton=panel.querySelector('.dish-photo-close');
  let active=null,pinned=false,timer=0,restoring=false;
  function cancel(){clearTimeout(timer);}
  function hide(){cancel();if(active)active.setAttribute('aria-expanded','false');active=null;pinned=false;panel.hidden=true;}
  function schedule(){cancel();if(!pinned)timer=setTimeout(hide,160);}
  function place(){
    if(!active||panel.hidden)return;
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
    pinned=lock;panel.hidden=false;el.setAttribute('aria-expanded','true');place();
  }
  const trigger=e=>e.target instanceof Element?e.target.closest('.dish-photo-trigger'):null;
  document.addEventListener('pointerover',e=>{const el=trigger(e);if(e.pointerType==='mouse'&&el&&(!pinned||active!==el))show(el);});
  document.addEventListener('pointerout',e=>{const el=trigger(e);if(e.pointerType==='mouse'&&el===active&&!el?.contains(e.relatedTarget)&&!panel.contains(e.relatedTarget))schedule();});
  panel.addEventListener('pointerenter',cancel);panel.addEventListener('pointerleave',schedule);
  document.addEventListener('focusin',e=>{const el=trigger(e);if(el&&!restoring&&!pinned&&el.matches(':focus-visible'))show(el);else if(active&&!panel.contains(e.target)&&e.target!==active&&!pinned)hide();});
  document.addEventListener('click',e=>{const el=trigger(e);if(el){if(el===active&&pinned)hide();else show(el,true);return;}if(!panel.contains(e.target))hide();});
  closeButton.addEventListener('click',()=>{const previous=active;hide();if(previous&&panel.contains(document.activeElement)){restoring=true;previous.focus();restoring=false;}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){e.preventDefault();const previous=active;const restore=panel.contains(document.activeElement);hide();if(restore){restoring=true;previous.focus();restoring=false;}}});
  img.addEventListener('error',()=>{img.hidden=true;error.hidden=false;place();});
  img.addEventListener('load',()=>{img.hidden=false;error.hidden=true;place();});
  window.addEventListener('resize',place);window.addEventListener('scroll',place,{passive:true,capture:true});
})();
