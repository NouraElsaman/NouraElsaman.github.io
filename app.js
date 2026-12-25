{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)');
/* Language and theme. English is the source text; ar.js maps it to Arabic and loads only when it is needed */
const root=document.documentElement,rtl=()=>root.dir==='rtl',keep=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const src=new WeakMap,ATTR=['alt','aria-label'];
const tr=s=>{const d=window.AR||{},k=s.trim().replace(/\s+/g,' ');if(d[k])return s.replace(s.trim(),d[k]);for(const[r,f]of window.ARX||[]){const m=k.match(r);if(m)return f(...m)}return s};
const words=(node,ar)=>{const w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n=node;do{
  if(n.nodeType===3){if(/[A-Za-z]/.test(n.data)&&!src.has(n))src.set(n,n.data);if(src.has(n)&&n.parentNode?.id!=='lang')n.data=ar?tr(src.get(n)):src.get(n)}
  else if(n.nodeType===1)for(const a of ATTR){const v=n.getAttribute(a);if(!v)continue;const o=src.get(n)||{};if(/[A-Za-z]{2}/.test(v)&&v!==o['ar'+a])o[a]=v;if(!o[a])continue;o['ar'+a]=tr(o[a]);src.set(n,o);const x=ar?o['ar'+a]:o[a];if(x!==v)n.setAttribute(a,x)}
}while(n=w.nextNode())};
const seenNew=new MutationObserver(l=>{for(const m of l)if(m.type==='attributes')words(m.target,true);else m.addedNodes.forEach(n=>{if(n.nodeType!==1||n.className!=='gull')words(n,true)})});
const later=[],setLang=async(l,save)=>{if(l==='ar'&&!window.AR)await new Promise(r=>{const s=document.createElement('script');s.src='ar.js';s.onload=s.onerror=r;document.head.append(s)});
  const ar=l==='ar',line=document.querySelector('header').offsetHeight,spot=save&&scrollY>200?[...document.querySelectorAll('main section,main h2,main h3,main .card,main li')].reduce((a,e)=>{const y=Math.abs(e.getBoundingClientRect().top-line-20);return e.offsetHeight&&!e.closest('.pin')&&y<a[1]?[e,y]:a},[null,1e9])[0]:null,was=spot?.getBoundingClientRect().top;seenNew.disconnect();root.lang=l;root.dir=ar?'rtl':'ltr';words(document.body,ar);if(ar)seenNew.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:ATTR});
  document.title=ar?'نورا السمان | Junior AI / Machine Learning Engineer':title;const b=document.querySelector('#lang');b.textContent=ar?'English':'العربية';b.lang=ar?'en':'ar';root.classList.remove('wait');if(save)keep('lang',l);later.forEach(f=>f());if(spot)scrollBy({top:spot.getBoundingClientRect().top-was,behavior:'instant'})};
const title=document.title;document.querySelector('#lang').onclick=()=>setLang(rtl()?'en':'ar',true);
const setTheme=(t,save)=>{root.dataset.theme=t;document.querySelector('#theme').setAttribute('aria-pressed',t==='night');document.querySelector('meta[name=theme-color]').content=t==='night'?'#14293a':'#ffffff';if(save)keep('theme',t)};
setTheme(root.dataset.theme);document.querySelector('#theme').onclick=()=>setTheme(root.dataset.theme==='night'?'day':'night',true);
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',e=>{let t;try{t=localStorage.getItem('theme')}catch{}if(!t)setTheme(e.matches?'night':'day')});
const press=(box,b)=>box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));

/* Ferry on the canal line follows the scroll position */
const mini=$('#mini'),line=$('.canal');let tick=0;
const sail=()=>{tick=0;const max=document.documentElement.scrollHeight-innerHeight;const q=Math.min(1,scrollY/(max||1)),x=(line.clientWidth-36)*q;mini.style.transform=`translateX(${(rtl()?-1:1)*x}px)`;$('#wake').style.transform=`scaleX(${(x+8)/line.clientWidth})`};
addEventListener('scroll',()=>{tick=tick||requestAnimationFrame(sail)},{passive:true});addEventListener('resize',sail);later.push(sail);sail();

/* Sound. Off until the visitor turns it on. Everything is generated in the browser, so there are no audio files to load */
const tone=(c,o,t,f,len,vol,type='sine',to=f)=>{const s=c.createOscillator(),g=c.createGain();s.type=type;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(g).connect(o);s.start(t);s.stop(t+len+.02)};
const cry=(c,o,t,p,len,vol)=>{const s=c.createOscillator(),b=c.createBiquadFilter(),b2=c.createBiquadFilter(),g=c.createGain(),r=c.createOscillator(),rg=c.createGain();
  s.type='sawtooth';s.frequency.setValueAtTime(p*.72,t);s.frequency.exponentialRampToValueAtTime(p*1.22,t+len*.28);s.frequency.exponentialRampToValueAtTime(p*.8,t+len);
  r.type='triangle';r.frequency.value=58;rg.gain.value=p*.035;r.connect(rg).connect(s.frequency);
  b.type='bandpass';b.frequency.setValueAtTime(1700,t);b.frequency.linearRampToValueAtTime(2900,t+len*.3);b.frequency.linearRampToValueAtTime(1800,t+len);b.Q.value=1.6;b2.type='lowpass';b2.frequency.value=5200;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+len*.18);g.gain.setValueAtTime(vol,t+len*.5);g.gain.linearRampToValueAtTime(0,t+len);
  s.connect(b).connect(b2).connect(g).connect(o);s.start(t);r.start(t);s.stop(t+len+.02);r.stop(t+len+.02)};
const FX={click:(c,o,t)=>{tone(c,o,t,620,.07,.16,'triangle',300)},
  right:(c,o,t)=>{tone(c,o,t,659,.28,.17);tone(c,o,t+.11,988,.5,.17);tone(c,o,t+.11,1976,.3,.035)},
  wrong:(c,o,t)=>{tone(c,o,t,311,.2,.17,'triangle',277);tone(c,o,t+.17,233,.36,.17,'triangle',196)},
  horn:(c,o,t)=>[[147,.13],[185,.1],[294,.04]].forEach(([f,v])=>{const s=c.createOscillator(),l=c.createBiquadFilter(),g=c.createGain();s.type='sawtooth';s.frequency.value=f;l.type='lowpass';l.frequency.value=750;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.12);g.gain.setValueAtTime(v,t+.9);g.gain.linearRampToValueAtTime(0,t+1.35);s.connect(l).connect(g).connect(o);s.start(t);s.stop(t+1.4)}),
  gull:(c,o,t)=>{const p=880+Math.random()*180,n=2+Math.floor(Math.random()*3);cry(c,o,t,p,.5,.26);for(let i=0;i<n;i++)cry(c,o,t+.56+i*.27,p*(1.06-i*.03),.21,.23-i*.03)}};
const swell=(c,o,t)=>{const n=c.sampleRate*4,buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=.985*l+.15*(Math.random()*2-1);d[i]=l}for(let i=0;i<4e3;i++){const k=i/4e3;d[n-4e3+i]=d[n-4e3+i]*(1-k)+d[0]*k}
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),w=c.createOscillator(),wg=c.createGain(),fg=c.createGain();s.buffer=buf;s.loop=true;f.type='lowpass';f.frequency.value=650;g.gain.value=.05;w.frequency.value=.13;wg.gain.value=.03;fg.gain.value=300;w.connect(wg).connect(g.gain);w.connect(fg).connect(f.frequency);s.connect(f).connect(g).connect(o);s.start(t);w.start(t);return[s,w]};
let ac=null,main=null,sea=null,soundOn=false,atSea=true,call=0;
const play=n=>{if(soundOn&&ac.state==='running')FX[n](ac,main,ac.currentTime+.01)};
const shoreSound=()=>{const want=soundOn&&atSea&&!document.hidden;
  if(want&&!sea){const g=ac.createGain();g.gain.setValueAtTime(0,ac.currentTime);g.gain.linearRampToValueAtTime(1,ac.currentTime+1.2);g.connect(main);sea={g,n:swell(ac,g,ac.currentTime)};const next=()=>{call=setTimeout(()=>{play('gull');next()},7e3+Math.random()*8e3)};next()}
  else if(!want&&sea){clearTimeout(call);const t=ac.currentTime,{g,n}=sea;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.7);n.forEach(x=>x.stop(t+.8));sea=null}};
