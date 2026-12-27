/* InsightEdge shared header, phone menu and footer behaviour. */
(function(){
  var h=document.getElementById('ieh');
  // header always stays on screen (no hide on scroll)
  // phone: three-line menu opens the links inside the header
  if(h){var mb=h.querySelector('.ie-menu');if(mb){
    var set=function(o){h.classList.toggle('ie-open',o);mb.setAttribute('aria-expanded',o?'true':'false')};
    mb.addEventListener('click',function(e){e.stopPropagation();set(!h.classList.contains('ie-open'))});
    h.querySelectorAll('.ie-links a').forEach(function(a){a.addEventListener('click',function(){set(false)})});
    document.addEventListener('click',function(e){if(!h.contains(e.target))set(false)});
    addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
}}
  // footer
  var y=document.getElementById('ie-year');if(y)y.textContent=new Date().getFullYear();
  var f=document.querySelector('#ief form');if(f)f.addEventListener('submit',function(e){e.preventDefault()});
  // deep links into content a page builds with JS (e.g. services.html#schools)
  if(location.hash.length>1){var go=function(){try{var t=document.querySelector(location.hash);if(t)scrollTo({top:t.getBoundingClientRect().top+scrollY-110,behavior:'instant'})}catch(e){}};addEventListener('DOMContentLoaded',function(){setTimeout(go,60)});addEventListener('load',function(){setTimeout(go,60)})}
})();

/* Animations wait until you scroll to them (all pages).
   When a section starts its animation, anything inside it that is still below the screen
   is held (hidden, its own animations paused) and released when it scrolls into view. */
(function(){
  if(innerWidth<700||matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return; // phones skip this: measuring every element mid-scroll causes hitches
  var st=document.createElement('style');
  st.textContent='.ie-hold{opacity:0!important;translate:0 28px!important}.ie-hold,.ie-hold *{animation-play-state:paused!important}.ie-rel{transition:opacity .75s ease,translate .85s cubic-bezier(.2,.8,.2,1)!important}';
  document.head.appendChild(st);
  var TRIG={'in':1,'go':1,'go2':1,'go4':1,'c7':1};
  var rel=function(e){e.classList.remove('ie-hold');e.classList.add('ie-rel');setTimeout(function(){e.classList.remove('ie-rel')},950)};
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){io.unobserve(x.target);rel(x.target)}})},{rootMargin:'0px 0px -12% 0px'});
  var skip=function(x){return x.closest('#ieh,#ief,#ie-tm,#doors,.ie-lq')||/^(INPUT|TEXTAREA|SELECT|OPTION|BUTTON|LABEL|svg|path|circle|SPAN|EM|B|I|BR)$/i.test(x.tagName)&&!x.children.length};
  var hold=function(root){
    var vh=innerHeight,vw=innerWidth,held=[];
    root.querySelectorAll('*').forEach(function(x){
      if(x.classList.contains('ie-hold')||skip(x))return;
      for(var k=0;k<held.length;k++)if(held[k].contains(x))return;
      var b=x.getBoundingClientRect();
      if(b.height<16||b.top<vh*0.96||b.right<0||b.left>vw)return;
      var cs=getComputedStyle(x);
      if(cs.transitionDuration==='0s'&&cs.animationName==='none'&&!x.querySelector('*'))return;
      if(cs.position==='fixed')return;
      x.classList.add('ie-hold');held.push(x);io.observe(x);
    });
  };
  new MutationObserver(function(ms){ms.forEach(function(m){
    var e=m.target,old=' '+(m.oldValue||'')+' ';
    for(var i=0;i<e.classList.length;i++){var c=e.classList[i];if(TRIG[c]&&old.indexOf(' '+c+' ')<0){hold(e);break}}
  })}).observe(document.body,{attributes:true,attributeOldValue:true,attributeFilter:['class'],subtree:true});
  // at the very bottom of the page, show anything still waiting
  addEventListener('scroll',function(){if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)document.querySelectorAll('.ie-hold').forEach(function(e){io.unobserve(e);rel(e)})},{passive:true});
})();

/* Smoothness: looping animations (photo strips, tickers, spinners) pause while they are off screen. */
(function(){
  if(!('IntersectionObserver' in window)||!document.getAnimations)return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('ie-off',!e.isIntersecting)})},{rootMargin:'120px 0px'});
  var st=document.createElement('style');st.textContent='.ie-off,.ie-off *{animation-play-state:paused!important}';document.head.appendChild(st);
  var scan=function(){document.getAnimations().forEach(function(a){var ef=a.effect,t=ef&&ef.target;if(!t||ef.pseudoElement||t._ieo)return;if(ef.getTiming().iterations!==Infinity)return;t._ieo=1;io.observe(t)})};
  addEventListener('load',function(){scan();setTimeout(scan,2500);setTimeout(scan,7000)});
})();
