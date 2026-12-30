{
// The day changes at midnight in Ireland, wherever the player is.
const dayNo=()=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Dublin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date).split('-');return Math.max(START,Date.UTC(p[0],p[1]-1,p[2])/864e5)};
let today=dayNo(),qs=[];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const mem={};
async function load(day){ // null: not written yet. undefined: can't be reached
 const n=day-START;if(mem[n])return mem[n];
 try{const d=Backend?await Backend.get('days',pad(n)):(await(await fetch('../private/questions.json')).json())[pad(n)];return d?mem[n]=d.qs.slice(0,5).map(inflate):null}catch(e){return undefined}
}
const N=100,$=i=>document.getElementById(i),svg=$('chart');
const name=i=>i<1?'Today':i<2?'Yesterday':new Date((today-i)*864e5).toLocaleDateString('en-IE',{weekday:'long',timeZone:'UTC'});
const wkStart=()=>today-(today+3)%7;
const nice=i=>new Date((today-i)*864e5).toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let test=false,uid=null,set=0,r=0,scores=[],g=[],done=false,shown=1,cur=null,down=false,past=[],kp=0,saved={},raf=0;
try{saved=JSON.parse(localStorage.getItem('sine-days'))||{}}catch(e){}
let drawn=[];
const crowd=()=>{const q=R(),n=today-set-START,o=[];for(const d of drawn){const l=d[n]?.[r];if(Array.isArray(l)&&l.length==q.v.length&&l.every(v=>v>=0&&v<=100))o.push(l)}
 return o.length<3?null:{n:o.length,v:q.v.map((_,i)=>o.reduce((a,l)=>a+l[i],0)/o.length)}};
