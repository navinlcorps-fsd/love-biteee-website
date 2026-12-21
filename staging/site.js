(function(){var h=document.getElementById('hd'),b=document.getElementById('burger'),n=document.getElementById('nav');
if(h){var f=function(){h.classList.toggle('sc',scrollY>10)};addEventListener('scroll',f,{passive:true});f();}
if(b&&n)b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
var ds=[].slice.call(document.querySelectorAll('.faq details,.faqwrap details,.art details'));
ds.forEach(function(d){d.addEventListener('toggle',function(){if(d.open)ds.forEach(function(o){if(o!==d&&o.parentNode===d.parentNode)o.open=false})})});})();
