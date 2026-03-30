// ── UTILS ─────────────────────────────────────────────
const $ = id => document.getElementById(id);
const r4 = n => Math.round(n*10000)/10000;
const r2 = n => Math.round(n*100)/100;

// ── FUNCTIONS ─────────────────────────────────────────
const FNS = {
  x2:   { f: x=>x*x,           fp: x=>2*x,          label:'f(x) = x²',       flabel:"f'(x) = 2x" },
  x3:   { f: x=>x*x*x,         fp: x=>3*x*x,        label:'f(x) = x³',       flabel:"f'(x) = 3x²" },
  x4:   { f: x=>x*x*x*x,       fp: x=>4*x*x*x,      label:'f(x) = x^4',       flabel:"f'(x) = 4x^3" },
  x5:   { f: x=>x*x*x*x*x,     fp: x=>5*x*x*x*x,    label:'f(x) = x^5',       flabel:"f'(x) = 5x^4" },
  x6:   { f: x=>x*x*x*x*x*x,   fp: x=>6*x*x*x*x*x,  label:'f(x) = x^6',       flabel:"f'(x) = 6x^5" },
  inv:  { f: x=>1/x,           fp: x=>-1/(x*x),     label:'f(x) = 1/x',      flabel:"f'(x) = −1/x²" },
  sqrt: { f: x=>Math.sqrt(x),  fp: x=>1/(2*Math.sqrt(x)), label:'f(x) = √x', flabel:"f'(x) = 1/(2√x)" },
  custom:{ f: x=>2*x*x-3*x+1,  fp: x=>4*x-3,         label:'f(x) = 2x²−3x+1', flabel:"f'(x) = 4x−3" },
  cubic:{ f: x=>x*x*x-3*x,     fp: x=>3*x*x-3,       label:'f(x) = x³−3x',   flabel:"f'(x) = 3x²−3" },
  trinome: { f: x=>3*x*x + 2*x + 1, fp: x=>6*x + 2,  label:'f(x) = 3x²+2x+1', flabel:"f'(x) = 6x+2" },
};

