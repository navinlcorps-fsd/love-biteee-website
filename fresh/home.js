(function(){
var $=function(s,r){return(r||document).querySelector(s)};
var ph=$('#ph'),bg=$('#pburger');
function sc(){ph.classList.toggle('sc',scrollY>20)}addEventListener('scroll',sc,{passive:true});sc();
bg.onclick=function(){var o=ph.classList.toggle('open');bg.setAttribute('aria-expanded',o)};
/* calculator */
var f=function(n){return Math.round(n).toLocaleString('en-IN')};
function calc(){
  var p={sex:$('#c-sex').value,age:+$('#c-age').value,height:+$('#c-h').value,weight:+$('#c-w').value,goal:$('#c-goal').value,activity:'light'};
  if(!(p.age>=18&&p.height>=120&&p.weight>=30)||!window.LB)return;
  var t=LB.targets(p);
  $('#r-k').textContent=f(t.kcal);$('#r-p').textContent=f(t.protein);$('#r-c').textContent=f(t.carbs);
  $('#c-go').href='create-plan.html?goal='+p.goal;
}
if(document.getElementById('c-sex')){['c-sex','c-age','c-h','c-w','c-goal'].forEach(function(i){$('#'+i).addEventListener('input',calc)});calc();}
/* goal explorer */
var G=[
 {k:'gain',n:'Weight gain',img:'food4',goal:'gain',d:[['Breakfast','Paneer paratha, curd',480],['Lunch','Rice, dal, egg curry, ghee',640],['Snack','Banana, peanut chikki, milk',320],['Dinner','3 roti, chicken or soya curry, salad',560]]},
 {k:'heart',n:'Heart and blood pressure',img:'food1',h:'Heart or blood pressure',d:[['Breakfast','Oats with fruit, walnuts',300],['Lunch','Millet, dal, bhindi sabzi, salad',430],['Snack','Fruit, unsalted roasted chana',140],['Dinner','2 roti, vegetable curry, curd',380]]},
 {k:'loss',n:'Weight loss',img:'food9',d:[['Breakfast','Moong dal chilla, mint chutney',250],['Lunch','Red rice, dal, beans poriyal, curd',430],['Snack','Buttermilk, roasted chana',140],['Dinner','2 phulka, paneer bhurji, salad',380]]},
 {k:'muscle',n:'Muscle gain',img:'food8',d:[['Breakfast','3-egg masala omelette, 2 toast',430],['Lunch','Rice, egg curry, dal, curd',700],['Snack','Peanuts, banana, milk',380],['Dinner','3 roti, paneer, sauteed veg',640]]},
 {k:'pcos',n:'PCOS or PCOD',img:'food3',h:'PCOS or PCOD',d:[['Breakfast','Vegetable oats upma, nuts',300],['Lunch','Millet, sambar, cabbage poriyal',420],['Snack','Sprouts chaat, green tea',150],['Dinner','2 roti, dal, bhindi, curd',390]]},
 {k:'diab',n:'Diabetes',img:'food7',h:'Diabetes',d:[['Breakfast','Ragi dosa, sambar',260],['Lunch','Brown rice, dal, veg kootu',410],['Snack','Roasted chana, cucumber',120],['Dinner','2 phulka, methi sabzi, curd',350]]},
 {k:'thy',n:'Thyroid',img:'food2',h:'Thyroid condition',d:[['Breakfast','Idli, sambar, chutney',270],['Lunch','Millet, dal, greens, curd',430],['Snack','Fruit, buttermilk',130],['Dinner','2 roti, mixed veg, dal',380]]},
 {k:'well',n:'Everyday eating',img:'food6',goal:'maintain',d:[['Breakfast','Poha, peanuts, lemon',280],['Lunch','Rice, dal, sabzi, salad, curd',520],['Snack','Fruit, tea',120],['Dinner','2 roti, paneer curry, salad',450]]}
];
var tabs=$('#gtabs'),ul=$('#gl'),imgs=document.querySelectorAll('#gimg img'),cur=0;
G.forEach(function(g,i){var b=document.createElement('button');b.setAttribute('role','tab');b.setAttribute('aria-selected',i==0);b.innerHTML='<span>0'+(i+1)+'</span>'+g.n;b.onclick=function(){show(i)};tabs.appendChild(b)});
function show(i){cur=i;var g=G[i];
 [].forEach.call(tabs.children,function(b,j){b.setAttribute('aria-selected',j==i)});
 var top=imgs[0].classList.contains('off')?imgs[1]:imgs[0],hid=top===imgs[0]?imgs[1]:imgs[0];
 hid.src='media/'+g.img+'.webp';hid.onload=function(){hid.classList.remove('off');top.classList.add('off')};
 $('#gt').textContent=g.n+', sample day';var tot=0;ul.innerHTML='';
 g.d.forEach(function(m,j){tot+=m[2];var li=document.createElement('li');li.style.animationDelay=j*70+'ms';li.innerHTML='<em>'+m[0]+'</em><span>'+m[1]+'</span><s>'+m[2]+'</s>';ul.appendChild(li)});
 $('#gk').textContent='about '+f(tot)+' kcal';
 $('#gcta').href='create-plan.html?'+(g.h?'health='+encodeURIComponent(g.h)+'&plan=plus':'goal='+(g.goal||g.k));
}
show(0);
/* before/after drag */




/* faq single open */
var ds=document.querySelectorAll('.pf details');ds.forEach(function(d){d.addEventListener('toggle',function(){if(d.open)ds.forEach(function(o){if(o!==d)o.open=false})})});
/* reveal */
if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches){document.querySelectorAll('.rv').forEach(function(e){e.classList.add('in')});return;}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
document.querySelectorAll('.rv').forEach(function(e){io.observe(e)});
})();

(function(){var L=document.getElementById('rvlist');if(!L)return;
fetch('/api/reviews').then(function(r){return r.json()}).then(function(d){
 var s=document.getElementById('rvsum');
 if(!d||!d.count)return;document.getElementById('reviews').hidden=false;
 s.textContent=d.average+' out of 5, from '+d.count+' approved review'+(d.count>1?'s':'')+'.';
 d.items.forEach(function(r){var a=document.createElement('article');var b=document.createElement('p');b.textContent='“'+r.body+'”';var c=document.createElement('p');c.className='rvby';c.textContent='★'.repeat(r.rating)+'  '+r.display_name+(r.city?', '+r.city:'');a.append(b,c);L.append(a)})
}).catch(function(){})})();
