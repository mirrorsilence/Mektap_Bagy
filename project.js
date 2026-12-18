'use strict';
/* Project learning tools augment the original garden editor; all data remains local. */
document.querySelectorAll('[data-lesson-mode]').forEach(btn=>btn.addEventListener('click',()=>{
 const mode=btn.dataset.lessonMode;
 document.querySelectorAll('[data-lesson-mode]').forEach(el=>el.setAttribute('aria-pressed',String(el===btn)));
 document.getElementById('flow3').hidden=mode!=='3';document.getElementById('flow2').hidden=mode!=='2';
}));

const sheetRegions={
 building:{title:'Мектеп ғимараты',box:[30,31,29.5,29.5],description:'Қалың қара контур — мектеп ғимараты. Ішкі және сыртқы ашық алаңдарды ғимараттан ажырат.',task:'Демалыс орнын таңдағанда ғимаратқа және кіреберіске неге назар аударамыз?'},
 sport:{title:'Спорт алаңы',box:[18.4,46.4,9.2,14.8],description:'Сол жақтағы тік төртбұрыштар — спорт алаңдарының контурлары. Бұл аймақтың өз міндеті бар.',task:'Демалыс бақшасын спорт аймағының жұмысын бұзбай қалай орналастыруға болады?'},
 north:{title:'Бағытты анықтау',box:[4.7,4.1,4.5,6.5],description:'Жоғарғы сол жақта бағдарлау белгісі бар. Сызбаны сол белгі бойынша оқып, күн бағытын өз бақылауыңмен салыстыр.',task:'Күн мен көлеңкені қай екі нүктеде және қай уақытта салыстырар едің?'},
 bounds:{title:'Аумақ шекарасы',box:[34,8.5,35,17],description:'Қызыл сызық пен учаске шекарасы шартты белгілерде бөлек көрсетілген. Оларды шатастырмай, қолданыстағы мектеп аумағының шектерін тап.',task:'Жаңа бақ жобасында қай шекараны сақтап, қай аймақты бос қалдыру керегін түсіндір.'},
 routes:{title:'Қозғалыс пен өту жолдары',box:[9,35,27,34],description:'Ғимарат пен спорт алаңы айналасындағы жолдарды қара. Қозғалыс бағытын анықтап, бақ кіреберісін өткізу жолымен үйлестір.',task:'Өтуге кедергі жасайтын бір нүктені белгіле. Бос енді қалай өлшейсің?'},
 legend:{title:'Шартты белгілер және масштаб',box:[77,68,21,29],description:'Оң жақ төменде сызық белгілері мен сызба штампы көрінеді. Жоспардың баспа масштабы 1:500: қағазда 1 см — жерде 5 м. Экрандағы пиксельден нақты өлшем шығарма.',task:'1:500 масштабпен 12 × 8 м оқу алаңы қағазда 2,4 × 1,6 см болады. Өз макетіңе ірі, қолайлы масштаб таңда.'}
};
let sheetKey='building',sheetScale=1;
const sheetScroll=document.getElementById('sheetScroll'),sheetFrame=document.getElementById('sheetFrame'),sheetFocus=document.getElementById('sheetFocus');
function setSheetZoom(scale,focusRegion=true){
 sheetScale=Math.min(3,Math.max(1,scale));sheetFrame.style.width=(sheetScale*100)+'%';
 document.getElementById('sheetZoom').textContent=Math.round(sheetScale*100)+'%';
 document.getElementById('sheetIn').disabled=sheetScale>=3;document.getElementById('sheetOut').disabled=sheetScale<=1;
 if(focusRegion){const [x,y,w,h]=sheetRegions[sheetKey].box;requestAnimationFrame(()=>sheetScroll.scrollTo({left:sheetFrame.clientWidth*(x+w/2)/100-sheetScroll.clientWidth/2,top:sheetFrame.clientHeight*(y+h/2)/100-sheetScroll.clientHeight/2,behavior:'auto'}));}
}
function selectSheet(key,zoom=false){
 sheetKey=key;const data=sheetRegions[key];document.querySelectorAll('[data-sheet]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sheet===key)));
 const [x,y,w,h]=data.box;Object.assign(sheetFocus.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
 document.getElementById('sheetInfo').innerHTML='<h3>'+data.title+'</h3><p class="sheetInfoText">'+data.description+'</p><p><b>Тапсырма:</b> '+data.task+'</p>';
 if(zoom)setSheetZoom(Math.max(2,sheetScale));else if(sheetScale>1)setSheetZoom(sheetScale);
}
document.querySelectorAll('[data-sheet]').forEach(btn=>btn.addEventListener('click',()=>selectSheet(btn.dataset.sheet,true)));
document.getElementById('sheetIn').onclick=()=>setSheetZoom(sheetScale+.5);
document.getElementById('sheetOut').onclick=()=>setSheetZoom(sheetScale-.5);
document.getElementById('sheetReset').onclick=()=>{setSheetZoom(1,false);sheetScroll.scrollTo(0,0)};
selectSheet('building');setSheetZoom(1,false);

const mapNotes={
 all:['Жобалау сұрағы','Қай аумақты зерттеп, демалыс орнына ұсынуға болады? Мектеп пен спорт алаңына баратын жолды бөгемеу керек.'],
 building:['Мектеп ғимараты','Қою жасыл контур — ғимарат. Кіретін және шығатын жолдар бос қалуы тиіс.'],
 sport:['Спорт алаңы','Қоңыр түспен белгіленген спорт аймағын басқа мақсатқа пайдаланба.'],
 open:['Ашық алаңдар','Жасыл аймақтар — сызбадағы ашық кеңістіктердің шартты белгіленуі. Олардың бос екенін және нақты қолданылуын тексер.'],
 routes:['Өту жолдары','Сұр жолдар ғимарат пен спорт аймағына қозғалысты көрсетеді. Жолдың нақты бос енін өлше.'],
 bounds:['Шекаралар','Көк үзік контур — учаскенің шамамен алынған шекарасы. Қызыл сызық бөлек көрсетілген. Нақты шектерді түпнұсқадан тексер.']
};
document.querySelectorAll('[data-map-filter]').forEach(b=>b.addEventListener('click',()=>{
 const layer=b.dataset.mapFilter;
 document.querySelectorAll('[data-map-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 document.querySelectorAll('[data-map-layer]').forEach(x=>x.classList.toggle('dim',layer!=='all'&&x.dataset.mapLayer!==layer));
 const [title,copy]=mapNotes[layer];document.getElementById('mapExplain').innerHTML='<h3>'+title+'</h3><p>'+copy+'</p>';
}));
function revealTools(){
 const hash=location.hash;
 if(hash==='#import')document.querySelector('#import details').open=true;
 if(hash==='#rational')document.getElementById('advancedMath').open=true;
}
window.addEventListener('hashchange',revealTools);revealTools();
document.querySelectorAll('[data-open-import]').forEach(x=>x.addEventListener('click',()=>document.querySelector('#import details').open=true));
/* The same north-up A/B data is used by the main canvas and these evidence maps. */
const stemVisual=document.getElementById('stemVisual');
let serial=0;
const svgPlan=(model,types,overlay='')=>{
 const uid='ev'+(++serial)+'-';
 const markup=planMarkup(model,types,'',true).replace(/id="p-/g,'id="'+uid).replace(/url\(#p-/g,'url(#'+uid);
 return '<svg viewBox="-.35 -.8 '+(model.width+.7)+' '+(model.depth+1.5)+'" role="img" aria-label="'+safe(model.name)+' · 2D сызба">'+markup+overlay+'</svg>';
};
const tag=(x,y,label,fill='#15382b')=>'<g><rect x="'+(x-.09)+'" y="'+(y-.32)+'" width="'+(label.length*.12+.18)+'" height=".43" rx=".08" fill="'+fill+'"/><text x="'+x+'" y="'+y+'" fill="white" font-size=".24" font-weight="bold">'+label+'</text></g>';
function axonSketch(model,chosen){
 const p=(x,y,z)=>[150+(x-y)*10.1,73+(x+y)*4.65-z*21];
 const poly=(coords,c,stroke='#486557')=>'<polygon points="'+coords.map(v=>p(...v).join(',')).join(' ')+'" fill="'+c+'" stroke="'+stroke+'" stroke-width=".8"/>';
 const box=(o,h,fill,edge)=>{const {x,y,w,d}=o, a=[x,y,0],b=[x+w,y,0],c=[x+w,y+d,0],e=[x,y+d,0],A=[x,y,h],B0=[x+w,y,h],C=[x+w,y+d,h],E=[x,y+d,h];return poly([b,c,C,B0],edge)+poly([c,e,E,C],edge)+poly([A,B0,C,E],fill)};
 let m=poly([[0,0,0],[model.width,0,0],[model.width,model.depth,0],[0,model.depth,0]],'#d8e7bd');
 for(const o of model.objects.filter(o=>['path','deck'].includes(o.type)))m+=box(o,.035,kinds[o.type].fill,kinds[o.type].edge);
 for(const o of model.objects.filter(o=>!['path','deck'].includes(o.type)).sort((a,b)=>(a.x+a.y)-(b.x+b.y))){const high={bench:.45,tree:1.65,bed:.24,water:.85}[o.type];m+=box(o,high,o.id===chosen?'#eeb36e':kinds[o.type].fill,o.id===chosen?'#99551c':kinds[o.type].edge)}
 return '<svg viewBox="40 35 240 152" role="img" aria-label="Сол координаталардан жасалған аксонометриялық схема">'+m+'</svg>';
}
function showEvidence(key){
 const headers={
  S:['S · ҒЫЛЫМ','Жарық пен судың әсері','Ашық аймақты гүлзарға, көлеңкелі аймақты демалысқа қолдану — тексерілетін болжам.'],
  T:['T · ТЕХНОЛОГИЯ','Бір сызба, екі көрініс','Бір нысанның координатасы мен өлшемі 2D және аксонометрияда өзгермейді.'],
  E:['E · ИНЖЕНЕРИЯ','Сынақтан өтпеген жобаны жақсарт','Орындықтың орнын ауыстыру арқылы жолдағы нақты кедергіні жоямыз.'],
  M:['M · МАТЕМАТИКА','Сол 20 м жиекпен көбірек аудан','Екі гүлзардың өлшемін өзгертіп, нәтижені шарт пен туынды арқылы түсіндір.']
 };
 const [k,title,sub]=headers[key];
 let body='';
 if(key==='S'){
 const band='<rect x="0" y="0" width="12" height="3.1" fill="#557cba" opacity=".13"/><rect x="0" y="4.95" width="12" height="3.05" fill="#ffd05b" opacity=".20"/>'+tag(.55,2.85,'КӨЛЕҢКЕ','#476b8c')+tag(.55,7.75,'КҮН','#a26a1b');
 body='<div class="visCard"><h4>Жарық картасы · B</h4>'+svgPlan(B,['tree','water','bed'],band)+'<p class="smallNote">Карта — шартты сценарий, нақты көлеңке симуляциясы емес.</p><div class="lightRows"><span class="head">Аймақ</span><span class="head">09:00</span><span class="head">12:00</span><span class="head">15:00</span><span>Оңтүстік</span><span class="half">Жартылай</span><span class="sun">Күн</span><span class="sun">Күн</span><span>Солтүстік</span><span class="shade">Көлеңке</span><span class="half">Жартылай</span><span class="shade">Көлеңке</span></div></div><div class="visCard"><h4>Су балансы · екі гүлзар (12,5 м²)</h4><p class="smallNote">Оқу шарты: өсімдікке 8 мм су керек. Тиімді жауын мөлшерін өзгертіп көр.</p><div class="visMetric"><strong id="waterValue">62,5 л</strong><span>қосымша су</span></div><div style="background:#e6eddf;border-radius:10px;overflow:hidden;height:26px;display:flex" aria-hidden="true"><div id="rainBar" style="width:37.5%;background:#8ab4d2"></div><div id="irrigationBar" style="width:62.5%;background:#39866a"></div></div><div style="display:flex;justify-content:space-between;font-size:.78rem;margin:5px 0 18px"><span>Жауын</span><span>Суару</span></div><label for="rain">Тиімді жауын: <output id="rainText">3 мм</output></label><input id="rain" type="range" min="0" max="8" value="3" step=".5"><p class="coordinateBox" id="waterFormula">(8 − 3) × 12,5 = 62,5 л</p><p class="smallNote">1 мм × 1 м² = 1 л. Бұл дайын суару нормасы емес; нақты топырақ пен өсімдікке қарай тексеріледі.</p></div>';
 }else if(key==='T'){
 const obj=B.objects.find(o=>o.id==='bed1');
 const overlay='<rect x="'+obj.x+'" y="'+obj.y+'" width="'+obj.w+'" height="'+obj.d+'" fill="none" stroke="#b45f1d" stroke-width=".13"/>'+tag(obj.x,obj.y-.15,'ГҮЛЗАР');
 body='<div class="visCard"><h4>2D жоспар · координаталар</h4>'+svgPlan(B,['bed'],overlay)+'<p class="coordinateBox">x = '+format(obj.x,2)+' м · y = '+format(obj.y,2)+' м<br>ені = '+format(obj.w,1)+' м · ұзындығы = '+format(obj.d,1)+' м</p></div><div class="visCard"><h4>3D аксонометриялық схема</h4>'+axonSketch(B,'bed1')+'<p class="coordinateBox">x, y, w, d — сол күйінде. Биіктік — 3D көріністегі қосымша өлшем.</p><button class="button" id="techOpen" type="button">Демо сызбаны редакторда ашу ↗</button><p class="smallNote">Сызбаны өңде, нысанды жылжыт және 3D-да нәтижесін салыстыр.</p></div>';
 }else if(key==='E'){
 const route=A.objects.find(o=>o.id==='route'),benchA=A.objects.find(o=>o.id==='bench1'),benchB=B.objects.find(o=>o.id==='bench1');
 const marker=(o)=>'<rect x="'+o.x+'" y="'+o.y+'" width="'+o.w+'" height="'+o.d+'" fill="none" stroke="#b55728" stroke-width=".12"/>';
 body='<div class="visCard"><h4>A · бастапқы орындық</h4>'+svgPlan(A,['path','bench'],marker(benchA))+'<div class="clearance"><span class="blocked" style="width:38.89%">0,7</span><span class="open" style="width:61.11%">1,1 м</span></div><div class="visMetric"><strong>1,1 м</strong><span class="failText">1,5 м талабынан аз</span></div><p class="smallNote">Бос ені = 1,8 − 0,7 м.</p></div><div class="visCard"><h4>B · орындық демалыс алаңында</h4>'+svgPlan(B,['path','bench','deck'],marker(benchB))+'<div class="clearance"><span class="open" style="width:100%">1,8 м · жол толық ашық</span></div><div class="visMetric"><strong>1,8 м</strong><span class="passText">Топ критерийінен өтеді</span></div><p class="smallNote">Ескерту: 1,5 м — оқу жобасының критерийі, құрылыс нормасы емес.</p></div>';
 }else{
 body='<div class="visCard"><h4>Өлшем өзгергенде гүлзарлар</h4><div id="mathPlan"></div><label for="mathWidth">Ені x: <output id="mathX">3,2 м</output></label><input type="range" id="mathWidth" min="1.8" max="3.2" value="3.2" step=".01"><p class="coordinateBox" id="mathDims"></p></div><div class="visCard"><h4>Аудан функциясы</h4><div id="mathGraph"></div><div class="visMetric"><strong id="mathArea">11,52 м²</strong><span>екі гүлзар</span></div><p class="coordinateBox">S(x) = 2x(5 − x)<br>S′(x) = 10 − 4x · максимум x = 2,5 м</p><button class="button" type="button" id="mathBest">Максимумды көрсет</button> <a href="#rational" class="button">Минимумды зерттеу ↓</a></div>';
 }
 stemVisual.innerHTML='<p class="stemKicker">'+k+'</p><h3>'+title+'</h3><p class="stemSub">'+sub+'</p><div class="visualGrid">'+body+'</div><p class="visualHint"><b>Топтық әрекет:</b> '+({S:'Өз аулаңда бақылау нүктелерін таңдап, өлшенген және болжамды деректі ажырат.',T:'Бір нысанды 2D және 3D көріністе салыстырып, масштабты түсіндір.',E:'Өз макетіңнен кедергіні тауып, өзгерістен бұрын және кейін өлше.',M:'Шектеуіңді теңдеуге айналдыр, оңтайлы өлшемді туындымен дәлелде.'}[key])+'</p>';
 if(key==='S'){
  const rain=document.getElementById('rain');rain.oninput=()=>{const r=Number(rain.value),v=(8-r)*12.5;document.getElementById('rainText').textContent=format(r,1)+' мм';document.getElementById('waterValue').textContent=format(v,1)+' л';document.getElementById('waterFormula').textContent='(8 − '+format(r,1)+') × 12,5 = '+format(v,1)+' л';document.getElementById('rainBar').style.width=(r/8*100)+'%';document.getElementById('irrigationBar').style.width=((8-r)/8*100)+'%'};
 }else if(key==='T'){
  document.getElementById('techOpen').onclick=async()=>{document.querySelector('#import details').open=true;await importFile(new File([JSON.stringify(demo)],'Mektep_Bagy_Demo.json',{type:'application/json'}));gotoView('plan')};
 }else if(key==='M'){
  const slider=document.getElementById('mathWidth');
  const draw=()=>{const x=Number(slider.value),y=5-x,area=2*x*y;const basePlan={...B,objects:B.objects.map(o=>o.type==='bed'?{...o,x:o.id==='bed1'?1.05:7.75,y:8-.45-y,w:x,d:y}:o)};
   document.getElementById('mathPlan').innerHTML=svgPlan(basePlan,['bed']);
   document.getElementById('mathX').textContent=format(x)+' м';document.getElementById('mathDims').textContent='y = '+format(y)+' м · жиек = 20 м';document.getElementById('mathArea').textContent=format(area)+' м²';
   const fx=t=>44+(t-1.8)/1.4*250,fy=t=>126-(t-11.3)/1.35*98;const pts=Array.from({length:61},(_,i)=>{const t=1.8+1.4*i/60;return fx(t)+','+fy(2*t*(5-t))}).join(' ');
   document.getElementById('mathGraph').innerHTML='<svg viewBox="0 0 320 155" role="img" aria-label="Гүлзар ауданының параболасы"><path d="M44 15V126H300" fill="none" stroke="#607a63"/><path d="M44 '+fy(12.5)+'H300 M44 '+fy(11.52)+'H300" stroke="#a5b7a5" stroke-dasharray="3 4"/><text x="4" y="'+(fy(12.5)+4)+'" font-size="11">12,5</text><text x="4" y="'+(fy(11.52)+4)+'" font-size="11">11,52</text><text x="5" y="12" font-size="11">S, м²</text><text x="44" y="143" font-size="11">1,8</text><text x="'+(fx(2.5)-8)+'" y="143" font-size="11">2,5</text><text x="279" y="143" font-size="11">3,2</text><text x="305" y="143" font-size="11">x</text><path d="M'+fx(2.5)+' '+fy(12.5)+'V126" stroke="#a45418" stroke-dasharray="3 3"/><polyline points="'+pts+'" stroke="#236951" fill="none" stroke-width="3"/><circle cx="'+fx(x)+'" cy="'+fy(area)+'" r="5.5" fill="#a45418" stroke="#fff" stroke-width="1.5"/></svg>';
  };slider.oninput=draw;stemVisual.querySelector('a[href="#rational"]')?.addEventListener('click',()=>{document.getElementById('advancedMath').open=true;setOpt('min')});document.getElementById('mathBest').onclick=()=>{slider.value='2.5';draw()};draw();
 }
}
document.querySelectorAll('[data-stem]').forEach(btn=>btn.addEventListener('click',()=>showEvidence(btn.dataset.stem)));
showEvidence('S');
const reviewForm=document.getElementById('reviewForm'),reviewStatus=document.getElementById('reviewStatus');
const reviewFields=['team','pros','cons','fix','reflection'];
const reviewData=()=>Object.fromEntries(reviewFields.map(k=>[k,reviewForm.elements[k].value]));
try{const old=JSON.parse(localStorage.getItem('mektep-bagy-review-v1')||'null');if(old)reviewFields.forEach(k=>{reviewForm.elements[k].value=typeof old[k]==='string'?old[k]:''})}catch{}
document.getElementById('reviewSave').onclick=()=>{try{localStorage.setItem('mektep-bagy-review-v1',JSON.stringify(reviewData()));reviewStatus.textContent='Осы браузерде сақталды.'}catch{reviewStatus.textContent='Браузерде сақтау мүмкін болмады. Мәтінді жүктеп алыңыз.'}};
document.getElementById('reviewExport').onclick=()=>{const d=reviewData();download('МЕКТЕП БАҒЫ · ТАЛДАУ ПАРАҒЫ\n\nТоп: '+d.team+'\n\nАртықшылықтар:\n'+d.pros+'\n\nКемшіліктер:\n'+d.cons+'\n\nТүзету:\n'+d.fix+'\n\nЖеке рефлексия:\n'+d.reflection,'Mektep_Bagy_Taldau.txt','text/plain;charset=utf-8');reviewStatus.textContent='Мәтіндік файл жүктеуге дайындалды.'};