$$('.snd').forEach(b=>b.onclick=async()=>{soundOn=!soundOn;if(soundOn){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();main=ac.createGain();main.gain.value=.8;main.connect(ac.destination)}await ac.resume()}
  $$('.snd').forEach(x=>{x.setAttribute('aria-pressed',soundOn);x.querySelector('span').textContent=soundOn?'Sound on':'Sound off'});shoreSound();if(soundOn)play(atSea?'gull':'right');else setTimeout(()=>{if(!soundOn)ac.suspend()},900)});
document.addEventListener('visibilitychange',()=>{if(ac)shoreSound()});
document.addEventListener('click',e=>{const b=e.target.closest('button,.btn');if(b&&!b.closest('.snd,#opts')&&b.id!=='perch')play('click')});

/* Seagulls */
const wing=(x,col,tip)=>`<g transform="translate(${x} 0)"><path d="M46 48c0-14-3-22-13-31C25 9 14 4 1 3c22-6 44-1 56 12 9 10 14 20 14 31-7 5-17 6-25 2z" fill="${col}"/><path d="M1 3c10-2.500 19-3 27-1.500l1 9C21 6 12 3.500 1 3z" fill="${tip}"/></g>`;
const flying=`<svg viewBox="0 0 114 84"><g>${wing(13,'#8ea7b3','#33505f')}</g><path d="M8 53c16-2 30-8 48-10 14-1 20-7 30-7 9 0 14 5 13 11-6 10-26 17-48 14-16-2-30-4-43-8z" fill="#fff"/><path d="M20 55c20 4 50 6 76-5-8 9-26 13-45 11-12-1-22-3-31-6z" fill="#cfdce2"/><path d="M98 42l12 5-13 3z" fill="#eeb035"/><circle cx="90" cy="43" r="1.800" fill="#1b3442"/><g>${wing(2,'#b9cad2','#33505f')}</g></svg>`;
const standing='<path d="M50 60v18M60 60v18" stroke="#c9764a" stroke-width="3"/><path d="M8 52c14-2 22-14 40-18 10-2 18-4 24-10 7-8 20-5 21 5 1 6-4 9-8 11-4 14-18 24-36 23-16 0-30-4-41-11z" fill="#fff"/><path d="M6 50c16-3 24-14 42-13 10 1 15 7 13 12-6 9-26 10-55 1z" fill="#a9bec8"/><path d="M6 50c7-1 12-4 17-7l4 9c-7 0-14-.500-21-2z" fill="#33505f"/><g class="head"><path d="M92 24l13 4-12 4z" fill="#eeb035"/><circle cx="84" cy="25" r="2.200" fill="#1b3442"/></g>';
const sky=$('#sky'),perch=$('#perch'),hero=$('.hero');
perch.innerHTML=`<svg viewBox="0 0 110 82">${standing}</svg>`;$('#rider').innerHTML=standing;
{
  const small=innerWidth<=1000,N=small?3:6,birds=[];let W=0,H=0,L=0,R=0,last=0,raf=0,seen=true,mouse=null;
  const size=()=>{const r=hero.getBoundingClientRect();W=r.width;H=r.height;L=-40;R=W-70;if(innerWidth>1000){const t=$('.intro h1').getBoundingClientRect(),q=$('.role').getBoundingClientRect();if(rtl())R=Math.min(t.left+t.width*.38,q.right-470)-r.left-110;else L=Math.max(t.left+t.width*.62,q.left+470)-r.left}};size();addEventListener('resize',size);
  const make=(x,y,dir,s)=>{const el=document.createElement('div');el.className='gull';el.innerHTML=flying;el.style.setProperty('--f',(.42+s*.22).toFixed(2)+'s');sky.append(el);
    const b={el,x,y,s,dir,v:(46+Math.random()*40)*(.5+s*.6),vx:0,vy:0,home:y,t:Math.random()*9,mode:'cruise',next:Math.random()*3};b.vx=b.v*dir;birds.push(b);return b};
  for(let i=0;i<N;i++)make(L+60+(R-L-90)*(i+.3)/N,H*(small?.47+.045*i:[.06,.2,.12,.27,.16,.03][i]),i%3===1?-1:1,small?[.4,.5,.3][i]:[.68,.36,.5,.28,.42,.24][i]);
  const put=b=>{const tilt=Math.max(-24,Math.min(24,b.vy*.35*Math.sign(b.vx)||0)),f=(b.vx<0?-1:1)*Math.max(.25,Math.min(1,Math.abs(b.vx)/26));b.el.style.transform=`translate3d(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px,0) scale(${(b.s*f).toFixed(3)},${b.s}) rotate(${(tilt*Math.sign(f)).toFixed(1)}deg)`};
  const seat=()=>{const a=perch.getBoundingClientRect(),h=hero.getBoundingClientRect();return[a.left-h.left+a.width/2-55,a.top-h.top+a.height/2-40,a.width/110]};
  const step=now=>{raf=0;const dt=Math.min(.05,(now-last)/1e3||.016);last=now;
    for(let i=birds.length;i--;){const b=birds[i];b.t+=dt;let tx=b.v*b.dir,ty=(b.home+Math.sin(b.t*.55)*26-b.y)*.7;
      if(b.mode==='trip'){if(b.t<1.200){tx=170;ty=-190}else if(b.t<4.500){const a=b.t*1.500;tx=Math.cos(a)*210;ty=Math.sin(a)*90-(b.y-H*.16)*.8}
        else{const[sx,sy]=seat(),dx=sx-b.x,dy=sy-b.y,d=Math.hypot(dx,dy),q=Math.min(230,60+d*1.400);tx=dx/d*q;ty=dy/d*q;if(d<9){b.el.remove();birds.splice(i,1);perch.classList.remove('away');continue}}}
      else{if(mouse){const dx=b.x+55-mouse[0],dy=b.y+40-mouse[1],d=Math.hypot(dx,dy);if(d<150){const p=(150-d)*2.600;tx+=dx/d*p;ty+=dy/d*p}}
        if(b.x>R)b.dir=-1;else if(b.x<L+10)b.dir=1}
      const k=1-Math.exp(-dt*(b.mode==='trip'?4:2.200));b.vx+=(tx-b.vx)*k;b.vy+=(ty-b.vy)*k;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if((b.next-=dt)<0){const g=b.mode!=='trip'&&b.vy>-14&&!b.el.classList.contains('glide');b.el.classList.toggle('glide',g);b.next=g?1.500+Math.random()*3:1.200+Math.random()*2}
      put(b)}
    run()};
  const run=()=>{const go=seen&&!document.hidden&&!calm.matches;hero.classList.toggle('paused',!go);if(go&&!raf){raf=requestAnimationFrame(step)}};
  later.push(()=>{const was=R-L>0?[L,R]:[0,W];size();birds.forEach(b=>{b.x=L+(b.x-was[0])/(was[1]-was[0])*(R-L);put(b)})});
  birds.forEach(put);
  new IntersectionObserver(e=>{seen=atSea=e[0].isIntersecting;last=performance.now();run();if(ac)shoreSound()}).observe(hero);
  document.addEventListener('visibilitychange',()=>{last=performance.now();run()});calm.addEventListener('change',run);
  hero.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const r=hero.getBoundingClientRect();mouse=[e.clientX-r.left,e.clientY-r.top]}},{passive:true});hero.addEventListener('pointerleave',()=>mouse=null);
  perch.onclick=()=>{if(calm.matches||perch.classList.contains('away'))return;const[x,y,s]=seat(),b=make(x,y,1,s);b.mode='trip';b.t=0;b.vx=60;b.vy=-60;perch.classList.add('away');run();play('gull')};
}