const COUNTY='Antrim Armagh Carlow Cavan Clare Cork Derry Donegal Down Dublin Fermanagh Galway Kerry Kildare Kilkenny Laois Leitrim Limerick Longford Louth Mayo Meath Monaghan Offaly Roscommon Sligo Tipperary Tyrone Waterford Westmeath Wexford Wicklow'.split(' ');
const keep=()=>{if(test)return;const s=saved[today-set]??={s:[],live:set==0};s.s=scores;if(g.length>N){const q=R();(s.l??=[])[r]=q.x.map(x=>x<=q.x[q.k]?at(q,x):g[Math.round((x-q.x[q.k])/(q.x.at(-1)-q.x[q.k])*N)]).map(Math.round)}if(set)s.live=false;try{localStorage.setItem('sine-days',JSON.stringify(saved))}catch(e){};if(scores.length>4)sync()};
const streak=()=>{let n=0,d=today;while(saved[d]?.live&&saved[d].s.length>4){n++;d--}return n};
const R=()=>qs[r];
const at=(R,x)=>{let i=1;while(i<R.x.length-1&&R.x[i]<x)i++;const a=R.x[i-1],b=R.x[i];return R.v[i-1]+(R.v[i]-R.v[i-1])*(x-a)/(b-a)};
const cx=(R,c)=>R.x[R.k]+(R.x.at(-1)-R.x[R.k])*c/N;
const full=()=>g[N]!=null;
const lab=(R,i)=>R.lab[i];
const box=()=>({w:svg.clientWidth,h:svg.clientHeight,l:46,r:24,t:14,b:28});
const SHEEP='<path d="M-9-9V0M-4-9V0M5-9V0M10-9V0" stroke="#10292b" stroke-width="3" stroke-linecap="round"/><g fill="#fff" stroke="#10292b" stroke-width="1.5"><path d="M-14-11a6 6 0 0 1-1-10 6 6 0 0 1 7-7 7 7 0 0 1 11-1 6 6 0 0 1 10 5 6 6 0 0 1 1 11 6 6 0 0 1-9 4 7 7 0 0 1-10 1 6 6 0 0 1-9-3Z"/></g><path d="M-10-24q4-4 7 0l-1 6q-4 2-6-1Z" fill="#d81e5b"/><path d="M11-27q8-3 11 3 2 6-3 8-6 0-8-5Z" fill="#10292b"/><path d="M11-25l-5 2 5 2Z" fill="#10292b"/><circle cx="18" cy="-22" r="1.4" fill="#fff"/>';
function draw(){
 const q=R(),b=box();if(!b.w)return;
 const x0=q.x[0],x1=q.x.at(-1),X=x=>b.l+(x-x0)/(x1-x0)*(b.w-b.l-b.r),Yy=v=>b.h-b.b-v/q.m*(b.h-b.t-b.b);
 const cut=X(q.x[q.k]),base=b.h-b.b,pt=(x,y)=>x.toFixed(1)+' '+y.toFixed(1);
 let o=`<rect width="${b.w}" height="${b.h}" fill="#fcfdf7"/><rect x="${cut}" y="${b.t}" width="${b.w-b.r-cut}" height="${base-b.t}" fill="#e9f0dd"/>`;
 for(let i=0;i<=4;i++){const v=q.m*i/4,y=Yy(v);o+=`<path d="M${b.l} ${y}H${b.w-b.r}" stroke="${i?'#cfd9c8':'#516665'}"/><text x="${b.l-6}" y="${y+4}" text-anchor="end">${+v.toFixed(2)}${q.s=='%'?'%':''}</text>`}
 const used=[],gap=q.lab?50:42;
 for(const i of [0,q.x.length-1,q.k,...q.x.keys()]){const p=X(q.x[i]);if(used.some(u=>Math.abs(u-p)<gap))continue;used.push(p);o+=`<text x="${p}" y="${b.h-8}" text-anchor="middle">${esc(lab(q,i))}</text><path d="M${p} ${base}v5" stroke="#516665"/>`}
 o+=`<path d="M${cut} ${b.t}V${base}" stroke="#516665" stroke-dasharray="4 4"/>`;
 if(g.length>1){let d='';g.forEach((v,c)=>{if(v!=null)d+=(d?'L':'M')+pt(X(cx(q,c)),Yy(v))});const e=g.length-1;if(!done)o+=`<path d="${d}L${pt(X(cx(q,e)),base)}L${pt(cut,base)}Z" fill="#d81e5b" fill-opacity=".1"/>`;
  o+=`<path d="${d}" fill="none" stroke="#fcfdf7" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d81e5b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`}
 if(g.length>1&&!done)for(let i=q.k+1;i<q.x.length;i++){const c=colOf(q,i);if(g[c]!=null)o+=`<circle cx="${X(q.x[i])}" cy="${Yy(g[c])}" r="5" fill="#fff" stroke="#d81e5b" stroke-width="3"/>`}
 if(g.length<2&&!done)o+=`<circle class="ring" cx="${cut}" cy="${Yy(q.v[q.k])}" r="7" fill="#d81e5b"/><text x="${(cut+b.w-b.r)/2}" y="${b.h/2-10}" text-anchor="middle" style="font-size:16px;fill:#2f6b3a">Drag from the dot</text><path d="M${(cut+b.w-b.r)/2-34} ${b.h/2+12}q18-16 34 0t34-2" fill="none" stroke="#2f6b3a" stroke-width="3" stroke-linecap="round"/>`;
 o+=`<path d="M${q.x.slice(0,q.k+1).map((x,i)=>pt(X(x),Yy(q.v[i]))).join('L')}" fill="none" stroke="#10292b" stroke-width="3.5" stroke-linejoin="round"/>`;
 let sx=q.x[q.k],sv=q.v[q.k];
 const cr=done&&shown>=1?crowd():null;
 if(cr)o+=`<path d="M${q.x.slice(q.k).map((x,i)=>pt(X(x),Yy(cr.v[i+q.k]))).join('L')}" fill="none" stroke="#1668b8" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>`;
 if(done){
  sx=q.x[q.k]+(x1-q.x[q.k])*shown;sv=at(q,sx);let d='M'+pt(cut,Yy(q.v[q.k])),dots='';
  for(let i=q.k+1;i<q.x.length&&q.x[i]<=sx+1e-9;i++){d+='L'+pt(X(q.x[i]),Yy(q.v[i]));dots+=`<circle cx="${X(q.x[i])}" cy="${Yy(q.v[i])}" r="3.5" fill="#10292b"/>`}
  o+=`<path d="${d}L${pt(X(sx),Yy(sv))}" fill="none" stroke="#10292b" stroke-width="3.5" stroke-linejoin="round"/>${dots}`;
 }
 const px=Math.min(X(sx),b.w-20),py=Math.max(Yy(sv),b.t+20);
 o+=`<circle cx="${cut}" cy="${Yy(q.v[q.k])}" r="5" fill="#fff" stroke="#10292b" stroke-width="3"/><g transform="translate(${done?px:cut-24} ${done?py-3:base})">${SHEEP}</g>`;
 if(cur&&!done){const x=X(cx(q,cur.c)),y=Yy(cur.v),i=near(q,cur.c),t=`${lab(q,i)}: ${Math.round(g[colOf(q,i)]??cur.v)}%`,w=Math.max(84,t.length*10+22),bx=Math.min(Math.max(x,w/2+4),b.w-w/2-4),by=y<96?y+66:y-66,lx=X(q.x[i]);
  o+=`<path d="M${lx} ${b.t}V${base}" stroke="#d81e5b" stroke-opacity=".4" stroke-width="2"/><circle cx="${x}" cy="${y}" r="17" fill="#d81e5b" fill-opacity=".22"/><circle cx="${x}" cy="${y}" r="8" fill="#d81e5b" stroke="#fff" stroke-width="3"/><rect x="${bx-w/2}" y="${by-19}" width="${w}" height="38" rx="19" fill="#10292b"/><text x="${bx}" y="${by+6}" text-anchor="middle" style="fill:#fff;font-size:17px;font-weight:800">${esc(t)}</text>`}
 svg.innerHTML=o;
}
const colOf=(q,i)=>Math.round((q.x[i]-q.x[q.k])/(q.x.at(-1)-q.x[q.k])*N);
const near=(q,c)=>{let b=q.k+1;for(let i=b;i<q.x.length;i++)if(Math.abs(colOf(q,i)-c)<Math.abs(colOf(q,b)-c))b=i;return b};
let grab=0,grew=false,tick=0,queued=0;
const soon=()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;if(qs[r])draw()})};
// Past the end of the line, a drag draws. Over line already drawn, a drag bends it.
function put(c,v){
 const q=R(),was=g.length;c=Math.max(1,Math.min(N,c));if(c>=N-3)c=N;v=Math.max(0,Math.min(q.m,v));
 const end=g.length-1;
 if(c>end){for(let j=end+1;j<=c;j++)g[j]=g[end]+(v-g[end])*(j-end)/(c-end);grew=true}
 else{const s=Math.max(5,N/(q.x.length-1-q.k)*.75),dv=v-g[c];for(let j=1;j<=end;j++)g[j]=Math.max(0,Math.min(q.m,g[j]+dv*Math.exp(-(((j-c)/s)**2))*Math.min(1,j/Math.min(6,c))))}
 cur={c,v:g[c]};
 const n=near(q,c);if(n!=tick){tick=n;try{navigator.vibrate?.(6)}catch(e){}}
 if(was<3||(was<=N)!=(g.length<=N))ui();soon();
}
function settle(){ // finish the last bit of a nearly complete line, then take the shake out of it
 const e=g.length-1;if(e<2)return;
 if(grew){if(e>=N-8)for(let j=e+1;j<=N;j++)g[j]=g[e];
  for(let p=0;p<3;p++){const o=[...g];for(let j=1;j<g.length-1;j++)g[j]=(o[j-1]+2*o[j]+o[j+1])/4}}
}
function hit(e){const q=R(),b=box(),k=svg.getBoundingClientRect(),x0=q.x[0],x1=q.x.at(-1);
 const x=x0+(e.clientX-k.left-b.l)/(b.w-b.l-b.r)*(x1-x0);
 return[Math.round((x-q.x[q.k])/(x1-q.x[q.k])*N),(b.h-b.b-(e.clientY-k.top))/(b.h-b.t-b.b)*q.m]}
