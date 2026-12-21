(function(){if((innerWidth<=700||(matchMedia("(pointer:coarse)").matches&&Math.min(screen.width,screen.height)<=600))&&!document.querySelector('.dbar')&&!/lb_dev=d/.test(document.cookie)&&!/[?&]device=/.test(location.search)){location.replace(location.pathname+'?device=m'+location.hash)}})();
(function(){
  var v=document.querySelector('.bgv'),h=document.querySelector('.hdr'),s=document.querySelector('.bgs');
  if(v){var small=innerWidth<760&&(devicePixelRatio||1)<2;v.src=small?v.dataset.m:v.dataset.d;var p=v.play&&v.play();if(p&&p.catch)p.catch(function(){});
    document.addEventListener('visibilitychange',function(){document.hidden?v.pause():v.play&&v.play().catch(function(){})});}
  function sc(){var y=scrollY,t=Math.min(1,y/(innerHeight*.8));if(h)h.classList.toggle('sc',y>innerHeight*.4);if(s)s.style.opacity=(.3+.6*t).toFixed(3)}
  addEventListener('scroll',sc,{passive:true});sc();
  var rv=[].slice.call(document.querySelectorAll('.rv'));
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});rv.forEach(function(e){io.observe(e)})}else rv.forEach(function(e){e.classList.add('in')});
  window.addEventListener('load',function(){if(window.LBAuth){var a=document.getElementById('acc');var ss=LBAuth.session();if(a&&ss){a.textContent='My plans';a.href='/account'}}});

  if(v){var b=document.createElement('button');b.type='button';b.className='vc';var rm=matchMedia('(prefers-reduced-motion:reduce)').matches,off=localStorage.getItem('lb_vid')==='off'||rm;
   function ui(){b.textContent=off?'▶ Play video':'❚❚ Pause video';b.setAttribute('aria-pressed',off)}
   function ap(){if(off)v.pause();else v.play&&v.play().catch(function(){})}
   b.onclick=function(){off=!off;try{localStorage.setItem('lb_vid',off?'off':'on')}catch(e){}ui();ap()};ui();document.body.appendChild(b);v.addEventListener('loadeddata',ap);ap();
   document.addEventListener('visibilitychange',function(){if(!document.hidden)ap()});}
})();
