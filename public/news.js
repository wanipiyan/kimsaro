(() => {
 const root=document.querySelector('#news'),track=root?.querySelector('.news-track');
 if(!track)return;
 const cards=[...track.querySelectorAll('.news-card')],dots=[...root.querySelectorAll('[data-news-index]')],count=root.querySelector('.news-count');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,frame;
 function update(){const x=track.getBoundingClientRect().left;index=cards.reduce((best,c,i)=>Math.abs(c.getBoundingClientRect().left-x)<Math.abs(cards[best].getBoundingClientRect().left-x)?i:best,0);dots.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));if(count)count.textContent=(index+1)+' / '+cards.length;}
 function go(i){const next=(i+cards.length)%cards.length;track.scrollTo({left:track.scrollLeft+cards[next].getBoundingClientRect().left-track.getBoundingClientRect().left,behavior:reduced.matches?'instant':'smooth'});}
 root.querySelectorAll('[data-news-step]').forEach(b=>b.addEventListener('click',()=>go(index+Number(b.dataset.newsStep))));
 dots.forEach(b=>b.addEventListener('click',()=>go(Number(b.dataset.newsIndex))));
 track.addEventListener('keydown',e=>{if(e.target!==track)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(index+(e.key==='ArrowLeft'?-1:1));}});
 track.addEventListener('scroll',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);},{passive:true});
 new ResizeObserver(update).observe(track);update();
})();