svg.addEventListener('pointerdown',e=>{if(done||down||e.button)return;const[c,v]=hit(e);try{svg.setPointerCapture(e.pointerId)}catch(_){}
 svg.classList.add('touch');past.push([...g]);if(past.length>30)past.shift();down=true;grew=false;tick=0;const end=g.length-1,cc=Math.max(0,Math.min(end,c));
 // take hold of the line where it is, so it does not jump to the fingertip
 grab=c<=end+6&&Math.abs(g[cc]-v)<R().m*.16?g[cc]-v:0;
 if(end&&c>0&&c<=end)put(c,v+grab)});
svg.addEventListener('pointermove',e=>{if(!down||done)return;const l=e.getCoalescedEvents?.()||[];
 for(const p of l.length?l:[e]){const[c,v]=hit(p);if(c>=(g.length<2?5:1)){put(c,v+grab);if(grew)grab*=.94}}});
const lift=()=>{if(!down)return;down=false;cur=null;const p=past.at(-1);if(p.length==g.length&&p.every((x,i)=>x==g[i]))past.pop();else settle();ui();draw()};
for(const n of['pointerup','pointercancel'])svg.addEventListener(n,lift);
svg.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!d||done)return;e.preventDefault();svg.classList.remove('touch');
 const q=R(),n=q.x.length-1;kp=Math.max(q.k+1,Math.min(n,(kp||q.k)+(kp||d[0]>0?d[0]:1)));
 const c=Math.round((q.x[kp]-q.x[q.k])/(q.x[n]-q.x[q.k])*N);let a=c;const was=[...g];while(g[a]==null)a--;
 const v=Math.max(0,Math.min(q.m,g[a]+d[1]*q.m/50));
 // set this point, joining straight to the points either side
 const col=i=>Math.round((q.x[i]-q.x[q.k])/(q.x[n]-q.x[q.k])*N),p=col(kp-1),z=kp<n?col(kp+1):0;
 if(p>0&&g[p]==null)put(p,g[a]);
 for(let j=p+1;j<=c;j++)g[j]=g[p]+(v-g[p])*(j-p)/(c-p);
 if(z&&g[z]!=null)for(let j=c;j<z;j++)g[j]=v+(g[z]-v)*(j-c)/(z-c);
 past.push(was);put(c,v);ui();draw()});
