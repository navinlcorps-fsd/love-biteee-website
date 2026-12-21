(function(){'use strict';
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* header, burger, faq */
var h=$('#hd'),b=$('#burger'),n=$('#nav');
function hs(){h.classList.toggle('sc',scrollY>10)}addEventListener('scroll',hs,{passive:true});hs();
if(b)b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
var ds=$$('.faq details');ds.forEach(function(d){d.addEventListener('toggle',function(){if(d.open)ds.forEach(function(o){if(o!==d)o.open=false})})});
/* reveals */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});
$$('[data-r]').forEach(function(e){io.observe(e)});
try{/* sticky CTA (mobile) */
var st=$('#stick'),endS=$('.xend');
function sk(){if(!st||!endS)return;st.classList.toggle('on',scrollY>innerHeight*.7&&endS.getBoundingClientRect().top>innerHeight*.6)}
addEventListener('scroll',sk,{passive:true});sk();
}catch(e){}
try{/* hero parallax */
var hp=$('#hp');if(hp&&!rm){var tk=0;addEventListener('scroll',function(){if(tk)return;tk=requestAnimationFrame(function(){tk=0;var y=Math.min(scrollY,700);hp.style.transform='translate3d(0,'+y*.08+'px,0) scale('+(1+y*.00018)+')'})},{passive:true})}
}catch(e){}
try{/* story: one meal per scene as you scroll */
var S=[{t:'7:30',k:'Morning',h:'Start light.',p:'Idli, sambar and sides. Energy that lasts till lunch.'},{t:'1:00',k:'Afternoon',h:'A proper lunch.',p:'Brown rice, sambar, poriyal and curd. Home food, balanced.'},{t:'5:00',k:'Evening',h:'Snack smart.',p:'Lassi or buttermilk. No guilt.'},{t:'8:00',k:'Night',h:'Finish well.',p:'Roti, raita and curry. Light, filling, done.'}];
var stage=$('#stage'),sec=$('#story'),imgs=$$('.simg img'),dots=$$('.dots i'),cap=$('#scap'),cur=-1;
function setS(i){if(i===cur)return;cur=i;stage.dataset.t=i;imgs.forEach(function(m,j){m.classList.toggle('on',j===i)});dots.forEach(function(d,j){d.classList.toggle('on',j===i)});cap.classList.add('out');setTimeout(function(){var s=S[i];$('#s-k').textContent=s.k;$('#s-h').textContent=s.h;$('#s-p').textContent=s.p;$('#stime').textContent=s.t;cap.classList.remove('out')},rm?0:260)}
function sc(){if(!sec)return;var r=sec.getBoundingClientRect(),tot=sec.offsetHeight-innerHeight,p=Math.max(0,Math.min(.999,-r.top/tot));setS(Math.floor(p*4));}
addEventListener('scroll',sc,{passive:true});sc();
}catch(e){}
try{/* goals */
var G=[{id:'loss',n:'Lose weight',h:'Lighter, not hungry.',k:1500,p:'About 400 fewer kcal a day',l:['Filling millets and dal','Protein at every meal','Snacks you can keep']},
{id:'gain',n:'Gain weight',h:'Eat more, well.',k:2400,p:'Extra energy, steady',l:['Energy-dense Indian foods','Small meals, more often','Protein with every plate']},
{id:'muscle',n:'Build muscle',h:'Fuel the work.',k:2200,p:'Higher protein, 1.6 g per kg',l:['Eggs, paneer, soya, dal','Carbs around training','Budget-friendly protein']},
{id:'pcos',n:'PCOS / PCOD',h:'Steady and balanced.',k:1700,p:'Balanced carbs and protein',l:['Whole grains and millets','Fibre-rich vegetables','Reviewed by a dietitian'],health:'PCOS or PCOD',goal:'maintain',med:1},
{id:'diab',n:'Diabetes',h:'Even through the day.',k:1800,p:'Carbs spread across meals',l:['Lower-glycaemic staples','Protein-forward breakfasts','Reviewed by a dietitian'],health:'Diabetes',goal:'maintain',med:1},
{id:'thy',n:'Thyroid care',h:'Everyday foods, planned.',k:1700,p:'Balanced, nutrient-dense',l:['Foods you already eat','Regular meal timing','Reviewed by a dietitian'],health:'Thyroid condition',goal:'maintain',med:1},
{id:'heart',n:'Heart health',h:'Kind to your heart.',k:1800,p:'Less salt, more fibre',l:['Flavour from spices, not salt','Whole grains and pulses','Reviewed by a dietitian'],health:'Heart or blood pressure',goal:'maintain',med:1},
{id:'well',n:'General wellness',h:'Just eat better.',k:1900,p:'Maintain and feel good',l:['Balanced thalis','Seasonal vegetables','Simple swaps'],goal:'maintain'}];
var gl=$('#gl'),gp=$('#gp');
G.forEach(function(g,i){var x=document.createElement('button');x.type='button';x.textContent=g.n;x.setAttribute('aria-pressed',i===0);x.onclick=function(){$$('button',gl).forEach(function(y){y.setAttribute('aria-pressed','false')});x.setAttribute('aria-pressed','true');showG(g)};gl.appendChild(x)});
function link(g){var q=['goal='+(g.goal||g.id)];if(g.health)q.push('health='+encodeURIComponent(g.health));return'create-plan.html?'+q.join('&')}
function showG(g){gp.innerHTML='<div class="swap"><h3>'+g.h+'</h3><div class="k"><div><b>~'+g.k.toLocaleString('en-IN')+'</b><small>kcal a day, example</small></div></div><p style="margin:0;opacity:.9">'+g.p+'</p><ul>'+g.l.map(function(t){return'<li>'+t+'</li>'}).join('')+'</ul><a class="btn" href="'+link(g)+'"><span>Plan for this goal</span> <svg aria-hidden="true"><use href="#arr"/></svg></a>'+(g.med?'<p class="safe">Health conditions need a dietitian review. Choose the Plus plan. General guidance, not treatment.</p>':'<p class="safe">Example numbers. Yours come from your body and activity.</p>')+'</div>'}
showG(G[0]);
$$('.gt').forEach(function(t){t.addEventListener('click',function(){var bs=$$('#gl button'),i=+t.dataset.g;if(bs[i])bs[i].click();$('#goals').scrollIntoView({behavior:rm?'auto':'smooth'})})});
}catch(e){}
try{/* personalise */
var M={veg:{south:[['Breakfast','Ragi idli, sambar',320],['Lunch','South Indian thali',470],['Snack','Buttermilk, roasted chana',150],['Dinner','Millet dosa, tomato chutney',360]],north:[['Breakfast','Moong chilla, mint chutney',310],['Lunch','Chapati, dal, bhindi, salad',480],['Snack','Roasted makhana',130],['Dinner','Paneer bhurji, chapati',400]]},
egg:{south:[['Breakfast','Egg dosa, sambar',340],['Lunch','Rice, dal, egg poriyal, curd',480],['Snack','Buttermilk, boiled egg',160],['Dinner','Ragi roti, vegetable kurma',370]],north:[['Breakfast','Masala omelette, toast',330],['Lunch','Chapati, dal, egg bhurji',490],['Snack','Roasted chana',140],['Dinner','Vegetable khichdi, curd',380]]},
non:{south:[['Breakfast','Idli, sambar',300],['Lunch','Rice, fish curry, poriyal',520],['Snack','Buttermilk, sundal',150],['Dinner','Chapati, chicken kurma',430]],north:[['Breakfast','Besan chilla, curd',320],['Lunch','Chapati, chicken curry, salad',540],['Snack','Roasted chana',140],['Dinner','Dal, rice, grilled chicken',440]]}};
var P={diet:'veg',reg:'south',bud:200};
function dayR(){var d=M[P.diet][P.reg];$('#dayl').innerHTML=d.map(function(m){return'<li class="sw"><i>'+m[0]+'</i><span>'+m[1]+'</span><em>'+m[2]+' kcal</em></li>'}).join('');$('#dcost').textContent='₹'+(Math.round(P.bud*.93/10)*10);$('#c-bv').textContent='₹'+P.bud;var tk=d.reduce(function(t,m){return t+m[2]},0),rg=$('.dev .ring i');if(rg)rg.textContent=tk.toLocaleString('en-IN')}
[['c-diet','diet'],['c-reg','reg']].forEach(function(a){var w=$('#'+a[0]);$$('button',w).forEach(function(x){x.onclick=function(){$$('button',w).forEach(function(y){y.setAttribute('aria-pressed','false')});x.setAttribute('aria-pressed','true');P[a[1]]=x.dataset.v;dayR()}})});
$('#c-bud').oninput=function(){P.bud=+this.value;dayR()};dayR();
}catch(e){}
try{/* calculator (Mifflin-St Jeor, same method as the plan builder) */
function calc(){var sx=$('#k-sex').value,a=+$('#k-age').value||30,hh=+$('#k-h').value||163,w=+$('#k-w').value||70,act=+$('#k-act').value,g=$('#k-g').value;
var bmr=10*w+6.25*hh-5*a+(sx==='m'?5:-161),t=bmr*act,adj={loss:-400,maintain:0,gain:300,muscle:250}[g],fl=sx==='m'?1500:1200,k=Math.round(Math.max(fl,t+adj)/10)*10;
var pr=Math.round(w*({muscle:1.6,loss:1.2,gain:1.2,maintain:1}[g])),bmi=w/Math.pow(hh/100,2);
$('#r-k').textContent=k.toLocaleString('en-IN');$('#r-p').textContent=pr+' g';$('#r-b').textContent=bmi.toFixed(1);$('#r-a').href='create-plan.html?goal='+g}
$$('#calc input,#calc select').forEach(function(e){e.addEventListener('input',calc)});calc();
}catch(e){}
try{/* plan preview */
var T={today:'<div class="meals">'+[['st1','Breakfast','Idli, sambar and sides',320],['st2','Lunch','South Indian thali',470],['st3','Snack','Lassi or buttermilk',150],['st4','Dinner','Roti, raita and curry',360]].map(function(m){return'<div class="meal"><img src="media/'+m[0]+'.webp" alt="'+m[2]+'" loading="lazy" width="456" height="312"><div><i>'+m[1]+'</i><b>'+m[2]+'</b><span>'+m[3]+' kcal</span></div></div>'}).join('')+'</div>',
week:'<div class="week">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(function(d,i){var m=[['Idli','Rice, dal','Chapati, paneer'],['Upma','Curd rice','Dosa, kurma'],['Chilla','Khichdi','Roti, sabzi'],['Poha','Sambar rice','Ragi roti'],['Idli','Rajma rice','Chapati, dal'],['Dosa','Veg pulao','Millet upma'],['Pongal','Thali','Soup, roti']][i];return'<div class="wd"><b>'+d+'</b>'+m.map(function(x){return'<span>'+x+'</span>'}).join('')+'</div>'}).join('')+'</div>',
shop:'<ul class="groc">'+[['Ragi flour','500 g'],['Idli rice','1 kg'],['Toor dal','500 g'],['Paneer','250 g'],['Curd','1 L'],['Roasted chana','250 g'],['Seasonal vegetables','2 kg'],['Buttermilk','1 L']].map(function(x){return'<li><span>'+x[0]+'</span><span>'+x[1]+'</span></li>'}).join('')+'</ul>'};
function pv(k){$('#pv').innerHTML=T[k];$$('.tabs button').forEach(function(x){x.setAttribute('aria-selected',x.dataset.p===k)})}
$$('.tabs button').forEach(function(x){x.onclick=function(){pv(x.dataset.p)}});pv('today');}catch(e){}
})();
