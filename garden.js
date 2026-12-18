'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const kinds={
 path:{label:'Тас төсем',fill:'#e7cf9e',edge:'#a27c4e',size:[1.5,.8]},
 deck:{label:'Демалыс алаңы',fill:'#d4a16c',edge:'#93613e',size:[1.6,1.1]},
 bed:{label:'Гүлзар',fill:'#b97077',edge:'#703c55',size:[1.4,1]},
 bench:{label:'Орындық',fill:'#a25832',edge:'#633820',size:[1.35,.7]},
 tree:{label:'Ағаш',fill:'#438276',edge:'#205a50',size:[.9,.9]},
 water:{label:'Су жинағыш',fill:'#568cba',edge:'#2d628e',size:[.52,.52]}
};
const mk=(id,type,x,y,w,d)=>({id,type,x,y,w,d});
const base=[mk('route','path',5.1,0,1.8,8),mk('walk','path',1.15,3.2,9.7,1.6),mk('deckL','deck',1,5.1,3.65,2.15),mk('deckR','deck',7.35,5.1,3.65,2.15),mk('bench2','bench',8.35,6.15,1.55,.7),mk('tree1','tree',.25,5.85,.85,.85),mk('tree2','tree',11,5.65,.83,.83),mk('tree3','tree',10.8,1.75,.82,.82),mk('water1','water',.25,7.25,.56,.56)];
const A={name:'A · Алғашқы жоба',width:12,depth:8,objects:base.concat([mk('bench1','bench',5.1,5.25,.7,1.5),mk('bed1','bed',1.05,.45,3.2,1.8),mk('bed2','bed',7.75,.45,3.2,1.8)])};
const B={name:'B · Түзетілген жоба',width:12,depth:8,objects:base.concat([mk('bench1','bench',2.05,6.15,1.5,.7),mk('bed1','bed',1.4,.45,2.5,2.5),mk('bed2','bed',7.95,.45,2.5,2.5)])};
const demo={name:'«Жасыл үзіліс» · импорт үлгісі',width:12,depth:8,objects:[mk('main','path',.8,3.25,10.4,1.5),mk('spur','path',5.25,0,1.5,8),mk('deck','deck',7.4,4.9,3.5,2.4),mk('bench','bench',8.5,6.15,1.6,.7),mk('tree1','tree',1,5.9,1,1),mk('tree2','tree',10.2,5.75,.9,.9),mk('tree3','tree',1.5,.65,1,1),mk('bed1','bed',2.05,5.15,2.2,2),mk('bed2','bed',7.6,.65,2.8,2.1),mk('water','water',10.6,.62,.55,.55)]};
const STEM={
 S:{title:'Оңтүстіктегі гүлзар мен су жинағыш',ask:'Қай жерде күн көп түседі? Қай жерде демалуға көлеңке қажет?',evidence:'Оқу сценарийі: оңтүстік жағы ашық, солтүстігіндегі демалыс алаңы ағашқа жақын. Нақты аулада таңертең, түсте және түстен кейін көлеңкені картаға түсірер едік.',decision:'Гүлзар ашық жақта, орындықтар көлеңкелі жақта. Су жинағыш гүлзарды суару үшін қарастырылды.',types:['bed','tree','water']},
 T:{title:'Бір дерек, екі көрініс',ask:'Сызбадағы нысандар 3D макетте орнын жоғалтпай ма?',evidence:'Файлдан нысанның түрі, орны және өлшемі оқылады. 2D сызба мен 3D макет бір координаталарды пайдаланады.',decision:'Импорт үлгісін ашып, ағаш пен орындықты екі көріністен табыңыз. Фото тек фон болады.',types:Object.keys(kinds)},
 E:{title:'Орындықты жылжытып, жолды қайта сынау',ask:'Орындық қойылғанда негізгі жолдың бос ені қанша?',evidence:'A-да орындық 1,8 м жолдың 0,7 м бөлігін алады: 1,1 м қалады. Топ кемінде 1,5 м керек деп белгіледі.',decision:'Орындықты демалыс алаңына көшірдік. B-де жолдың 1,8 м ені толық ашық қалды.',types:['path','bench','deck']},
 M:{title:'Бірдей жиекпен аудан ұлғайды',ask:'20 м жиекке сиятын екі бірдей гүлзардың ауданы қашан ең үлкен?',evidence:'S(x) = 2x(5 − x). S′(x) = 10 − 4x. Туынды таңбасы x = 2,5 м нүктесінде + таңбасынан − таңбасына ауысады.',decision:'Екі 2,5 × 2,5 м гүлзардың ауданы 12,5 м². B нұсқасының материал құнын бөлек есептейміз.',types:['bed']}
};
const stage=$('#scene'),canvas=$('#canvas'), svg=$('#plan'),g=canvas.getContext('2d');
const controls=stage.closest('.work'); let version='B',view='iso',scene=B,imported=null,imgURL='',imgMode=false,stem='S',highlight=null;
let editMode='select',selected=-1,history=[],editDrag=null,draft=null;
let yaw=Math.PI/4,pitch=Math.asin(1/Math.sqrt(3)),zoom=1,panX=0,panY=0,raf=0;
const limit=(x,a,b)=>Math.max(a,Math.min(b,x)), safe=(s)=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[x]));
const num=x=>Number(x.toFixed(4));
function resetCamera(){yaw=Math.PI/4;pitch=Math.asin(1/Math.sqrt(3));zoom=1;panX=0;panY=0}
function request(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;redraw()})}
function press(selector,value){$$(selector).forEach(b=>b.setAttribute('aria-pressed',b.dataset[selector.slice(6,-1)]===value?'true':'false'))}
function setVersion(v){if(v==='I'&&!imported)return;version=v;scene=v==='A'?A:v==='B'?B:imported;press('[data-version]',v);resetCamera();refreshEditor();request()}
function setView(v){if(view!==v){view=v;resetCamera()}press('[data-view]',v);canvas.toggleAttribute('hidden',v!=='iso');svg.toggleAttribute('hidden',v!=='plan');stage.classList.toggle('topview',v==='plan');$('#gesture').textContent=v==='iso'?'Бір саусақпен айналдыру · екі саусақпен үлкейту':'Екі саусақпен үлкейту · редакторда нысанды сүйреу';refreshEditor();request()}
function legend(){ $('#legend').innerHTML=Object.keys(kinds).map((k,i)=>'<span><i style="background:'+kinds[k].fill+'"></i>'+['▧','▤','✿','▰','◎','◉'][i]+' '+kinds[k].label+'</span>').join('') }
const svgSym=Object.keys(kinds).map((k,i)=>'<pattern id="p-'+k+'" width=".38" height=".38" patternUnits="userSpaceOnUse"><rect width=".38" height=".38" fill="'+kinds[k].fill+'"/>'+[
 '<path d="M0 .19H.38M.19 0v.19M.05 .19V.38" fill="none" stroke="#9b794d" stroke-width=".025"/>',
 '<path d="M.12 0V.38M.29 0V.38" stroke="#8d5c3b" stroke-width=".032"/>',
 '<circle cx=".18" cy=".19" r=".052" fill="#f7dfb5"/><path d="M.05 .33L.33 .05" stroke="#803f5d" stroke-width=".025"/>',
 '<path d="M0 .08h.38m-.38 .11h.38m-.38 .11h.38" stroke="#f3d3a9" stroke-width=".027"/>',
 '',
 '<path d="M.04 .24Q.11 .12 .19 .24T.34 .24" fill="none" stroke="#e0edfa" stroke-width=".035"/>'
 ][i]+'</pattern>').join('');