svg.addEventListener('blur',()=>{cur=null;if(qs[r])draw()});
function score(){const q=R();let e=0;for(let c=1;c<=N;c++)e+=Math.abs(g[c]-at(q,cx(q,c)));return Math.round(100*Math.max(0,1-e/N/(q.m*.4)))}
const word=s=>s>=93?'Spot on':s>=80?'Sound out':s>=60?'Grand job':s>=35?'Not the worst':'Not a notion';
const tabs=()=>{$('testbar').hidden=!test;$('sets').hidden=test||location.hash!='#play';$('sets').innerHTML=[0,1,2].filter(i=>today-i>=START).map(i=>`<button id="set${i}" data-s="${i}" aria-pressed="${i==set}">${name(i)}</button>`).join('');};
function ui(){
 const q=R(),end=r>=5;$('play').hidden=end;$('end').hidden=!end;
 tabs();
 $('dots').innerHTML=[0,1,2,3,4].map(i=>`<i class="${i==r?'on':''}" style="--w:${scores[i]??0}%"></i>`).join('');
 if(end)return finish();
 $('q').textContent=q.q;$('unit').textContent=q.u;
 svg.classList.toggle('done',done);
 $('clear').hidden=$('undo').hidden=done;$('undo').disabled=!past.length;$('clear').disabled=g.length<2;
 $('go').disabled=!done&&!full();
 $('go').textContent=done?(r<4?'Next graph':'See your score'):full()?'Lock it in':`Draw to ${lab(q,q.x.length-1)}`;
 const s=scores[r];
 $('result').innerHTML=done?`<p class="key">Black is the consensus. Pink is you.${crowd()?` Blue dots are the average of ${crowd().n} other players.`:''}</p><div class="res"><b>${s}</b><h3>${word(s)}</h3><p>${esc(q.f)}</p></div>${q.by&&players[q.by]?.name?`<p class="by">Idea from ${esc(players[q.by].name)}${COUNTY.includes(players[q.by].county)?', '+players[q.by].county:''}</p>`:''}`:'';
}
function finish(){
 const t=scores.reduce((a,b)=>a+b,0),n=streak(),left=[0,1,2].find(i=>today-i>=START&&(saved[today-i]?.s.length||0)<5);
 $('endh').textContent=nice(set)+'. '+word(t/5)+'.';$('copy').hidden=test;$('board').textContent=test?'Owner page':Backend?'Leaderboard':'Home';$('total').textContent=t;
 $('best').textContent=`Out of 500. ${n?`You have played ${n} ${n>1?'days':'day'} in a row. `:''}The next five arrive at midnight.`;
 $('list').innerHTML=qs.map((q,i)=>`<li><span>${esc(q.q)}</span><strong>${scores[i]}</strong><i style="--w:${scores[i]}%"></i></li>`).join('');
 beat();
 $('copy').textContent='Copy result';$('next').hidden=left==null;$('next').dataset.s=left;if(test){$('best').textContent='Out of 500. This was a test run, so nothing was saved.';$('next').hidden=false;$('next').textContent='Test it again'}else $('next').textContent=left?`Play ${left<2?'yesterday’s':name(left)+'’s'} five`:'Play today’s five';
}
function fresh(){cancelAnimationFrame(raf);const q=R();g=q?[q.v[q.k]]:[];done=false;shown=1;cur=null;down=false;kp=0;past=[];ui();if(q)draw()}
let turn=0;
async function start(s){
 test=false; const me=++turn;cancelAnimationFrame(raf);set=s;scores=[...(saved[today-s]?.s||[])];r=scores.length;
 const wait=setTimeout(()=>hold('Fetching the questions',''),150),got=await load(today-s);clearTimeout(wait);if(me!=turn)return;
 $('wait').hidden=true;
 if(got){qs=got;fresh()}else if(got===undefined){qs=[];hold('The questions can’t be reached','Check your connection, then try again.')}else{qs=[];hold('No questions for this day yet','The next five aren’t up yet. Check back in a while.')}
}
function hold(a,b){$('play').hidden=$('end').hidden=true;$('wait').hidden=false;$('waith').textContent=a;$('waitp').textContent=b;tabs()}
$('sets').addEventListener('click',e=>{const b=e.target.closest('button');if(b){const i=+b.dataset.s;start(i);$('set'+i).focus()}});
$('clear').addEventListener('click',()=>{if(g.length<2)return;const p=[...past,g];fresh();past=p;ui();draw()});
$('undo').addEventListener('click',()=>{if(!past.length)return;g=past.pop();cur=null;ui();draw()});
$('go').addEventListener('click',()=>{
 if(done){r++;fresh();const c=r<5?$('play'):$('end');if(c.getBoundingClientRect().top<0)c.scrollIntoView();return}
 scores[r]=score();done=true;keep();cur=null;ui();
 if(still){shown=1;draw();return}
 const t0=performance.now();shown=0;
 const step=t=>{shown=Math.max(0,Math.min(1,(t-t0)/1700));draw();if(shown<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step);
});
$('board').addEventListener('click',()=>location.hash=test?'owner':'home');
$('next').addEventListener('click',()=>test?testPlay(today-START-set):start(+$('next').dataset.s));
$('copy').addEventListener('click',async()=>{const t=`Sin É 🐑 ${nice(set)}\n${scores.reduce((a,b)=>a+b,0)}/500\n${scores.map(s=>s>=80?'🟩':s>=60?'🟨':s>=35?'🟧':'⬛').join('')}\n${$('endbeat').textContent?$('endbeat').textContent.replace('You’ve beaten','Beat')+'\n':''}${LINK}`;
 try{await navigator.clipboard.writeText(t);$('copy').textContent='Copied'}catch(e){$('copy').textContent='Could not copy'}});
const day=n=>new Date((START+n)*864e5).toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
const ready2=t=>$('stock').textContent=t;
$('more').addEventListener('click',async()=>{const b=$('more');b.disabled=true;
 try{const n=await writeDays(Backend,Backend.ask,today-START,Math.max(today-START+AHEAD,last()+2),n=>ready2(`Ready up to ${day(n)}. Writing more now. This can take a few minutes.`));dayDocs=await Backend.list('days');dayDocs=num(dayDocs);ready2('Ready up to '+day(n)+'.')}
 catch(e){ready2('The next batch did not finish. '+(e?.message||''))}
 b.disabled=false;ownerPage()});
const num=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[+k,v]));
// ---- owner page (#owner). The database only lets the owner write days and read other people's ideas.
let owner=false,dayDocs={},editing=null,writing='',tellO='';
const plan=n=>{const d=dayDocs[n],q=d?d.qs:[];return{qs:q.slice(0,5),spare:d?.spare??q.slice(5),out:d?.out||[]}};
const raw=q=>({q:q.q,u:q.u,lab:[...q.lab],v:[...q.v],k:q.k,f:q.f,...(q.by?{by:q.by}:{})});
const spark=q=>{const n=q.v.length-1,p=(a,b)=>q.v.slice(a,b+1).map((v,i)=>`${((i+a)/n*96+2).toFixed(1)} ${(42-v*.38).toFixed(1)}`).join('L');return`<svg viewBox="0 0 100 46" aria-hidden="true"><path d="M2 42H98" stroke="#9db09f"/><path d="M${p(q.k,n)}" fill="none" stroke="#d81e5b" stroke-width="2.5" stroke-linejoin="round"/><path d="M${p(0,q.k)}" fill="none" stroke="#10292b" stroke-width="2.5"/></svg>`};
const last=()=>{let n=today-START-1;while(dayDocs[n+1])n++;return n};
const played=n=>feed.plays?.[n]||0;
function ownerPage(){
 $('toowner').hidden=!owner||location.hash=='#play';if(!owner||location.hash!='#owner')return;
 if(!$('more').disabled)ready2(last()<today-START?'Today’s five are still to be written.':'Ready up to '+day(last())+'.');$('more').hidden=false;
 const now=today-START,all=Object.entries(ideas).flatMap(([i,d])=>(d.items||[]).map(x=>({...x,k:i+'_'+x.at,by:players[i]?.name||'A player'}))).sort((a,b)=>b.at-a.at);
 const grp=s=>all.filter(x=>(marks[x.k]||'')==s),row=(x,b)=>`<div class="idea"><span>${esc(x.t)} <small>from ${esc(x.by)}</small></span>${b.map(([m,t])=>`<button data-mark="${m}" data-k="${esc(x.k)}">${t}</button>`).join('')}</div>`;
 const part=(t,s,b)=>{const l=grp(s);return l.length?`<h3>${t} (${l.length})</h3>`+l.slice(0,40).map(x=>row(x,b)).join(''):''};
 $('ideasO').innerHTML=(part('Waiting for you','',[['yes','Use it'],['no','No thanks']])+part('Picked, not written yet','yes',[['','Undo']])+part('Turned into questions','used',[])+part('Turned down','no',[['yes','Use it after all']]))||'<p class="note">No suggestions yet.</p>';
 $('clearmine').hidden=!me()?.days?.[now]&&!(saved[today]?.s.length);
 $('tello').textContent=tellO;
 if(editing&&$('eq'))return; // never redraw over a question being edited
 let h='';
 for(let n=now;n<=last();n++){const p=plan(n),c=played(n);
  h+=`<details class="dayO" ${openDays.has(n)?'open':''} data-n="${n}"><summary>${n==now?'Today':n==now+1?'Tomorrow':esc(day(n))}${n==now?`<small>${c} played</small>`:''}</summary>${p.qs.map((q,i)=>{const id=n+'-'+i;
   if(editing==id)return`<form class="edit" id="fedit"><label for="eq">Question</label><input id="eq" maxlength="64" value="${esc(q.q)}"><label for="eu">What the % means</label><input id="eu" maxlength="100" value="${esc(q.u)}"><label for="el">Labels along the bottom, with commas</label><input id="el" value="${esc(q.lab.join(', '))}"><label for="ev">Answer for each label, 0 to 100</label><input id="ev" value="${esc(q.v.join(', '))}"><label for="ek">How many points players see first</label><input id="ek" inputmode="numeric" value="${q.k+1}"><label for="ef">Reveal line</label><input id="ef" maxlength="170" value="${esc(q.f)}"><button>Save</button><button type="button" data-cancel="1">Cancel</button><p class="note" id="eerr" role="status"></p></form>`;
   return`<div class="qO">${spark(q)}<div><strong>${esc(q.q)}</strong><p>${esc(q.u)}</p><p>${esc(q.f)}</p>${n>now?`<div class="btns"><button data-edit="${id}">Edit</button><button data-swap="${id}" ${writing?'disabled':''}>${writing==id?'Writing a new one':'Swap'}</button></div>`:''}</div></div>`}).join('')}<button class="quiet" data-test="${n}">Test play this day</button></details>`}
 $('plan').innerHTML=h;
}
const openDays=new Set();
const say=t=>{tellO=t;$('tello').textContent=t};
const store=(n,p)=>chain=chain.catch(()=>{}).then(async()=>{const o={qs:p.qs.map(raw),spare:p.spare.map(raw),out:p.out};await Backend.set('days',pad(n),o);dayDocs[n]=o;mem[n]=o.qs.map(inflate)});
const usedQs=()=>usedIn(dayDocs);
async function swap(id){
 if(writing)return;const[n,i]=id.split('-').map(Number),p=plan(n),old=p.qs[i];let fresh=null,key=null;
 const pick=Object.entries(ideas).flatMap(([u,d])=>(d.items||[]).map(x=>({t:x.t,k:u+'_'+x.at,at:x.at}))).filter(x=>marks[x.k]=='yes').sort((a,b)=>a.at-b.at)[0];
 writing=id;say(pick?'Turning a picked suggestion into a question.':'');ownerPage();
 try{
  if(!pick&&p.spare.length)fresh=p.spare.shift();
  else{   const used=usedQs(),got=await Backend.ask(ask(used,pick?3:5,pick?[String(pick.t).slice(0,120)]:[]));
   fresh=(Array.isArray(got)?got:got?.questions||[]).find(q=>good(q)&&!used.some(u=>same(u,q.q)));if(!fresh)throw{m:'The new question was too close to one already used. Try again.'};key=pick?.k;if(key)fresh={...fresh,by:key.replace(/_\d+$/,'')}}
  await store(n,{qs:p.qs.map((q,j)=>j==i?fresh:q),spare:p.spare,out:[...p.out,old.q]});
  if(key){marks={...marks,[key]:'used'};await Backend.set('meta','ideas',marks)}
  say(`Swapped in “${fresh.q}”`);
 }catch(e){say(e?.m||'The swap did not go through. '+(e?.message||'Try again in a minute.'))}
 writing='';ownerPage();
}
function testPlay(n){test=true;set=today-START-n;qs=plan(n).qs.map(inflate);scores=[];r=0;$('wait').hidden=true;turn++;fresh();location.hash='play'}
$('plan').addEventListener('toggle',e=>{const n=+e.target.dataset.n;e.target.open?openDays.add(n):openDays.delete(n)},true);
$('plan').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.test)testPlay(+d.test);else if(d.swap)swap(d.swap);else if(d.edit){editing=null;$('eq')?.remove();editing=d.edit;const x=editing;editing=null;$('plan').innerHTML='';editing=x;ownerPage();$('eq').focus()}else if(d.cancel){editing=null;ownerPage()}});
$('plan').addEventListener('submit',async e=>{e.preventDefault();const[n,i]=editing.split('-').map(Number),p=plan(n),list=s=>s.split(',').map(x=>x.trim()).filter(Boolean);
 const q={q:clean($('eq').value,64),u:clean($('eu').value,100),lab:list($('el').value).map(x=>clean(x,20)),v:list($('ev').value).map(x=>+x.replace('%','')),k:Math.round(+$('ek').value)-1,f:clean($('ef').value,170)};
 if(p.qs[i].by)q.by=p.qs[i].by;
 const err=!q.q||!q.u||!q.f?'Fill in every box.':q.lab.length<6||q.lab.length>12?'Use 6 to 12 labels.':q.lab.some(l=>l.length>8)?'Keep each label to 8 characters.':q.v.length!=q.lab.length?`There are ${q.lab.length} labels but ${q.v.length} answers.`:q.v.some(v=>!(v>=0&&v<=100))?'Answers must be numbers from 0 to 100.':!(q.k>=1&&q.k<=q.lab.length-4)?`Players can see 2 to ${q.lab.length-3} points first.`:'';
 if(err){$('eerr').textContent=err;return}
 try{await store(n,{...p,qs:p.qs.map((x,j)=>j==i?q:x)});editing=null;say('Saved.');ownerPage()}catch(_){if($('eerr'))$('eerr').textContent='That did not save. Try again in a minute.'}});
