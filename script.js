const T=THREE,$=s=>document.querySelector(s);
// L,W: size; wb: wheelbase; hood,belt,roof: heights; cab: [base of windscreen, roof front, roof rear, base of rear glass]; hp,tq: factory figures
const CARS={
charger:{n:'2013 Dodge Charger SRT8',y:2013,L:5.08,W:1.9,wb:3.05,nose:.82,hood:.98,belt:1.07,roof:1.48,cab:[.85,.15,-.8,-1.65],hp:470,tq:470,d:'RWD',e:'6.4L HEMI V8',i:0,v:24000,door:4},
hellcat:{n:'Dodge Challenger Hellcat',y:2015,L:5.02,W:1.92,wb:2.95,nose:.9,hood:1.02,belt:1.08,roof:1.45,cab:[.55,-.05,-.95,-1.65],hp:707,tq:650,d:'RWD',e:'6.2L V8',i:1,v:52000},
viper:{n:'Dodge Viper ACR',y:2016,L:4.47,W:1.94,wb:2.51,nose:.58,hood:.85,belt:.9,roof:1.23,cab:[0,-.55,-1.15,-1.7],hp:645,tq:600,d:'RWD',e:'8.4L V10',i:0,v:170000,wing:1},
durango:{n:'Dodge Durango SRT',y:2018,L:5.1,W:1.93,wb:3.04,nose:1.02,hood:1.17,belt:1.27,roof:1.82,cab:[.95,.35,-2.05,-2.45],hp:475,tq:470,d:'AWD',e:'6.4L HEMI V8',i:0,v:48000,door:4},
gtr:{n:'Nissan GT-R',y:2017,L:4.71,W:1.9,wb:2.78,nose:.72,hood:.95,belt:1.02,roof:1.37,cab:[.65,-.05,-.8,-1.75],hp:565,tq:467,d:'AWD',e:'3.8L V6',i:2,v:100000,wing:1},
aventador:{n:'Lamborghini Aventador',y:2012,L:4.78,W:2.03,wb:2.7,nose:.45,hood:.74,belt:.89,roof:1.14,cab:[1.15,.2,-.45,-1.5],hp:700,tq:509,d:'AWD',e:'6.5L V12',i:0,v:320000},
custom:{n:'Custom build',y:2026,L:4.7,W:1.92,wb:2.8,nose:.7,hood:.95,belt:1.02,roof:1.38,cab:[.8,.1,-.8,-1.7],hp:450,tq:430,d:'RWD',e:'V8',i:0,v:60000}};
const PAINTS={'Gloss black':['#050506'],'Matte black':['#111113',2],TorRed:['#d9140e'],White:['#e9ebee'],'Destroyer Grey':['#6d7276'],'B5 Blue':['#0b63c4',1],'Plum Crazy':['#4b1e82',1],Bronze:['#8a5a2b',1]};
const FIN=['Gloss','Metallic','Matte'],WHEELS=['OEM','Five-spoke','Multi-spoke','Deep-dish'],RIMS={Silver:'#c9ced4','Gloss black':'#0b0b0d',Bronze:'#9a6b32',Red:'#b5121b'};
const IND=['Naturally aspirated','Supercharger','Twin turbo'],MULT=[1,1.35,1.45],INDCOST=[0,7500,9500];
const BODY={spoiler:['Spoiler',900],hood:['Carbon hood',1800],splitter:['Front splitter',650],skirts:['Side skirts',700],wide:['Widebody kit',6500],diff:['Diffuser',800]};
const PERF={cam:['Performance camshaft',2200,.07,.05],headers:['Long-tube headers',1900,.05,.06],exhaust:['Exhaust upgrade',1500,.03,.03]};
const fresh=k=>({car:k,paint:null,fin:0,rim:null,size:20,h:0,space:0,rot:0,ind:CARS[k].i});
let S=fresh('charger');

const canvas=$('#gl'),R=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.1,100);
const col=c=>new T.Color(c).convertSRGBToLinear();
const std=(c,m=.3,r=.5,o={})=>new T.MeshStandardMaterial({color:col(c),metalness:m,roughness:r,...o});
const glow=c=>new T.MeshBasicMaterial({color:col(c)});
function box(p,w,h,d,mat,x,y,z){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;p.add(m);return m}