/* Hybrid search demo. The combined order is calculated with Reciprocal Rank Fusion (k = 60) */
const docs={a:'Maximum length of a probation period',b:'Ending a contract during a trial',c:'Giving 3 months of notice',d:'Repeating probation with the same employer'};
const order={key:['b','a','c','d'],mean:['a','d','b','c']};
const rrf=id=>1/(61+order.key.indexOf(id))+1/(61+order.mean.indexOf(id));
order.both=Object.keys(docs).sort((x,y)=>rrf(y)-rrf(x));
const why={key:'“Trial” matches the wrong article first, because the law says “probation”.',mean:'Meaning finds the right article, but a close topic moves up and an exact match drops.',both:'The right article leads because both searches rank it high. The exact match stays near the top.'};
const list=$('#ranks');
list.innerHTML=Object.entries(docs).map(([k,t])=>`<li data-k="${k}"${k==='a'?' class="hit"':''}><b></b><span>${t}</span><small>${k==='a'?'Has the answer':''}</small></li>`).join('');
const rank=m=>{const li=[...list.children],from=new Map(li.map(e=>[e,e.getBoundingClientRect().top]));
  order[m].forEach((k,i)=>{const e=li.find(x=>x.dataset.k===k);e.querySelector('b').textContent=i+1;list.append(e)});
  if(!calm.matches)li.forEach(e=>{const d=from.get(e)-e.getBoundingClientRect().top;if(d)e.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.3,.8,.3,1)'})});
  $('#why').textContent=why[m]};
rank('key');
$$('.demo .seg button').forEach(b=>b.onclick=()=>{press(b.parentNode,b);rank(b.dataset.mode)});

/* Projects, newest first */
const D='https://drive.google.com/drive/folders/';
const P=[
{id:'bayyinah',f:'ai',big:1,img:'bayyinah',alt:'Bayyinah answering a question in Egyptian Arabic with the law articles it used',t:'Bayyinah, Arabic legal AI assistant',s:'Searches 43K+ Egyptian legal articles and shows the ones behind each answer.',d:'Sep 2026',tools:'LangGraph, Qdrant, FastAPI',role:'The first version was a team capstone at Digilians. I rebuilt it independently, using AI-assisted development.',did:'Built a new RAG pipeline that combines dense search, BM25 and Reciprocal Rank Fusion with reranking and article-level citations. Added automated tests and Docker builds with GitHub Actions.',res:'Works as a tested prototype. It is not publicly deployed, because of hosting cost. It does not replace advice from a lawyer.',l:[['Code on GitHub','https://github.com/NouraElsaman/BAYYINAH'],['Project files',D+'1Ng74lSNawREojRw6bwRTRiLSuvQxiM-7']]},
{id:'nlp',f:'ai',big:1,img:'nlp',img2:'nlp2',alt:'Question answering app that finds Guido van Rossum in a text and highlights it',alt2:'Sentiment app that labels a movie review as positive',t:'Transformer-based NLP applications',s:'DistilBERT fine-tuned for sentiment analysis and for finding answers inside a text.',d:'Sep 2026',tools:'Hugging Face Transformers, Gradio',role:'Individual work, developed with AI assistance.',did:'Fine-tuned DistilBERT for sentiment analysis on IMDB and extractive question answering on SQuAD.',res:'Both are deployed on Hugging Face Spaces.',l:[['Hugging Face','https://huggingface.co/nourahelaly56'],['Project files',D+'1hX_DvrdRYdOyqwM5oBLtbNpV8xhE3znd']]},
{id:'churn',f:'data',big:1,img:'churn',img2:'churn2',alt:'Power BI dashboard page with service usage rings and churn rate by service group',t:'Telecom customer churn dashboard',s:'Which customers leave, and how services, tenure and spending relate to it.',d:'Dec 2025',tools:'Power BI, Power Query, DAX',role:'Team project at NTI. My part was the data model and two of the pages. Teammates did the theme, layout and the rest.',did:'Designed the star schema for 7,043 customer records and built the Service Strategy and Financial Health pages.',res:'In this data, 26.54% of customers left.',l:[['Project files',D+'1hmfYdf6lP1YyV7uXCA_OxZgX7DagxEu0']]},
{id:'adventure',f:'data',big:1,img:'adventure',alt:'Excel sales dashboard with key figures and category charts',t:'Adventure Works sales analytics',s:'An interactive Excel dashboard for sales, revenue trends and key figures.',d:'Dec 2025',tools:'Excel, Power Query',role:'Individual work.',did:'Built linked dashboard views with slicers for category, order type and year.',res:'Uses the Adventure Works sample data from Microsoft, not real company data.',l:[['Project page','https://nouraelsaman.github.io/Adventure-Work_Sales_Excel_Dashboard/']]},
{id:'student',f:'ai',img:'student',alt:'Study partner form and the list of similar students it returns',note:'Redrawn from our demo recording so the text is readable. Student names and IDs are left out.',t:'Student services platform',s:'Graduation project, grade A+. Helps students find a study partner.',d:'Jul 2025',tools:'Scikit-learn, FastAPI',role:'Team graduation project. The machine learning part and its endpoints were my work, with AI assistance.',did:'Developed the data preprocessing, student clustering, study-partner recommendation with TF-IDF and cosine similarity, and FastAPI endpoints.',res:'Graded A+. The dropout prediction part used the public UCI student dropout data.',l:[['Project files',D+'1xrTvfpwo17OPhMBsUbU_2mXX_b_lATPo']]},
{id:'dental',f:'ai',img:'dental',alt:'Two photos with the model output, healthy and cavity, and the test results table',t:'Dental image classification',s:'Sorts dental photos into cavity or healthy using transfer learning.',d:'Jun 2025',tools:'TensorFlow, Keras',role:'Developed with AI assistance.',did:'Trained a classifier on top of MobileNetV2, a network that was already trained on a large image set.',res:'88% accuracy on a small test set of 84 photos. It is a learning project, not a medical tool.',l:[['Project files',D+'1Gl20rWXPN1FjlXXRCK2psNGjl6BmxOvF']]},
{id:'jobs',f:'data',img:'jobs',alt:'Job market dashboard with salary, skills and employment charts',t:'Job market analytics dashboard',s:'Part of a team project that took 2nd place in the DEPI Mega Project Competition.',d:'May 2025',tools:'Python, Pandas, Plotly Dash',role:'I built the analytics dashboard for the Intelligent Career Advisor team project, with AI assistance.',did:'Prepared the data and built filterable views of jobs, skills, salaries and applications.',res:'The data is 1,000 simulated records, so the charts show the method and not the real job market.',l:[['Project files',D+'1XACzpe5cYBSSLPVZMg3y8cJV2U1P02pJ']]},
{id:'jawhara',f:'product',big:1,img:'jawhara',alt:'Arabic landing page of JawharaTech',t:'JawharaTech',s:'An Arabic-first prototype for running a jewelry shop: sales, stock, gold prices and invoices.',d:'2026',tools:'AI-assisted development',role:'Co-developed with a teammate at SCORPIUS AI Studio, from the team lead’s idea.',did:'Covered sales, inventory, gold pricing and invoicing in one Arabic interface.',res:'A working prototype with a live demo. It is not a commercial product, and figures shown in the demo are placeholders.',l:[['Live demo','https://jewelry-operations.vercel.app/'],['Code on GitHub','https://github.com/NouraElsaman/remix-of-goldos-jewelry-operations']]},
{id:'starsp',f:'product',big:1,img:'stars-map',card:'stars-card',alt:'STARS unit test with a map question in Arabic',t:'STARS learning games',s:'3 lessons and 29 gamified assessments in Arabic for Grade 7 social studies.',d:'Oct 2026 to present',tools:'HTML, CSS, JavaScript',role:'Gamification and Learning Content Contributor, using AI-assisted development.',did:'Designed experience points, streaks, timed challenges, map tasks, answer review and completion badges.',res:'11 lesson challenges, 12 unit tests and 6 full exams.',l:[['Sample work (PDF)','https://drive.google.com/file/d/1hmSNPxqrxg05jqeO7pU31_8j5ji_Sxst/view?usp=sharing']]}];
const grid=$('#grid');
const draw=f=>{const x=P.filter(p=>f==='all'||p.f===f),n=x.length;
  grid.innerHTML=x.map((p,i)=>`<button class="card${(f==='all'?p.big:n<3||(n===4)||i<2)?' big':''}" data-open="${p.id}"><span class="pic"><img src="assets/${p.card||p.img+"-card"}.webp" alt="${p.alt}" loading="lazy" decoding="async"></span><span class="tx"><span class="h">${p.t}</span><span>${p.s}</span><em>${p.d}</em></span></button>`).join('')};
draw('all');
$$('#filter button').forEach(b=>b.onclick=()=>{press(b.parentNode,b);draw(b.dataset.f)});
const dlg=$('#dlg');
document.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){const p=P.find(x=>x.id===o.dataset.open);
  $('#dbody').innerHTML=`<h2 id="dt">${p.t}</h2><p>${p.s}</p>${p.img?`<a class="shot" href="assets/${p.img}.webp" target="_blank" rel="noopener"><img src="assets/${p.img}.webp" alt="${p.alt}. Opens full size"></a>${p.note?`<p class="note">${p.note}</p>`:''}`:''}<dl><dt>My role</dt><dd>${p.role}</dd><dt>What I did</dt><dd>${p.did}</dd><dt>Result</dt><dd>${p.res}</dd><dt>Tools</dt><dd>${p.tools}</dd><dt>When</dt><dd>${p.d}</dd></dl>${p.img2?`<img src="assets/${p.img2}.webp" alt="${p.alt2||`Second page of ${p.t}`}">`:''}<div class="row">${p.l.map((l,i)=>`<a class="btn${i?' line':''}" href="${l[1]}">${l[0]}</a>`).join('')}</div>`;
  dlg.showModal();dlg.scrollTop=0}else if(e.target===dlg||e.target.closest('.x'))dlg.close()});

