// Browser script, ported from the old public/menu.js. Behaviour unchanged.
import { byId } from './lib/dom';
(function(){var h=byId('hd'),b=byId('burger'),n=byId('nav');
function f(){h.classList.toggle('sc',scrollY>10)}addEventListener('scroll',f,{passive:true});f();
b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',String(o))});
document.querySelectorAll<HTMLDetailsElement>('.faq details').forEach(function(d){d.addEventListener('toggle',function(){if(d.open)document.querySelectorAll<HTMLDetailsElement>('.faq details').forEach(function(o){if(o!==d)o.open=false})})});})();
