(() => {
  const root = document.getElementById('school-garden-210');
  const get = selector => root.querySelector(selector);
  const getAll = selector => [...root.querySelectorAll(selector)];
  const svg = get('.garden-sheet');
  const original = get('.garden-original');
  const context = original.getAttribute('href');
  const focus = 'focus.webp';
  const marks = get('.garden-marks');
  const drafts = {A: [], B: []};
  const types = {measure:2, area:3, route:2, tree:1, seat:1};
  const hints = {
    measure:'Қашықтықты өлшеу үшін екі нүктені белгілеңіз.',
    area:'Гүлзар шекарасының төбелерін ретімен белгілеңіз. Содан кейін «Аяқтау» батырмасын басыңыз.',
    route:'Жолдың бұрылу нүктелерін белгілеңіз. Содан кейін «Аяқтау» батырмасын басыңыз.',
    tree:'Ағаш орнын түртіңіз. Тәжінің көлемі шартты.',
    seat:'Орындықтың орнын бір белгімен көрсетіңіз. Габаритін масштабты жоспарда бөлек негіздеңіз.'
  };
  const unit = 101.5 / 24.3;
  let view = 'focus';
  const extent = () => view==='context' ? {w:1750,h:1237} : {w:173,h:170};
  let camera = {x:0,y:0,zoom:1};
  let panning = false;
  let activeDrag = null;
  let ignoreClick = false;
  let keyPointer = null;
  const clean = get('.garden-clean');
  const cursor = get('.garden-cursor');
  function resetCamera(){camera={x:0,y:0,zoom:1};keyPointer=null;updateCamera();}
  function updateCamera(){
    const size=extent();
    const width=size.w/camera.zoom, height=size.h/camera.zoom;
    camera.x=Math.max(0,Math.min(size.w-width,camera.x));
    camera.y=Math.max(0,Math.min(size.h-height,camera.y));
    svg.setAttribute('viewBox',[camera.x,camera.y,width,height].join(' '));
    get('.garden-zoom').textContent=Math.round(camera.zoom*100)+'%';
    get('[data-zoom="in"]').disabled=camera.zoom>=8;
    get('[data-zoom="out"]').disabled=camera.zoom<=1;
  }
  function zoomBy(multiplier, centre){
    cursor.replaceChildren();keyPointer=null;
    const size=extent();
    const before=camera.zoom;
    const after=Math.min(8,Math.max(1,before*multiplier));
    const pivot=centre||{x:camera.x+size.w/(2*before),y:camera.y+size.h/(2*before)};
    camera.x=pivot.x-(pivot.x-camera.x)*before/after;
    camera.y=pivot.y-(pivot.y-camera.y)*before/after;
    camera.zoom=after;
    updateCamera();
  }
  function pointAt(clientX,clientY){
    const point=svg.createSVGPoint();point.x=clientX;point.y=clientY;
    return point.matrixTransform(svg.getScreenCTM().inverse());
  }
  function show(next){
    if(view!==next)resetCamera();
    view=next;
    keyPointer=null;
    cursor.replaceChildren();
    update();
  }

  let choice = 'A';
  let comparing = false;
  let points = [];
  const tool = get('.garden-tool');
  const status = get('.garden-status');
  const fmt = value => value.toLocaleString('kk-KZ',{maximumFractionDigits:1});
  const distance = points => points.slice(1).reduce((sum,p,i) => sum + Math.hypot(p.x-points[i].x,p.y-points[i].y),0)/unit;
  const area = points => Math.abs(points.reduce((sum,p,i) => {
    const q = points[(i+1)%points.length]; return sum + p.x*q.y - q.x*p.y;
  },0))/(2*unit*unit);
  function shape(tag, attrs) {
    const element = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [key,value] of Object.entries(attrs)) element.setAttribute(key,value);
    marks.append(element);
    return element;
  }
  function paint(kind, p, draft = false) {
    if (kind === 'tree') {
      const {x,y}=p[0];
      const rise=view==='iso'?10:0;
      shape('ellipse',{cx:x+2,cy:y+1,rx:6,ry:4,fill:'#254c3933'});
      shape('path',{d:'M'+x+' '+y+'l-'+rise+' -'+rise,stroke:'#705536','stroke-width':1.4});
      for(const [dx,dy,r,color] of [[0,0,6,'#34674a'],[-1,-1,5,'#58904d'],[-3,-2,3,'#86b85a'],[1,-3,2,'#a6cb64']]){
        shape('circle',{cx:x-rise+dx,cy:y-rise+dy,r,fill:color});
      }
      return;
    }
    if (kind === 'seat') {
      shape('rect',{x:p[0].x-2.5,y:p[0].y-1.5,width:5,height:3,rx:.5,class:'garden-seat'});
      return;
    }
    shape(kind==='area'&&!draft?'polygon':'polyline',{
      points:p.map(q=>q.x+','+q.y).join(' '),class:'garden-'+(draft?'draft':kind)
    });
    if (draft || kind==='measure') {
      for (const q of p) shape('circle',{cx:q.x,cy:q.y,r:1.5,class:'garden-point'});
    }
  }
  function stats(items) {
    const plots=items.filter(v=>v.kind==='area');
    const measured=items.filter(v=>v.kind==='measure').at(-1);
    return [
      fmt(plots.reduce((sum,v)=>sum+area(v.points),0))+' м²',
      fmt(items.filter(v=>v.kind==='route').reduce((sum,v)=>sum+distance(v.points),0))+' м',
      String(items.filter(v=>v.kind==='seat').length),
      measured?fmt(distance(measured.points))+' м':'—',
      String(items.filter(v=>v.kind==='tree').length)
    ];
  }
  const facade = get('.facade');
  const projection = 'matrix(.66 .381 -.66 .381 82 20)';

  function buildFacade() {
    const add = (d,fill) => {
      const el = document.createElementNS(svg.namespaceURI,'path');
      el.setAttribute('d',d);
      el.setAttribute('fill',fill);
      facade.append(el);
    };
    add('M37 18L19 0H121L139 18Z','#d2b799');
    add('M37 18L19 0V103L37 121Z','#b69c82');
    add('M19 0H121V-4H15V103H19Z','#f7f3eb');
    for(let i=0;i<9;i++){
      const p=40+i*11;
      add('M'+p+' 15h7l-11 -11h-7Z','#446474');
      add('M'+p+' 15h7l-4 -4h-7Z','#7496a1');
      const y=22+i*11;
      add('M34 '+y+'v7l-11 -11v-7Z','#475e69');
      add('M34 '+y+'v7l-4 -4v-7Z','#72919c');
    }
  }
  buildFacade();
  function update() {
    marks.replaceChildren();
    const detail = view!=='context';
    svg.setAttribute('data-mode',view);
    const iso = view==='iso';
    for (const layer of [clean,marks]) {
      if(iso) layer.setAttribute('transform',projection);
      else layer.removeAttribute('transform');
    }
    facade.setAttribute('display',iso?'inline':'none');
    clean.setAttribute('display',view==='focus'||iso?'inline':'none');
    original.setAttribute('display',view==='focus'||iso?'none':'inline');
    updateCamera();
    original.setAttribute('width',detail?'173':'1750');
    original.setAttribute('height',detail?'170':'1237');
    original.setAttribute('href',detail?focus:context);
    get('.garden-design').hidden=!detail;
    get('.garden-map').dataset.view = view;
    get('.garden-compare').hidden=!comparing;
    get('.garden-caption').textContent=view==='context'
      ? 'ГП‑3 толық парағы. Белгіленген «Н» ауласын басып, жақыннан ашыңыз.'
      : view==='iso' ? 'Изометрия · Ғимарат биіктігі шартты. Өлшемдер жер бетімен есептеледі.' : view==='original' ? '«Н» ауласының түпнұсқасы. Толық парақта сызба мен кесте түгел көрінеді.'
      : 'Қабырға · Баспалдақ · Кіру жолы. Экрандағы өлшемдер жуық.';
    if (detail) {
      for (const item of drafts[choice]) paint(item.kind,item.points);
      if (points.length) paint(tool.value,points,true);
    } else {
      shape('rect',{x:615,y:628,width:104,height:129,rx:3,class:'garden-target'});
    }
    for (const button of getAll('[data-view]')) button.setAttribute('aria-pressed',String(view===button.dataset.view));
    for (const button of getAll('[data-choice]')) button.setAttribute('aria-pressed',String(choice===button.dataset.choice));
    get('[data-compare]').setAttribute('aria-pressed',String(comparing));
    get('[data-finish]').disabled=points.length<types[tool.value];
    get('[data-undo]').disabled=!points.length&&!drafts[choice].length;
    const values=stats(drafts[choice]);
    get('.garden-metrics').textContent='Гүлзар '+values[0]+' · Бағыт '+values[1]+' · Орындық '+values[2]+' · Ағаш '+values[4]+' · Соңғы өлшем '+values[3];
    const a=stats(drafts.A),b=stats(drafts.B);
    const body=get('.garden-compare tbody');
    body.replaceChildren();
    ['Гүлзар аудандарының қосындысы','Белгіленген бағыттар','Орындық белгілері','Соңғы өлшем','Ағаш саны'].forEach((label,i)=>{
      const row=body.insertRow();
      for (const value of [label,a[i],b[i]]) row.insertCell().textContent=value;
    });
  }
  function complete() {
    if(points.length<types[tool.value])return;
    drafts[choice].push({kind:tool.value,points});
    points=[];
    status.textContent=hints[tool.value];
    update();
  }
  function mark(point){
    if(view==='context'){
      if(point.x>=615&&point.x<=719&&point.y>=628&&point.y<=757)show('focus');
      return;
    }
    if(view==='iso') point=new DOMPoint(point.x,point.y).matrixTransform(marks.getCTM().inverse().multiply(svg.getCTM()));
    if(point.x<0||point.x>173||point.y<0||point.y>170)return;
    points.push({x:point.x,y:point.y});
    if(tool.value==='tree'||tool.value==='seat'||(tool.value==='measure'&&points.length===2)) complete();
    else {
      status.textContent=hints[tool.value];
      update();
    }
  }
  let pinch = null;
  let suppressTap = false;
  function fingers(touches){
    const [a,b]=touches;
    return {
      x:(a.clientX+b.clientX)/2, y:(a.clientY+b.clientY)/2,
      distance:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
    };
  }
  svg.addEventListener('touchstart',event=>{
    if(event.touches.length===1) suppressTap=false;
    if(event.touches.length!==2)return;
    event.preventDefault();
    suppressTap=true;
    activeDrag=null;
    svg.classList.remove('is-dragging');
    const start=fingers(event.touches);
    pinch={...start,anchor:pointAt(start.x,start.y),zoom:camera.zoom};
  },{passive:false});
  svg.addEventListener('touchmove',event=>{
    if(!pinch||event.touches.length!==2)return;
    event.preventDefault();
    const next=fingers(event.touches);
    zoomBy(pinch.zoom*next.distance/pinch.distance/camera.zoom,pinch.anchor);
    const current=pointAt(next.x,next.y);
    camera.x+=pinch.anchor.x-current.x;
    camera.y+=pinch.anchor.y-current.y;
    updateCamera();
  },{passive:false});
  for(const name of ['touchend','touchcancel']){
    svg.addEventListener(name,event=>{
      if(suppressTap && event.cancelable)event.preventDefault();
      if(event.touches.length<2)pinch=null;
    },{passive:false});
  }
  svg.addEventListener('click',event=>{
    if(suppressTap && event.detail){suppressTap=false;return;}
    if(ignoreClick){ignoreClick=false;return;}
    if(!panning) mark(pointAt(event.clientX,event.clientY));
  });
  svg.addEventListener('pointerdown',event=>{
    if(event.pointerType==='mouse')suppressTap=false;
    ignoreClick=false;
    if(!panning || event.button!==0)return;
    const scale=svg.getScreenCTM();
    activeDrag={id:event.pointerId,x:event.clientX,y:event.clientY,cx:camera.x,cy:camera.y,sx:scale.a,sy:scale.d};
    svg.setPointerCapture(event.pointerId);
    svg.classList.add('is-dragging');
  });
  svg.addEventListener('pointermove',event=>{
    if(!activeDrag||activeDrag.id!==event.pointerId)return;
    camera.x=activeDrag.cx-(event.clientX-activeDrag.x)/activeDrag.sx;
    camera.y=activeDrag.cy-(event.clientY-activeDrag.y)/activeDrag.sy;
    ignoreClick=true;
    updateCamera();
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    svg.addEventListener(type,()=>{activeDrag=null;svg.classList.remove('is-dragging');});
  }
  svg.addEventListener('wheel',event=>{
    if(!event.ctrlKey && !event.metaKey)return;
    event.preventDefault();
    zoomBy(event.deltaY<0?1.22:1/1.22,pointAt(event.clientX,event.clientY));
  },{passive:false});
  svg.addEventListener('keydown',event=>{
    const moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(event.key==='+'||event.key==='='){event.preventDefault();zoomBy(1.35);return;}
    if(event.key==='-'){event.preventDefault();zoomBy(1/1.35);return;}
    const size=extent();
    const step=size.w/(65*camera.zoom);
    if(!keyPointer)keyPointer={x:camera.x+size.w/(2*camera.zoom),y:camera.y+size.h/(2*camera.zoom)};
    if(event.key==='Enter'){event.preventDefault();if(!panning)mark(keyPointer);return;}
    if(!moves[event.key])return;
    event.preventDefault();
    const [dx,dy]=moves[event.key];
    if(panning){camera.x+=dx*step*4;camera.y+=dy*step*4;updateCamera();return;}
    keyPointer.x=Math.max(camera.x,Math.min(camera.x+size.w/camera.zoom,keyPointer.x+dx*step));
    keyPointer.y=Math.max(camera.y,Math.min(camera.y+size.h/camera.zoom,keyPointer.y+dy*step));
    cursor.replaceChildren();
    const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
    for(const [key,value] of Object.entries({cx:keyPointer.x,cy:keyPointer.y,r:step*.55,class:'garden-point'}))dot.setAttribute(key,value);
    cursor.append(dot);
  });
  get('[data-pan]').onclick=()=>{
    panning=!panning;
    svg.classList.toggle('is-panning',panning);
    get('[data-pan]').setAttribute('aria-pressed',String(panning));
  };
  get('[data-zoom="reset"]').onclick=()=>{resetCamera();cursor.replaceChildren();};
  get('[data-zoom="in"]').onclick=()=>zoomBy(1.4);
  get('[data-zoom="out"]').onclick=()=>zoomBy(1/1.4);
  for (const button of getAll('[data-view]')) button.onclick=()=>show(button.dataset.view);
  for (const button of getAll('[data-choice]')) button.onclick=()=>{choice=button.dataset.choice;points=[];status.textContent=hints[tool.value];update();};
  get('[data-compare]').onclick=()=>{
    comparing=!comparing;
    update();
    if (comparing) get('.garden-compare').scrollIntoView({block:'nearest'});
  };
  get('[data-finish]').onclick=complete;
  get('[data-undo]').onclick=()=>{if(points.length) points.pop();else drafts[choice].pop();status.textContent=hints[tool.value];update();};
  tool.onchange=()=>{points=[];status.textContent=hints[tool.value];update();};
  const notes=getAll('[data-note]');
  const storageStatus=get('.garden-storage');
  const key='school-garden-rajymbek-v1';
  get('[data-save]').onclick=()=>{
    try{
      localStorage.setItem(key,JSON.stringify({drafts,notes:notes.map(n=>n.value)}));
      storageStatus.textContent='Сақталды.';
    }catch{storageStatus.textContent='Осы ортада сақтау қолжетімсіз.';}
  };
  get('[data-load]').onclick=()=>{
    try{
      const record=JSON.parse(localStorage.getItem(key));
      if(!record){storageStatus.textContent='Сақталған сызба табылмады.';return;}
      if(!record.drafts||!Array.isArray(record.drafts.A)||!Array.isArray(record.drafts.B))throw new Error('Invalid plan');
      for(const option of ['A','B']) drafts[option]=record.drafts[option];
      notes.forEach((note,i)=>{note.value=record.notes?.[i]||'';});
      points=[];
      update();
      storageStatus.textContent='Сақталған нұсқалар ашылды.';
    }catch{storageStatus.textContent='Сақталған нұсқаны ашу мүмкін болмады.';}
  };
  get('[data-export]').onclick=()=>{
    const clone=svg.cloneNode(true);
    clone.setAttribute('viewBox','0 0 173 170');
    clone.querySelector('.facade').remove();
    for(const layer of clone.querySelectorAll('.garden-clean,.garden-marks')) layer.removeAttribute('transform');
    clone.querySelector('.garden-cursor').remove();
    clone.querySelector('.garden-original').remove();
    clone.querySelector('.garden-clean').removeAttribute('display');
    const exportedMarks = clone.querySelector('.garden-marks');
    const exportLayer = document.createDocumentFragment();
    if (view !== 'focus' || points.length) {
      const visibleMarks = [...marks.childNodes];
      marks.replaceChildren();
      const activeView = view;
      view='focus';
      for (const item of drafts[choice]) paint(item.kind, item.points);
      view=activeView;
      exportLayer.append(...marks.childNodes);
      marks.replaceChildren(...visibleMarks);
    } else {
      exportLayer.append(...exportedMarks.childNodes);
    }
    exportedMarks.replaceChildren(exportLayer);
    clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
    const style=document.createElementNS('http://www.w3.org/2000/svg','style');
    style.textContent = '.garden-target{fill:#f2ae4740;stroke:#a15400;stroke-width:2;stroke-dasharray:4 3}\n.garden-area{fill:#27835850;stroke:#17653e;stroke-width:1.7}\n.garden-route{fill:none;stroke:#0b5899;stroke-width:1.8}\n.garden-measure{fill:none;stroke:#8a4300;stroke-width:1.7;stroke-dasharray:3 2}\n.garden-seat{fill:#7f491a;stroke:#fff;stroke-width:.75}\n.garden-draft{fill:none;stroke:#63358e;stroke-width:1.5;stroke-dasharray:3 2}\n.garden-point{fill:#63358e;stroke:#fff;stroke-width:.6}\n.plan-ground{fill:#f7f7f0}\n.plan-yard{fill:#e6eddb;stroke:#718465;stroke-width:1}\n.plan-walk{fill:#ece4d1;stroke:#ad9874;stroke-width:.8}\n.plan-wall,.plan-step,.plan-edge,.plan-scale{fill:none;stroke:#36483c}\n.plan-wall{stroke-width:3}\n.plan-step,.plan-edge,.plan-scale{stroke-width:.7}\n.plan-label{font:5px Arial,sans-serif;fill:#263b30}';
    clone.prepend(style);
    const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;
    link.download='Mektep_bagy_'+choice+'.svg';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
  update();
})();