function planMarkup(p,active=null,background='',decorate=true){
 const extra=background?'<image x="0" y="0" width="'+p.width+'" height="'+p.depth+'" href="'+safe(background)+'" preserveAspectRatio="none" opacity=".63"/>':'';
 const elems=p.objects.map(o=>{
 const k=kinds[o.type], on=active?.includes(o.type), dim=active&&!on?' opacity=".42"':'', stroke=on?'#9b5109':k.edge, cx=o.x+o.w/2,cy=o.y+o.d/2;
 const shape=o.type==='tree'?'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+o.w*.51+'" ry="'+o.d*.51+'" fill="'+k.fill+'"/><ellipse cx="'+cx+'" cy="'+cy+'" rx="'+o.w*.34+'" ry="'+o.d*.34+'" fill="none" stroke="#e6f3ce" stroke-dasharray=".04 .08"/><circle cx="'+cx+'" cy="'+cy+'" r=".05" fill="#704f2c"/>':
 '<rect x="'+o.x+'" y="'+o.y+'" width="'+o.w+'" height="'+o.d+'" rx="'+(o.type==='bench'?'.08':o.type==='water'?'.24':'.025')+'" fill="url(#p-'+o.type+')"/>';
 return '<g stroke="'+stroke+'" stroke-width="'+(on?.072:.045)+'"'+dim+'><title>'+safe(k.label)+'</title>'+shape+'</g>'
 }).join('');
 return '<defs>'+svgSym+'</defs><rect width="'+p.width+'" height="'+p.depth+'" fill="#dfebcf" stroke="#748a71" stroke-width=".038"/>'+extra+elems+
 (decorate?'<g fill="#234b3a" font-family="system-ui,sans-serif" font-size=".29"><text x="0" y="-.35">СОЛТҮСТІК ↑</text><text text-anchor="end" x="'+p.width+'" y="-.35">'+p.width+' × '+p.depth+' м</text><path d="M.25 '+(p.depth+.33)+'h2m-2 -.08v.16m2 -.16v.16" stroke="#244c3e" stroke-width=".04"/><text x="2.42" y="'+(p.depth+.43)+'">2 м</text><text x="'+p.width/2+'" text-anchor="middle" y="'+(p.depth+.47)+'">КІРЕБЕРІС</text></g>':'');
}
function redraw(){
 $('#sceneTag').textContent=(version==='I'?'ИМПОРТ':version)+' · '+(view==='iso'?'3D АКСОНОМЕТРИЯ':'2D ЖОСПАР');
 $('#modelnote').textContent=(highlight?'Таңдалған STEM бөлігі: '+stem+' · ':'')+(version==='I'?scene.name+' · '+scene.objects.length+' нысан':version==='A'?'A: орындық жолға 0,7 м шығып тұр.':'B: орындық демалыс алаңында, негізгі жол ашық.');
 const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
 if(view==='plan'){
 const a=(scene.width+1.8)/zoom,b=(scene.depth+1.8)/zoom, k=Math.max(a/w,b/h);
 svg.setAttribute('viewBox',[scene.width/2-w*k/2-panX*k,scene.depth/2-h*k/2-panY*k,w*k,h*k].join(' '));
 svg.innerHTML=planMarkup(scene,highlight,version==='I'&&imgMode?imgURL:'')+(version==='I'?editOverlay():'');
 return;
 }
 const dpr=Math.min(2,window.devicePixelRatio||1);
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
 const span=Math.hypot(scene.width,scene.depth), scale=Math.min(w/(span+1.7),h/(span*.76+2.3))*zoom;
 const co=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const project=([xx,yy,z])=>{const x=xx-scene.width/2,y=yy-scene.depth/2,u=x*co-y*sn,v=x*sn+y*co;return [w/2+panX+u*scale,h*.54+panY+(v*sp-z*cp)*scale,v*cp+z*sp]};
 const faces=[];
 const face=(ps,color,line=null,bias=0)=>{const a=ps.map(project);faces.push({a,color,line,z:a.reduce((x,p)=>x+p[2],0)/a.length+bias})};
 const floor=(x,y,dw,dd,z,color,line=null,bias=0)=>face([[x,y,z],[x+dw,y,z],[x+dw,y+dd,z],[x,y+dd,z]],color,line,bias);
 const box=(x,y,z,dw,dd,ht,pal,top=true)=>{
  const P=[[x,y,z],[x+dw,y,z],[x+dw,y+dd,z],[x,y+dd,z]],Q=P.map(([a,b,c])=>[a,b,c+ht]);
  for(let i=0;i<4;i++){const facing=[-co,sn,co,-sn][i]>0;if(facing)face([P[i],P[(i+1)%4],Q[(i+1)%4],Q[i]],pal[1+(i%2)])}
  if(top)face(Q,pal[0]);
 };
 const poly=(x,y,z,r,n)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*Math.PI*2/n),y+r*Math.sin(i*Math.PI*2/n),z]);
 const cyl=(x,y,z,rr,h,N,cols,topRadius=rr)=>{
 const L=poly(x,y,z,rr,N),U=poly(x,y,z+h,topRadius,N);
 for(let i=0;i<N;i++){const j=(i+1)%N,m=(i+.5)*Math.PI*2/N;if(co*Math.sin(m)+sn*Math.cos(m)>0)face([L[i],L[j],U[j],U[i]],cols[1+i%(cols.length-1)])}face(U,cols[0]);
 };
 const tint=(o,p)=>!highlight||highlight.includes(o.type)?p:p.map(()=> '#bec6b6');
 const groundW=scene.width,groundD=scene.depth;
 // Broad ground and paving faces are drawn first, then small geometry is depth-sorted.
 function flush(){faces.sort((a,b)=>a.z-b.z).forEach(f=>{g.beginPath();for(const [i,p] of f.a.entries())i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);g.closePath();g.fillStyle=f.color;g.fill();if(f.line){g.strokeStyle=f.line;g.lineWidth=.75;g.stroke()}});faces.length=0}
 box(0,0,-.37,groundW,groundD,.37,['#a4bf82','#6b8769','#77946b']);flush();
 for(let i=0;i<groundW;i+=.7)for(let j=0;j<groundD;j+=.7)if(Math.floor(i/.7+j/.7)%3===0)floor(i,j,.08,.035,.008,'#809f6b');
 const flats=scene.objects.filter(o=>o.type==='path'||o.type==='deck');
 for(const o of flats)floor(o.x,o.y,o.w,o.d,.04,tint(o,[kinds[o.type].fill])[0]);flush();
 for(const o of flats){
  const {x,y,w:a,d:b}=o, cellsX=Math.min(38,Math.ceil(a/(o.type==='path'?.6:.21))),cellsY=o.type==='deck'?1:Math.min(38,Math.ceil(b/.54));
  for(let i=0;i<cellsX;i++)for(let j=0;j<cellsY;j++)floor(x+a*i/cellsX+.009,y+b*j/cellsY+.009,a/cellsX-.018,b/cellsY-.018,.048,tint(o,o.type==='deck'?['#d7a16b','#b97f50','#c48c5a']:['#d9c8a5','#e4d2b1','#e8d9bb'])[(i+j)%3]);
 }flush();
 for(const o of scene.objects.filter(item=>item.type==='tree')){const {x,y,w:a,d:b}=o, r=Math.min(a,b), X=x+a*.73-.14, Y=y+b*.69+.15;face(poly(X,Y,.054,r*.64,12),'#233f282b');face(poly(X-.11,Y+.1,.055,r*.41,12),'#233f281b')}flush();
 for(const o of scene.objects){
 const {x,y,w:a,d:b}=o,cx=x+a/2,cy=y+b/2;
 if(o.type==='bed'){
 box(x,y,.02,a,b,.24,tint(o,['#a47b62','#8b6855','#785343']),false);
 const edge=tint(o,['#a47b62'])[0],soil=tint(o,['#664a3c'])[0];
 for(let i=0;i<Math.ceil(a/.17);i++){let off=i*.17, ww=Math.min(.17,a-off);floor(x+off,y,ww,.055,.26,edge);floor(x+off,y+b-.055,ww,.055,.26,edge);for(let j=0;j<Math.ceil(b/.17);j++){let d0=j*.17;floor(x+off,y+d0,ww,Math.min(.17,b-d0),.242,soil)}}
 for(let j=0;j<Math.ceil(b/.17);j++){let off=j*.17,dd=Math.min(.17,b-off);floor(x,y+off,.055,dd,.26,edge);floor(x+a-.055,y+off,.055,dd,.26,edge)}
 const nx=limit(Math.floor(a/.27),1,9),ny=limit(Math.floor(b/.29),1,9), cols=['#da7896','#eed09a','#c099d1','#eaa19a'];
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const dx=x+a*(i+.5)/nx,dy=y+b*(j+.5)/ny;
 cyl(dx,dy,.23,.085,.1,5,tint(o,['#78965b','#658158','#567852']),.065);
 if((i+j)%3!==0)cyl(dx,dy,.31,.062,.065,5,tint(o,[cols[(i+2*j)%4],'#ad7b83','#a6738a']),.08)}
 }
 if(o.type==='bench'){
 const along=a>=b,L=along?a:b,D=along?b:a;
 const bt=(s,t,z,ww,dd,hh,col)=>along?box(x+s,y+t,z,ww,dd,hh,tint(o,col)):box(x+t,y+s,z,dd,ww,hh,tint(o,col));
 for(const s of [L*.14,L*.78]){bt(s,D*.12,.03,.1,D*.7,.32,['#525754','#444c49','#303d39']);bt(s,D*.8,.27,.073,D*.13,.48,['#666d60','#454e49','#303d39'])}
 for(let i=0;i<4;i++)bt(0,D*(.06+i*.18),.36,L,D*.13,.065,['#bc7748','#92572f','#855034']);
 for(let i=0;i<3;i++)bt(0,D*.86,.55+i*.075,L,D*.11,.058,['#bd794a','#995b32','#7c4b30']);
 }
 if(o.type==='tree'){
 const t=Math.min(a,b);cyl(cx,cy,.02,t*.11,.99,8,tint(o,['#967053','#79533c','#614737']),t*.07);
 for(let i=0;i<5;i++){const phi=(i*2.4);const XX=cx+t*.34*Math.cos(phi),YY=cy+t*.31*Math.sin(phi);
 cyl(XX,YY,.87+(i%3)*.16,t*.44,.30,8,tint(o,['#619352','#477d51','#3c714d','#4f8252']),t*.47);
 cyl(XX,YY,1.17+(i%3)*.16,t*.47,.35,8,tint(o,['#8db16b','#648f58','#548353','#79a45d']),t*.23)}
 }
 if(o.type==='water'){
 cyl(cx,cy,.02,Math.min(a,b)*.45,.82,14,tint(o,['#a3c3d6','#5689ac','#426f94','#6e9bbc']));cyl(cx,cy,.79,Math.min(a,b)*.49,.10,14,tint(o,['#a3c3d6','#749ab6','#567e9c']));box(cx-.04,cy+b*.37,.31,.08,.13,.047,tint(o,['#acb7b5','#768b8b','#687879']));
 }
 }flush();
}
// Convert the reference plan to north-up coordinates.
for(const variant of [A,B])variant.objects=variant.objects.map(o=>({...o,y:num(variant.depth-o.y-o.d)}));
const stemProof={
 S:'<div class="proof"><b>☀ Ашық аймақ</b><span>→</span><b>✿ 2 гүлзар</b><span>·</span><b>◉ Су жинағыш</b></div>',
 T:'<div class="proof"><b>SVG / JSON</b><span>→</span><b>▧ 2D · x, y</b><span>→</span><b>▱ 3D · x, y, биіктік</b></div>',
 E:'<div class="proof"><b class="fail">A: 1,1 м &lt; 1,5 м</b><span>→ Орындықты жылжыту →</span><b>B: 1,8 м ≥ 1,5 м</b></div>',
 M:'<div class="proof"><svg width="180" height="64" viewBox="0 0 180 64" role="img" aria-label="Аудан графигі: максимум 2,5 метрде"><path d="M10 52H170M20 55V5" fill="none" stroke="#577263"/><path d="M30 48Q91 -19 152 48" fill="none" stroke="#267659" stroke-width="3"/><path d="M91 15v37" stroke="#ad7336" stroke-dasharray="3 3"/><circle cx="91" cy="15" r="4" fill="#ad7336"/><text x="97" y="15" font-size="11">12,5 м²</text><text x="78" y="63" font-size="11">2,5 м</text></svg><b>11,52 → 12,5 м²</b></div>'
};
function showSTEM(s){
 stem=s;press('[data-stem]',s);const row=STEM[s];
 $('#stemPanel').innerHTML='<article><small>СҰРАҚ · '+s+'</small><h3>'+row.title+'</h3><p>'+row.ask+'</p></article><article><small>ДЕРЕК ЖӘНЕ СЫНАҚ</small><p>'+row.evidence+'</p></article><article><small>ЖОБАДАҒЫ ШЕШІМ</small><p>'+row.decision+'</p></article>'+stemProof[s];
 highlight=row.types;request()
}
$('#stemJump').addEventListener('click',()=>{$('#joba').scrollIntoView();stage.focus({preventScroll:true})});
$$('[data-stem]').forEach(b=>b.onclick=()=>showSTEM(b.dataset.stem));
$$('[data-version]').forEach(b=>b.onclick=()=>setVersion(b.dataset.version));
$$('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
function move(m){
 if(m==='reset')resetCamera();
 if(m==='in')zoom=limit(zoom*1.2,.55,4.5);
 if(m==='out')zoom=limit(zoom/1.2,.55,4.5);
 if(m==='left'){if(view==='iso')yaw-=.29;else panX-=35}
 if(m==='right'){if(view==='iso')yaw+=.29;else panX+=35}
 request();
}
$$('[data-move]').forEach(b=>b.onclick=()=>move(b.dataset.move));
function toggleExpanded(){
 const on=controls.classList.toggle('expanded');document.body.classList.toggle('lock',on);
 const el=$('[data-expand]');el.setAttribute('aria-pressed',on);el.textContent=on?'Жабу ×':'Кеңейту ⤢';request()
}
$('[data-expand]').onclick=toggleExpanded;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&controls.classList.contains('expanded'))toggleExpanded()});
stage.addEventListener('keydown',e=>{
 const map={ArrowLeft:'left',ArrowRight:'right','+':'in','=':'in','-':'out','0':'reset',Home:'reset'};
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();if(view==='iso')pitch=limit(pitch+(e.key==='ArrowUp'?.11:-.11),.17,1.51);else panY+=e.key==='ArrowUp'?-35:35;request()}
 else if(map[e.key]){e.preventDefault();move(map[e.key])}
});
stage.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom=limit(zoom*Math.exp(-e.deltaY*.008),.55,4.5);request()},{passive:false});
const pointers=new Map();
const pair=()=>{const [a,b]=pointers.values();return [Math.hypot(a.x-b.x,a.y-b.y),(a.x+b.x)/2,(a.y+b.y)/2]};
const snapshot=()=>imported.objects.map(o=>({...o}));
function record(before){history.push(before);if(history.length>30)history.shift()}
const world=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
const activeEditor=()=>version==='I'&&view==='plan'&&!!imported;
const inside=p=>p.x>=0&&p.x<=scene.width&&p.y>=0&&p.y<=scene.depth;
const chosen=()=>imported?.objects[selected];
function refreshEditor(sync=true){
 const active=activeEditor(), obj=chosen();
 $('#editor').hidden=!active;
 stage.classList.toggle('edit-draw',active&&editMode==='draw');
 stage.classList.toggle('edit-select',active&&editMode==='select');
 $('#editSize').hidden=!active||!obj;
 $('#traceUndo').disabled=!history.length;
 $('#edit3d').disabled=!imported?.objects.length;
 $('#saveJson').disabled=!imported;
 if(obj){
  $('#selectedName').textContent=kinds[obj.type].label;
  $('#editW').max=num(imported.width-obj.x);$('#editD').max=num(imported.depth-obj.y);
  if(sync){$('#editW').value=obj.w;$('#editD').value=obj.d}
 }
}
const tell=t=>$('#editStatus').textContent=t;
function setEdit(mode){
 editMode=mode;press('[data-edit]',mode);
 tell(mode==='draw'?'Нысан түрін таңдап, сызбада бір бұрыштан екінші бұрышқа дейін сүйреңіз. Жай түртсеңіз, дайын өлшем қойылады.':mode==='pan'?'Бір саусақпен жоспарды жылжытыңыз. Екі саусақпен масштабтаңыз.':'Нысанды түртіп, сүйреңіз. Бұрыштағы сары нүкте өлшемді өзгертеді.');
 refreshEditor();request();
}
function editOverlay(){
 const o=draft||chosen();if(!o)return '';
 return '<rect x="'+o.x+'" y="'+o.y+'" width="'+o.w+'" height="'+o.d+'" fill="'+(draft?'#d7974855':'none')+'" stroke="#ac550c" stroke-width=".055" stroke-dasharray=".12 .065" pointer-events="none"/>'+
 (!draft&&editMode==='select'?'<circle cx="'+(o.x+o.w)+'" cy="'+(o.y+o.d)+'" r=".13" fill="#eda640" stroke="#6c380f" stroke-width=".03" pointer-events="none"/>':'');
}
function hit(pt){
 for(let i=scene.objects.length-1;i>=0;i--){
  const {x,y,w,d,type}=scene.objects[i];
  if(type==='tree'){if(((pt.x-x-w/2)/(w*.52))**2+((pt.y-y-d/2)/(d*.52))**2<=1)return i}
  else if(pt.x>=x&&pt.x<=x+w&&pt.y>=y&&pt.y<=y+d)return i;
 }return -1;
}
function cancelEdit(){
 if(editDrag?.before&&imported)imported.objects=editDrag.before;
 editDrag=null;draft=null;refreshEditor();request();
}
stage.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&e.button!==0||pointers.size>=2)return;
 if(!pointers.size&&activeEditor()&&editMode!=='pan'){
  const pt=world(e), obj=chosen();
  if(editMode==='draw'&&inside(pt)&&scene.objects.length<100){
   editDrag={mode:'draw',pt,before:snapshot(),type:$('#traceKind').value};
  }else if(editMode==='select'){
   const resize=obj&&Math.hypot(pt.x-obj.x-obj.w,pt.y-obj.y-obj.d)<.29;
   if(!resize)selected=hit(pt);
   const current=chosen();
   if(current)editDrag={mode:resize?'resize':'move',pt,original:{...current},before:snapshot()};
   refreshEditor();request();
  }
 }else if(pointers.size===1)cancelEdit();
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove',e=>{
 const prev=pointers.get(e.pointerId);if(!prev)return;
 const old=pointers.size===2?pair():null,dx=e.clientX-prev.x,dy=e.clientY-prev.y;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(old){
  const now=pair();if(old[0]>5)zoom=limit(zoom*now[0]/old[0],.55,4.5);
  panX+=now[1]-old[1];panY+=now[2]-old[2];
 }else if(editDrag){
  const p=world(e),d=editDrag,dist=Math.hypot(p.x-d.pt.x,p.y-d.pt.y);
  if(dist>.04||d.changed){
   d.changed=true;
   if(d.mode==='draw'){
    const x=limit(p.x,0,scene.width),y=limit(p.y,0,scene.depth);
    draft=mk('',d.type,num(Math.min(d.pt.x,x)),num(Math.min(d.pt.y,y)),num(Math.abs(d.pt.x-x)),num(Math.abs(d.pt.y-y)));
   }else{
    const o=chosen(),orig=d.original;
    if(d.mode==='move'){
     o.x=num(limit(orig.x+p.x-d.pt.x,0,scene.width-o.w));
     o.y=num(limit(orig.y+p.y-d.pt.y,0,scene.depth-o.d));
    }else{
     o.w=num(limit(orig.w+p.x-d.pt.x,.2,scene.width-o.x));
     o.d=num(limit(orig.d+p.y-d.pt.y,.2,scene.depth-o.y));
    }
    refreshEditor();
   }
  }
 }else if(view==='iso'&&!e.shiftKey){yaw+=dx*.009;pitch=limit(pitch+dy*.007,.17,1.51)}
 else{panX+=dx;panY+=dy}
 request();
});
stage.addEventListener('pointerup',e=>{
 if(pointers.has(e.pointerId)&&editDrag){
  const d=editDrag;
  if(d.mode==='draw'){
   if(!draft||draft.w<.2||draft.d<.2){
    const [w,dd]=kinds[d.type].size;draft=mk('',d.type,num(limit(d.pt.x-w/2,0,scene.width-w)),num(limit(d.pt.y-dd/2,0,scene.depth-dd)),w,dd);
   }
   draft.id='draw'+Date.now();record(d.before);scene.objects.push(draft);selected=scene.objects.length-1;draft=null;setEdit('select');editUpdate('Жаңа нысан қосылды.');
  }else if(d.changed){
   const o=chosen(),a=d.original;
   if(o&&['x','y','w','d'].some(k=>o[k]!==a[k])){record(d.before);editUpdate(d.mode==='move'?'Нысан жылжытылды.':'Өлшем өзгертілді.')}
  }
  editDrag=null;refreshEditor();request();
 }
 pointers.delete(e.pointerId);
});
for(const ev of ['lostpointercapture','pointercancel'])stage.addEventListener(ev,e=>{if(pointers.delete(e.pointerId)&&editDrag)cancelEdit()});
$$('[data-edit]').forEach(b=>b.onclick=()=>setEdit(b.dataset.edit));
$('#edit3d').onclick=()=>{setView('iso');stage.focus({preventScroll:true})};
$('#traceUndo').onclick=()=>{if(!history.length)return;imported.objects=history.pop();selected=-1;editUpdate('Соңғы өзгеріс қайтарылды.')};
$('#editDelete').onclick=()=>{if(!chosen())return;record(snapshot());imported.objects.splice(selected,1);selected=-1;editUpdate('Нысан өшірілді.')};
$('#editSize').onsubmit=e=>{
 e.preventDefault();const o=chosen(),w=$('#editW').valueAsNumber,d=$('#editD').valueAsNumber;
 if(!o||!Number.isFinite(w)||!Number.isFinite(d)||w<.2||d<.2||o.x+w>scene.width+.00001||o.y+d>scene.depth+.00001)return;
 if(o.w===w&&o.d===d)return;
 record(snapshot());o.w=num(w);o.d=num(d);editUpdate('Өлшем өзгертілді.');
};
function editUpdate(msg){tell(msg);updateStatus('Өңделген сызба: '+imported.objects.length+' нысан.');refreshEditor();request()}
function validate(raw){
 if(!raw||typeof raw!=='object'||!Number.isFinite(raw.width)||!Number.isFinite(raw.depth)||raw.width<3||raw.depth<3||raw.width>35||raw.depth>35||!Array.isArray(raw.objects)||raw.objects.length>100)throw Error('Өлшемі 3–35 м аралығында, ең көбі 100 нысан бар оқу сызбасы керек.');
 const obs=raw.objects.map((o,i)=>{
  if(!o||!Object.hasOwn(kinds,o.type)||![o.x,o.y,o.w,o.d].every(Number.isFinite)||o.x<0||o.y<0||o.w<.2||o.d<.2||o.x+o.w>raw.width+.001||o.y+o.d>raw.depth+.001)throw Error((i+1)+'-нысанның түрін, өлшемін немесе орнын тексеріңіз.');
  return mk('o'+i,o.type,num(o.x),num(o.y),num(o.w),num(o.d));
 });
 return {name:String(raw.name||'Импортталған сызба').slice(0,90),width:num(raw.width),depth:num(raw.depth),objects:obs};
}
let loadID=0;
async function importFile(file){
 const job=++loadID;
 $('#status').textContent='Файл оқылып жатыр…';
 try{
   if(!file||file.size>10*1024*1024)throw Error('Файл 10 МБ-тан аспауы керек.');
   const ext=file.name.split('.').pop().toLowerCase();let next,background='';
   if(ext==='json')next=validate(JSON.parse(await file.text()));
   else if(ext==='svg'){
    const xml=new DOMParser().parseFromString(await file.text(),'image/svg+xml'), meta=xml.querySelector('metadata[id="mektep-bagy-data"]');
    if(xml.querySelector('parsererror')||!meta)throw Error('Бұл SVG-де нысан координаталары жоқ. Осы зертханадан экспортталған SVG немесе JSON таңдаңыз.');
    next=validate(JSON.parse(meta.textContent));
   } else if(['png','jpg','jpeg','webp'].includes(ext)){
    background=URL.createObjectURL(file);
    try{await new Promise((ok,no)=>{const i=new Image();i.onload=ok;i.onerror=no;i.src=background})}catch{URL.revokeObjectURL(background);throw Error('Сурет ашылмады. PNG, JPG немесе WebP таңдаңыз.')}
    next={name:file.name.slice(0,90),width:12,depth:8,objects:[]};
   }else throw Error('Бұл формат қолдау таппайды. JSON, экспортталған SVG, PNG, JPG не WebP таңдаңыз.');
   if(job!==loadID){if(background)URL.revokeObjectURL(background);return}
   if(imgURL)URL.revokeObjectURL(imgURL);imgURL=background;imgMode=Boolean(background);imported=next;selected=-1;history=[];editDrag=null;draft=null;
   if(!$('[data-version="I"]')){const b=document.createElement('button');b.dataset.version='I';b.textContent='Импорт';b.onclick=()=>setVersion('I');$('[data-version="B"]').after(b)}
   highlight=null;setVersion('I');setView('plan');setEdit(imgMode?'draw':'select');
   $('#importTitle').textContent=next.name;
   updateStatus(imgMode?'Фон ашылды. 2D редакторда нысанды қолмен сызыңыз, содан кейін 3D-да көріңіз.':file.name+' оқылды: '+next.objects.length+' нысан. 2D және 3D дайын.');
 }catch(ex){if(job===loadID)$('#status').textContent='Жүктелмеді: '+ex.message}
}
function updateStatus(message){
 const ready=Boolean(imported?.objects.length);
 $('#status').textContent=message;
 $('#step1').classList.toggle('ok',!!imported);$('#step2').classList.toggle('ok',!!imported);$('#step3').classList.toggle('ok',ready);
 $('#showPlan').disabled=!imported;$('#showIso').disabled=!ready;refreshEditor();
}
function gotoView(v){if(version!=='I')setVersion('I');setView(v);$('#joba').scrollIntoView();stage.focus({preventScroll:true})}
$('#showPlan').onclick=()=>gotoView('plan');$('#showIso').onclick=()=>gotoView('iso');
$('#traceKind').innerHTML=Object.entries(kinds).map(([type,k])=>'<option value="'+type+'">'+k.label+'</option>').join('');
$('#demo').onclick=()=>importFile(new File([JSON.stringify(demo)],'Mektep_Bagy_Demo.json',{type:'application/json'}));
$('#file').onchange=e=>{if(e.target.files[0])importFile(e.target.files[0]);e.target.value=''};
const drop=$('#drop');
for(const ev of ['dragover','dragenter'])drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('drag')});
drop.addEventListener('dragleave',()=>drop.classList.remove('drag'));
drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('drag');if(e.dataTransfer.files[0])importFile(e.dataTransfer.files[0])});
function download(data,name,mime){const url=URL.createObjectURL(new Blob([data],{type:mime})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200)}
$('#exportSvg').onclick=()=>download('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 '+((version==='I'?scene:imported||scene).width+2)+' '+((version==='I'?scene:imported||scene).depth+2)+'"><metadata id="mektep-bagy-data">'+safe(JSON.stringify(version==='I'?scene:imported||scene))+'</metadata>'+planMarkup(version==='I'?scene:imported||scene)+'</svg>','Mektep_Bagy_Plan.svg','image/svg+xml');
$('#saveJson').onclick=()=>{if(imported)download(JSON.stringify(imported,null,2),'Mektep_Bagy_Edited.json','application/json')};
$('#exportJson').onclick=()=>download(JSON.stringify(demo,null,2),'Mektep_Bagy_Demo.json','application/json');
new ResizeObserver(request).observe(stage);
legend();showSTEM('M');highlight=null;setVersion('A');setView('iso');
const format=(x,d=2)=>x.toFixed(d).replace('.',',');
const optX=$('#optX');
let optMode='max';
const optScenarios={
 max:{constraint:'Жиек шектеуі: екі гүлзарға 20 м. 4(x + y) = 20, сондықтан y = 5 − x.',target:'Аудан S, м²',other:'Жиек',unit:'м²',y:x=>5-x,F:x=>2*x*(5-x),best:2.5,math:'<b>S(x) = 2x(5 − x)</b><br>S′(x) = 10 − 4x. Таңба + → −.<br>Шеттерде 11,52 м²; ең үлкен аудан <b>12,50 м²</b>.',
 result:'20 м жиекпен ең үлкен аудан 12,50 м².'},
 min:{constraint:'Аудан шарты: екі гүлзарға 12 м². 2xy = 12, сондықтан y = 6/x.',target:'Жиек P, м',other:'Аудан',unit:'м',y:x=>6/x,F:x=>4*(x+6/x),best:Math.sqrt(6),math:'<b>P(x) = 4(x + 6/x)</b><br>P′(x) = 4 − 24/x². Таңба − → +.<br>Шеттерде 20,30 м (екі жақта да). Ең аз жиек <b>8√6 ≈ 19,60 м</b>.',
 result:'12 м² ауданды сақтау үшін шамамен 19,60 м жиек жеткілікті.'}
};
function renderOpt(x=Number(optX.value)){
 const sc=optScenarios[optMode], lo=Number(optX.min),hi=Number(optX.max), y=sc.y(x), val=sc.F(x),best=sc.best;
 const units=optMode==='max'?['м²','м']:['м','м²'], sub=optMode==='max'?20:12, rng=optMode==='max'?[11.3,12.65]:[19.45,20.68];
 const fx=t=>45+(t-lo)/(hi-lo)*285, fy=t=>135-(t-rng[0])/(rng[1]-rng[0])*101;
 $('#optConstraint').textContent=sc.constraint;
 $('#optXText').textContent=' = '+format(x)+' м';optX.setAttribute('aria-valuetext',format(x)+' метр');
 $('#optNumbers').innerHTML='<span>y = '+format(y)+' м</span><span>'+sc.target.split(',')[0]+' = '+format(val)+' '+units[0]+'</span><span>'+sc.other+' = '+sub+' '+units[1]+'</span>';
 $('#optMath').innerHTML=sc.math;
 const pts=Array.from({length:51},(_,i)=>{const X=lo+(hi-lo)*i/50;return fx(X)+','+fy(sc.F(X))}).join(' ');
 $('#optGraph').innerHTML='<title>'+sc.target+'</title><path d="M45 23V137H338" fill="none" stroke="#4a6354"/><text x="42" y="17" fill="#214d3d" font-size="12">'+sc.target+'</text><text x="310" y="165" font-size="12">x, м</text><text x="39" y="152" font-size="11">'+format(lo)+'</text><text x="310" y="152" font-size="11">'+format(hi)+'</text><path d="M'+fx(best)+' '+fy(sc.F(best))+'V137" stroke="#a45418" stroke-dasharray="4 4"/><polyline points="'+pts+'" stroke="#216b52" stroke-width="3" fill="none"/><circle cx="'+fx(x)+'" cy="'+fy(val)+'" r="5" fill="#a45418"/>';
 const bw=x*22,bh=y*19;
 $('#optBeds').innerHTML=[54,221].map((sx,i)=>'<g><rect x="'+sx+'" y="22" width="'+bw+'" height="'+bh+'" rx="3" fill="#c8758b" stroke="#713c55"/><text x="'+(sx+bw/2)+'" y="'+(34+bh/2)+'" text-anchor="middle" font-size="13" fill="#301f2a">'+(i+1)+'</text><text x="'+sx+'" y="'+(47+bh)+'" font-size="12">'+format(x)+' м</text><text x="'+(sx+bw+7)+'" y="'+(29+bh/2)+'" font-size="12">'+format(y)+' м</text></g>').join('');
}
function setOpt(mode){
 optMode=mode;press('[data-opt]',mode);optX.min=mode==='max'?1.8:1.875;optX.max=3.2;optX.step='any';optX.value=mode==='max'?3.2:3;renderOpt();
}
$$('[data-opt]').forEach(b=>b.onclick=()=>setOpt(b.dataset.opt));
optX.oninput=()=>renderOpt();
$('#optBest').onclick=()=>{optX.value=optScenarios[optMode].best;renderOpt()};
setOpt('max');