// Reflection environment: a dark room with soft strips
const env=new T.Scene();env.background=col('#15171b');
[[0,6,0,8,.1,1.2,'#ffffff'],[0,6,4,8,.1,.4,'#ffffff'],[0,6,-4,8,.1,.4,'#ffffff'],[-9,1.5,0,.1,.3,12,'#ff1f2d'],[9,3,0,.1,2,5,'#8fa4bd']].forEach(a=>box(env,a[3],a[4],a[5],glow(a[6]),a[0],a[1],a[2]));
scene.environment=new T.PMREMGenerator(R).fromScene(env,.04).texture;
// Garage
const room=new T.Group();scene.add(room);
const floor=new T.Mesh(new T.CircleGeometry(16,64),std('#16181c',.5,.25,{transparent:true,opacity:.84}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
for(let i=0;i<20;i++){const a=i/20*Math.PI*2,g=new T.Group();g.rotation.y=a;room.add(g);box(g,3.9,5,.2,std('#1b1e23',.6,.55),0,2.5,-12);box(g,.07,4,.05,glow('#ff1f2d'),1.9,2.4,-11.85);box(g,3.5,.05,.05,glow('#ff1f2d'),0,.25,-11.85)}
const hemi=new T.HemisphereLight(0xaabbd0,0x100808,.5),key=new T.SpotLight(0xffffff,1.4,30,.7,.6),rimL=new T.PointLight(0xff1f2d,1.2,14);
key.position.set(4,8,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0005;rimL.position.set(-4,2,-4);scene.add(hemi,key,rimL);

// Real GLB models. A car with no file stays empty: there is no stand-in geometry.
const CREDIT={hellcat:'Model: Emmanual Robinson, Jr., CC BY 4.0',aventador:'Model: SDC PERFORMANCE, CC BY 4.0',gtr:'Model: Ciasny, CC BY 4.0'};
const loader=new T.GLTFLoader(),draco=new T.DRACOLoader();
draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/libs/draco/gltf/');loader.setDRACOLoader(draco);loader.setMeshoptDecoder(MeshoptDecoder);
const cache={};let car,mirror,ticket=0,picking=null;
const note=t=>{$('#note').textContent=t;$('#note').hidden=!t};
const get=k=>cache[k]||(cache[k]=loader.loadAsync(`assets/models/${k}.glb`,e=>{if(k==S.car&&e.total)note(`Loading ${Math.round(e.loaded/e.total*100)}%`)}).catch(e=>{delete cache[k];throw e}));
const names=o=>{let n='';for(;o;o=o.parent)n+=o.name+' ';return n};
const isWheel=m=>/wheel|tire|tyre|rim|brake|caliper/i.test(names(m))&&!/steer/i.test(names(m));
// soft contact shadow under the car
const cv=document.createElement('canvas');cv.width=cv.height=128;const cx=cv.getContext('2d'),gr=cx.createRadialGradient(64,64,10,64,64,64);gr.addColorStop(0,'#000d');gr.addColorStop(1,'#0000');cx.fillStyle=gr;cx.fillRect(0,0,128,128);
const blob=new T.Mesh(new T.PlaneGeometry(6,3),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}));blob.rotation.x=-Math.PI/2;blob.position.y=.006;scene.add(blob);
function clear(){[car,mirror].forEach(o=>o&&scene.remove(o));if(car)car.traverse(m=>m.isMesh&&m.material.dispose());car=mirror=null;blob.visible=false}
async function build(){
 const my=++ticket,k=S.car;stats();note(cache[k]?'':'Loading model');let gltf;
 try{gltf=await get(k)}catch{if(my!=ticket)return;clear();note(k=='custom'?'Choose your own .glb file in the Tune panel.':`No model installed. Add assets/models/${k}.glb (see MODELS.md) or choose a file in Tune.`);return}
 if(my!=ticket)return;clear();note('');
 const model=gltf.scene.clone(true),turn=new T.Group();car=new T.Group();turn.add(model);car.add(turn);turn.rotation.y=(S.rot||0)*Math.PI/2;
 let b=new T.Box3().setFromObject(car),v=b.getSize(new T.Vector3());
 if(v.z>v.x){turn.rotation.y+=Math.PI/2;b.setFromObject(car);b.getSize(v)}
 car.scale.setScalar(CARS[k].L/v.x);b.setFromObject(car);const c=b.getCenter(new T.Vector3());car.position.set(-c.x,-b.min.y,-c.z);car.updateMatrixWorld(true);
 const meshes=[];model.traverse(m=>m.isMesh&&meshes.push(m));const wheels=meshes.filter(isWheel);
 for(const m of meshes){
  m.material=m.material.clone();m.castShadow=m.receiveShadow=true;const n=m.material.name,w=isWheel(m);
  if(S.paint&&(S.pm?n==S.pm:/paint|body|carroser/i.test(n)&&!/glass|interior/i.test(n))){m.material.map=null;m.material.color.copy(col(S.paint));m.material.metalness=[.35,.85,.15][S.fin];m.material.roughness=[.22,.3,.75][S.fin]}
  if(S.rim&&(S.rm?n==S.rm:/rim|alloy|wheel/i.test(n)&&!/tire|tyre|rubber|steer/i.test(n))){m.material.map=null;m.material.color.copy(col(RIMS[S.rim]));m.material.metalness=.95;m.material.roughness=.25}
  if(wheels.length){const p=m.getWorldPosition(new T.Vector3());if(w)p.z+=Math.sign(new T.Box3().setFromObject(m).getCenter(new T.Vector3()).z)*S.space;else p.y+=S.h;m.position.copy(m.parent.worldToLocal(p))}
 }
 mirror=car.clone();mirror.scale.y*=-1;mirror.position.y*=-1;blob.visible=true;scene.add(car,mirror);
}
const money=n=>'$'+Math.round(n).toLocaleString();
function stats(){
 const C=CARS[S.car];let hp=MULT[S.ind]/MULT[C.i],tq=hp,cost=S.ind==C.i?0:INDCOST[S.ind]||3000;
 for(const k in PERF)if(S[k]){cost+=PERF[k][1];hp*=1+PERF[k][2];tq*=1+PERF[k][3]}
  if(S.rim)cost+=400;if(S.paint||S.fin)cost+=S.fin==1?5500:4000;if(S.h||S.space||S.size!=20)cost+=1800;
 const stock=cost==0;
 $('#info').innerHTML=`<div>${C.n} (${C.y}), ${C.d}, ${C.e}, ${IND[S.ind].toLowerCase()}</div>
 <span><b>${Math.round(C.hp*hp)}</b>hp ${stock&&S.car!='custom'?'factory':'est.'}</span><span><b>${Math.round(C.tq*tq)}</b>lb-ft</span><span><b>${money(cost)}</b>mods est.</span><span><b>${money(C.v+cost*.4)}</b>value est.</span><span><b>${money(C.v+cost)}</b>total build est.</span>
 <div>${S.car=='custom'?'All figures are invented estimates.':`Factory reference: ${C.hp} hp, ${C.tq} lb-ft (verify for your trim). Prices are rough estimates. ${CREDIT[S.car]||''}`}</div>`;
}
function el(p,tag,text,fn,cls){const e=document.createElement(tag);e.textContent=text;if(fn)e.onclick=fn;if(cls)e.className=cls;p.append(e);return e}
function ui(){
 const L=$('#cars'),P=$('#tune'),keep=P.scrollTop;L.innerHTML=P.innerHTML='';
 for(const k in CARS)el(L,'button',CARS[k].n,()=>{S=fresh(k);L.classList.remove('open');refresh()},S.car==k?'on':'');
 const set=(k,v)=>{S[k]=v;refresh()};
 const head=t=>el(P,'h2',t),row=()=>el(P,'div','',null,'row');
 const pick=(t,list,key,vals=list.map((_,i)=>i))=>{head(t);const g=row();list.forEach((n,i)=>el(g,'button',n,()=>set(key,vals[i]),S[key]===vals[i]?'on':''))};
 const range=(t,key,min,max,step)=>{const l=el(P,'label',t),i=el(l,'input','');Object.assign(i,{type:'range',min,max,step,value:S[key]});i.oninput=()=>{S[key]=+i.value;build()}};
 const toggles=o=>{const g=row();for(const k in o)el(g,'button',o[k][0],()=>set(k,!S[k]),S[k]?'on':'')};
 head('Model');const f=el(P,'input','');f.type='file';f.accept='.glb';f.style.width='100%';f.onchange=()=>{const u=URL.createObjectURL(f.files[0]);cache[S.car]=loader.loadAsync(u).finally(()=>URL.revokeObjectURL(u));cache[S.car].catch(()=>toast('That file could not be read as a GLB'));build()};
 const m=row();el(m,'button','Turn model 90°',()=>set('rot',((S.rot||0)+1)%4));el(m,'button','Tap to pick paint',()=>{picking='pm';toast('Tap the car body')});el(m,'button','Tap to pick rims',()=>{picking='rm';toast('Tap a rim')});
 head('Paint');const g=row();for(const [n,[c,fin=0]] of Object.entries(PAINTS)){const b=el(g,'button','',()=>{S.paint=c;S.fin=fin;refresh()},'sw'+(S.paint==c&&S.fin==fin?' on':''));b.style.background=c;b.title=n;b.ariaLabel=n}
 const l=el(P,'label','Custom color '),ci=el(l,'input','');ci.type='color';ci.value=S.paint||'#888888';ci.oninput=()=>{S.paint=ci.value;build()};
 pick('Finish',FIN,'fin');pick('Wheel finish',Object.keys(RIMS),'rim',Object.keys(RIMS));
 head('Stance');range('Ride height','h',-.07,.09,.01);range('Wheel spacing','space',0,.08,.01);
 pick('Induction',IND,'ind');head('Engine parts');toggles(PERF);el(P,'p','Camshaft and headers change the numbers only; they sit inside the engine bay.');
 P.scrollTop=keep;
}
const refresh=()=>{ui();build()};

// Saved builds
const KEY='dreamGarage.v1';
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return[]}};
function store(a){try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch{toast('Could not save: browser storage is blocked or full');return false}}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.className='show';clearTimeout(tt);tt=setTimeout(()=>t.className='',2200)}
$('#bSave').onclick=()=>{const name=prompt('Name this build',S.name||CARS[S.car].n);if(!name)return;const a=load().filter(x=>x.name!=name);S.name=name;a.push({...S});if(store(a))toast('Saved '+name)};
function collection(){const d=$('#list'),a=load();d.innerHTML='';if(!a.length)el(d,'p','No builds yet. Choose Save build to add one.');
 a.forEach((x,i)=>{const r=el(d,'div','',null,'item');el(r,'span',`${x.name} (${CARS[x.car].n})`);el(r,'button','Open',()=>{S={...x};$('#coll').close();refresh()});el(r,'button','Delete',()=>{if(confirm('Delete '+x.name+'?')){a.splice(i,1);store(a);collection()}})})}
