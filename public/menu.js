(function(){var h=document.getElementById('hd'),b=document.getElementById('burger'),n=document.getElementById('nav');
function f(){h.classList.toggle('sc',scrollY>10)}addEventListener('scroll',f,{passive:true});f();
b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
document.querySelectorAll('.faq details').forEach(function(d){d.addEventListener('toggle',function(){if(d.open)document.querySelectorAll('.faq details').forEach(function(o){if(o!==d)o.open=false})})});})();