// ── CANVAS SETUP ──────────────────────────────────────
function setupAxes(ctx, W, H, ox, oy, sc){
  ctx.fillStyle='#fff'; ctx.fillRect(0,0,W,H);
  // light grid
  ctx.strokeStyle='rgba(0,0,0,.06)'; ctx.lineWidth=.6;
  for(let x=ox%sc;x<W;x+=sc){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
  for(let y=oy%sc;y<H;y+=sc){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  // axes
  ctx.strokeStyle='rgba(0,0,0,.6)'; ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(0,oy);ctx.lineTo(W,oy);ctx.stroke();
  ctx.beginPath();ctx.moveTo(ox,0);ctx.lineTo(ox,H);ctx.stroke();
  // ticks & labels
  ctx.fillStyle='rgba(0,0,0,.4)'; ctx.font='10px "JetBrains Mono"';
  for(let i=Math.ceil(-ox/sc); i<=Math.floor((W-ox)/sc); i++){
    if(i===0) continue;
    const px=ox+i*sc;
    ctx.beginPath();ctx.moveTo(px,oy-3);ctx.lineTo(px,oy+3);ctx.stroke();
    ctx.fillText(i,px-4,oy+14);
  }
  for(let j=Math.ceil(-(H-oy)/sc); j<=Math.floor(oy/sc); j++){
    if(j===0) continue;
    const py=oy-j*sc;
    ctx.beginPath();ctx.moveTo(ox-3,py);ctx.lineTo(ox+3,py);ctx.stroke();
    ctx.fillText(j,ox+6,py+4);
  }
  ctx.fillStyle='rgba(0,0,0,.5)'; ctx.font='11px "JetBrains Mono"';
  ctx.fillText('x',W-14,oy-6); ctx.fillText('y',ox+6,12);
}

function plotFn(ctx, f, W, H, ox, oy, sc, color='#111', lw=2, clip=true){
  ctx.strokeStyle=color; ctx.lineWidth=lw;
  ctx.beginPath(); let first=true;
  for(let px=0;px<W;px++){
    const xr=(px-ox)/sc, yr=f(xr);
    if(!isFinite(yr)){first=true;continue;}
    const py=oy-yr*sc;
    if(clip&&(py<-60||py>H+60)){first=true;continue;}
    if(first){ctx.moveTo(px,py);first=false;}else ctx.lineTo(px,py);
    // discontinuity detection
    if(px>0){
      const xrPrev=((px-1)-ox)/sc, yrPrev=f(xrPrev);
      if(isFinite(yrPrev)&&Math.abs(yr-yrPrev)>30){first=true;}
    }
  }
  ctx.stroke();
}

function dot(ctx,x,y,r=5,c='#111'){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=c;ctx.fill();}
function txt(ctx,s,x,y,c='#111',sz=11,bold=false){ctx.fillStyle=c;ctx.font=(bold?'bold ':'')+sz+'px "JetBrains Mono"';ctx.fillText(s,x,y);}

// ── 01 — SÉCANTES ─────────────────────────────────────
function drawSecante(){
  const fnKey=$('fn-sel').value;
  const fn=FNS[fnKey];
  let a=+$('pt-a').value, h=+$('pt-h').value;
  $('pt-a-v').textContent=r2(a); $('pt-h-v').textContent=r2(h);

  // avoid x=0 for inv/sqrt
  if((fnKey==='inv'||fnKey==='sqrt')&&Math.abs(a)<.1) a=.1;
  if(fnKey==='sqrt'&&a<.1) a=.1;

  const cv=$('c-sec'),ctx=cv.getContext('2d');
  const W=cv.width,H=cv.height,ox=W/2,oy=H/2,sc=50;
  setupAxes(ctx,W,H,ox,oy,sc);

  // curve
  plotFn(ctx,fn.f,W,H,ox,oy,sc,'#111',2);

  const fa=fn.f(a), fah=fn.f(a+h);
  if(!isFinite(fa)||!isFinite(fah)){
    $('sec-res').innerHTML=`<div class="res red">Valeur non définie pour ce choix de a ou h.</div>`;
    return;
  }
  const tau=Math.abs(h)<1e-9?NaN:(fah-fa)/h;

  // sécante
  if(isFinite(tau)&&Math.abs(h)>1e-9){
    ctx.strokeStyle='#005fcc'; ctx.lineWidth=1.5; ctx.setLineDash([6,4]);
    const secY=x=>fa+tau*(x-a);
    ctx.beginPath();
    ctx.moveTo(0,oy-secY(-ox/sc)*sc);
    ctx.lineTo(W,oy-secY((W-ox)/sc)*sc);
    ctx.stroke(); ctx.setLineDash([]);
    // points
    dot(ctx,ox+a*sc,oy-fa*sc,5,'#111');
    dot(ctx,ox+(a+h)*sc,oy-fah*sc,5,'#005fcc');
    txt(ctx,`A(${r2(a)};${r2(fa)})`,ox+a*sc+7,oy-fa*sc-8,'#111',10);
    txt(ctx,`B(${r2(a+h)};${r2(fah)})`,ox+(a+h)*sc+7,oy-fah*sc-8,'#005fcc',10);
    // h annotation
    ctx.strokeStyle='rgba(0,0,0,.3)'; ctx.lineWidth=1; ctx.setLineDash([3,3]);
    ctx.beginPath();ctx.moveTo(ox+a*sc,oy-fa*sc);ctx.lineTo(ox+(a+h)*sc,oy-fa*sc);ctx.stroke();
    ctx.beginPath();ctx.moveTo(ox+(a+h)*sc,oy-fa*sc);ctx.lineTo(ox+(a+h)*sc,oy-fah*sc);ctx.stroke();
    ctx.setLineDash([]);
    txt(ctx,'h',ox+(a+a+h)*sc/2-4,oy-fa*sc+14,'rgba(0,0,0,.4)',9);
  }

  $('sec-res').innerHTML=`<div class="res">${fn.label} &nbsp;·&nbsp; a = ${r2(a)} &nbsp;·&nbsp; h = ${r2(h)}</div>
    <div class="res blue">τ(h) = [f(a+h)−f(a)]/h = [${r4(fah)}−${r4(fa)}]/${r2(h)} = <strong>${r4(tau)}</strong></div>
    <div class="res">Pente de la sécante AB = ${r4(tau)}</div>`;
  window.MathJax&&MathJax.typesetPromise();
}
['pt-a','pt-h'].forEach(id=>$(id).addEventListener('input',drawSecante));
$('fn-sel').addEventListener('change',drawSecante);
drawSecante();

// ── 02 — CONVERGENCE ──────────────────────────────────
function updateConvergence(){
  const fnKey=$('fn-sel2').value, fn=FNS[fnKey];
  let a=+$('cv-a').value;
  $('cv-a-v').textContent=r2(a);
  if((fnKey==='inv'||fnKey==='sqrt')&&Math.abs(a)<.1) a=.5;
  const hs=[1,.5,.1,.01,.001,.0001];
  const fa=fn.f(a);
  const exact=fn.fp(a);
  let rows='';
  hs.forEach(h=>{
    const fah=fn.f(a+h), tau=isFinite(fah)?(fah-fa)/h:NaN;
    const err=isFinite(tau)?Math.abs(tau-exact):NaN;
    rows+=`<tr><td>${h}</td><td>${r4(fah)}</td><td>${isFinite(tau)?r4(tau):'—'}</td><td>${isFinite(err)?r4(err):'—'}</td></tr>`;
  });
  $('conv-table').innerHTML=`
    <p style="font-size:.9rem;color:var(--mid);font-style:italic">${fn.label} &nbsp;·&nbsp; a = ${r2(a)} &nbsp;·&nbsp; f'(a) exact = <strong>${r4(exact)}</strong></p>
    <table class="dtable">
      <thead><tr><th>h</th><th>f(a+h)</th><th>Taux de variation</th><th>|Erreur| vs f'(a)</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
}
['cv-a'].forEach(id=>$(id).addEventListener('input',updateConvergence));
$('fn-sel2').addEventListener('change',updateConvergence);
updateConvergence();

// ── 03 — TANGENTE ─────────────────────────────────────
let showSec=false;
function toggleSec(){showSec=!showSec;$('show-sec-btn').classList.toggle('on',showSec);$('show-sec-btn').textContent=showSec?'Masquer sécantes':'Afficher sécantes';drawTangente();}
function drawTangente(){
  const fnKey=$('fn-tan').value, fn=FNS[fnKey];
  let a=+$('tan-a').value;
  $('tan-a-v').textContent=r2(a);
  if((fnKey==='inv'||fnKey==='sqrt')&&a<.1) a=.1;

  const cv=$('c-tan'),ctx=cv.getContext('2d');
  const W=cv.width,H=cv.height,ox=W/2,oy=H/2,sc=50;
  setupAxes(ctx,W,H,ox,oy,sc);
  plotFn(ctx,fn.f,W,H,ox,oy,sc,'#111',2.2);

  const fa=fn.f(a), fpa=fn.fp(a);
  if(!isFinite(fa)||!isFinite(fpa)){$('tan-res').innerHTML=`<div class="res red">Non défini en ce point.</div>`;return;}

  // tangente
  ctx.strokeStyle='#b8e000'; ctx.lineWidth=2; ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(0, oy-(fa+fpa*(-ox/sc-a))*sc);
  ctx.lineTo(W, oy-(fa+fpa*((W-ox)/sc-a))*sc);
  ctx.stroke();

  // sécantes approchantes
  if(showSec){
    const hs=[2,1,.5,.2];
    hs.forEach((h,i)=>{
      const fah=fn.f(a+h); if(!isFinite(fah)) return;
      const tau=(fah-fa)/h;
      const alpha=0.15+i*0.12;
      ctx.strokeStyle=`rgba(0,95,204,${alpha})`; ctx.lineWidth=1.2; ctx.setLineDash([4,3]);
      ctx.beginPath();
      ctx.moveTo(0,oy-(fa+tau*(-ox/sc-a))*sc);
      ctx.lineTo(W,oy-(fa+tau*((W-ox)/sc-a))*sc);
      ctx.stroke();
    });
    ctx.setLineDash([]);
  }

  dot(ctx,ox+a*sc,oy-fa*sc,6,'#b8e000');
  // small square for tangent point
  ctx.strokeStyle='#111'; ctx.lineWidth=1.5;
  ctx.strokeRect(ox+a*sc-5,oy-fa*sc-5,10,10);
  txt(ctx,`(${r2(a)} ; ${r4(fa)})`,ox+a*sc+10,oy-fa*sc-8,'#111',10);

  // label tangente
  const tlx=ox+a*sc+20, tly=oy-fa*sc+20;
  ctx.fillStyle='rgba(184,224,0,.9)'; ctx.fillRect(tlx-4,tly-13,160,20);
  txt(ctx,`y = ${r4(fa)} + ${r4(fpa)}(x − ${r2(a)})`,tlx,tly,'#111',10);

  $('tan-res').innerHTML=`
    <div class="res">a = ${r2(a)} &nbsp;·&nbsp; f(a) = ${r4(fa)} &nbsp;·&nbsp; f'(a) = ${r4(fpa)}</div>
    <div class="res blue">Équation tangente : y = ${r4(fa)} + ${r4(fpa)}(x − ${r2(a)})</div>
    <div class="res black">Simplifiée : y = ${r4(fpa)}x + ${r4(fa-fpa*a)}</div>`;
  window.MathJax&&MathJax.typesetPromise();
}
$('tan-a').addEventListener('input',drawTangente);
$('fn-tan').addEventListener('change',drawTangente);
drawTangente();

// ── 04 — COURBE + DÉRIVÉE ─────────────────────────────
function drawDerivee(){
  const fnKey=$('fn-derv').value, fn=FNS[fnKey];
  const cv=$('c-derv'),ctx=cv.getContext('2d');
  const W=cv.width,H=cv.height,ox=W/2,oy=H/2,sc=45;
  setupAxes(ctx,W,H,ox,oy,sc);
  plotFn(ctx,fn.f,W,H,ox,oy,sc,'#111',2.2);
  plotFn(ctx,fn.fp,W,H,ox,oy,sc,'#b8e000',2,true);

  // legend
  ctx.fillStyle='rgba(0,0,0,.8)'; ctx.fillRect(10,10,200,44);
  ctx.fillStyle='#111'; ctx.fillRect(14,16,18,2);
  ctx.fillStyle='white'; ctx.font='10px "JetBrains Mono"'; ctx.fillText(fn.label,38,20);
  ctx.fillStyle='#b8e000'; ctx.fillRect(14,32,18,2);
  ctx.fillStyle='white'; ctx.fillText(fn.flabel,38,36);
}
$('fn-derv').addEventListener('change',drawDerivee);
drawDerivee();

// ── 06 — VALEUR ABSOLUE ───────────────────────────────
(function(){
  const cv=$('c-abs'),ctx=cv.getContext('2d');
  const W=cv.width,H=cv.height,ox=W/2,oy=H/2,sc=50;
  setupAxes(ctx,W,H,ox,oy,sc);
  // |x|
  plotFn(ctx,x=>Math.abs(x),W,H,ox,oy,sc,'#111',2.5);
  // derivative (dashed, except at 0)
  ctx.strokeStyle='#e02020'; ctx.lineWidth=1.8; ctx.setLineDash([5,4]);
  ctx.beginPath();ctx.moveTo(0,oy+sc);ctx.lineTo(ox-2,oy+sc);ctx.stroke();
  ctx.beginPath();ctx.moveTo(ox+2,oy-sc);ctx.lineTo(W,oy-sc);ctx.stroke();
  ctx.setLineDash([]);
  // point at 0 — open circle
  ctx.strokeStyle='#e02020'; ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(ox,oy,5,0,2*Math.PI);ctx.stroke();
  // labels
  txt(ctx,'|x|',ox+8,oy-80,'#111',12,true);
  txt(ctx,"signe(x)",ox+40,oy-sc+4,'#e02020',11);
  txt(ctx,'angle en 0',ox+8,oy-12,'rgba(0,0,0,.4)',9);
})();

// ── 05 — OPÉRATIONS ───────────────────────────────────
function setOp(k){
  ['poly','prod','quot','comp'].forEach(id=>{
    $('op-'+id+'-div').style.display=id===k?'block':'none';
    $('op-'+id).classList.toggle('on',id===k);
  });
  updateOp();
}
function updateOp(){
  // Poly
  const a3=+$('op-a3').value,a2=+$('op-a2').value,a1=+$('op-a1').value,a0=+$('op-a0').value;
  $('op-a3-v').textContent=a3; $('op-a2-v').textContent=a2<0?'−'+Math.abs(a2):a2;
  $('op-a1-v').textContent=a1<0?'−'+Math.abs(a1):a1; $('op-a0-v').textContent=a0<0?'−'+Math.abs(a0):a0;
  const fmtT=(c,e)=>{if(c===0)return'';const s=Math.abs(c);const sgn=c<0?'−':'+';const t=e===0?`${s}`:e===1?`${s===1?'':s}x`:`${s===1?'':s}x${e===2?'²':'³'}`;return`${sgn}${t}`;};
  const terms=[a3?fmtT(a3,3):'',a2?fmtT(a2,2):'',a1?fmtT(a1,1):'',a0?fmtT(a0,0):''].filter(Boolean).join(' ').replace(/^\+/,'');
  const da3=3*a3, da2=2*a2, da1=a1;
  const dterms=[da3?fmtT(da3,2):'',da2?fmtT(da2,1):'',da1?fmtT(da1,0):''].filter(Boolean).join(' ').replace(/^\+/,'');
  $('poly-res').innerHTML=`
    <div class="res">f(x) = ${terms||'0'}</div>
    <div class="res blue">f'(x) = ${dterms||'0'}</div>`;
  // Prod
  const p=+$('op-p').value,q=+$('op-q').value;
  $('op-p-v').textContent=p; $('op-q-v').textContent=q;
  const pq=p+q;
  $('prod-res').innerHTML=`
    <div class="res">u = x^${p} → u' = ${p}x^${p-1}</div>
    <div class="res">v = x^${q} → v' = ${q}x^${q-1}</div>
    <div class="res blue">(uv)' = u'v+uv' = ${p}x^${p-1}·x^${q} + x^${p}·${q}x^${q-1} = ${p}x^${p+q-1}+${q}x^${p+q-1} = ${p+q}x^${pq-1}</div>
    <div class="res">Vérification : (x^${pq})' = ${pq}x^${pq-1} ✓</div>`;
  // Quotient
  const n=+$('op-n').value;
  $('op-n-v').textContent=n;
  $('quot-res').innerHTML=`
    <div class="res">v = x^${n} → v' = ${n}x^${n-1}</div>
    <div class="res blue">(1/x^${n})' = −v'/v² = −${n}x^${n-1}/x^${2*n} = −${n}/x^${n+1}</div>
    <div class="res">Ce qui correspond à (x^{−${n}})' = −${n}x^{−${n+1}} ✓</div>`;
  // Composition
  const cn=+$('op-cn').value,ca=+$('op-ca').value,cb=+$('op-cb').value;
  $('op-cn-v').textContent=cn; $('op-ca-v').textContent=ca<0?'−'+Math.abs(ca):ca; $('op-cb-v').textContent=cb<0?'−'+Math.abs(cb):cb;
  $('comp-res').innerHTML=`
    <div class="res">g(t) = t^${cn} → g'(t) = ${cn}t^${cn-1}</div>
    <div class="res">f(x) = g(${ca}x${cb>=0?'+'+cb:cb}) &nbsp;·&nbsp; f'(x) = ${ca}·g'(${ca}x${cb>=0?'+'+cb:cb})</div>
    <div class="res blue">f'(x) = ${ca}·${cn}·(${ca}x${cb>=0?'+'+cb:cb})^${cn-1} = ${ca*cn}(${ca}x${cb>=0?'+'+cb:cb})^${cn-1}</div>`;
  window.MathJax&&MathJax.typesetPromise();
}
['op-a3','op-a2','op-a1','op-a0','op-p','op-q','op-n','op-cn','op-ca','op-cb'].forEach(id=>$(id).addEventListener('input',updateOp));
updateOp();

// ── 08 — ALGORITHME ───────────────────────────────────
function runAlgo(){
  const fnKey=$('alg-fn').value, fn=FNS[fnKey];
  let a=+$('alg-a').value, h=+$('alg-h').value;
  $('alg-a-v').textContent=r2(a); $('alg-h-v').textContent=r2(h);
  if((fnKey==='inv'||fnKey==='sqrt')&&Math.abs(a)<.1) a=1;
  const fa=fn.f(a), exact=fn.fp(a);
  let rows='';
  for(let k=1;k<=8;k++){
    const xk=a+k*h, fxk=fn.f(xk);
    if(!isFinite(fxk)){rows+=`<tr><td>${k}</td><td>${r4(xk)}</td><td>−</td><td>−</td></tr>`;continue;}
    const tau=(fxk-fa)/(k*h);
    const err=Math.abs(tau-exact);
    rows+=`<tr><td>${k}</td><td>${r4(xk)}</td><td>${r4(tau)}</td><td>${r4(err)}</td></tr>`;
  }
  $('algo-res').innerHTML=`
    <p style="font-size:.9rem;color:var(--mid);font-style:italic">${fn.label} &nbsp;·&nbsp; a = ${r2(a)} &nbsp;·&nbsp; f'(a) = <strong>${r4(exact)}</strong></p>
    <table class="dtable">
      <thead><tr><th>k</th><th>a + k·h</th><th>Taux de variation</th><th>|Erreur|</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
}
['alg-a','alg-h'].forEach(id=>$(id).addEventListener('input',runAlgo));
$('alg-fn').addEventListener('change',runAlgo);
runAlgo();

// ── QCM ───────────────────────────────────────────────
const QCM=[
  {q:"Quelle est la dérivée de \\(f(x)=3x^2-5x+2\\) ?",
   opts:["\\(6x-5\\)","\\(3x-5\\)","\\(6x^2-5\\)","\\(x^2-5\\)"],ans:0,
   expl:"Par linéarité : (3x²)'=6x, (−5x)'=−5, (2)'=0. Donc f'(x)=6x−5."},
  {q:"Quel est le nombre dérivé de \\(f(x)=x^3\\) en \\(a=2\\) ?",
   opts:["\\(6\\)","\\(8\\)","\\(12\\)","\\(4\\)"],ans:2,
   expl:"f'(x)=3x², donc f'(2)=3×4=12."},
  {q:"Quelle est l'équation de la tangente à \\(f(x)=x^2\\) en \\(x=3\\) ?",
   opts:["\\(y=6x-9\\)","\\(y=6x+9\\)","\\(y=3x-9\\)","\\(y=6x-3\\)"],ans:0,
   expl:"f(3)=9, f'(3)=6. Tangente : y=9+6(x−3)=6x−9."},
  {q:"La fonction \\(f(x)=|x|\\) est-elle dérivable en 0 ?",
   opts:["Oui, f'(0)=0","Oui, f'(0)=1","Non, les limites gauche et droite diffèrent","Non, elle n'est pas continue"],ans:2,
   expl:"Limite à droite du taux : +1, à gauche : −1. Elles diffèrent donc f n'est pas dérivable en 0."},
  {q:"Quelle est la dérivée de \\(f(x)=\\frac{1}{x^3}\\) ?",
   opts:["\\(\\frac{-3}{x^4}\\)","\\(\\frac{3}{x^4}\\)","\\(\\frac{-1}{3x^2}\\)","\\(\\frac{-3}{x^2}\\)"],ans:0,
   expl:"f(x)=x^{−3}, donc f'(x)=−3x^{−4}=−3/x⁴."},
  {q:"Si \\(f(x)=u(x)\\cdot v(x)\\), quelle est la règle de dérivation du produit ?",
   opts:["\\(u'\\cdot v'\\)","\\(u'v + uv'\\)","\\(u'v - uv'\\)","\\(\\frac{u'}{v'}\\)"],ans:1,
   expl:"Règle du produit : (uv)'=u'v+uv'. À ne pas confondre avec le produit des dérivées."},
  {q:"Quelle est la dérivée de \\(f(x)=(3x-2)^4\\) ?",
   opts:["\\(12(3x-2)^3\\)","\\(4(3x-2)^3\\)","\\(3(3x-2)^3\\)","\\(12x^3\\)"],ans:0,
   expl:"Règle de la chaîne : f'(x)=a·g'(ax+b)=3×4×(3x−2)³=12(3x−2)³."},
  {q:"Le taux de variation de \\(f(x)=x^2\\) entre \\(x=1\\) et \\(x=1.5\\) est :",
   opts:["\\(2.5\\)","\\(1.25\\)","\\(2\\)","\\(3\\)"],ans:0,
   expl:"τ=(f(1.5)−f(1))/(1.5−1)=(2.25−1)/0.5=1.25/0.5=2.5."},
  {q:"En quel point la tangente à \\(f(x)=x^2\\) est-elle horizontale ?",
   opts:["\\(x=0\\)","\\(x=1\\)","\\(x=-1\\)","Il n'y en a pas"],ans:0,
   expl:"Tangente horizontale ⟺ f'(x)=0 ⟺ 2x=0 ⟺ x=0."},
  {q:"Quelle est la dérivée de \\(f(x)=\\frac{x^2+1}{x}\\) simplifiée ?",
   opts:["\\(1-\\frac{1}{x^2}\\)","\\(\\frac{2x-1}{x^2}\\)","\\(2\\)","\\(\\frac{x^2-1}{x^2}\\)"],ans:0,
   expl:"f(x)=x+1/x, donc f'(x)=1−1/x². On peut aussi appliquer la règle du quotient pour vérifier."},
];

let tSec=0,tRun=true,tIv=null;
// --- UTILITAIRES DE GÉNÉRATION ---
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randNonZero = (min, max) => {
    let r = 0;
    while(r === 0) r = rand(min, max);
    return r;
};

// Mélange un tableau (Fisher-Yates)
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function generateDynamicQuestion() {
    const types = ['power', 'poly', 'composite'];
    const type = types[rand(0, types.length - 1)];
    
    let qText, correctAns, explanation, distrayants;
    if (type === 'power') {
        // Cas f(x) = x^n avec n entre -10 et 10 (hors 0 et 1)
        let n = randNonZero(-10, 10);
        if(n === 1) n = 2; 

        qText = `Déterminer la dérivée de \\( f(x) = x^{${n}} \\)`;
        correctAns = `\\( f'(x) = ${n}x^{${n-1}} \\)`;
        distrayants = [
            `\\( f'(x) = x^{${n-1}} \\)`,
            `\\( f'(x) = ${n}x^{${n}} \\)`,
            `\\( f'(x) = ${n+1}x^{${n}} \\)`
        ];
        explanation = `On applique la formule \\( (x^n)' = nx^{n-1} \\). Ici \\( n = ${n} \\).`;

    } else if (type === 'poly') {
        // Polynôme de degré variable (2 à 5)
        const deg = rand(2, 4);

        if (deg === 2) {
            const a = randNonZero(-5, 5);
            const b = randNonZero(-5, 5);
            const c = randNonZero(-5, 5);
            qText = `Dériver \\( f(x) = ${a * a > 1 ? a : ''}x^{${deg}} ${b > 0 ? '+' : ''} ${b === -1 ? '-' : ''} ${b === 1 ? '' : b}x ${c > 0 ? '+' : ''} ${c}\\)`;
            correctAns = `\\( f'(x) = ${a * deg}x ${b > 0 ? '+' : ''} ${b} \\)`;
            distrayants = [
                `\\( f'(x) = ${a}x  ${b > 0 ? '+' : ''} ${b} \\)`,
                `\\( f'(x) = ${a * deg}x^{${deg}}  ${b > 0 ? '+' : ''}  ${b} \\)`,
                `\\( f'(x) = ${a * deg}x \\)`
            ];
            explanation = `On dérive terme à terme : 
            la dérivée de \\(${a}x^{${deg}}\\) est \\( ${a} \\times ${deg}x^{${deg-1}} \\) 
            et la dérivée de \\( ${b}x \\) est \\( ${b} \\)
            (la dérivée d'une constante vaut zéro).`;
        } else if (deg === 3) {
            const a = randNonZero(-5, 5);
            const b = randNonZero(-5, 5);
            const c = randNonZero(-5, 5);
            const d = randNonZero(-5, 5);
            qText = `Dériver \\( f(x) = ${a}x^{${deg}} ${b > 0 ? '+' : ''} ${b}x^{${deg-1}} ${c > 0 ? '+' : ''} ${c}x ${d > 0 ? '+' : ''} ${d}\\)`;
            correctAns = `\\( f'(x) = ${a * deg}x^{${deg-1}} ${b > 0 ? '+' : ''} ${b * (deg - 1)}x ${c > 0 ? '+' : ''} ${c}\\)`;
            distrayants = [
                `\\( f'(x) = ${a}x^{${deg-1}} ${b > 0 ? '+' : ''} ${b}x ${c > 0 ? '+' : ''} ${c}x \\)`,
                `\\( f'(x) = ${a * deg}x^{${deg}}  ${b > 0 ? '+' : ''} ${b}x^{${deg-1}} ${c > 0 ? '+' : ''} ${c}x \\)`,
                `\\( f'(x) = ${a * deg}x^{${deg-1}} \\)`
            ];
            explanation = `On dérive terme à terme : 
            la dérivée de \\( ${a}x^{${deg}} \\) est \\( ${a} \\times ${deg}x^{${deg-1}} \\), 
            la dérivée de \\( ${b}x^{${deg-1}} \\) est \\( ${b} \\times ${deg - 1}x \\)
            et la dérivée  \\( ${c}x \\) est \\( ${c} \\times ${deg - 2} \\)
            (la dérivée d'une constante vaut zéro).`;
        }
        else if (deg === 4) {
            const a = randNonZero(-5, 5);
            const b = randNonZero(-5, 5);
            const c = randNonZero(-5, 5);
            const d = randNonZero(-5, 5);
            const e = randNonZero(-5, 5);
            qText = `Dériver \\( f(x) = ${a}x^{${deg}} ${b > 0 ? '+' : ''} ${b}x^{${deg-1}} ${c > 0 ? '+' : ''} ${c}x^{${deg-2}} ${d > 0 ? '+' : ''} ${d}x ${e > 0 ? '+' : ''} ${e}\\)`;
            correctAns = `\\( f'(x) = ${a * deg}x^{${deg-1}} ${b > 0 ? '+' : ''} ${b * (deg - 1)}x^{${deg-2}} ${c > 0 ? '+' : ''} ${c * (deg - 2) }x ${d > 0 ? '+' : ''} ${d}\\)`;
            distrayants = [
                `\\( f'(x) = ${a}x^{${deg-1}} ${b > 0 ? '+' : ''} ${b}x^{${deg-2}} ${c > 0 ? '+' : ''} ${c}x \\)`,
                `\\( f'(x) = ${a * deg}x^{${deg}}  ${b > 0 ? '+' : ''} ${b}x^{${deg-1}} ${c > 0 ? '+' : ''} ${c}x^{${deg-2}}  ${d > 0 ? '+' : ''} ${d}x \\)`,
                `\\( f'(x) = ${a * deg}x^{${deg-1}} \\)`
            ];
            explanation = `On dérive terme à terme : 
            la dérivée de \\( ${a}x^{${deg}} \\) est \\( ${a} \\times ${deg}x^{${deg-1}} \\), 
            la dérivée de \\( ${b}x^{${deg-1}} \\) est \\( ${b} \\times ${deg - 1}x^{${deg-2}} \\)
            la dérivée  \\( ${c}x^{${deg-2}} \\) est \\( ${c} \\times ${deg - 2}x \\)
            et la dérivée  \\( ${d}x \\) est \\( ${d} \\times ${deg - 3} \\)
            (la dérivée d'une constante vaut zéro).`;
        }

    } else {
        // Composée g(ax+b) avec g = sqrt ou x^n
        const a = randNonZero(-5, 5);
        const b = randNonZero(-5, 5);
        const inner = `${a}x ${b > 0 ? '+' : ''} ${b}`;
        
        if (Math.random() > 0.5) {
            qText = `Dériver \\( f(x) = \\sqrt{${inner}} \\)`;
            correctAns = `\\( f'(x) = \\frac{${a}}{2\\sqrt{${inner}}} \\)`;
            distrayants = [
                `\\( f'(x) = \\frac{1}{2\\sqrt{${inner}}} \\)`,
                `\\( f'(x) = \\frac{${a}}{\\sqrt{${inner}}} \\)`,
                `\\( f'(x) = ${a}\\sqrt{${inner}} \\)`
            ];
            explanation = `Formule \\( (\\sqrt{u})' = \\frac{u'}{2\\sqrt{u}} \\) avec \\( u(x) = ${inner} \\) donc \\( u'(x) = ${a} \\).`;
        } else {
            const n = rand(2, 4);
            qText = `Dériver \\( f(x) = (${inner})^{${n}} \\)`;
            correctAns = `\\( f'(x) = ${n * a}(${inner})^{${n-1}} \\)`;
            distrayants = [
                `\\( f'(x) = ${n}(${inner})^{${n-1}} \\)`,
                `\\( f'(x) = ${a}(${inner})^{${n-1}} \\)`,
                `\\( f'(x) = ${n * a}(${inner})^{${n}} \\)`
            ];
            explanation = `Formule \\( (u^n)' = n u' u^{n-1} \\). Ici \\( u' = ${a} \\) et \\( n = ${n} \\).`;
        }
    }

    // --- MÉLANGE DES RÉPONSES ---
    const allOptions = [correctAns, ...distrayants];
    shuffleArray(allOptions);
    const newCorrectIndex = allOptions.indexOf(correctAns);

    return {
        q: qText,
        opts: allOptions,
        ans: newCorrectIndex,
        expl: explanation
    };
}

// Mise à jour de la fonction de lancement pour avoir 10 questions
function qShuffle() {
    qSt = {
        cur: 0,
        score: 0,
        answered: 0,
        did: false,
        qs: Array.from({ length: 10 }, () => generateDynamicQuestion())
    };
    if(window.tReset) tReset(); // Remise à zéro du timer si présent
    qRender();
}

function qRender(){
  const body=$('qcm-body');
  if(qSt.cur>=qSt.qs.length){
    body.innerHTML=`<p class="q-text" style="text-align:center;padding:18px">🎉 Terminé ! Score : <strong>${qSt.score}/${qSt.qs.length}</strong></p>`;
    clearInterval(tIv);return;
  }
  const q=qSt.qs[qSt.cur];qSt.did=false;
  $('q-score').textContent=`Score : ${qSt.score} / ${qSt.answered}`;
  body.innerHTML=`<div class="q-num">Question ${qSt.cur+1} / ${qSt.qs.length}</div>
    <p class="q-text">${q.q}</p>
    <div class="opts">${q.opts.map((o,i)=>`<button class="opt" id="opt${i}" onclick="qAns(${i})">${o}</button>`).join('')}</div>
    <div class="feedback" id="qfb"></div>`;
  window.MathJax&&MathJax.typesetPromise();
}
function qAns(i){
  if(qSt.did)return;qSt.did=true;qSt.answered++;
  const q=qSt.qs[qSt.cur],ok=i===q.ans;
  if(ok)qSt.score++;
  $('opt'+q.ans).classList.add('correct');
  if(!ok)$('opt'+i).classList.add('wrong');
  document.querySelectorAll('.opt').forEach(b=>b.classList.add('locked'));
  $('qfb').textContent=(ok?'✓ Correct ! ':'✗ Incorrect. ')+q.expl;
  $('q-score').textContent=`Score : ${qSt.score} / ${qSt.answered}`;
  window.MathJax&&MathJax.typesetPromise();
}
function qNext(){qSt.cur++;qRender();}
function tDisp(){const m=String(Math.floor(tSec/60)).padStart(2,'0'),s=String(tSec%60).padStart(2,'0');$('qcm-timer').textContent=`${m}:${s}`;}
function tPause(){tRun=!tRun;$('t-btn').textContent=tRun?'⏸ Pause':'▶ Go';}
function tReset(){tSec=0;tDisp();}
function tShowTgl(){$('qcm-timer').classList.toggle('hidden',!$('t-show').checked);}
qShuffle();

// ── FADE IN ───────────────────────────────────────────
const obs=new IntersectionObserver(e=>e.forEach(el=>{if(el.isIntersecting)el.target.classList.add('vis');}),{threshold:.07});
document.querySelectorAll('.fi').forEach(el=>obs.observe(el));

const MASTER_HASH = "6ffef58fe2dcd8043eba7cb97936743ef6b103394b906f20cc867fec9f1164a1"; // MATH2026

async function hashString(str) {
    const msgBuffer = new TextEncoder().encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2,'0')).join('');
}

async function checkPassword() {
    const input = document.getElementById('password-input').value;
    const hash = await hashString(input);
    if (hash === MASTER_HASH) {
        document.getElementById('lock-screen').style.display = 'none';
        localStorage.setItem('app_derivation_unlocked', 'true');
    } else {
        document.getElementById('error-message').style.display = 'block';
    }
}

// Persistance du déverrouillage
window.onload = () => {
    if(localStorage.getItem('app_derivation_unlocked') === 'true') {
        document.getElementById('lock-screen').style.display = 'none';
    }
};


// --- RÉPARATION DU CHRONO ---
tSec = 0;
tRun = true;
let tInt = null;

function tTick() {
    if (tRun) {
        tSec++;
        tDisp();
    }
}

function tDisp() {
    const m = String(Math.floor(tSec / 60)).padStart(2, '0');
    const s = String(tSec % 60).padStart(2, '0');
    const el = $('qcm-timer');
    if (el) el.textContent = `${m}:${s}`;
}
// Initialisation propre
window.addEventListener('DOMContentLoaded', () => {
    // ... tes autres inits ...
    
    if (tInt) clearInterval(tInt);
    tInt = setInterval(tTick, 1000);
    
    // S'assurer que le timer est affiché dès le départ
    tDisp();
});