$('#bColl').onclick=()=>{collection();$('#coll').showModal()};

// Camera
let th=.7,ph=1.3,dist=8,cur=[th,ph,dist],spin=true;const pts=new Map();let gap=0;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),zoom=f=>dist=clamp(dist*f,4,11);
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);gap=0};
canvas.onpointerup=canvas.onpointercancel=e=>{pts.delete(e.pointerId);gap=0};
canvas.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;pts.set(e.pointerId,e);
 if(pts.size==1){th-=(e.clientX-o.clientX)*.008;ph=clamp(ph-(e.clientY-o.clientY)*.005,.4,1.52)}
 else{const [p,q]=[...pts.values()],g=Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY);if(gap)zoom(gap/g);gap=g}};
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(1+Math.sign(e.deltaY)*.08)},{passive:false});
const setSpin=v=>{spin=v;$('#bSpin').textContent='Spin: '+(v?'on':'off')};
$('#bSpin').onclick=()=>setSpin(!spin);
$('#bReset').onclick=()=>{th=.7;ph=1.3;dist=8};
$('#bCars').onclick=()=>{$('#cars').classList.toggle('open');$('#tune').classList.remove('open')};
$('#bTune').onclick=()=>{$('#tune').classList.toggle('open');$('#cars').classList.remove('open')};
// Photo mode
const LIGHTS={Showroom:['#ffffff','#ff1f2d','#08090b',1.4],'Red line':['#ff5560','#ff1f2d','#120204',1.8],Ice:['#bfe0ff','#2a7bff','#05101c',1.6],Sunset:['#ffb066','#ff3d81','#1c0b12',1.7]};
function mood(n){const [k,r,bg,i]=LIGHTS[n];key.color.set(k);key.intensity=i;rimL.color.set(r);scene.background=col(bg);room.visible=!document.body.classList.contains('photo')||n=='Showroom'}
function photo(on){document.body.classList.toggle('photo',on);$('#photo').hidden=!on;setSpin(!on);mood(on?$('#light').value:'Showroom')}
$('#bPhoto').onclick=()=>photo(true);$('#bExit').onclick=()=>photo(false);
$('#light').onchange=e=>mood(e.target.value);
$('#angle').onchange=e=>{[th,ph]=e.target.value.split(',').map(Number)};
$('#bShot').onclick=()=>{R.render(scene,cam);canvas.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='dream-garage.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)})};

new ResizeObserver(()=>{const w=canvas.clientWidth,h=canvas.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?58:38;cam.updateProjectionMatrix()}).observe(canvas);
mood('Showroom');refresh();setSpin(!matchMedia('(prefers-reduced-motion:reduce)').matches);
R.setAnimationLoop(()=>{if(spin&&!pts.size)th+=.0025;cur=cur.map((v,i)=>v+([th,ph,dist][i]-v)*.1);const [t,p,d]=cur;
 cam.position.set(d*Math.sin(p)*Math.sin(t),d*Math.cos(p)+.5,d*Math.sin(p)*Math.cos(t));cam.lookAt(0,.6,0);R.render(scene,cam)});

// tap a part of the car to choose which material is paint or rims
let down;canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
canvas.addEventListener('pointerup',e=>{if(!picking||!car||Math.hypot(e.clientX-down[0],e.clientY-down[1])>8)return;
 const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);
 const hit=ray.intersectObject(car,true)[0];if(!hit)return;S[picking]=hit.object.material.name;if(picking=='pm')S.paint=S.paint||'#d9140e';else S.rim=S.rim||'Gloss black';picking=null;refresh()});
