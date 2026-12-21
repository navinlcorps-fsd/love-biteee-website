(function(){var ph=document.getElementById('ph'),bg=document.getElementById('pburger');if(!ph)return;
function sc(){ph.classList.toggle('sc',scrollY>20)}addEventListener('scroll',sc,{passive:true});sc();
if(bg)bg.onclick=function(){var o=ph.classList.toggle('open');bg.setAttribute('aria-expanded',o)};
var ds=[].slice.call(document.querySelectorAll('.faq details,.faqwrap details,.art details'));
ds.forEach(function(d){d.addEventListener('toggle',function(){if(d.open)ds.forEach(function(o){if(o!==d&&o.parentNode===d.parentNode)o.open=false})})});
})();
