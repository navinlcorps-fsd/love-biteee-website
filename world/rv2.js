(()=>{
const R=window.REVIEWS.filter(r=>r.before&&r.after),ALL=window.REVIEWS;
const stage=document.getElementById('cls'),sec=document.getElementById('rs'),strip=document.getElementById('slide');
if(!stage||!sec)return;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const nodes=R.map(r=>{
 const f=el('figure','cl');
 const pair=el('div','pair');
 [['before','Before'],['after','After']].forEach(([k,l])=>{const w=el('div','ph');const i=el('img');i.src='/'+r[k];i.alt=l+' photo, '+r.name;i.width=540;i.height=805;w.append(i,el('span','tg',l));pair.append(w)});
 const c=el('figcaption','cap');
 const d=r.start-r.now;
 c.append(el('small','',r.tag+' · '+r.city+(r.sample?' · Sample story':'')),el('b','',r.name),el('p','','“'+r.quote+'”'),el('strong','',(d>0?'−':'+')+Math.abs(d)+' kg'),el('em','',' in '+r.months+' months'));
 f.append(pair,c);stage.append(f);return {f,c}});
const N=R.length;
// marquee
ALL.forEach(r=>{});[...ALL,...ALL].forEach(r=>{const q=el('p','','“'+r.quote+'”  ');q.append(el('b','',r.name+', '+r.city));strip.append(q)});
const ease=x=>x*x*(3-2*x);
function upd(){
 const vh=innerHeight,top=sec.offsetTop,max=sec.offsetHeight-vh;
 const y=Math.min(Math.max(scrollY-top,0),max);
 const p=max>0?y/max*(N-1):0;
 nodes.forEach((n,i)=>{
  let d=p-i; // <0 approaching, >0 leaving
  if(i==N-1&&d>0)d=0; if(i==0&&d<0)d=0;
  const a=Math.abs(d),hold=.1,k=Math.min(1,Math.max(0,a-hold)/(d<0?.6:.4)); // 0..1
  let s,o;
  if(d<0){s=.3+.7*ease(1-k);o=1-k*1.1}else{s=1+ease(k)*.9;o=1-k*1.5}
  o=Math.max(0,Math.min(1,o));
  const bob=Math.sin(p*38+i)*7*Math.min(1,k*3);
  n.f.style.opacity=o;n.f.style.visibility=o<.01?'hidden':'visible';
  n.f.style.zIndex=d>0?3:2;
  n.f.firstChild.style.transform='translateY('+(bob+(d<0?-k*26:k*40))+'px) scale('+s+')';
  n.c.style.opacity=Math.max(0,1-k*2);
 });
}
let t=0;addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(()=>{t=0;upd()})},{passive:true});addEventListener('resize',upd);upd();
})();
// rated reviews + form
(()=>{
const $=s=>document.querySelector(s),sum=$('#rsum'),list=$('#rlist'),form=$('#rform'),msg=$('#rmsg');
const stars=n=>'★★★★★'.slice(0,n)+'☆☆☆☆☆'.slice(0,5-n);
fetch('/api/reviews').then(r=>r.json()).then(d=>{
 if(d&&d.count){sum.innerHTML='<b>'+d.average+'</b> <span class="sr">'+stars(Math.round(d.average))+'</span> <small>from '+d.count+' verified customer review'+(d.count>1?'s':'')+'</small>';
  d.items.forEach(r=>{const a=document.createElement('article');a.innerHTML='<span class="sr">'+stars(r.rating)+'</span><p></p><small></small>';a.querySelector('p').textContent='“'+r.body+'”';a.querySelector('small').textContent=r.display_name+(r.city?', '+r.city:'');list.append(a)});}
 else sum.innerHTML='<small>Ratings from verified customers appear here after each plan is delivered.</small>';
}).catch(()=>{sum.innerHTML=''});
let order=null,A=window.LBAuth,signed=false;
const K='lb_rv_draft';
try{const d=JSON.parse(sessionStorage.getItem(K)||'null');if(d){for(const k of ['name','city','body'])if(form[k])form[k].value=d[k]||'';if(d.rating){const r=form.querySelector('input[name=rating][value="'+d.rating+'"]');if(r)r.checked=true}}}catch(e){}
form.hidden=false;
if(A)Promise.resolve(A.session&&A.session()).then(s=>{signed=!!s;if(!s)return;return Promise.resolve(A.plans()).then(p=>{const l=(p&&p.orders)||p||[];order=(l.find(o=>['paid','approved','sent'].includes(o.status))||{}).id;if(!order)msg.textContent='Reviews open once your plan is delivered. You can write yours now.'})}).catch(()=>{});
form.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(form);if(!f.get('rating')){msg.textContent='Pick a star rating.';return}
 if(!signed){try{sessionStorage.setItem(K,JSON.stringify({rating:f.get('rating'),name:f.get('name'),city:f.get('city'),body:f.get('body')}))}catch(x){}msg.innerHTML='Almost there. <a class="tl" href="/signup?next=/reviews">Sign in</a> to send it. Your words are saved.';return}
 if(!order){msg.textContent='Your review can be sent once your plan is delivered. Your words are saved.';try{sessionStorage.setItem(K,JSON.stringify({rating:f.get('rating'),name:f.get('name'),city:f.get('city'),body:f.get('body')}))}catch(x){}return}
 const btn=form.querySelector('button');btn.disabled=true;msg.textContent='Sending…';
 try{const h=await A.headers();const r=await fetch('/api/reviews',{method:'POST',headers:Object.assign({'content-type':'application/json'},h),body:JSON.stringify({orderId:order,rating:+f.get('rating'),name:f.get('name'),city:f.get('city'),body:f.get('body'),consent:f.get('consent')==='on'})});
  const d=await r.json();
  if(d.ok){sessionStorage.removeItem(K);form.hidden=true;msg.textContent='Thank you. Your review will appear after a quick check.'}
  else{btn.disabled=false;msg.textContent={already_reviewed:'You have already reviewed this plan.',too_short:'Please write at least 10 characters.',consent_required:'Please tick the permission box.',slow_down:'Too many tries. Please wait a while.'}[d.error]||'Could not send. Please try again.'}
 }catch(x){btn.disabled=false;msg.textContent='Could not send. Check your connection and try again.'}});
})();
