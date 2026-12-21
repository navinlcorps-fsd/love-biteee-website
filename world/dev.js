(function(){
 var K='lb_vid',sd=navigator.connection&&navigator.connection.saveData,rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 var on=localStorage.getItem(K)?localStorage.getItem(K)==='on':!(sd||rm);
 var vids=[].slice.call(document.querySelectorAll('video[data-src]'));
 function load(v){if(!v.src&&v.dataset.src){v.src=v.dataset.src}}
 function ap(v,vis){if(vis&&on){load(v);var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()}
 var vis=new WeakMap();
 if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){vis.set(e.target,e.isIntersecting);ap(e.target,e.isIntersecting)})},{threshold:.35});vids.forEach(function(v){io.observe(v)})}else vids.forEach(function(v){ap(v,true)});
 document.addEventListener('visibilitychange',function(){vids.forEach(function(v){ap(v,!document.hidden&&vis.get(v))})});
 var tog=document.getElementById('vtog');if(tog){tog.checked=on;tog.onchange=function(){on=tog.checked;try{localStorage.setItem(K,on?'on':'off')}catch(e){}vids.forEach(function(v){ap(v,vis.get(v))})}}
 var sh=document.getElementById('sheet'),mb=document.getElementById('moreb');
 function open(o){sh.hidden=!o;mb.setAttribute('aria-expanded',o);document.body.classList.toggle('lock',o)}
 if(mb&&sh){mb.onclick=function(){open(sh.hidden)};[].forEach.call(sh.querySelectorAll('[data-close]'),function(e){e.onclick=function(){open(false)}});document.addEventListener('keydown',function(e){if(e.key==='Escape')open(false)})}
 var bar=document.querySelector('.dbar');function sc(){if(bar)bar.classList.toggle('sd',scrollY>20)}addEventListener('scroll',sc,{passive:true});sc();
 window.addEventListener('load',function(){if(window.LBAuth){var a=document.getElementById('acc');var s=LBAuth.session();if(a&&s){a.textContent='My plans';a.href='/account'}}});
 var rv=[].slice.call(document.querySelectorAll('.rv'));if('IntersectionObserver' in window){var o2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');o2.unobserve(e.target)}})},{threshold:.1});rv.forEach(function(e){o2.observe(e)})}else rv.forEach(function(e){e.classList.add('in')});

 var rb=document.getElementById('rcb');if(rb){var rk='lb_rail',sv=localStorage.getItem(rk);function rail(c){document.body.classList.toggle('rc',c);rb.setAttribute('aria-expanded',!c);rb.setAttribute('aria-label',c?'Expand menu':'Collapse menu');try{localStorage.setItem(rk,c?'1':'0')}catch(e){}}
  rail(sv===null?innerWidth<700:sv==='1');rb.onclick=function(){rail(!document.body.classList.contains('rc'))}}
})();
