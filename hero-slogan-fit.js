/* 2026-12-23 아델라인: 영문 슬로건을 한글 슬로건 폭에 맞춰 한 줄로 */
(function(){
  function fit(){
    var h=document.getElementById('hero-title'),e=document.querySelector('.hero-slogan-en');
    if(!h||!e)return;
    var r=document.createRange();r.selectNodeContents(h);
    var w=0,rs=r.getClientRects();for(var i=0;i<rs.length;i++)w=Math.max(w,rs[i].right-rs[0].left);
    if(!w)return;
    e.style.fontSize='100px';
    var ew=e.scrollWidth;
    e.style.fontSize=(100*w/ew)+'px';
  }
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  window.addEventListener('load',fit);window.addEventListener('resize',fit);fit();
})();
