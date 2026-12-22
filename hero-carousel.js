(() => {
 const root=document.querySelector('.hero-carousel');if(!root)return;
 const slides=[...root.querySelectorAll('.hero-slide')],dots=[...root.querySelectorAll('.hero-dots button')],pause=root.querySelector('.hero-pause');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let index=0,paused=reduced.matches,timer;
 const show=n=>{index=(n+slides.length)%slides.length;slides.forEach((s,i)=>{s.classList.toggle('is-active',i===index);s.setAttribute('aria-hidden',String(i!==index));dots[i].setAttribute('aria-current',String(i===index));});};
 const stop=()=>clearInterval(timer);const start=()=>{stop();if(!paused&&!document.hidden)timer=setInterval(()=>show(index+1),5000);};
 const move=n=>{show(n);start();};
 root.querySelector('.hero-prev').addEventListener('click',()=>move(index-1));root.querySelector('.hero-next').addEventListener('click',()=>move(index+1));dots.forEach((d,i)=>d.addEventListener('click',()=>move(i)));
 const updatePause=()=>{pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'자동 전환 재생':'자동 전환 일시정지');};
 pause.addEventListener('click',()=>{paused=!paused;updatePause();start();});root.addEventListener('mouseenter',stop);root.addEventListener('mouseleave',start);root.addEventListener('focusin',stop);root.addEventListener('focusout',start);
 root.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(index+(e.key==='ArrowRight'?1:-1));}});
 let touchX;root.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;},{passive:true});root.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>45)move(index+(dx<0?1:-1));},{passive:true});document.addEventListener('visibilitychange',start);updatePause();start();
})();