$('ideasO').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.disabled=true;
 chain=chain.catch(()=>{}).then(async()=>{const o={...marks};if(b.dataset.mark)o[b.dataset.k]=b.dataset.mark;else delete o[b.dataset.k];await Backend.set('meta','ideas',o);marks=o;home()});chain.catch(()=>{b.disabled=false;say('That did not save. Try again in a minute.')})});
$('testtoday').addEventListener('click',()=>testPlay(today-START));
$('clearmine').addEventListener('click',async()=>{const b=$('clearmine');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Really wipe today’s score?';return}
 const n=today-START;delete b.dataset.sure;b.textContent='Wipe my score for today';
 try{await save('players',o=>{if(!o.days?.[n])return false;delete o.days[n]},me);await save('lines',o=>{if(!o.days?.[n])return false;delete o.days[n]},()=>myLines);
  delete saved[today];try{localStorage.setItem('sine-days',JSON.stringify(saved))}catch(e){}
  if(!test)start(0);say('Wiped. You can play today’s five for real again.');home()}catch(e){say('That did not save. Try again in a minute.')}});
// lines/<id> {days:{n:[5 lists of drawn values]}} is what each player drew.
// ---- home screen: players/<id> {name,days:{n:[5 scores]},leagues:[code]}, leagues/<id> {items:{CODE:{name}}}, suggestions/<id> {items:[{t,at}]}, meta/ideas {<id>_<at>:'yes'|'no'|'used'}
const LINK=location.origin+location.pathname,PEOPLE=5149139;
// feed is the summary the database sends for the Home screen. mine and myLines are this player's own documents.
let feed={players:{},leagues:{},counties:{},n:{},rank:{},others:0,below:0},mine=null,myLines=null,players={},ideas={},marks={},ready=false,state='wait',who='all',when='day',chain=Promise.resolve();
const me=()=>mine,sum=a=>a.reduce((x,y)=>x+y,0);
const arr=a=>Array.isArray(a)?a.slice(0,5).map(n=>Math.max(0,Math.min(100,Math.round(+n)||0))):[];
const pts=(p,w)=>p.t?.[w]??null;
const myToday=()=>{const s=saved[today];return s&&s.live&&s.s.length>4?sum(s.s):null};
function save(path,change,read){ // one write at a time, always from the latest copy. The first one signs the player up.
 const run=async()=>{if(!Backend)throw 0;if(!uid)uid=await Backend.join();const o=JSON.parse(JSON.stringify(read()||{}));if(change(o)===false)return;
  await Backend.set(path,uid,o);
  if(path=='players')mine=o;if(path=='lines')myLines=o;if(path=='suggestions')ideas[uid]=o;if(path=='players')refresh();home()};
 return chain=chain.catch(()=>{}).then(run)}