/* STARS units */
const U={explorer:['explorer','Holding on to the rope keeps the mission going.','Explorer character jumping between logs on the water'],egypt:['ancient Egyptian','A correct answer reaches the next balloon.','Ancient Egyptian character holding a balloon'],arab:['medieval Arab','A correct answer moves one log closer to the finish.','Medieval Arab character falling between logs']};
let turn=0;const cast=$('#cast'),pair=[...cast.children];
const show=async u=>{const n=++turn,s=['boy','girl'].map(w=>`assets/ch-${u}-${w}.webp`);$('#unitcap').textContent=U[u][1];
  await Promise.all([...s,`assets/game-${u}.webp`].map(x=>{const i=new Image;i.src=x;return i.decode().catch(()=>{})}));if(n!==turn)return;
  const g=$('#gameimg');g.src=`assets/game-${u}.webp`;g.alt=U[u][2];cast.className=u;
  pair.forEach((e,i)=>{e.src=s[i];e.alt=`${i?'Girl':'Boy'} character in the ${U[u][0]} outfit`});
  if(!calm.matches){g.animate([{opacity:.2,transform:'scale(1.04)'},{opacity:1,transform:'none'}],{duration:500,easing:'ease-out'});
    pair.forEach((e,i)=>e.animate(u==='explorer'?[{transform:'translateY(-105%)'},{transform:'translateY(3%)',offset:.7},{transform:'none'}]:[{transform:'translateY(18%)',opacity:0},{transform:'none',opacity:1}],{duration:u==='explorer'?900:520,delay:i*110,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))}};
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();show('explorer')}},{rootMargin:'200px'}).observe($('.stage'));
$$('#units button').forEach(b=>b.onclick=()=>{press(b.parentNode,b);show(b.dataset.u)});

/* Experience */
const item=(w,t,o,x)=>`<div class="item"><p class="when">${w}</p><h3>${t}</h3><p class="org">${o}</p>${Array.isArray(x)?`<ul>${x.map(y=>`<li>${y}</li>`).join('')}</ul>`:x?`<p>${x}</p>`:''}</div>`;
$('#jobs').innerHTML='<h4>Work</h4>'+item('Oct 2026 to present','Gamification and Learning Content Contributor','STARS, an early-stage EdTech startup',['Created 29 gamified assessments and 3 interactive lessons in Arabic, using AI-assisted development.','Designed game mechanics for lesson, unit and full-term levels.'])
+item('Jun 2026 to present','AI/ML and Product Development Contributor','<a href="https://scorpius-ai.com/">SCORPIUS AI Studio</a>, an early-stage freelance team',['Audited label definitions for a client’s 54-label text classification research project and resolved 48 case-sensitive mismatches.','Developed PyTorch training components with AI assistance, ran them and reviewed the results.','Co-developed JawharaTech, an Arabic-first jewelry operations prototype.'])
+'<h4>Volunteering</h4>'+item('Feb 2024 to Sep 2024','Mathematics Teacher','Resala Charity Association, Port Said','Taught mathematics to visually impaired students using adaptive techniques.')+item('Aug 2023','Competitive Programmer','Egyptian Collegiate Programming Contest','Solved algorithmic problems in C++ in a 3-member team.');
$('#train').innerHTML='<h4>Education</h4>'+item('Starting Jan 2027','Master of Data Science and Machine Learning','Queen’s University, Canada, through the Digilians Scholarship')+item('Graduated Jul 2025','Bachelor of Technology and Information Systems','Port Said University','90.69%, Excellent with Honors (A+)')
+'<h4>Training</h4>'+item('Jan 2026 to Jun 2026','Machine Learning Developer Trainee','Digilians Scholarship')+item('Nov 2025 to Dec 2025','Data Analysis Trainee','National Telecommunication Institute')+item('Nov 2024 to May 2025','Google Data Analyst Specialist Trainee','Digital Egypt Pioneers Initiative (DEPI)')+item('Feb 2025 to Mar 2025','Artificial Intelligence Trainee','Huawei Egyptian Talent Academy, NTI')
+'<h4>Certifications</h4><p>Creativa: AI Tools and Automation, and Agentic AI Level 1 (Oct 2026)</p><p>Microsoft Certified: Azure AI Fundamentals (Jun 2026)</p><p>Huawei HCIA-AI V3.5 Course Certificate (Mar 2025)</p>';

$('#skillrows').innerHTML=[['Area','Comfortable','Learning'],['Programming','Python, SQL','HTML/CSS'],['Machine learning','Scikit-learn, model evaluation, transfer learning','Gradient boosting, PyTorch, TensorFlow, Keras'],['NLP and LLMs','Retrieval-augmented generation (RAG)','Hugging Face Transformers, text classification, question answering, LangGraph, Qdrant'],['Data analytics','Pandas, NumPy, Excel, Power Query, Power BI','Tableau, Plotly Dash'],['Deployment','FastAPI, Hugging Face Spaces','Gradio, MLflow, Streamlit'],['Product','AI-assisted prototyping, MVP development, gamification','']].map((r,i)=>`<div>${r.map((c,j)=>j?`<span>${c}</span>`:`<b>${c}</b>`).join('')}</div>`).join('');

/* Ferry crossing game */
const Q=[
['Which project searches Egyptian law?',['Bayyinah','Adventure Works','JawharaTech'],0,'Bayyinah searches 43K+ legal articles.','It has a search demo under the projects.'],
['A fraud model is 99% accurate, but only 1% of payments are fraud. What do you check next?',['Training time','Recall and precision','Nothing, 99% is great'],1,'A model that never flags fraud would also score 99%. Recall shows how much fraud it really catches.','Imagine a model that always says “not fraud”. How accurate is it?'],
['Why does Bayyinah use two kinds of search?',['To answer in two languages','To make the page look busy','Exact words and meaning both matter'],2,'“Trial” and “probation” mean the same thing, but only one is in the law.','Try the buttons in the search demo.'],
['How many gamified assessments did Noura create for STARS?',['3','29','84'],1,'29: 11 lesson challenges, 12 unit tests and 6 full exams.','Look in the STARS section.'],
['What does Noura start in Jan 2027?',['A master’s degree','A new startup','A teaching job'],0,'A Master of Data Science and Machine Learning at Queen’s University.','It is the first fact under the ferry.']];
let at=0,first=0,missed=false;const ferry=$('#ferry'),boats=$$('.buoys i');
boats.forEach((b,i)=>b.style.insetInlineStart=`calc(${13+74*(i+1)/5}% - 8px)`);
const place=()=>{const r=$('.river'),edge=innerWidth<=640?.19:.13,w=r.clientWidth;ferry.style.insetInlineStart=(w*edge+(w*(1-2*edge)-ferry.clientWidth)*at/5)+'px';boats.forEach((b,i)=>b.classList.toggle('on',i<at))};
const ask=focus=>{missed=false;const q=Q[at];$('#step').textContent=`Question ${at+1} of ${Q.length}`;$('#qtext').textContent=q[0];$('#fb').textContent='';$('#opts').className='';
  $('#opts').innerHTML=q[1].map((o,i)=>`<button data-i="${i}">${o}</button>`).join('');if(focus)$('#qtext').focus({preventScroll:true})};
const done=()=>{play('horn');$('#step').textContent='You reached Port Fouad';$('#qtext').textContent=first===5?'Five out of five on the first try. You know my work well now.':`${first} out of 5 on the first try. Now you know my work a little better.`;
  $('#opts').innerHTML='';$('#fb').innerHTML='<span class="endrow"><a class="btn" href="Noura_Elsaman_CV.pdf" download>Download CV</a><a class="btn line" href="#contact">Contact me</a><button class="btn line" id="again">Play again</button></span>';$('#qtext').focus({preventScroll:true});$('#again').onclick=()=>{at=first=0;place();ask(true)}};
