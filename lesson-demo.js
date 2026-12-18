'use strict';
/* All amounts are hypothetical classroom inputs. No network or storage. */
(()=>{
const el=id=>document.getElementById(id), number=x=>Number(x)||0, fmt=(n,d=2)=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:d}).format(n), money=n=>fmt(n,0)+' ₸';
const rows=[
 ['path','Жаяу жол, м²',27.04,8500],['deck','Демалыс алаңы, м²',15.695,16000],['bed','Гүлзар, м²',12.5,4500],
 ['edge','Гүлзар жиегі, м',20,2000],['lawn','Көгал, м²',40.765,2500],['bench','Орындық, дана',2,55000],
 ['tree','Ағаш, дана',3,18000],['tank','Су жинағыш, дана',1,25000],['work','Монтаж және жеткізу, қызмет',1,120000]
];
el('costRows').innerHTML=rows.map(([key,name,qty,rate])=>'<tr><th scope="row">'+name+'</th><td><input id="qty-'+key+'" aria-label="'+name+' саны" type="number" min="0" max="100000" step="any" value="'+qty+'" '+(key==='lawn'?'readonly':'')+'></td><td><input id="rate-'+key+'" aria-label="'+name+' бағасы" type="number" min="0" step="1" value="'+rate+'"></td><td id="sum-'+key+'"></td></tr>').join('');
const val=id=>Math.max(0,number(el(id).value));
function compute(){
 const path=val('qty-path'),bed=val('qty-bed');el('pathHeadline').textContent=fmt(path)+' м²';el('pathHeadlineNote').textContent=Math.abs(path-27.04)<.00001?'1,8 × 8 + 9,7 × 1,6 − 1,8 × 1,6':'Өз сызбаңнан есептелген аудан';el('bedHeadline').textContent=fmt(bed)+' м²';el('bedHeadlineNote').textContent=bed===12.5&&val('qty-edge')===20?'2 × 2,5² · жиек 20 м':bed===11.52&&val('qty-edge')===20?'2 × 3,2 × 1,8 · жиек 20 м':'Жиек: '+fmt(val('qty-edge'))+' м';
 const used=path+val('qty-deck')+bed,lawn=Math.max(0,96-used);
 el('qty-lawn').value=Number(lawn.toFixed(3));el('areaCheck').textContent=used>96?'Ескерту: аумақ '+fmt(used-96)+' м² артық!':'96 м² − '+fmt(used,3)+' м² = '+fmt(lawn,3)+' м² шартты бос көгал (шағын нысандар ескерілмеген).';el('areaCheck').classList.toggle('failText',used>96);
 let build=0;
 for(const [key] of rows){const sum=val('qty-'+key)*val('rate-'+key);build+=sum;el('sum-'+key).textContent=fmt(sum,0)}
 const mm=val('irrigationMm'),freq=val('irrigationFreq'),weeks=val('irrigationWeeks'),area=val('qty-bed'),trees=val('qty-tree');
 const irrigated=area+val("qty-lawn"),volume=mm*irrigated*freq*weeks/1000,water=volume*val('waterRate');
 const expenses=[['Су',water],['Гүлзар күтімі',area*val('bedCare')],['Көгал күтімі',val('qty-lawn')*val('lawnCare')],['Ағаш күтімі',trees*val('treeCare')],['Еңбек',val('laborHours')*val('laborRate')],['Жөндеу',val('repairCost')]];
 const annual=expenses.reduce((a,b)=>a+b[1],0),total=build+3*annual;
 el('waterEquation').textContent=fmt(mm)+' мм × '+'('+fmt(area,3)+' + '+fmt(val('qty-lawn'),3)+') м² × '+fmt(freq)+' × '+fmt(weeks)+' / 1000 = '+fmt(volume,3)+' м³/жыл';
 el('annualBreakdown').innerHTML=expenses.map(([name,cost])=>'<div><span>'+name+'</span><b>'+money(cost)+'</b></div>').join('');
 el('buildTotal').textContent=money(build);el('annualTotal').textContent=money(annual);el('threeYearTotal').textContent=money(total);
 el('lifeBuild').style.width=(total?100*build/total:0)+'%';el('lifeCare').style.width=(total?300*annual/total:0)+'%';
}
el('resources').addEventListener('input',compute);
document.querySelectorAll('[data-cost-model]').forEach(btn=>btn.addEventListener('click',()=>{
 document.querySelectorAll('[data-cost-model]').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
 const isA=btn.dataset.costModel==='A';for(const [key,,qty] of rows){el('qty-'+key).value=key==='bed'&&isA?11.52:qty}
 compute();
}));
compute();
const stages=[['problem','Мәселе'],['lessons','Сабақ жоспары'],['simplified','Жобалау'],['joba','Макет үлгісі'],['stem','STEM тәжірибесі'],['resources','Ресурс және құн'],['review','Қорғау']];
const main=el('top'),bar=el('guideBar'),sections=[...main.children];let active=false,index=0;
el('guideProgress').innerHTML=stages.map(([id,label],i)=>'<button type="button" data-guide-index="'+i+'" aria-label="'+label+'" title="'+label+'"></button>').join('');
function setStage(i,focus=false){
 if(!active)return;
 const previous=index;index=Math.max(0,Math.min(i,stages.length-1));
 const target=el(stages[index][0]);sections.forEach(x=>x.classList.toggle('guideCurrent',x===target));target.classList.remove('guideForward','guideBackward');
 void target.offsetWidth;target.classList.add(index<previous?'guideBackward':'guideForward');
 el('guideLabel').textContent=stages[index][1];el('guideCount').textContent=(index+1)+' / '+stages.length;
 el('guidePrev').disabled=index===0;el('guideNext').textContent=index===stages.length-1?'Аяқтау ✓':'Келесі →';
 document.querySelectorAll('[data-guide-index]').forEach((b,j)=>{b.classList.toggle('done',j<index);b.setAttribute('aria-current',j===index?'step':'false')});
 window.scrollTo({top:0,behavior:'instant'});if(focus){const heading=target.querySelector('h1,h2');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}}
}
function start(i=0){active=true;document.body.classList.add('guidedMode');bar.hidden=false;el('presentOpen').setAttribute('aria-pressed','true');setStage(i,true)}
function stop(scrollBack=true){if(!active)return;active=false;document.body.classList.remove('guidedMode');bar.hidden=true;el('presentOpen').setAttribute('aria-pressed','false');sections.forEach(x=>x.classList.remove('guideCurrent','guideForward','guideBackward'));if(scrollBack)el(stages[index][0]).scrollIntoView({behavior:'smooth'});}
el('startDemo').onclick=()=>start(1);el('presentOpen').onclick=()=>active?stop():start(0);el('guideExit').onclick=()=>stop();el('guidePrev').onclick=()=>setStage(index-1,true);
el('guideNext').onclick=()=>index===stages.length-1?stop():setStage(index+1,true);
document.querySelectorAll('[data-guide-index]').forEach(b=>b.onclick=()=>setStage(Number(b.dataset.guideIndex),true));
document.addEventListener('click',e=>{
 if(!active)return;
 if(e.target.closest('#techOpen')){setStage(3);return;}
 const link=e.target.closest('a[href^="#"]');if(!link)return;
 const hash=link.getAttribute('href').slice(1),n=hash==='top'?0:stages.findIndex(([id])=>id===hash);
 if(n>=0){e.preventDefault();setStage(n,true)}else{stop(false)}
},true);
el('stemJump').addEventListener('click',()=>{if(active)setStage(3)},true);
document.addEventListener('keydown',e=>{
 if(!active)return;
 if(e.key==='Escape'){if(document.querySelector('.work.expanded'))return;e.preventDefault();stop();return}
 if(e.defaultPrevented||e.target.closest('input, textarea, select, button, a, summary, #scene, [contenteditable]'))return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();setStage(index+(e.key==='ArrowRight'?1:-1),true)}
},true);
})();