function sync(){
 if(!ready||state!='ok'||!me()?.name){home();return}
 const add={};for(const d in saved)if(d>=today-7&&saved[d].live&&saved[d].s.length>4&&!me().days?.[d-START])add[d-START]=saved[d].s.slice(0,5);
 if(Object.keys(add).length)save('players',o=>{o.days={...add,...o.days}},me).catch(()=>{});
 const L={};for(const d in saved)if(d>=today-7&&saved[d].live&&saved[d].l?.filter(Array.isArray).length==5&&!myLines?.days?.[d-START])L[d-START]=saved[d].l;
 if(Object.keys(L).length)save('lines',o=>{o.days={...L,...o.days}},()=>myLines).catch(()=>{});home()}
function beat(){
 const s=myToday(),o={length:feed.others||0};
 const p=s!=null&&o.length?Math.round(100*feed.below/o.length):null;
 $('endbeat').textContent=!test&&set==0&&p!=null?`You’ve beaten ${p}% of today’s players.`:'';
 $('pct').textContent=p==null?'':p+'%';$('pct').hidden=p==null;
 const others=o.length==1?'the 1 other player':`the ${o.length} other players`;
 $('pctp').textContent=s==null?(o.length?`${o.length} ${o.length>1?'people have':'person has'} played so far. Play today’s five to see how many you beat.`:'Play today’s five to see how much of the country you beat.')
  :p==null?(state=='ok'?'You’re first in. Nobody to beat yet.':'Your score is in, but there is nobody to compare it with yet.')
  :`of ${others} today. If they were the whole country, about ${p?(PEOPLE*p/1e8).toFixed(1)+' million people are':'nobody is'} behind you.`;
 const n=p==null?0:Math.round(p/5);
 $('flock').innerHTML=[...Array(20)].map((_,i)=>`<g transform="translate(${28+(i%10)*51} ${i<10?44:94})" opacity="${i<n?1:.28}">${SHEEP}</g>`).join('');
}
const findLeague=c=>feed.leagues?.[c]||null;
const mineL=()=>(me()?.leagues||[]).filter(c=>findLeague(c));
function board(){
 const L=mineL(),C=!!feed.counties?.all?.length;if(who!='all'&&!(who=='counties'&&C)&&!L.includes(who))who='all';
 $('who').innerHTML=[['all','Everyone'],...(C?[['counties','Counties']]:[]),...L.map(c=>[c,findLeague(c).name])].map(([v,t])=>`<button id="who-${esc(v)}" data-v="${esc(v)}" aria-pressed="${v==who}">${esc(t)}</button>`).join('');
 $('who').hidden=!L.length&&!C;
 $('when').innerHTML=[['day','Today'],['week','This week'],['all','All time']].map(([v,t])=>`<button id="when-${v}" data-v="${v}" aria-pressed="${v==when}">${t}</button>`).join('');
 if(who=='counties'){const l=(feed.counties[when]||[]).filter(x=>COUNTY.includes(x[0])).map(([c,n,t])=>({c,n,t:+t})).sort((a,b)=>b.t-a.t||a.c.localeCompare(b.c));l.forEach((x,k)=>x.r=k&&l[k-1].t==x.t?l[k-1].r:k+1);
  $('rows').innerHTML=l.map(x=>`<li class="${x.c==me()?.county?'me':''}"><span>${x.r}</span><span>${x.c} <small>${x.n} ${x.n>1?'players':'player'}</small></span><span>${x.t}</span></li>`).join('');$('boardnote').textContent=l.length?'Average score per player.':'No scores yet.';return}
 const all=Object.entries(players).filter(([,p])=>p.name&&(who=='all'||(p.leagues||[]).includes(who))).map(([i,p])=>({i,n:String(p.name).slice(0,20),t:pts(p,when)})).filter(x=>x.t!=null).sort((a,b)=>b.t-a.t||a.n.localeCompare(b.n));
 all.forEach((x,k)=>x.r=k&&all[k-1].t==x.t?all[k-1].r:k+1);
 const top=all.slice(0,who=='all'?10:50),my=all.find(x=>x.i==uid),total=who=='all'?feed.n[when]||all.length:all.length;if(my&&who=='all'&&feed.rank?.[when])my.r=feed.rank[when];if(my&&!top.includes(my))top.push(my);
 $('rows').innerHTML=top.map(x=>`<li class="${x.i==uid?'me':''}"><span>${x.r}</span><span>${esc(x.n)}</span><span>${x.t}</span></li>`).join('');
 $('boardnote').textContent=!ready&&state=='wait'?'Loading the scores.':state=='slow'?'The scores can’t be reached yet.':!top.length?(when=='day'?'No scores yet today.':'No scores yet.'):total>top.length?`${total} players in total.`:'';
}
document.body.classList.toggle('solo',!Backend);
let typing='';
function home(){
 const s=saved[today],n=s?s.s.length:0,k=streak(),ok=state=='ok';
 $('hp').textContent=n>4?`Done. You got ${sum(s.s)} out of 500.${k>1?` ${k} days in a row.`:''}`:n?`${5-n} to go.`:'Draw the line on what Ireland agrees on.';
 $('play5').textContent=n>4?'See your graphs’ scores':n?'Keep going':'Play';
 $('namer').hidden=!(ok&&ready&&!me()?.name)&&typing!='name';$('rename').hidden=!(ok&&me()?.name);
 $('namet').textContent=me()?.name?'Your name and county':'Pick a name for the boards';
 const P=Object.entries(saved).filter(([,s])=>s.s?.length>4).map(([d,s])=>[+d,sum(s.s)]);$('form7').hidden=!P.length;
 if(P.length){$('figs').innerHTML=[['Played',P.length],['Average',Math.round(P.reduce((a,p)=>a+p[1],0)/P.length)],['Best',Math.max(...P.map(p=>p[1]))],['Streak',k]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  const W=[...Array(7)].map((_,i)=>{const d=today-6+i,v=P.find(p=>p[0]==d)?.[1];return{v,l:new Date(d*864e5).toLocaleDateString('en-IE',{weekday:'short',timeZone:'UTC'}).slice(0,3)}});
  $('week').innerHTML=W.map(w=>`<span class="${w.v==null?'':'on'}"><b>${w.v??''}</b><i style="--v:${w.v||0}"></i>${w.l}</span>`).join('');$('week').setAttribute('aria-label','Last seven days: '+W.map(w=>w.l+' '+(w.v??'not played')).join(', '))}
 beat();board();
 $('lgs').innerHTML=mineL().map(c=>{const m=findLeague(c).n;return`<div class="lg"><span><strong>${esc(findLeague(c).name)}</strong><small>Code ${esc(c)}, ${m} ${m==1?'member':'members'}</small></span><button data-inv="${esc(c)}">Copy invite</button><button data-leave="${esc(c)}">Leave</button></div>`}).join('');
 for(const f of['fmake','fjoin','fidea'])$(f).querySelectorAll('input,button').forEach(e=>e.disabled=!ok||!ready);
 const st={yes:'Picked for an upcoming day',no:'Not this time',used:'Turned into a question'};
 $('mine').innerHTML=(ideas[uid]?.items||[]).slice(-5).reverse().map(x=>`<div class="idea"><span>${esc(x.t)}</span><small>${st[marks[uid+'_'+x.at]]||'Waiting'}</small></div>`).join('');
 ownerPage();
}
// The sign-in box only appears at the owner's private address. #owner just shows Home to everyone else.
let door=false;
async function knock(){
 const h=location.hash.slice(1);door=false;
 if(Backend&&!owner&&CONFIG.door&&/^[a-z0-9]{10}$/.test(h)){const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(h));door=[...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,'0')).join('')==CONFIG.door}
 if(door)route()}