$('#opts').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const q=Q[at];
  if(+b.dataset.i===q[2]){play('right');b.classList.add('yes');$$('#opts button').forEach(x=>x.disabled=true);if(!missed)first++;at++;place();$('#fb').innerHTML=`<span>${q[3]}</span> <button class="btn small" id="next" style="margin-left:12px">${at<5?'Next question':'Step off the ferry'}</button>`;const n=$('#next');n.focus({preventScroll:true});n.onclick=()=>at<5?ask(true):done()}
  else{play('wrong');missed=true;b.classList.add('no');b.disabled=true;$('#fb').textContent='Not that one. '+q[4];ferry.classList.remove('shake');void ferry.getBoundingClientRect();ferry.classList.add('shake')}};
later.push(place);ask();place();addEventListener('resize',place);

$('#copy').onclick=async e=>{const b=e.target;try{await navigator.clipboard.writeText('nourahelaly56@gmail.com');b.textContent='Email copied'}catch{b.textContent='Select the address to copy it'}setTimeout(()=>b.textContent='Copy email',2200)};

/* Scroll and canvas motion. Everything stops when it is off screen, in a hidden tab, or when the visitor prefers less motion */
const watch=(el,on)=>new IntersectionObserver(e=>on(e[0].isIntersecting)).observe(el);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
const fit=c=>{const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);c.width=Math.round(c.offsetWidth*d);c.height=Math.round(c.offsetHeight*d);const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);return[g,c.offsetWidth,c.offsetHeight]};

/* A sea of points in perspective */
const makeSea=(c,{amp=1,alpha=.8}={})=>{let g,W,H,raf=0,on=false,m=null,mx=0;
  const size=()=>{[g,W,H]=fit(c);paint(performance.now())};
  const paint=now=>{g.clearRect(0,0,W,H);const t=now/1e3,rows=W<700?18:26,gap=W<700?17:21;mx+=((m?1:0)-mx)*.08;
    for(let r=0;r<rows;r++){const q=r/(rows-1),y0=6+(H-6)*Math.pow(q,1.75),s=gap*(.55+q*1.7),n=Math.ceil(W/s/2)+1,a=(1.500+q*13)*amp,z=1+q*1.700;
      g.fillStyle=`rgba(190,232,236,${(alpha*(.22+q*.6)).toFixed(2)})`;
      for(let i=-n;i<=n;i++){const x=W/2+(i+(r%2)/2)*s;let y=y0+Math.sin(x*.011+t*.9+r*.55)*a*.55+Math.sin(x*.004-t*.6+r*.3)*a*.6;
        if(m&&mx>.02){const dx=x-m[0],dy=(y0-m[1])*2,d=Math.sqrt(dx*dx+dy*dy);if(d<230)y-=Math.sin(d*.05-t*5)*(1-d/230)*11*mx}
        g.fillRect(x,y,z,z)}}};
  let was=0;const loop=now=>{raf=0;if(now-was>30){was=now;paint(now)}run()},run=()=>{if(on&&!document.hidden&&!calm.matches&&!raf)raf=requestAnimationFrame(loop)};
  size();addEventListener('resize',size);watch(c,v=>{on=v;run()});document.addEventListener('visibilitychange',run);calm.addEventListener('change',run);
  const box=c.parentNode;box.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=c.getBoundingClientRect();m=[e.clientX-r.left,e.clientY-r.top]},{passive:true});box.addEventListener('pointerleave',()=>m=null)};
makeSea($('#sea'));makeSea($('#sea2'),{alpha:.75,amp:.9});

/* One scroll loop for the page */
const parts=[];let due=0;const frame=()=>{due=0;for(const p of parts)if(p.on)p.f()},ask4=()=>{due=due||requestAnimationFrame(frame)};
const onScroll=(el,f)=>{const p={on:true,f};parts.push(p);watch(el,v=>{p.on=v;if(v)ask4()})};
addEventListener('scroll',ask4,{passive:true});addEventListener('resize',ask4);later.push(ask4);

/* The ferry sails off while the hero leaves the screen */
{const boat=$('.boat'),shore=$('.shore'),orbs=$('.orbs');
onScroll(hero,()=>{if(calm.matches)return;const p=clamp(scrollY/hero.offsetHeight),d=rtl()?-1:1;boat.style.transform=`translate3d(${d*p*160}px,${p*46}px,0)`;shore.style.transform=`translate3d(${-d*p*40}px,${p*60}px,0)`;orbs.style.transform=`translate3d(0,${p*200}px,0)`})}