function route(){const g=location.hash=='#play',o=location.hash=='#owner',w=o&&owner;document.body.classList.toggle('play',g);$('home').hidden=g||w||(door&&!owner);$('own').hidden=!w;$('login').hidden=!door||owner;$('game').hidden=!g;$('tohome').hidden=!g&&!w&&!(door&&!owner);$('sets').hidden=!g||test;if(!g)home();else if(qs[r])draw();ownerPage();scrollTo(0,0)}
addEventListener('hashchange',()=>{door=false;route();knock()});
$('big').innerHTML=SHEEP;
$('rename').addEventListener('click',()=>{typing='name';home();$('pname').value=me().name;$('pcounty').value=me().county||'';$('pname').focus()});
$('pcounty').innerHTML='<option value="">No county</option>'+COUNTY.map(c=>`<option>${c}</option>`).join('');
$('play5').addEventListener('click',()=>{if(set||test)start(0);location.hash='play'});
$('who').addEventListener('click',e=>{const b=e.target.closest('button');if(b){who=b.dataset.v;board();$('who-'+who)?.focus()}});
$('when').addEventListener('click',e=>{const b=e.target.closest('button');if(b){when=b.dataset.v;board();$('when-'+when).focus()}});
const clean=(s,n)=>s.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e<>]/g,'').replace(/\s+/g,' ').trim().slice(0,n);
const form=(f,run)=>$(f).addEventListener('submit',async e=>{e.preventDefault();const b=$(f).querySelector('button');if(b.disabled)return;b.disabled=true;try{await run()}catch(e){}b.disabled=state!='ok';});
const oops=id=>{$(id).textContent='That did not save. Try again in a minute.'};
form('fname',async()=>{const n=clean($('pname').value,20);if(!n)return;try{await save('players',o=>{o.name=n;const c=$('pcounty').value;if(COUNTY.includes(c))o.county=c;else delete o.county;o.days??={};o.leagues??=[]},me);$('pname').value='';typing='';sync()}catch(e){$('namet').textContent='That did not save. Try again.'}});
const named=id=>{if(me()?.name)return true;$(id).textContent='Pick a name for the boards first, at the top of this page.';$('pname').focus();return false};
form('fmake',async()=>{const n=clean($('lname').value,28);if(!n||!named('lgnote'))return;if(mineL().length>9){$('lgnote').textContent='Ten leagues is the limit.';return}
 let c;do c=[...crypto.getRandomValues(new Uint8Array(5))].map(x=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[x%24]).join('');while(await Backend.league(c));
 try{const had=uid?await Backend.get('leagues',uid):null;await save('leagues',o=>{o.items={...o.items,[c]:{name:n}}},()=>had);feed.leagues[c]={name:n,n:1};await save('players',o=>{o.leagues=[...(o.leagues||[]),c]},me);$('lname').value='';who=c;home();$('lgnote').textContent=`${n} is set up. The code is ${c}.`}catch(e){oops('lgnote')}});
form('fjoin',async()=>{const c=$('lcode').value.toUpperCase().replace(/[^A-Z]/g,'');if(!c||!named('lgnote'))return;let l;try{const x=await Backend.league(c);l=x&&{name:x}}catch(e){oops('lgnote');return}
 if(!l){$('lgnote').textContent='No league has that code. Check it with whoever sent it.';return}
 if(mineL().includes(c)){$('lgnote').textContent=`You’re already in ${l.name}.`;return}
 if(mineL().length>9){$('lgnote').textContent='Ten leagues is the limit.';return}
 try{await save('players',o=>{o.leagues=[...(o.leagues||[]),c]},me);feed.leagues[c]??={name:l.name,n:1};$('lcode').value='';who=c;home();$('lgnote').textContent=`You’re in ${l.name}.`}catch(e){oops('lgnote')}});
$('lgs').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.inv){const l=findLeague(b.dataset.inv);try{await navigator.clipboard.writeText(`Join my league “${l.name}” on Sin É. The code is ${b.dataset.inv}. ${LINK}`);b.textContent='Copied'}catch(_){b.textContent='Could not copy'}return}
 if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Really leave?';return}
 const c=b.dataset.leave;save('players',o=>{o.leagues=(o.leagues||[]).filter(x=>x!=c)},me).then(()=>$('lgnote').textContent='You’ve left the league.',()=>oops('lgnote'))});
form('fidea',async()=>{const t=clean($('idea').value,120);if(t.length<6)return;
 const open=(ideas[uid]?.items||[]).filter(x=>!marks[uid+'_'+x.at]).length;if(open>9){$('ideanote').textContent='You have ten waiting. Give the owner a chance to read them.';return}
 try{await save('suggestions',o=>{o.items=[...(o.items||[]),{t,at:Date.now()}].slice(-60)},()=>ideas[uid]);$('idea').value='';$('ideanote').textContent='Sent in. Thanks.'}catch(e){oops('ideanote')}});
async function refresh(){
 try{feed=await Backend.feed(myToday());uid=Backend.id();players=feed.players;marks=feed.marks||{};if(uid)mine=feed.me||mine;else mine=null}
 catch(e){if(!ready)state='slow';home();return}
 const first=!ready;ready=true;state='ok';
 // scores already saved from another device
 let got=false;for(const n in mine?.days||{}){const d=START+ +n;if((saved[d]?.s.length||0)<5){saved[d]={s:arr(mine.days[n]),live:true};got=got||today-set==d}}
 if(got&&!test&&location.hash!='#play')start(set);
 if(first&&uid)try{myLines=await Backend.get('lines',uid);if(!owner)ideas[uid]=await Backend.get('suggestions',uid)}catch(e){}
 sync();
}
async function others(){try{drawn=await Backend.drawn();if(done&&qs[r]&&location.hash=='#play'&&shown>=1){ui();draw()}}catch(e){}}
$('flogin').addEventListener('submit',async e=>{e.preventDefault();const b=$('flogin').querySelector('button');b.disabled=true;$('lerr').textContent='';
 try{await Backend.login($('lemail').value.trim(),$('lpass').value);if(!await Backend.isOwner()){Backend.logout();throw{message:'That account isn’t the owner.'}}location.hash='owner';location.reload()}catch(x){$('lerr').textContent=x?.message||'That didn’t work.';b.disabled=false}});
$('signout').addEventListener('click',()=>{Backend.logout();location.hash='home';location.reload()});
(async()=>{
 if(!Backend){state='none';home();return}
 uid=Backend.id();
 try{if(owner=await Backend.isOwner()){[dayDocs,ideas]=await Promise.all([Backend.list('days'),Backend.list('suggestions')]);dayDocs=num(dayDocs)}}catch(e){}
 route();others();await refresh();
 setInterval(()=>{if(!document.hidden&&location.hash!='#play')refresh()},60000);
})();
start(0);knock();
document.addEventListener('visibilitychange',()=>{const n=dayNo();if(document.hidden)return;if(n!=today){today=n;start(0);home()}if(Backend&&ready)refresh()});
route();
const ro=new ResizeObserver(()=>{if(r<5&&qs.length)draw()});ro.observe(svg);
}