/* Highlights: one set of points draws the best project of each kind. Every number shown is the project's real number */
{const c=$('#field'),box=$('#scrolly'),li=[...$('#steps').children],plot=$('#plot'),rail=$('#rail');let g,W,H,A,cx,cy,S,raf=0,on=false,s=0,want=0,step=-1,was=0,px=0,tx=0,words=[],font='';
const phone=innerWidth<700,N=phone?696:1392,TEAL=[118,206,217],PALE=[226,240,243],GOLD=[242,180,55],DIM=[64,116,134],say=x=>root.lang==='ar'?tr(x):x;
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,bell=()=>(rnd()+rnd()+rnd()+rnd()-2)/1.2;
const k=Float32Array.from({length:N},rnd),P3=[0,1,2,3].map(()=>new Float32Array(N*3)),C3=[0,1,2,3].map(()=>new Float32Array(N*3)),X=new Float32Array(N),Y=new Float32Array(N);
const put=(n,i,p,col)=>{P3[n].set(p,i*3);C3[n].set(col,i*3)};
/* 1. Retrieval: articles as groups in vector space */
const hubs=[[-.62,-.38,.2],[.05,-.62,-.35],[.64,-.3,.25],[-.7,.36,-.25],[-.05,.12,.45],[.62,.42,-.3],[.05,.68,.1]];
for(let i=0;i<N;i++){const h=hubs[i%7],f=i%11===0?2.600:1;put(0,i,h.map(v=>v+bell()*.27*f),DIM.map((v,j)=>mix(v,TEAL[j],.45+k[i]*.55)))}
/* 3. Churn: a sample of the real customer records, one in five (one in ten on phones). Three characters each: months, monthly charge, contract and churn */
const AB='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_.~!*+,:;=?@^|{}()[]/',raw='6l0BP02y08G02205b0Am03405p02u07x01L09P0420AS0A101T02101201h01105201A06t04h01105Q0Ct01501q09h0AS06108i01L02e01101209j03e01L06103y01e02u08a09204d08201i01P01108206t03202203e01T0A201201N01203509202101204T0C101208Z09107P06201l04104902K0110320CO01109y08W03i0A907L02S07a0CL01202101S09W03,04O0150M*0Gg0Gi0La0E10Fv0Gm0Fw0F50Ep0Dw0Nw0Mx0KW0Fp0Jt0IV0Ke0Ie0Ot0KP0Hy0HT0Fj0Hd0JO0Ni0I10D10No0F_0MP0DO0Gx0G?0I20Mx0NT0K10Ma0Mp0MP0Gq0DZ0IK0VS0Sa0RO0SW0Y50PN0Wq0YT0Zt0R10TD0P10Ww0Ps0Y*0Yd0TL0Pi0T10QO0U_0al0Y_0ZC0Y:0S;0Yy0V50R.0Ws0Ua0Rq0Pp0eU0eh0b_0g_0fL0ih0ev0hx0lS0km0jq0fh0cm0ea0jn0jP0iP0hx0cx0hu0i!0u-0tk0qp0uu0rO0q,0y+0ur0tQ0.i0zC0_t0.v0~=0oe0t|0xy0ru0~x0qP0,q0_,0yw0!Z0tq0422212C22Cl2322112312AH2B224521h2O52Nd2IX2EK2NU2Di2G12F22N12ES2IS2Ma2HY2FP2NT2Mj2D12SP2Qn2aS2Xl2Rm2Z12Vi2Wa2V-2R_2YA2Qi2a22Su2Q12W12W12Sv2U12Zd2R12ZY2Uz2fD2c22fT2it2hK2ky2i;2c;2mW2l!2hm2e+2j-2jJ2lr2g,2m92ku2l~2dL2eH2fe2dS2q*2sa2*=2q22*p2n22ot2*12_u2:12~,2s_2yi2~52w52r_2of2r;2*X2;f2~_2!t2wP2:V2_l2w;2,p2qn2-p2_H2x+2z.2ui2,22rp2;_2:u2p-2!x2~c2.t2+T2t12*?2vr2:x2vW2tj2w,2sT2-*2+q2!,2n~2q12B24B540646H4A24524814H54F14L14NH4O54J14D14En4a54X24P64R54Ui4Ti4aw4U14V_4R14bH4h64l24f24m24k24m44i14d14d44d24me4jh4ka4j64d14k24ug4=:4v,4=+4:54~v4:@4xj4=s4*+4,W4;N4;r4=e4,l4-G4=a4~h4=S4=v4z24=l4=54=k4;q4;p4=@4:s4=e4r54_h4:c4wx4:14zx4;64=|4r_4=14,r4n+4;@4=54x_4=q4=@4=u4o14=54o*4~!4~:4=-4:;4*=4_~4;14_64y24sM4.=4,p4=54;54yX4;-4=:4=64=Z4+24=?4s14v24nO4!b4:24,x4-14nx4:^4!64*S4=44=14!d4:^4u64:l4=g4-64,14=^4z14=;4={4tU4-,4;k4=:4!X4:V4,_4=14*P4~o4yt4=;4;f4,?4=24=,4!y4;:4~,4wq4n64y_4;:4,@4sb4;146h1B_11P11s13l14h15e11P13211111S1Cp11111e17h13116l11u17211y13-1Bu11116t16i11m14O11k11211211i11m11i12A13E13S11d11212l12t11S11l19v13i16p14h11511119y11j11l12m17t12M14P1Ar11p1A911211p11i11P13D11A11t11L11211512T12K13j13E11P15M19a17j1CY1B!14r1Bz13q1Cy18r11f11n1At13612U1Bp1Ae12x1Bl13C14y18_12u13H13m16;13P12m1O.1Im1Ft1Dp1Mu1ID1Dm1Md1Er1Ou1OS1Kh1F.1IG1EM1Nu1O.1Mz1Ks1Hq1De1MW1Et1Dh1E_1Fq1Ow1RA1Q-1UP1Px1Pt1Yh1Vm1Sx1Q+1Wy1Vk1Vh1Wp1Vw1V-1Uv1el1dP1e*1gx1k91gk1fm1g_1b.1lq1y+1~:1r~1nW1yP1px1q!1ny1qp1CR3Mc3H-3Xy3S+3j23dy3fg3x_3s*3r+3::3~t3t_3w!3rW3r+3=!5vx5;+5s;54H09i02e01105P0Cn04m0C10B20A505T02504e01607401103m02i0A509501204803W0BD01202102e01i06P08q03101208K01L09a0Cr0AY0910C209q08d0Bp05T0160Ch04P05508207208b02S01E08S05l03202i0Bl08L0AE01107206L0110A201109i08b01K02201e01103a02101106L01101e01o01508b0Be0Be01T01e0AW06L04201p02l07203A04q03,02Q02205i0F10Mi0Io0EW0Mn0Lt0GS0Js0Ms0If0DS0Em0Op0Eq0IX0M50ET0Ho0GG0FO0G10F10KW0L!0Ke0F60Gp0JL0F10Ky0Kt0O!0J10IP0HE0F*0L20Kd0I10Fq0Mi0GO0K60L50Ge0Pe0Ph0ZY0ay0Qg0Z;0S20Zt0Z10Up0Z+0ai0RP0U.0QO0WS0S90Rr0Qe0ZO0Pj0Uu0S60Wn0UK0Rj0QK0Vx0a*0W10Re0Vg0k!0hC0be0ei0kK0m_0iu0fH0dg0m*0bE0it0gb0fs0dH0gl0j*0f20c10f-0i10_:0u*0.r0pm0!t0va0wc0z@0xx0ww0st0vT0oo0~T0u*0yt0-t0;w0;,0*p0vr0oy0yx0nq0_;02223e2612C52722222922C227w27D27W2DT2F~2F22Ml2I12O52It2H22Fb2E12F22NO2I22O22Kd2Nh2L*2N52R22Ux2PX2Yl2Ua2Z12Q22W22Su2SW2Tf2Ue2PT2R22S12W:2TV2X22W12Ur2We2Uu2TT2kx2lH2g22kT2iO2jC2kC2f.2m12c12iu2l22fQ2d12e+2j_2f.2eP2k_2eE2hf2gW2l22zw2yl2u,2~f2oi2n22n+2nT2pw2oL2.~2!22qm2;*2rx2pp2vR2+r2pn2.S2:z2-^2t12_f2wP2ry2tx2:a2,;2u*2n12y!2u;2z!2:+2wL2u+2sX2oD2;b2*g2o+2r12~!2z22oK2o!2*+2:-2pW2wd2*s2.u2;227G40248140h42W4664B24F14K14D24N14Ej4N24NW4M64J54Z14a14aR4Z?4Z34Y64Y54R24Z:4jS4mT4bY4h64lh4jh4l24b54cW4ml4e24jR4l14b14g64l14d_4=d4;q4s24+u4yX4=b4.:4.j4y;4+;4-54=g4=x4t64-@4=^4_14=p4;^4wo4=!4-O4+!4-14s24=y4n14t24,54;54=,4:64!b4o24,-4=54=^4:54=,4w14=p4==4:m4=54w14yW4x_4u54+s4~L4;w4,?4*w4!U4-24;54.d4*24;+4;j4=_4q44:d4!24~14:l4=e4_54=q4~l4:s4=;4;54xj4yR4yF4_i4_Z4:14pi4q14=44yW4=64qV4=x4=54ts4*P4;14q64=a4:l4;M4=q4_r4=;4=s4+14;V4+64=;4=54*!4w54=,4=64,z4=@4*c4q24=!4zh4+G4=X4;;4;y4=@4ve4y14=;41111P15h11215d11p1B411116T16w11N12f11p15811T14X13n1C_13j11L11J13K11D12e15211m11O15i14d12y11L11619V1Cp13p13R12212f19l11u17l11K11l13m1C_13P14211u11214P19u1Bi15!13s13e1Cy11e1611Ax1Bh13*13d1A!14l11f11e17e11w15m12l12q11h19i13i12l12L16N11L11111j11S11f14P1Cm11q11q12i16d11L11e11q17t11S11d1C115m12i17x13O1121CP1L=1Ds1Ow1Ix1Eu1O*1N+1Gw1LI1K51EP1FT1Mq1D~1Kt1Hq1D-1Ku1Iq1Ga1IU1OG1Lr1Fq1HQ1Dx1E*1Jq1Wl1Py1TA1Ri1VT1Uq1Pt1Pt1Xo1P_1au1Rk1Z_1PV1UQ1f*1f?1e.1m|1gx1b~1cx1e*1ba1hk1f+1xw1rw1n_1s=1oy1rS1ni1n-1nt1213Di3Z~3Wp3l;3iS3mn3jY3x;3se3+y3:^3np3xq3px3rX3h*5o:5zx5,:5!m5',folk=Array.from({length:N},(_,i)=>{const v=+raw[i*3+2];return{t:AB.indexOf(raw[i*3]),m:18+AB.indexOf(raw[i*3+1])*1.300,ct:v>>1,left:v&1}});
folk.forEach((o,i)=>put(2,i,[0,0,0],o.left?GOLD:DIM.map((v,j)=>mix(v,TEAL[j],.42))));
/* shares and counts come from all 7,043 records */
const VIEWS=[{say:'55% of the customers who left did so in their first year.',x:'Months with the company',y:'Monthly charges'},
 {say:'47.44% left in the first year, against 9.51% after four years.',x:'Months with the company',key:o=>o.t<13?0:o.t<25?1:o.t<37?2:o.t<49?3:4,col:[['0–12',2186,.4744],['13–24',1024,.2871],['25–36',832,.2163],['37–48',762,.1903],['49+',2239,.0951]]},
 {say:'42.71% left on month-to-month contracts, against 2.83% on two-year ones.',x:'Contract',key:o=>o.ct,col:[['Month-to-month',3875,.4271],['One year',1473,.1127],['Two year',1695,.0283]]}];
let seen3=0,view3=0,from3=0,t3=-1e9,spots3=[],B3=[],hold=false,tight=phone;const chart=$('#chart'),vb=$$('#chart .seg button');
const arrange=()=>{tight=A[2]<470||A[3]<400;const top=chart.offsetHeight+(tight?22:30),x0=A[0]+(tight?38:46),y0=A[1]+top,w=A[0]+A[2]-x0-4,h=Math.max(40,A[3]-top-(tight?26:62));B3=[x0,y0,w,h];
  spots3=VIEWS.map(v=>{const P=new Float32Array(N*2);if(!v.col){folk.forEach((o,i)=>{P[i*2]=x0+(o.t+k[i]*.8)/73*w;P[i*2+1]=y0+h-(o.m-15)/108*h});return P}
    const gap=tight?6:10,W0=w-gap*(v.col.length-1);let x=x0;v.box=v.col.map(([,n])=>{const b=[x,W0*n/7043];x+=b[1]+gap;return b});const d=Math.sqrt(W0*h/N);
    v.box.forEach(([bx,bw],z)=>{const m=folk.map((o,i)=>i).filter(i=>v.key(folk[i])===z).sort((a,b)=>folk[b].left-folk[a].left),co=Math.max(1,Math.round(bw/d)),ro=Math.ceil(m.length/co);m.forEach((i,q)=>{P[i*2]=bx+(q%co+.5)/co*bw;P[i*2+1]=y0+h-(Math.floor(q/co)+.5)/ro*h})});return P})};
const settle=now=>{const q=calm.matches?1:clamp((now-t3)/1300),a=spots3[from3],b=spots3[view3];for(let i=0;i<N;i++){const f=ease(clamp(q*1.600-k[i]*.6));P3[2][i*3]=(mix(a[i*2],b[i*2],f)-cx)/S;P3[2][i*3+1]=(mix(a[i*2+1],b[i*2+1],f)-cy)/S}return q};
const pick=(v,by)=>{if(by)hold=true;if(v===view3)return;from3=view3;view3=v;t3=performance.now();vb.forEach((b,i)=>b.setAttribute('aria-pressed',i===v));$('#find').textContent=VIEWS[v].say;if(calm.matches){settle(t3);paint(t3)}run()};
if(phone)$('#per').textContent='One point is about 10 customers';
vb.forEach((b,i)=>b.onclick=()=>pick(i,true));
/* 4. STARS: 29 assessments as levels on a path */
const levels=Array.from({length:29},(_,i)=>{const r=Math.floor(i/6),q=i%6;return[(-1+.4*(r%2?5-q:q))*(phone?.86:.92),-.8+r*.34,i<11?TEAL:i<23?PALE:GOLD]});
for(let i=0;i<N;i++){const l=levels[i%29],m=Math.floor(i/29),n=N/29,a=m/n*Math.PI*2*2,r=m<n/2?.105:.062;put(3,i,[l[0]+Math.cos(a)*r,l[1]+Math.sin(a)*r,0],l[2])}
/* 2. Question answering: each word is a strip of points under its text */
const ask=['Who','created','Python?'],text='Python was created by Guido van Rossum and first released in 1991.'.split(' ');
const size=()=>{[g,W,H]=fit(c);const p=plot.getBoundingClientRect(),r=c.getBoundingClientRect();A=[p.left-r.left,p.top-r.top,p.width,p.height];cx=A[0]+A[2]/2;cy=A[1]+A[3]/2;S=Math.min(A[2],A[3])*.5;
  const f=phone?A[2]*.041:Math.max(15,Math.min(27,A[2]*.047));font=`500 ${f}px "Readex Pro",sans-serif`;g.font=font;words=[];const sp=f*(phone?.4:.55);
  const lay=(w,y,left)=>{let line=[],x=0;const flush=()=>{const o=left?0:(A[2]-x+sp)/2;line.forEach(e=>e.x+=A[0]+o);line=[];x=0;y+=f*2.700};for(const t of w){const n=g.measureText(t).width;if(x+n>A[2])flush();const e={t,x,y:A[1]+y,w:n,f,q:w===ask};line.push(e);words.push(e);x+=n+sp}flush()};
  lay(ask,A[3]*.24);lay(text,A[3]*.6);
  words.forEach(e=>e.hit=!e.q&&/Guido|van|Rossum/.test(e.t));const total=words.reduce((a,e)=>a+e.w,0);let i=0;
  words.forEach((e,z)=>{const n=z===words.length-1?N-i:Math.round(N*e.w/total),rows=5,co=Math.ceil(n/rows);for(let m=0;m<n;m++,i++)put(1,i,[(e.x+(Math.floor(m/rows)+.5)/co*e.w-cx)/S,(e.y+f*.55+(m%rows)*3.400-cy)/S,0],e.hit?GOLD:e.q?PALE:DIM.map((v,j)=>mix(v,TEAL[j],.4)))});
  arrange();settle(performance.now());paint(performance.now())};
const Q=[0,0,0],spin=[1,0,0,.18],tilt=[.32,0,0,.12];
const curve=(a,b,h)=>{g.beginPath();g.moveTo(a[0],a[1]);g.bezierCurveTo(a[0],a[1]+h,b[0],b[1]-h,b[0],b[1]);g.stroke()};
const label=(t,x,y,col,al='center',f=font)=>{g.font=f;g.direction=/[\u0600-\u06ff]/.test(t)?'rtl':'ltr';g.textAlign=al;g.fillStyle=col;g.fillText(t,x,y)};
const paint=now=>{const t=calm.matches?2:now/1e3,n=Math.min(2,Math.floor(s)),q=s-n,m=n+1;g.clearRect(0,0,W,H);px+=(tx-px)*.08;
  const e=ease(q),ry=(Math.sin(t*.22)*.42+px*.5)*mix(spin[n],spin[m],e),rx=mix(tilt[n],tilt[m],e)*(1-.12*Math.sin(t*.3)),cyw=Math.cos(ry),syw=Math.sin(ry),cxw=Math.cos(rx),sxw=Math.sin(rx);
  const view=(x,y,z)=>{const a=x*cyw+z*syw,b=z*cyw-x*syw,y1=y*cxw-b*sxw,z1=b*cxw+y*sxw,p=3.200/(3.200+z1);return[cx+a*p*S,cy+y1*p*S,p]};
  const w=[0,1,2,3].map(i=>clamp(1-Math.abs(s-i)*2.600));let q3=1;if(w[2]<1)seen3=now;else if(!hold&&!calm.matches&&now-Math.max(t3,seen3)>6200)pick((view3+1)%3);if(s>1&&s<3)q3=settle(now);
  const pa=P3[n],pb=P3[m],ca=C3[n],cb=C3[m],base=mix([2.300,1.600,phone?3.400:4.600,1.900][n],[2.300,1.600,phone?3.400:4.600,1.900][m],e);
  /* query walks between groups and looks up its real nearest points */
  let near=[];if(w[0]>0){const u=t/3.400,i0=Math.floor(u),v=ease(clamp((u-i0)*2.200)),a=hubs[(i0*3)%7],b=hubs[(i0*3+3)%7];for(let j=0;j<3;j++)Q[j]=mix(a[j],b[j],v)*.86;
    const d=new Float32Array(N),id=[],p0=P3[0];for(let i=0;i<N;i++){d[i]=Math.hypot(p0[i*3]-Q[0],p0[i*3+1]-Q[1],p0[i*3+2]-Q[2]);if(d[i]<.6&&d[i]>.11)id.push(i)}
    id.sort((a,b)=>d[a]-d[b]);for(const i of id){if(near.every(o=>Math.hypot(p0[i*3]-p0[o*3],p0[i*3+1]-p0[o*3+1],p0[i*3+2]-p0[o*3+2])>.17))near.push(i);if(near.length>6)break}}
  for(let i=0;i<N;i++){const f=ease(clamp(q*1.700-k[i]*.7)),j=i*3,o=Math.sin(f*Math.PI),x=mix(pa[j],pb[j],f)+o*(k[i]-.5)*.5,y=mix(pa[j+1],pb[j+1],f)-o*.12,z=mix(pa[j+2],pb[j+2],f)+o*(k[(i*7)%N]-.5)*1.200;
    const[X1,Y1,p]=view(x,y,z);X[i]=X1;Y[i]=Y1;const r=base*p*p;g.fillStyle=`rgba(${mix(ca[j],cb[j],f)|0},${mix(ca[j+1],cb[j+1],f)|0},${mix(ca[j+2],cb[j+2],f)|0},${clamp(.5*p*p+.12,.15,.95).toFixed(2)})`;g.fillRect(X1-r/2,Y1-r/2,r,r)}
  g.lineCap='round';
  if(w[0]>0){g.globalAlpha=w[0];const[a,b]=view(...Q);g.strokeStyle='#f2b437';g.lineWidth=1.500;near.forEach(i=>{g.beginPath();g.moveTo(a,b);g.lineTo(X[i],Y[i]);g.stroke()});g.fillStyle='#f2b437';near.forEach(i=>{g.beginPath();g.arc(X[i],Y[i],5,0,7);g.fill()});
    const pu=(t*.8)%1;g.globalAlpha=w[0]*(1-pu)*.7;g.beginPath();g.arc(a,b,9+pu*26,0,7);g.stroke();g.globalAlpha=w[0];g.fillStyle='#fff';g.beginPath();g.arc(a,b,7,0,7);g.fill();
    const lf=`500 ${phone?14:16}px "Readex Pro",sans-serif`;g.lineWidth=5;g.strokeStyle='#072a3acc';g.lineJoin='round';g.font=lf;g.textAlign='center';g.strokeText(say('Question'),a,b-S*.2);label(say('Question'),a,b-S*.2,'#fff','center',lf)}
  if(w[1]>0){const al=w[1];g.globalAlpha=al;words.forEach(z=>label(z.t,z.x,z.y,z.hit?'#f2b437':'#fff','left'));
    const hit=words.filter(z=>z.hit),by=x=>words.find(z=>!z.q&&z.t===x),qs=words.filter(z=>z.q),mid=z=>[z.x+z.w/2,z.y+(z.q?z.f*1.400:-z.f)];
    const links=[...hit.map(z=>[qs[0],z,1]),[qs[1],by('created'),0],[qs[2],by('Python'),0]];links.forEach(([a,b,h],i)=>{const A1=mid(a),B1=mid(b),d=(B1[1]-A1[1])*.55;g.globalAlpha=al*(h?.95:.45);g.strokeStyle=h?'#f2b437':'#76ced9';g.lineWidth=h?2:1.500;curve(A1,B1,d);
      const u=(t*.45+i*.17)%1,v=1-u,x=v*v*v*A1[0]+3*v*v*u*A1[0]+3*v*u*u*B1[0]+u*u*u*B1[0],y=v*v*v*A1[1]+3*v*v*u*(A1[1]+d)+3*v*u*u*(B1[1]-d)+u*u*u*B1[1];g.globalAlpha=al;g.fillStyle=h?'#f2b437':'#76ced9';g.beginPath();g.arc(x,y,3.500,0,7);g.fill()})}
  if(w[2]>0){const v=VIEWS[view3],[x0,y0,bw,bh]=B3,al=w[2]*ease(clamp(q3*2-1)),fs=tight?12:14,F=z=>`${z} ${fs}px "Readex Pro",sans-serif`,soft='#a9c4ce';
    const line=(x,y,x2,y2,c)=>{g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()},halo=(t,x,y,c,al,f)=>{g.font=f;g.textAlign=al;g.direction=/[\u0600-\u06ff]/.test(t)?'rtl':'ltr';g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#072a3ae6';g.strokeText(t,x,y);label(t,x,y,c,al,f);g.lineWidth=1};
    g.lineWidth=1;g.globalAlpha=al;const base=y0+bh;line(x0,base+4,x0+bw,base+4,'#ffffff59');
    if(v.col){[0,.5,1].forEach(r=>{line(x0-5,base-r*bh,x0,base-r*bh,'#ffffff59');label(r*100+'%',x0-9,base-r*bh+fs*.35,soft,'right',F(400))});
      const ay=base-.2654*bh;g.setLineDash([5,5]);line(x0,ay,x0+bw,ay,'#ffffffb3');g.setLineDash([]);halo(say('Average')+' 26.54%',x0+bw-2,bh<130?y0-9:ay-8,'#fff','right',F(500));
      v.col.forEach(([n,c,r],i)=>{const[bx,w1]=v.box[i],mx=bx+w1/2;halo((r*100).toFixed(tight?0:1)+'%',mx,r<.12?base-r*bh-10:base-r*bh/2+fs*.4,r<.12?'#f2b437':'#fff','center',`600 ${tight?14:18}px "Readex Pro",sans-serif`);label(say(n),mx,base+fs+10,'#fff','center',F(500));if(!tight)label(c.toLocaleString('en'),mx,base+fs*2+15,soft,'center',F(400))})}
    else{[20,60,100].forEach(m=>{const y=base-(m-15)/108*bh;line(x0,y,x0+bw,y,'#ffffff1f');label(m,x0-9,y+fs*.35,soft,'right',F(400))});[0,12,24,48,72].forEach(m=>label(m,x0+m/73*bw,base+fs+10,'#fff','center',F(500)));const x=x0+12.900/73*bw;g.setLineDash([5,5]);line(x,y0,x,base,'#ffffffb3');g.setLineDash([]);label(say(v.y),x0,y0-9,soft,'left',F(400))}
    if(!tight)label(say(v.x),x0+bw,base+(v.col?fs*3+20:fs*2+15),soft,'right',F(400))}
  if(w[3]>0){const v=levels.map(l=>view(l[0],l[1],0));g.globalAlpha=w[3]*.35;g.strokeStyle='#fff';g.lineWidth=1.500;g.beginPath();v.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();
    const u=(t*1.500)%31,i=Math.min(28,Math.floor(u)),f=i<28?ease(clamp((u-i)*1.400)):0,a=v[i],b=v[Math.min(28,i+1)],hop=Math.sin(f*Math.PI)*S*.09;g.globalAlpha=w[3];for(let z=0;z<=i;z++){g.fillStyle=`rgb(${levels[z][2]})`;g.beginPath();g.arc(v[z][0],v[z][1],S*.026,0,7);g.fill()}
    g.fillStyle='#fff';g.beginPath();g.arc(mix(a[0],b[0],f),mix(a[1],b[1],f)-hop,S*.045,0,7);g.fill();
    const fs=phone?12.5:Math.min(18,S*.07);[['11 lesson challenges',TEAL],['12 unit tests',PALE],['6 full exams',GOLD]].forEach(([l,col],z)=>label(say(l),cx+(z-1)*S*(phone?.68:.72)*(rtl()?-1:1),cy+S*.93,`rgb(${col})`,'center',`500 ${fs}px "Readex Pro",sans-serif`))}
  g.globalAlpha=1};
const loop=now=>{raf=0;if(s===want&&now-was<30)return run();was=now;s+=(want-s)*(calm.matches?1:.13);if(Math.abs(want-s)<.002)s=want;paint(now);run()},run=()=>{if(on&&!document.hidden&&!raf&&(!calm.matches||s!==want))raf=requestAnimationFrame(loop)};
const read=()=>{const r=box.getBoundingClientRect(),q=clamp(-r.top/(r.height-innerHeight)),x=q*3.999,n=Math.min(3,Math.floor(x));want=n<3?n+ease(clamp((x-n-.6)/.4)):3;if(calm.matches)want=Math.round(want);rail.style.transform=`scaleY(${q.toFixed(3)})`;
  const m=Math.round(want);if(m!==step){step=m;li.forEach((e,i)=>e.classList.toggle('now',i===m));chart.classList.toggle('show',m===2)}run()};
li.forEach((e,i)=>e.querySelector('.go').onclick=()=>{const r=box.getBoundingClientRect();scrollTo({top:scrollY+r.top+(r.height-innerHeight)*(i+.3)/4,behavior:calm.matches?'auto':'smooth'})});
box.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')tx=e.clientX/innerWidth-.5},{passive:true});
size();document.fonts?.ready.then(size);onScroll(box,read);addEventListener('resize',()=>{size();read()});later.push(()=>{size();read()});new ResizeObserver(size).observe(chart);watch(box,v=>{on=v;run()});document.addEventListener('visibilitychange',run);read()}

/* Things that happen once, when they first come into view */
const once=(els,f,m='0px 0px -12% 0px')=>{const o=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){o.unobserve(e.target);f(e.target)}}),{rootMargin:m});els.forEach(e=>o.observe(e))};
once($$('main h2'),e=>e.classList.add('in'));
once($$('.item,.skills>div'),e=>e.classList.add('in'));
const cards=()=>once($$('#grid .card'),e=>e.classList.add('in'),'0px 0px -6% 0px');cards();$$('#filter button').forEach(b=>b.addEventListener('click',cards));

/* The experience line fills as you read */
{const x=$('.exp');onScroll(x,()=>{const r=x.getBoundingClientRect();x.style.setProperty('--read',clamp((innerHeight*.62-r.top)/r.height).toFixed(3))})}

/* Current section in the menu */
{const a=$$('.links a'),map=new Map(a.map(e=>[$(e.getAttribute('href')),e])),o=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting)a.forEach(x=>x===map.get(e.target)?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'))}),{rootMargin:'-45% 0px -50% 0px'});map.forEach((_,s)=>o.observe(s))}
if(root.lang==='ar')setLang('ar');
/* once the page has settled, fetch the card pictures so a jump to Projects never lands on empty frames */
const warm=()=>$$('#grid img').forEach(i=>i.loading='eager');if(!navigator.connection?.saveData)addEventListener('load',()=>setTimeout(()=>window.requestIdleCallback?requestIdleCallback(warm,{timeout:1500}):warm(),900));
}
