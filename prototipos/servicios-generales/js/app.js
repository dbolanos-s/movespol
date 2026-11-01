(function(){"use strict";
/* ---------- configuración de Servicios Generales (se guarda en el navegador) ---------- */
const KEY="movespol-gerencia-v1";
const DEFCFG={thrStop:30,thrBikes:5,thrOcc:90,waitMin:3,auto:true,expressOn:true,completaOn:true,expressMax:2};
let CFG=Object.assign({},DEFCFG);
try{const r=localStorage.getItem(KEY);if(r)CFG=Object.assign(CFG,JSON.parse(r))}catch(e){}
const saveCfg=()=>{try{localStorage.setItem(KEY,JSON.stringify(CFG))}catch(e){}};

const MAP={"road": "M175 189 L176 192 L196 203 L199 206 L197 222 L197 244 L200 269 L210 299 L220 314 L227 320 L242 325 L260 324 L277 321 L309 321 L329 325 L349 332 L378 347 L380 349 L377 352 L379 355 L403 367 L436 394 L482 428 L506 441 L521 446 L532 448 L552 448 L570 444 L598 434 L613 431 L631 432 L646 437 L663 448 L684 465 L741 519 L741 521 L704 554 L702 558 L705 558 L743 523 L745 523 L803 582 L803 585 L797 597 L792 604 L785 610 L771 613 L724 635 L704 643 L680 650 L661 650 L642 642 L625 627 L619 618 L616 610 L613 609 L613 612 L619 624 L625 632 L635 641 L649 649 L661 653 L679 653 L692 650 L722 639 L769 617 L789 611 L796 604 L806 586 L810 586 L826 593 L842 592 L876 578 L977 541 L975 534 L972 531 L835 583 L821 580 L811 574 L799 564 L724 486 L671 438 L665 429 L660 416 L659 388 L666 358 L680 318 L680 302 L674 288 L664 276 L644 260 L619 243 L605 229 L602 223 L602 213 L604 207 L604 184 L596 158 L581 133 L572 122 L554 105 L544 103 L528 109 L510 123 L469 163 L449 179 L429 190 L415 191 L405 187 L394 179 L376 160 L340 115 L320 96 L311 90 L295 83 L274 82 L264 85 L250 93 L240 102 L227 119 L215 142 L204 175 L200 199 L196 200 L178 189Z M651 406 L654 407 L658 425 L663 435 L668 441 L667 444 L644 431 L632 427 L632 425 L638 421Z M235 116 L247 102 L257 94 L267 89 L285 86 L303 91 L317 100 L336 118 L372 163 L391 183 L406 193 L416 196 L424 196 L444 188 L463 175 L513 127 L531 113 L542 108 L548 108 L554 111 L577 136 L593 163 L598 178 L600 190 L600 201 L597 214 L597 222 L600 230 L605 237 L616 247 L653 273 L668 288 L675 302 L675 319 L661 358 L655 388 L646 405 L635 417 L628 422 L618 426 L598 429 L567 440 L554 443 L540 444 L525 442 L514 439 L508 433 L487 423 L432 383 L408 363 L409 362 L400 355 L378 341 L352 328 L332 321 L306 316 L280 316 L255 320 L240 320 L230 316 L218 303 L207 278 L202 249 L202 217 L205 193 L212 164 L219 145Z", "fac": {"fcnm": {"d": "M222 197 L212 205 L207 220 L207 255 L213 278 L225 300 L237 311 L251 314 L269 310 L280 301 L285 270 L297 253 L299 241 L296 229 L291 220 L280 211 L240 196Z", "cx": 249.58864556009678, "cy": 252.26287643099695}, "fiec": {"d": "M224 148 L218 167 L218 181 L221 188 L226 192 L255 196 L281 208 L301 208 L309 203 L317 193 L318 183 L312 174 L292 165 L252 136 L240 135 L234 137Z", "cx": 264.02922785579017, "cy": 174.64651445313896}, "fict": {"d": "M328 158 L319 166 L319 178 L333 208 L336 232 L345 243 L356 248 L367 248 L383 239 L393 227 L395 204 L392 193 L383 177 L366 162 L348 156Z", "cx": 357.90701719178537, "cy": 200.7224229045421}, "fimcp": {"d": "M246 109 L245 117 L248 125 L299 163 L310 163 L334 150 L353 151 L353 146 L348 138 L336 126 L322 118 L308 116 L296 119 L281 119 L273 116 L263 105 L258 103 L251 104Z", "cx": 298.0886763313904, "cy": 134.34120460319832}, "fadcom": {"d": "M582 72 L572 62 L550 57 L520 59 L493 66 L475 75 L462 87 L455 103 L456 117 L459 123 L468 130 L485 129 L526 100 L537 97 L555 99 L572 97 L582 85Z", "cx": 514.0649260698045, "cy": 88.79874725208539}, "fimcm": {"d": "M414 221 L408 228 L403 242 L404 254 L409 263 L415 268 L439 278 L458 295 L468 299 L475 297 L483 284 L487 269 L487 256 L480 240 L466 228 L446 218 L427 216Z", "cx": 447.1773483628556, "cy": 254.02054034711037}, "fcsh": {"d": "M160 278 L150 300 L150 320 L158 340 L172 356 L197 371 L219 377 L243 376 L256 371 L266 363 L270 355 L270 345 L267 339 L255 331 L227 332 L216 327 L205 315 L201 306 L198 285 L189 273 L183 270 L172 270Z", "cx": 201.38425992779784, "cy": 331.7489530685921}, "fcv": {"d": "M683 350 L673 362 L666 383 L667 410 L678 434 L704 453 L738 491 L763 514 L775 519 L790 519 L812 508 L824 492 L824 478 L804 446 L794 411 L778 384 L754 361 L727 347 L715 344 L696 344Z", "cx": 743.5550603694952, "cy": 428.61842092144485}, "copol": {"d": "M844 466 L844 487 L852 506 L872 528 L885 535 L896 534 L923 519 L933 516 L949 515 L969 520 L979 519 L996 505 L1008 481 L1007 468 L997 456 L948 452 L933 445 L916 431 L899 426 L882 428 L864 437 L852 449Z", "cx": 918.2878812951624, "cy": 480.7760218434552}, "lake": {"d": "M490 151 L463 176 L473 187 L473 202 L446 203 L440 207 L440 211 L443 214 L456 212 L475 217 L482 217 L486 214 L501 214 L523 233 L524 247 L522 253 L535 256 L561 288 L561 300 L557 308 L550 314 L550 317 L564 317 L564 326 L558 332 L558 335 L566 342 L568 356 L575 361 L575 368 L582 369 L582 361 L570 345 L570 336 L579 324 L585 320 L598 320 L622 331 L625 331 L626 327 L599 306 L594 294 L586 292 L577 283 L571 271 L571 261 L557 244 L557 232 L551 230 L542 221 L520 186 L520 178 L533 160 L547 159 L552 161 L551 156 L544 150 L529 150 L514 156 L501 156Z", "cx": 530.8074970877017, "cy": 234.6176360459311}}, "comp": [[969.6, 538.4], [841.0, 585.9], [831.8, 586.9], [820.0, 584.7], [810.0, 579.6], [800.0, 571.7], [733.0, 503.0], [690.0, 463.1], [674.0, 450.3], [634.6, 430.0], [632.4, 426.5], [633.7, 421.8], [621.0, 427.7], [596.0, 432.5], [559.5, 444.0], [537.0, 445.6], [522.0, 443.3], [506.2, 437.2], [480.0, 421.9], [456.0, 405.1], [376.0, 343.7], [354.0, 332.0], [330.0, 323.5], [313.0, 319.8], [282.0, 319.0], [247.0, 322.0], [238.0, 321.1], [231.0, 318.4], [221.7, 312.0], [214.8, 302.7], [205.5, 279.0], [200.5, 251.0], [199.4, 222.9], [202.7, 195.0], [209.6, 165.0], [215.4, 147.2], [220.5, 135.4], [237.0, 110.0], [246.0, 100.5], [256.0, 92.7], [264.8, 87.8], [273.3, 85.2], [284.0, 84.4], [295.0, 86.2], [304.0, 89.6], [313.0, 94.6], [329.0, 108.0], [342.9, 123.0], [373.8, 161.0], [395.0, 182.1], [408.0, 190.3], [415.7, 192.3], [422.4, 192.6], [430.0, 191.3], [438.0, 188.0], [458.0, 175.1], [474.5, 161.9], [516.0, 121.9], [528.0, 112.8], [536.0, 108.6], [542.9, 106.5], [547.6, 106.6], [552.4, 108.4], [562.0, 116.1], [577.1, 133.0], [586.7, 147.0], [594.9, 162.9], [599.4, 176.2], [601.2, 186.0], [601.9, 197.0], [600.2, 219.3], [601.5, 225.0], [604.5, 231.0], [617.0, 243.8], [642.6, 261.6], [659.8, 276.3], [670.5, 289.0], [676.8, 303.0], [678.1, 312.8], [677.3, 319.1], [661.7, 366.0], [657.7, 384.0], [656.4, 397.3], [653.3, 402.3], [633.8, 422.4], [632.4, 426.4], [633.9, 429.4], [668.0, 446.8], [680.0, 454.4], [731.0, 501.0], [800.0, 571.7], [810.0, 579.5], [819.0, 584.3], [830.0, 586.9], [841.0, 586.1], [969.6, 538.4]], "ego": [[969.6, 538.4], [841.0, 585.9], [831.8, 586.9], [820.0, 584.7], [810.0, 579.6], [800.0, 571.7], [733.0, 503.0], [690.0, 463.1], [674.0, 450.3], [634.6, 430.0], [632.4, 426.5], [633.7, 421.8], [621.0, 427.7], [596.0, 432.5], [559.5, 444.0], [537.0, 445.6], [522.0, 443.3], [506.2, 437.2], [480.0, 421.9], [456.0, 405.1], [376.0, 343.7], [354.0, 332.0], [330.0, 323.5], [308.0, 319.3], [282.0, 319.0], [248.0, 322.0], [239.0, 321.3], [233.0, 319.4], [223.2, 313.4], [216.2, 305.1], [208.5, 288.0], [203.9, 273.0], [200.5, 251.0], [199.4, 222.9], [201.0, 206.0], [204.3, 187.4]]};
MAP.fac.rectorado={d:"M312 270 L325 258 L350 252 L378 255 L394 268 L397 288 L392 304 L376 314 L350 317 L325 314 L311 303 L308 285 Z",cx:352,cy:285};
const mod=(x,L)=>((x%L)+L)%L;
function mkPath(pts){const c=[0];for(let i=1;i<pts.length;i++)c.push(c[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return{pts,c,L:c[c.length-1]}}
const P_COMP=mkPath(MAP.comp), P_GO=mkPath(MAP.ego);
const P_EXP=mkPath(MAP.ego.concat(MAP.ego.slice(0,-1).reverse()));
function ptAt(P,s){s=mod(s,P.L);let lo=0,hi=P.c.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(P.c[m]<=s)lo=m;else hi=m}
  const t=(s-P.c[lo])/((P.c[hi]-P.c[lo])||1);return[P.pts[lo][0]+(P.pts[hi][0]-P.pts[lo][0])*t,P.pts[lo][1]+(P.pts[hi][1]-P.pts[lo][1])*t]}
function snapTo(P,raw,maxIdx){let bi=0,bd=1e12;const n=maxIdx==null?P.pts.length:maxIdx+1;for(let i=0;i<n;i++){const d=(P.pts[i][0]-raw[0])**2+(P.pts[i][1]-raw[1])**2;if(d<bd){bd=d;bi=i}}return{s:P.c[bi],x:P.pts[bi][0],y:P.pts[bi][1]}}
function segPts(P,a,b){const out=[],L=P.L;let d=mod(b-a,L);if(d<1)d=L;for(let t=0;t<=d;t+=9)out.push(ptAt(P,a+t));out.push(ptAt(P,a+d));return out}

/* paradas (coordenadas de tu mapa 1200×675) · orden de la ruta Completa */
const STOPS={
  garita:{name:"Garita",  sub:"Acceso principal",raw:[969,538],n:1,lab:[-2,26,"middle"]},
  fcv:   {name:"FCV",     sub:"FCV · COPOL",      raw:[705,478],n:2,lab:[-12,5,"end"]},
  rectorado:{name:"Rectorado",sub:"Rectorado · BiciPOL",raw:[335,322],n:3,bike:true,lab:[0,24,"middle"]},
  fcnm:  {name:"FCNM",    sub:"FCNM",             raw:[203,272],n:4,lab:[-12,5,"end"]},
  fiec:  {name:"FIEC",    sub:"FIEC · FICT",      raw:[205,187],n:5,lab:[-12,5,"end"]},
  fimcp: {name:"FIMCP",   sub:"FIMCP",            raw:[322,112],n:6,lab:[0,-14,"middle"]},
  fadcom:{name:"FADCOM",  sub:"FADCOM",           raw:[505,128],n:7,lab:[0,22,"middle"]},
  fcsh:  {name:"FCSH",    sub:"FCSH · solo Express",raw:[222,320],n:8,lab:[-4,24,"middle"]}
};
const STOP_IDS=Object.keys(STOPS);
STOPS.garita.s=0;
{const iJ=P_COMP.pts.findIndex(p=>Math.hypot(p[0]-641,p[1]-425)<8);
 STOP_IDS.forEach(id=>{const q=snapTo(P_COMP,STOPS[id].raw,id==="fcv"?iJ:null);Object.assign(STOPS[id],{x:q.x,y:q.y,sC:id==="garita"?0:q.s})});
 const f=snapTo(P_GO,STOPS.fcsh.raw);STOPS.fcsh.sE=P_EXP.L-f.s;STOPS.fiec.sE=P_GO.L;STOPS.garita.sE=0;
 STOPS.fcsh.x=f.x;STOPS.fcsh.y=f.y;}
const ROUTES={
  completa:{name:"Completa",P:P_COMP,stops:STOP_IDS.filter(i=>i!=="fcsh").map(id=>({id,s:STOPS[id].sC})).sort((a,b)=>a.s-b.s)},
  express:{name:"Express",P:P_EXP,stops:[{id:"garita",s:0},{id:"fiec",s:STOPS.fiec.sE},{id:"fcsh",s:STOPS.fcsh.sE}]}
};
STOPS.fiec.x=P_GO.pts[P_GO.pts.length-1][0];STOPS.fiec.y=P_GO.pts[P_GO.pts.length-1][1];
/* correspondencia aproximada mapa ↔ GPS (calibrar con coordenadas reales de cada parada) */
const GEO={lat0:-2.1462,lon0:-79.9655,px:560,py:330,k:2.7e-5};
const llToMap=(lat,lon)=>[GEO.px+(lon-GEO.lon0)/GEO.k,GEO.py-(lat-GEO.lat0)/GEO.k];
function nearestStop(lat,lon){const m=llToMap(lat,lon);let b=null,bd=1e12;STOP_IDS.forEach(id=>{const d=Math.hypot(STOPS[id].x-m[0],STOPS[id].y-m[1]);if(d<bd){bd=d;b=id}});return{id:b,d:bd*3,inside:m[0]>60&&m[0]<1100&&m[1]>20&&m[1]<640}}

const V=2.7, DWELL=20, THRESH=30, DOT=5, MAXSVC=3;
const SCEN={
  entrada:{label:"Entrada · 7:00 a.m.",clock:7*60,board:150,decay:75,
    lam:{garita:0.95,fcv:0.012,rectorado:0.03,fcnm:0.02,fiec:0.02,fimcp:0.012,fadcom:0.008,fcsh:0.006},
    init:{garita:76,fcv:5,rectorado:9,fcnm:10,fiec:11,fimcp:4,fadcom:3,fcsh:3}},
  salida:{label:"Salida",clock:17*60,board:45,
    lam:{garita:0.008,fcv:0.03,rectorado:0.05,fcnm:0.06,fiec:0.06,fimcp:0.16,fadcom:0.03,fcsh:0.15},
    init:{garita:3,fcv:20,rectorado:30,fcnm:40,fiec:36,fimcp:72,fadcom:16,fcsh:68}}
};
const TYPES=["G","P","G"];
let scen="entrada",clock,students,buses,lastDep,hist,histT;
const mk=(id,type,o)=>Object.assign({id,type,cap:type==="G"?55:30,state:"queue",route:null,s:0,ri:0,pax:0,timer:0,dwell:0,alight:0,dep:null,qAt:0},o);
function nextIdx(route,s){const st=ROUTES[route].stops;for(let i=0;i<st.length;i++)if(st[i].s>s+1e-6)return i;return 0}
function initSim(name){
  scen=name||scen;const C=SCEN[scen];clock=C.clock;lastDep="express";students=Object.assign({},C.init);hist={};histT=0;
  STOP_IDS.forEach(id=>hist[id]=Array(30).fill(C.init[id]));
  const co=ROUTES.completa.stops,eg=ROUTES.express.stops[1].s;
  const B=TYPES.map((t,i)=>mk("B"+(i+1),t,{qAt:i}));buses=B;
  if(scen==="entrada"){
    Object.assign(B[0],{state:"boarding",route:"express",pax:31,timer:80,ri:1});
    Object.assign(B[1],{state:"moving",route:"express",s:eg*0.55,pax:24,dep:clock-3});
  }else{
    Object.assign(B[0],{state:"moving",route:"completa",s:co[4].s-60,pax:21,dep:clock-8});
    Object.assign(B[1],{state:"boarding",route:"express",pax:6,timer:40,ri:1});
  }
  B.forEach(b=>{if(b.state==="moving"){b.ri=nextIdx(b.route,b.s);const R=ROUTES[b.route],n=R.stops.length;b.evt={id:R.stops[(b.ri-1+n)%n].id,down:Math.round(4+Math.random()*7),up:Math.round(6+Math.random()*9),dep:true,t:clock-5,tDep:clock-3}}
    else if(b.state==="boarding")b.evt={id:"garita",down:36,up:b.pax,dep:false,t:clock-2}});
}
const stopName=id=>STOPS[id].name;
const fmtT=m=>{m=Math.floor(m);return String(Math.floor(m/60)%24).padStart(2,"0")+":"+String(m%60).padStart(2,"0")};
const serving=ex=>buses.filter(b=>b!==ex&&(b.state==="moving"||b.state==="dwell"||b.state==="boarding"));
const expressRunning=ex=>serving(ex).filter(b=>b.route==="express").length;
function chooseRoute(b){if(CFG.expressOn===false)return"completa";if(CFG.completaOn===false)return"express";
  if(scen==="entrada"&&students.garita>=CFG.thrStop)return expressRunning(b)<CFG.expressMax?"express":"completa";
  return lastDep==="completa"?"express":"completa";
}
function startBoarding(){
  if(buses.some(b=>b.state==="boarding")||serving(null).length>=MAXSVC)return;
  const q=buses.filter(b=>b.state==="queue").sort((a,b)=>a.qAt-b.qAt);if(!q.length)return;
  const pick=(students.garita>=25&&q.find(b=>b.type==="G"))||q[0];
  pick.route=chooseRoute(pick);pick.state="boarding";pick.timer=SCEN[scen].board;pick.ri=1;pick.s=0;
}
function board(b,dt,id){const space=b.cap-b.pax;if(space<=0)return;const n=Math.min(space,students[id],0.9*dt);if(n>0){b.pax+=n;students[id]-=n;if(b.evt)b.evt.up+=n}}
function depart(b){if(b.evt){b.evt.dep=true;b.evt.tDep=clock}b.state="moving";b.s=0;b.ri=1;b.dep=clock;lastDep=b.route;startBoarding()}
function arrive(b,id){
  if(id==="garita"){b.evt={id:"garita",down:b.pax,up:0,dep:false,t:clock};b.pax=0;b.state="queue";b.route=null;b.s=0;b.ri=0;b.qAt=clock;b.dep=null;startBoarding();return}
  b.evt={id,down:0,up:0,dep:false,t:clock};b.state="dwell";b.dwell=DWELL;b.alight=b.pax*((b.route==="express"&&id==="fiec")?0.9:id==="fcsh"?0.5:0.3)}
function stepBus(b,dt){
  if(b.state==="queue")return;
  if(b.state==="boarding"){b.timer-=dt;board(b,dt,"garita");if(b.pax>=b.cap-0.01){b.pax=b.cap;depart(b)}else if(b.timer<=0&&CFG.auto)depart(b);return}
  const R=ROUTES[b.route],n=R.stops.length;
  if(b.state==="dwell"){const id=R.stops[(b.ri-1+n)%n].id;const a=Math.min(b.alight,1.2*dt);b.pax-=a;b.alight-=a;if(b.evt)b.evt.down+=a;board(b,dt,id);b.dwell-=dt;if(b.dwell<=0){b.state="moving";if(b.evt){b.evt.dep=true;b.evt.tDep=clock}}return}
  const st=R.stops[b.ri],rem=mod(st.s-b.s,R.P.L),step=V*dt;
  if(step>=rem){b.s=st.s;b.ri=(b.ri+1)%n;arrive(b,st.id)}else b.s=mod(b.s+step,R.P.L);
}
function stepStudents(dt){
  const C=SCEN[scen],wave=1+0.35*Math.sin(clock/7);
  STOP_IDS.forEach(id=>{const lam=(id==="garita"&&C.decay)?C.lam[id]*Math.max(0.1,1-(clock-C.clock)/C.decay):C.lam[id];students[id]+=lam*wave*dt*(0.6+Math.random()*0.8);students[id]-=students[id]*0.0008*dt;students[id]=Math.min(80,Math.max(0,students[id]))});
  if(scen==="salida"&&Math.random()<dt/90){const id=STOP_IDS[Math.floor(Math.random()*STOP_IDS.length)];if(id!=="garita")students[id]=Math.min(80,students[id]+6+Math.random()*8)}
  histT+=dt;if(histT>=6){histT=0;STOP_IDS.forEach(id=>{hist[id].push(students[id]);if(hist[id].length>30)hist[id].shift()})}
}
function eta(b,id){
  if(b.state==="queue")return null;
  const R=ROUTES[b.route],n=R.stops.length,L=R.P.L;let t=0,ri=b.ri,s=b.s;
  if(b.state==="boarding"){if(id==="garita")return 0;t=Math.max(0,b.timer);s=0;ri=1}
  else if(b.state==="dwell"){const cur=R.stops[(ri-1+n)%n];if(cur.id===id)return 0;t=Math.max(0,b.dwell);s=cur.s}
  for(let k=0;k<n;k++){const st=R.stops[ri];t+=mod(st.s-s,L)/V;s=st.s;if(st.id===id)return t;t+=st.id==="garita"?SCEN[scen].board:DWELL;ri=(ri+1)%n}
  return null;
}
function legTime(route,from,to){
  const R=ROUTES[route],n=R.stops.length,i=R.stops.findIndex(x=>x.id===from);if(i<0||!R.stops.some(x=>x.id===to))return null;
  let t=0,s=R.stops[i].s,j=i;for(let k=0;k<n;k++){j=(j+1)%n;const st=R.stops[j];t+=mod(st.s-s,R.P.L)/V;s=st.s;if(st.id===to)return t;t+=DWELL}return null}
function stopInfo(id){
  const list=buses.map(b=>({b,e:eta(b,id)})).filter(x=>x.e!=null).sort((a,b)=>a.e-b.e);
  const queued=id==="garita"?buses.filter(b=>b.state==="queue"):[];
  let st="none";if(list.length){const x=list[0];st=x.e<=0.5?"here":x.e<=120?"soon":"wait"}else if(queued.length)st="wait";
  return{list,queued,status:st,n:Math.round(students[id])};
}
const occLevel=b=>{const p=b.pax/b.cap;return p>=0.985?"full":p>=0.75?"high":"ok"};
const etaMin=e=>e<45?"ahora":Math.max(1,Math.round(e/60))+" min";
/* ruta sugerida entre dos paradas */
function planTrip(a,b){
  const opts=[];buses.forEach(x=>{if(x.state==="queue")return;const e=eta(x,a),l=legTime(x.route,a,b);if(e!=null&&l!=null)opts.push({b:x,e,l,arr:e+l})});
  opts.sort((p,q)=>p.arr-q.arr);
  const best=opts[0]||null,other=opts.find(o=>best&&o.b.route!==best.b.route)||null;
  const served={completa:legTime("completa",a,b)!=null,express:legTime("express",a,b)!=null};
  return{best,other,served,queued:a==="garita"?buses.filter(x=>x.state==="queue").length:0};
}
let hooks={};
function tick(speed){const dt=0.25*speed;clock+=dt/60;stepStudents(dt);buses.forEach(b=>stepBus(b,dt));startBoarding();if(hooks.after)hooks.after()}
initSim("entrada");

/* =====================================================================
   CONSOLA DE GERENCIA
   ===================================================================== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function put(el,h){if(el&&el.__h!==h){el.__h=h;el.innerHTML=h}}
const pctOf=b=>Math.min(100,Math.round(100*b.pax/b.cap));
const OCCT={ok:"Disponible",high:"Ocupación alta",full:"Completo"};
const bn=b=>b.id.slice(1);
const routeChip=r=>'<span class="rchip '+(r==="express"?"ex":"co")+'">'+(r==="express"?"Express":"Completa")+"</span>";
function glyph(type){
  return type==="G"
  ?'<svg class="gly g" viewBox="0 0 52 26" aria-label="Bus de 55 plazas"><rect x="1" y="1" width="50" height="19" rx="5" fill="currentColor"/><g fill="#fff" opacity=".92"><rect x="5" y="5" width="7" height="7" rx="1.2"/><rect x="14" y="5" width="7" height="7" rx="1.2"/><rect x="23" y="5" width="7" height="7" rx="1.2"/><rect x="32" y="5" width="7" height="7" rx="1.2"/><rect x="42" y="5" width="7" height="11" rx="1.2"/></g><circle cx="12" cy="21" r="3.6" fill="#0B1B3F"/><circle cx="40" cy="21" r="3.6" fill="#0B1B3F"/></svg>'
  :'<svg class="gly p" viewBox="0 0 32 26" aria-label="Bus de 30 plazas"><rect x="1" y="5" width="30" height="15" rx="5" fill="currentColor"/><g fill="#fff" opacity=".92"><rect x="5" y="9" width="6" height="6" rx="1.2"/><rect x="13" y="9" width="6" height="6" rx="1.2"/><rect x="22" y="9" width="7" height="8" rx="1.2"/></g><circle cx="9" cy="21" r="3.2" fill="#0B1B3F"/><circle cx="24" cy="21" r="3.2" fill="#0B1B3F"/></svg>';
}
function nextStopOf(b){if(b.state==="queue")return null;const R=ROUTES[b.route],n=R.stops.length;return R.stops[b.state==="dwell"?(b.ri-1+n)%n:b.ri].id}
const qRank=b=>buses.filter(x=>x.state==="queue").sort((a,c)=>a.qAt-c.qAt).indexOf(b);
function busWhere(b){
  if(b.state==="queue")return "En espera en Garita";
  if(b.state==="boarding")return "Llenándose en Garita";
  const id=b.evt?b.evt.id:"garita",ns=nextStopOf(b);
  if(b.state==="dwell")return "En parada "+stopName(id);
  return "En ruta hacia "+(ns?stopName(ns):"—");
}
function spark(vals,w,h){
  const mx=Math.max(60,...vals),n=vals.length,pts=vals.map((v,i)=>[i*(w/(n-1)),h-3-(v/mx)*(h-8)]);
  const line=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" "),last=pts[n-1],ty=h-3-(CFG.thrStop/mx)*(h-8);
  return '<svg viewBox="0 0 '+w+" "+h+'" width="100%" height="'+h+'" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="'+w+'" y1="'+ty.toFixed(1)+'" y2="'+ty.toFixed(1)+'" stroke="#B9C6E4" stroke-dasharray="3 4"/><path d="'+line+" L"+w+" "+h+" L0 "+h+'Z" fill="rgba(36,86,230,.12)"/><path d="'+line+'" fill="none" stroke="#1E4FD0" stroke-width="2" stroke-linejoin="round"/><circle cx="'+last[0]+'" cy="'+last[1].toFixed(1)+'" r="3" fill="#012363"/></svg>';
}
const IC={
  ctrl:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  desp:'<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  alert:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>',
  rutas:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a3 3 0 0 1 0 6h-4a3 3 0 0 0 0 6h5.5"/>',
  bici:'<circle cx="6" cy="16" r="3.2"/><circle cx="18" cy="16" r="3.2"/><path d="M6 16l4-8h5l3 8M10 8H8M13 12l-3.5 4"/>',
  stats:'<path d="M5 20V11M11 20V4M17 20v-6M3 20h18"/>',
  gtsi:'<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/>',
  prop:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  sens:'<circle cx="12" cy="12" r="2.5"/><path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9M4.5 4.5a10.6 10.6 0 0 0 0 15M19.5 4.5a10.6 10.6 0 0 1 0 15"/>',
  integ:'<path d="M9 7H6a4 4 0 0 0 0 8h3M15 7h3a4 4 0 0 1 0 8h-3M8 11h8"/>',
  lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  tool:'<path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  cam:'<path d="M3 8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M15 10l6-3v10l-6-3"/>',
  people:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.6 3-5.4 6-5.4s5.4 1.8 6 5.4"/><circle cx="17" cy="9" r="2.4"/>'
};
const svgI=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+"</svg>";
const VIEWS=[
 {id:"ctrl",t:"Centro de control",ic:"ctrl"},
 {id:"desp",t:"Despacho de buses",ic:"desp",title:"Despacho de buses"},
 {id:"alert",t:"Reglas de alerta",ic:"alert"},
 {id:"rutas",t:"Rutas y logística",ic:"rutas"},
 {id:"bici",t:"BiciPOL",ic:"bici"},
 {id:"cam",t:"Fuentes y cámaras",ic:"cam",title:"Fuentes de datos y cámaras de parada"},
 {id:"stats",t:"Estadísticas",ic:"stats"},
 {id:"prop",t:"Propuestas",ic:"prop",title:"Propuestas para la app a partir de la reunión"}
];

/* ---------- estado de la consola ---------- */
let page="adm",view="ctrl",selBus=null,selStop=null,ALERTS=[],acks={},seenKeys={},pend={},prev={},TRIPS=0;
const ORDERS=[],LOG=[],DEPS=[];let ordN=0;
const F={bus:"B1",type:"depart_ex",stop:"fcnm",min:2};
let bikeSt,bikeTrips,bikeFlow;
function applyCfg(){SCEN.entrada.board=CFG.waitMin*60;SCEN.salida.board=CFG.waitMin*60}
function logE(txt,k){LOG.unshift({t:clock,txt,k:k||"info"});if(LOG.length>60)LOG.pop();if(k==="order"&&typeof aud==="function")aud("Servicios Generales",txt)}
function toast(title,msg,kind){const el=document.createElement("div");el.className="toast "+(kind||"");el.innerHTML="<b>"+esc(title)+"</b><span>"+esc(msg||"")+"</span>";const t=$("#toasts");t.appendChild(el);while(t.children.length>3)t.firstChild.remove();setTimeout(()=>el.remove(),5200)}

/* ---------- BiciPOL (simulado) ---------- */
function initBikes(){bikeSt={garita:{bays:12,bikes:8},rectorado:{bays:12,bikes:6}};bikeTrips=[];bikeFlow={gr:0,rg:0};pend={}}
function bikeStep(dt){
  const lam=scen==="entrada"?{gr:0.012,rg:0.003}:{gr:0.003,rg:0.012};
  ["gr","rg"].forEach(k=>{const from=k==="gr"?"garita":"rectorado",to=k==="gr"?"rectorado":"garita";
    if(Math.random()<lam[k]*dt&&bikeSt[from].bikes>0){bikeSt[from].bikes--;bikeFlow[k]++;bikeTrips.push({to,t:clock+5+Math.random()*3})}});
  for(let i=bikeTrips.length-1;i>=0;i--){const tr=bikeTrips[i];if(clock>=tr.t){const s=bikeSt[tr.to];if(s.bikes<s.bays)s.bikes++;bikeTrips.splice(i,1)}}
  Object.keys(pend).forEach(id=>{if(clock>=pend[id].t){const s=bikeSt[id];s.bikes=Math.min(s.bays,s.bikes+pend[id].n);logE("Llegó la reposición a "+stopName(id)+": +"+pend[id].n+" bicicletas","ok");delete pend[id]}});
}
function restock(id){if(pend[id])return{ok:false,msg:"Ya hay una reposición en camino a "+stopName(id)};pend[id]={t:clock+5,n:6};logE("Reposición solicitada para "+stopName(id)+" (6 bicicletas)","order");return{ok:true,msg:"Reposición de 6 bicicletas en camino a "+stopName(id)}}
function moveBikes(from){const to=from==="garita"?"rectorado":"garita",a=bikeSt[from],b=bikeSt[to],n=Math.min(3,a.bikes,b.bays-b.bikes);if(n<=0)return{ok:false,msg:"No se pueden mover bicicletas desde "+stopName(from)};a.bikes-=n;b.bikes+=n;logE("Se movieron "+n+" bicicletas de "+stopName(from)+" a "+stopName(to),"order");return{ok:true,msg:n+" bicicletas movidas de "+stopName(from)+" a "+stopName(to)}}

/* ---------- decisiones de despacho de Servicios Generales ---------- */
function orderText(type,p){switch(type){
  case"depart_ex":return"Salida autorizada · Ruta Express";
  case"depart_co":return"Salida autorizada · Ruta Completa";
  case"wait":return"Espera ampliada "+(p.min||2)+" min en Garita";
  case"hold":return"Bus retenido en Garita (+5 min)";
  case"prepare":return"Salida preparada · bus en cola de Garita";
  case"go_stop":return"Refuerzo hacia "+stopName(p.stop);
  default:return"—"}}
function sendOrder(busId,type,p){
  p=p||{};const b=buses.find(x=>x.id===busId);if(!b)return{ok:false,msg:"Bus no encontrado"};
  const isDep=type==="depart_ex"||type==="depart_co";
  if(isDep&&b.state!=="boarding")return{ok:false,msg:"El Bus "+bn(b)+" no está abordando en Garita; la salida solo aplica al bus que se está llenando."};
  if((type==="wait"||type==="hold")&&b.state!=="boarding")return{ok:false,msg:"Esa decisión solo aplica al bus que está abordando en Garita."};
  const text=orderText(type,p);let extra="";
  if(isDep){b.route=type==="depart_ex"?"express":"completa";depart(b);extra=" · salió con "+Math.round(b.pax)+" estudiantes"}
  else if(type==="wait")b.timer=Math.max(0,b.timer)+(p.min||2)*60;
  else if(type==="hold")b.timer=Math.max(0,b.timer)+300;
  ORDERS.unshift({n:++ordN,t:clock,bus:busId,type,text});
  logE("Bus "+bn(b)+": "+text,"order");
  return{ok:true,msg:"Bus "+bn(b)+": "+text+extra}}
function reinforce(stopId){
  const boarding=buses.find(x=>x.state==="boarding"),q=buses.filter(x=>x.state==="queue").sort((a,c)=>a.qAt-c.qAt)[0];
  if(stopId==="garita"){
    if(boarding)return sendOrder(boarding.id,"depart_ex");
    if(q)return sendOrder(q.id,"prepare");
    return{ok:false,msg:"Todos los buses están en ruta; el primero que regrese a Garita saldrá de inmediato."};
  }
  if(boarding)return sendOrder(boarding.id,stopId==="fcsh"?"depart_ex":"depart_co");
  const near=buses.filter(b=>(b.state==="moving"||b.state==="dwell")&&b.cap-b.pax>8).map(b=>({b,e:eta(b,stopId)})).filter(x=>x.e!=null&&x.e<=300).sort((a,c)=>a.e-c.e)[0];
  if(near)return sendOrder(near.b.id,"go_stop",{stop:stopId});
  if(q)return sendOrder(q.id,"prepare");
  return{ok:false,msg:"No hay buses disponibles ahora; el primero que regrese a Garita puede salir hacia "+stopName(stopId)+"."};
}

/* ---------- alertas ---------- */
function computeAlerts(){
  const A=[];
  STOP_IDS.forEach(id=>{const n=Math.round(students[id]);if(n>=CFG.thrStop)A.push({key:"c:"+id,kind:"conc",lvl:n>=CFG.thrStop*1.5?"crit":"warn",icon:"people",title:"Alta concentración en "+stopName(id),text:n+" estudiantes esperando (umbral "+CFG.thrStop+")",actions:[{a:"reinforce",label:"Despachar refuerzo",stop:id}]})});
  Object.keys(bikeSt).forEach(id=>{const s=bikeSt[id];if(s.bikes<=CFG.thrBikes)A.push({key:"b:"+id,kind:"bike",lvl:s.bikes<=1?"crit":"warn",icon:"bici",title:"Pocas bicicletas en "+stopName(id),text:"Quedan "+s.bikes+" de "+s.bays+(pend[id]?" · reposición en camino":""),actions:pend[id]?[]:[{a:"restock",label:"Solicitar reposición",stop:id},{a:"move",label:"Mover desde la otra estación",from:id==="garita"?"rectorado":"garita"}]})});
  buses.forEach(b=>{
    if((b.state==="moving"||b.state==="dwell")&&pctOf(b)>=CFG.thrOcc)A.push({key:"o:"+b.id,kind:"occ",lvl:"warn",icon:"desp",title:"Bus "+bn(b)+" casi lleno",text:pctOf(b)+"% de ocupación · "+busWhere(b),actions:[{a:"reinforce",label:"Enviar refuerzo",stop:nextStopOf(b)||"garita"}]});
    if(b.state==="boarding"&&!CFG.auto&&b.timer<=0)A.push({key:"h:"+b.id,kind:"hold",lvl:"warn",icon:"desp",title:"Bus "+bn(b)+" espera tu autorización de salida",text:"Modo manual · "+Math.floor(b.pax)+"/"+b.cap+" a bordo",actions:[{a:"release",label:"Autorizar salida Completa",bus:b.id,route:"completa"},{a:"release",label:"Autorizar salida Express",bus:b.id,route:"express"}]})});
  return A}
const attended=k=>acks[k]!=null&&clock-acks[k]<4;
function evalAlerts(){
  ALERTS=computeAlerts();const keys={};
  ALERTS.forEach(a=>{keys[a.key]=1;if(!seenKeys[a.key]){seenKeys[a.key]=1;logE("Alerta: "+a.title+" — "+a.text,"alert");if(page==="adm")toast(a.title,a.text,a.lvl==="crit"?"crit":"warn")}});
  Object.keys(seenKeys).forEach(k=>{if(!keys[k]){delete seenKeys[k];delete acks[k]}});
}
function alertHTML(){
  if(!ALERTS.length)return '<div class="empty">Sin alertas. Todo dentro de los umbrales configurados.</div>';
  return ALERTS.slice().sort((a,b)=>(attended(a.key)?1:0)-(attended(b.key)?1:0)||(b.lvl==="crit")-(a.lvl==="crit")).map(a=>{const done=attended(a.key);
    return '<div class="al '+a.lvl+(done?" done":"")+'"><span class="ic">'+svgI(a.icon)+'</span><div><b>'+esc(a.title)+'</b><p>'+esc(a.text)+'</p>'+
      (done?'<div class="row"><span class="pill ok">Atendida · en seguimiento</span></div>':'<div class="row">'+a.actions.map((x,i)=>'<button class="btn sm'+(i?" ghost":"")+'" data-act="'+x.a+'" data-key="'+a.key+'"'+(x.stop?' data-stop="'+x.stop+'"':"")+(x.bus?' data-bus="'+x.bus+'"':"")+(x.route?' data-route="'+x.route+'"':"")+(x.from?' data-from="'+x.from+'"':"")+">"+esc(x.label)+"</button>").join("")+'<button class="btn sm ghost" data-act="ack" data-key="'+a.key+'">Marcar vista</button></div>')+'</div></div>'}).join("")}

/* ---------- seguimiento de salidas (estadísticas) ---------- */
function track(){
  buses.forEach(b=>{const p=prev[b.id]||{state:b.state};
    if(p.state==="boarding"&&b.state==="moving"){DEPS.push({t:clock,bus:b.id,route:b.route,pax:Math.round(b.pax),cap:b.cap});logE("Bus "+bn(b)+" salió de Garita ("+(b.route==="express"?"Express":"Completa")+") con "+Math.round(b.pax)+" estudiantes","info")}
    if(p.state!=="queue"&&p.state!=="boarding"&&b.state==="queue")TRIPS++;
    prev[b.id]={state:b.state}})}

/* =====================================================================
   MAPA EN VIVO
   ===================================================================== */
const MAPW=920,MAPH=590,MAPX=110,MAPY=36;
const OFFS=Array.from({length:16},(_,i)=>{const a=i*2.399963+0.7,r=15+5.2*Math.sqrt(i);return[Math.cos(a)*r,Math.sin(a)*r*0.86]});
const FACLAB={fcnm:["FCNM","#fff"],fiec:["FIEC","#fff"],fict:["FICT","#fff"],fimcp:["FIMCP","#fff"],fadcom:["FADCOM","#fff"],fimcm:["FIMCM","#fff"],fcsh:["FCSH","#4A3B00"],fcv:["FCV","#fff"],copol:["COPOL","#1E3A8A"],rectorado:["RECTORADO","#fff"]};
const FACCOL={fcnm:"#5E419B",fiec:"#6A92AA",fict:"#3A623E",fimcp:"#2070B8",fadcom:"#E62E92",fimcm:"#0BBEC5",fcsh:"#FAE850",fcv:"#4CBB46",copol:"#F9D493",rectorado:"#D2693C"};
const FACDX={fcnm:16,fiec:8},FACDY={rectorado:-14,fadcom:-14,fimcp:-6,fiec:-4,fcv:-10};
const SVGNS="http://www.w3.org/2000/svg";
const BKOFF={garita:[-34,-20],rectorado:[34,-22]};
let admMap=null;
function buildAdmMap(el){
  const gid="hg"+Math.random().toString(36).slice(2,7),lineD=P=>"M"+P.pts.map(p=>p[0]+" "+p[1]).join(" L");
  let h='<svg viewBox="'+MAPX+" "+MAPY+" "+MAPW+" "+MAPH+'" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mapa del campus Gustavo Galindo en vivo">'+
  '<defs><radialGradient id="'+gid+'"><stop offset="0" stop-color="#E11D48" stop-opacity=".55"/><stop offset=".6" stop-color="#E11D48" stop-opacity=".22"/><stop offset="1" stop-color="#E11D48" stop-opacity="0"/></radialGradient></defs>'+
  '<rect x="-900" y="-900" width="3200" height="2400" fill="#F4F5F2"/><path d="'+MAP.fac.lake.d+'" fill="#A9C8F5"/><path d="'+MAP.road+'" fill="#D6D6D6"/>';
  ["copol","fcv","fcsh","fadcom","fimcm","fimcp","fiec","fict","fcnm","rectorado"].forEach(k=>{h+='<path d="'+MAP.fac[k].d+'" fill="'+FACCOL[k]+'" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>'});
  h+='<g><path d="'+lineD(P_COMP)+'" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path class="rl co" d="'+lineD(P_COMP)+'" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>'+
     '<path class="rl ex" d="'+lineD(P_GO)+'" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 8"/>';
  Object.keys(MAP.fac).forEach(k=>{if(k==="lake"){h+='<text class="lk" data-cx="'+MAP.fac.lake.cx+'" data-cy="'+(MAP.fac.lake.cy-20)+'">Lago</text>';return}
    const f=MAP.fac[k],l=FACLAB[k];h+='<text class="fl" data-cx="'+(f.cx+(FACDX[k]||0))+'" data-cy="'+(f.cy+(FACDY[k]||0))+'" fill="'+l[1]+'" '+(l[1]==="#fff"?'stroke="rgba(0,0,0,.28)"':'stroke="rgba(255,255,255,.35)"')+">"+l[0]+"</text>"});
  STOP_IDS.forEach(id=>{const s=STOPS[id];
    h+='<g class="stp" data-mstop="'+id+'"><circle r="22" fill="transparent"/><circle class="ring" r="12"/><circle class="heat" r="30" fill="url(#'+gid+')" opacity="0"/>'+OFFS.map((o,i)=>'<circle class="sdot" data-i="'+i+'" cx="'+o[0].toFixed(1)+'" cy="'+o[1].toFixed(1)+'" r="4"/>').join("")+
      '<circle class="halo" r="10"/><circle class="node" r="6.5"/><text class="slab" x="'+s.lab[0]+'" y="'+s.lab[1]+'" text-anchor="'+s.lab[2]+'">'+esc(s.name)+'</text><g class="bdg"><rect x="8" y="-24" width="22" height="15" rx="7.5"/><text x="19" y="-13.2"></text></g></g>'});
  ["garita","rectorado"].forEach(id=>{h+='<g class="bkm" data-bk="'+id+'"><circle class="bc" r="11"/><g transform="translate(-8 -8) scale(.67)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="16" r="3.2"/><circle cx="18" cy="16" r="3.2"/><path d="M6 16l4-8h5l3 8M10 8H8M13 12l-3.5 4"/></g><rect x="9" y="-8" width="20" height="14" rx="7"/><text x="19" y="3"></text></g>'});
  h+='<g class="buses"></g></svg>';el.innerHTML=h;
  const svg=el.firstChild,busG=$(".buses",svg),pins={};
  buses.forEach(b=>{const g=document.createElementNS(SVGNS,"g");g.setAttribute("class","bpin");g.dataset.mbus=b.id;const w=b.type==="G"?38:26;
    g.innerHTML='<g class="hd"><path d="M'+(w/2+10)+' 0 l-8 -6.5 v13z"/></g><rect x="'+(-w/2)+'" y="-9" width="'+w+'" height="18" rx="'+(b.type==="G"?6:7)+'" class="bb"/><text y="3.7">'+b.id+'</text><g class="eb"><circle cx="'+(w/2-1)+'" cy="-9" r="6.5"/><text x="'+(w/2-1)+'" y="-6.2">E</text></g>';busG.appendChild(g);pins[b.id]=g});
  function update(){
    const r=el.getBoundingClientRect();if(!r.width)return;const u=MAPW/r.width,k=0.85;
    $$(".fl,.lk",svg).forEach(t=>t.setAttribute("transform","translate("+t.dataset.cx+" "+t.dataset.cy+") scale("+(u*0.9)+")"));
    $$(".stp",svg).forEach(g=>{const id=g.dataset.mstop,s=STOPS[id],n=students[id];g.setAttribute("transform","translate("+s.x+" "+s.y+") scale("+(u*k)+")");
      const cnt=Math.min(16,Math.round(n/DOT));$$(".sdot",g).forEach(d=>{d.style.opacity=+d.dataset.i<cnt?1:0});
      const heat=$(".heat",g);heat.style.opacity=n>=8?Math.min(1,0.35+n/60):0;heat.setAttribute("r",(20+Math.min(n,60)*0.55).toFixed(1));
      const alta=n>=CFG.thrStop;g.classList.toggle("alta",alta);g.classList.toggle("sel",selStop===id);
      const bg=$(".bdg",g);bg.style.opacity=n>=3?1:0;$("text",bg).textContent=Math.round(n);bg.classList.toggle("alta",alta)});
    $$(".bkm",svg).forEach(g=>{const id=g.dataset.bk,s=STOPS[id],st=bikeSt[id],o=BKOFF[id];g.setAttribute("transform","translate("+(s.x+o[0]*u*k)+" "+(s.y+o[1]*u*k)+") scale("+(u*k)+")");$("text",g).textContent=st.bikes;g.classList.toggle("low",st.bikes<=CFG.thrBikes)});
    buses.forEach(b=>{const g=pins[b.id];
      const P=b.route?ROUTES[b.route].P:P_COMP,s0=(b.state==="boarding"||b.state==="queue")?0:b.s,p=ptAt(P,s0),q=ptAt(P,s0+(b.state==="boarding"?10:8));
      const ang=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI,mv=b.state==="moving";
      g.setAttribute("transform","translate("+p[0]+" "+p[1]+") scale("+(u*k)+") translate(0,"+(b.state==="boarding"?-14:b.state==="queue"?18+18*qRank(b):0)+")");
      g.classList.toggle("exp",b.route==="express");g.classList.toggle("stopped",!mv);g.classList.toggle("sel",selBus===b.id);
      $(".hd",g).setAttribute("transform","rotate("+ang.toFixed(0)+")")});
  }
  return{update}}

function selInfoHTML(){
  if(selStop){const id=selStop,n=Math.round(students[id]),info=stopInfo(id);
    return '<div class="seli"><div class="seli-h"><b>'+esc(stopName(id))+'</b><span class="pill '+(n>=CFG.thrStop?"crit":"")+'">'+n+' estudiantes</span></div>'+
      (info.list.length?'Próximo bus: <b>Bus '+bn(info.list[0].b)+'</b> · '+routeChip(info.list[0].b.route)+' · '+(info.list[0].e<=0.5?"en la parada":"llega en "+etaMin(info.list[0].e)):'Sin buses en camino a esta parada.')+
      '<div class="row"><button class="btn sm" data-act="reinforce" data-stop="'+id+'">Despachar refuerzo</button><button class="btn sm ghost" data-clear="1">Cerrar</button></div></div>'}
  if(selBus){const b=buses.find(x=>x.id===selBus);if(b){const lv=occLevel(b);
    return '<div class="seli"><div class="seli-h"><b>Bus '+bn(b)+'</b><span>'+(b.route?routeChip(b.route):'<span class="rchip co">En espera</span>')+'</span></div>'+esc(busWhere(b))+' · '+OCCT[lv]+' · <b class="num">'+Math.floor(b.pax)+"/"+b.cap+'</b>'+
      '<div class="row"><button class="btn sm" data-act="ordenar" data-bus="'+b.id+'">Decidir despacho</button><button class="btn sm ghost" data-clear="1">Cerrar</button></div></div>'}}
  return '<p class="splash-note">Toca una parada o un bus del mapa para ver su detalle y actuar.</p>'}

/* ---------- Centro de control ---------- */
function renderCtrl(){
  const tot=STOP_IDS.reduce((a,id)=>a+students[id],0),act=buses.filter(b=>b.state!=="queue"),wait=buses.length-act.length;
  const att=ALERTS.filter(a=>!attended(a.key)).length,bk=bikeSt.garita.bikes+bikeSt.rectorado.bikes;
  put($("#kp"),
   '<div class="kpi"><small>Estudiantes esperando</small><b>'+Math.round(tot)+'</b><span>repartidos en '+STOP_IDS.length+' paradas</span></div>'+
   '<div class="kpi"><small>Buses en servicio</small><b>'+act.length+'/'+buses.length+'</b><span>'+wait+(wait===1?" bus":" buses")+' en espera en Garita</span></div>'+
   '<div class="kpi'+(att?" crit":"")+'"><small>Alertas por atender</small><b>'+att+'</b><span>'+(ALERTS.length-att)+' atendidas en seguimiento</span></div>'+
   '<div class="kpi"><small>Bicicletas disponibles</small><b>'+bk+'</b><span>Garita '+bikeSt.garita.bikes+' · Rectorado '+bikeSt.rectorado.bikes+'</span></div>');
  put($("#alCount"),String(ALERTS.length));$("#alCount").className="pill "+(att?"crit":"ok");
  put($("#alList"),alertHTML());
  put($("#selInfo"),selInfoHTML());
  put($("#fleet"),buses.map(b=>{const lv=occLevel(b);
    return '<div class="fb"><span class="gwrap">'+glyph(b.type)+'</span><div><div class="t"><b>Bus '+bn(b)+'</b>'+(b.route?routeChip(b.route):'<span class="rchip co">En espera</span>')+'<span class="pill '+(lv==="ok"?"ok":lv==="high"?"warn":"crit")+'">'+OCCT[lv]+'</span></div>'+
      '<div class="bar2"><i class="l-'+lv+'" style="width:'+pctOf(b)+'%"></i></div><small>'+esc(busWhere(b))+' · <span class="num">'+Math.floor(b.pax)+"/"+b.cap+'</span></small>'+
      '<div class="row" style="margin-top:6px"><button class="btn sm ghost" data-act="ordenar" data-bus="'+b.id+'">Decidir despacho</button></div></div></div>'}).join(""));
  put($("#conc"),STOP_IDS.map(id=>{const n=Math.round(students[id]);return '<div class="cr"><span>'+esc(stopName(id))+'</span><span class="trk"><i class="'+(n>=CFG.thrStop?"alta":"")+'" style="width:'+Math.min(100,n/60*100)+'%"></i><u style="left:'+Math.min(100,CFG.thrStop/60*100)+'%"></u></span><b class="num">'+n+'</b></div>'}).join(""));
  put($("#act"),LOG.length?LOG.slice(0,9).map(e=>'<div class="ev"><span class="num">'+fmtT(e.t)+'</span><span>'+esc(e.txt)+'</span></div>').join(""):'<div class="empty">Aún no hay actividad.</div>');
  if(admMap)admMap.update();
}

/* ---------- Despacho ---------- */
function drawExtra(){
  let h="";
  if(F.type==="go_stop")h='<label class="lbl" for="dpStop">Parada</label><select id="dpStop">'+STOP_IDS.map(i=>'<option value="'+i+'"'+(F.stop===i?" selected":"")+">"+esc(STOPS[i].name)+"</option>").join("")+"</select>";
  else if(F.type==="wait")h='<label class="lbl" for="dpMin">Minutos adicionales</label><input type="number" id="dpMin" min="1" max="10" value="'+F.min+'">';
  const el=$("#dpExtra");el.__h=h;el.innerHTML=h}
function drawHint(){
  const dep=buses.find(b=>b.state==="boarding"),isDep=["depart_ex","depart_co","wait","hold"].includes(F.type);
  put($("#dpHint"),(isDep?(dep?"Aplica al bus que se está llenando en Garita: <b>Bus "+bn(dep)+"</b>.":"Ahora mismo ningún bus está abordando en Garita.")+" ":"")+"Efecto: <b>"+esc(orderText(F.type,F))+"</b>.")}
function renderDesp(){
  if(!$("#v-desp").dataset.ready){$("#v-desp").dataset.ready=1;drawExtra()}
  put($("#dpBuses"),buses.map(b=>'<button data-fbus="'+b.id+'" class="'+(F.bus===b.id?"on":"")+'"><b>Bus '+bn(b)+'</b><small>'+esc(busWhere(b))+'</small></button>').join(""));
  drawHint();
  put($("#dpFleet"),buses.map(b=>{const lv=occLevel(b);
    return '<div class="fb"><span class="gwrap">'+glyph(b.type)+'</span><div><div class="t"><b>Bus '+bn(b)+'</b>'+(b.route?routeChip(b.route):'<span class="rchip co">En espera</span>')+'<span class="pill '+(lv==="ok"?"ok":lv==="high"?"warn":"crit")+'">'+OCCT[lv]+'</span></div><div class="bar2"><i class="l-'+lv+'" style="width:'+pctOf(b)+'%"></i></div><small>'+esc(busWhere(b))+' · <span class="num">'+Math.floor(b.pax)+"/"+b.cap+'</span></small></div></div>'}).join(""));
  put($("#ordLog"),ORDERS.length?'<table class="tbl"><thead><tr><th>Hora</th><th>Bus</th><th>Decisión</th><th>Estado</th></tr></thead><tbody>'+ORDERS.slice(0,12).map(o=>'<tr><td class="num">'+fmtT(o.t)+'</td><td>Bus '+o.bus.slice(1)+'</td><td><b>'+esc(o.text)+'</b></td><td><span class="pill ok">Aplicada</span></td></tr>').join("")+"</tbody></table>":'<div class="empty">Todavía no hay decisiones registradas.</div>')}

/* ---------- Reglas ---------- */
function ruleRange(id,label,desc,min,max,unit){return '<div class="rule"><div><b>'+label+'</b><small>'+desc+'</small></div><div class="rctl"><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+CFG[id]+'" aria-label="'+label+'"><span class="num rv" id="'+id+'V">'+CFG[id]+" "+unit+"</span></div></div>"}
function ruleSwitch(id,label,desc){return '<div class="rule"><div><b>'+label+'</b><small>'+desc+'</small></div><div class="rctl swrow"><button class="sw" data-cfg="'+id+'" role="switch" aria-checked="'+CFG[id]+'" aria-label="'+label+'"><i></i></button></div></div>'}
function drawRules(){
  $("#rulesCard").innerHTML='<div class="card-h"><h2>Parámetros del sistema</h2><button class="btn sm ghost" id="rulesReset">Restablecer valores</button></div>'+
   ruleRange("thrStop","Alta concentración en una parada","Se alerta al coordinador cuando hay al menos esta cantidad de estudiantes.",10,60,"estud.")+
   ruleRange("thrBikes","Pocas bicicletas en una estación","Se alerta cuando quedan estas bicicletas o menos (ej. 5 o 7).",1,10,"bicis")+
   ruleRange("thrOcc","Bus casi lleno","Se avisa cuando un bus en ruta supera este porcentaje de ocupación.",60,100,"%")+
   ruleRange("waitMin","Espera máxima en Garita antes de salir","Si el bus no se llena, sale cuando se cumple este tiempo (3 a 5 min fuera de hora pico).",1,10,"min")+
   ruleRange("expressMax","Máximo de buses Express a la vez","Limita cuántos buses pueden estar en Ruta Express al mismo tiempo.",1,3,"buses")+
   ruleSwitch("auto","Salida automática","Si está activo, el bus sale al llenarse o al cumplirse la espera. Si no, espera la orden del coordinador.")+
   ruleSwitch("expressOn","Ruta Express habilitada","Directo a FIEC, gira por FCSH y regresa a Garita.")+
   ruleSwitch("completaOn","Ruta Completa habilitada","Recorre todas las paradas del campus.")}

/* ---------- Rutas y logística ---------- */
function renderRutas(){
  const routeCard=r=>{const R=ROUTES[r],on=r==="express"?CFG.expressOn:CFG.completaOn,onB=buses.filter(b=>b.route===r&&b.state!=="queue");
    const ids=R.stops.map(s=>s.id).concat(["garita"]);
    return '<section class="card"><div class="card-h"><h2>Ruta '+(r==="express"?"Express":"Completa")+'</h2><div class="rctl">'+(on?'<span class="pill ok">Habilitada</span>':'<span class="pill mute">Deshabilitada</span>')+'<button class="sw" data-cfg="'+(r==="express"?"expressOn":"completaOn")+'" role="switch" aria-checked="'+on+'" aria-label="Habilitar ruta"><i></i></button></div></div>'+
     '<p class="lead" style="margin-bottom:0">'+(r==="express"?"Va directo a FIEC, gira por FCSH y regresa a Garita. Pensada para el pico de entrada.":"Recorre todas las paradas. Cubre las facultades intermedias.")+'</p>'+
     '<div class="chain">'+ids.map(id=>'<span>'+esc(stopName(id))+'</span>').join("")+'</div>'+
     '<table class="tbl"><tbody><tr><td>Vuelta completa estimada</td><td class="num"><b>'+Math.round(legTime(r,"garita","garita")/60)+' min</b></td></tr><tr><td>Buses en esta ruta ahora</td><td>'+(onB.length?onB.map(b=>"Bus "+bn(b)).join(", "):"—")+'</td></tr>'+(r==="express"?'<tr><td>Máximo simultáneo</td><td class="num"><b>'+CFG.expressMax+'</b></td></tr>':"")+'</tbody></table></section>'};
  const q=buses.filter(b=>b.state==="boarding"||b.state==="queue").sort((a,c)=>(c.state==="boarding")-(a.state==="boarding")||a.qAt-c.qAt);
  let h='<p class="lead">Las dos rutas son una solución logística, no una votación: Servicios Generales decide cuál usar según la demanda que muestra el mapa de concentración. Si un estudiante solo alcanza Express, se puede apoyar con bicicleta desde Rectorado.</p>'+
   '<div class="grid2 even">'+routeCard("completa")+routeCard("express")+'</div>'+
   '<section class="card" style="margin-bottom:16px"><div class="card-h"><h2>Próximas salidas desde Garita</h2><span class="pill mute">cola de despacho</span></div>'+(q.length?'<div class="tblwrap"><table class="tbl"><thead><tr><th>Orden</th><th>Bus</th><th>Estado</th><th>Ocupación</th><th>Sale en</th><th>Ruta prevista</th></tr></thead><tbody>'+q.map((b,i)=>{const bo=b.state==="boarding";
     return '<tr><td class="num">'+(i+1)+'</td><td><b>Bus '+bn(b)+'</b></td><td>'+(bo?'<span class="pill ok">Llenándose</span>':'<span class="pill mute">En espera</span>')+'</td><td class="num">'+Math.floor(b.pax)+"/"+b.cap+'</td><td class="num">'+(bo?(b.timer>0?Math.max(1,Math.ceil(b.timer/60))+" min":(CFG.auto?"ahora":"espera orden")):"—")+'</td><td>'+routeChip(bo&&b.route?b.route:chooseRoute(b))+'</td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">Todos los buses están en ruta.</div>')+'</section>'+
   '<section class="card"><div class="card-h"><h2>Llegadas por parada</h2></div><div class="tblwrap"><table class="tbl"><thead><tr><th>Parada</th><th>Estudiantes</th><th>Próximo bus</th><th>Llega en</th></tr></thead><tbody>'+STOP_IDS.map(id=>{const n=Math.round(students[id]),info=stopInfo(id),x=info.list[0];
     return '<tr><td><b>'+esc(stopName(id))+'</b></td><td><span class="pill '+(n>=CFG.thrStop?"crit":"")+' num">'+n+'</span></td><td>'+(x?"Bus "+bn(x.b)+" "+routeChip(x.b.route):(info.queued.length?"Esperando en Garita":"—"))+'</td><td class="num">'+(x?(x.e<=0.5?"en parada":etaMin(x.e)):"—")+'</td></tr>'}).join("")+'</tbody></table></div></section>';
  put($("#rutasBox"),h)}

/* ---------- BiciPOL ---------- */
function renderBici(){
  const st=id=>{const s=bikeSt[id],p=Math.round(100*s.bikes/s.bays),low=s.bikes<=CFG.thrBikes,other=id==="garita"?"rectorado":"garita";
    return '<section class="card"><div class="card-h"><h2>Estación '+esc(stopName(id))+'</h2>'+(low?'<span class="pill crit">Pocas bicicletas</span>':'<span class="pill ok">Disponible</span>')+'</div>'+
     '<div class="bign">'+s.bikes+'<small class="num"> / '+s.bays+'</small></div><div class="bar2" style="height:9px"><i class="blue" style="width:'+p+'%;'+(low?"background:var(--conc)":"")+'"></i></div>'+
     '<small>'+(pend[id]?"Reposición en camino a esta estación":"Alerta cuando queden "+CFG.thrBikes+" o menos")+'</small>'+
     '<div class="row"><button class="btn sm" data-act="restock" data-stop="'+id+'"'+(pend[id]?" disabled":"")+'>Solicitar reposición</button><button class="btn sm ghost" data-act="move" data-from="'+other+'">Traer 3 desde '+esc(stopName(other))+'</button></div></section>'};
  const tot=bikeFlow.gr+bikeFlow.rg||1;
  put($("#biciBox"),'<p class="lead">La disponibilidad se muestra al estudiante en la app (y en el tótem en la Fase 2), para que no tenga que ir a la parada a averiguarlo. Aquí Servicios Generales ve cuándo reponer y si conviene aumentar la capacidad.</p>'+
   '<div class="grid2 even">'+st("garita")+st("rectorado")+'</div>'+
   '<section class="card"><div class="card-h"><h2>Flujo en ambos sentidos</h2><span class="pill mute">desde que abriste la consola</span></div>'+
   '<div class="cr" style="grid-template-columns:150px 1fr 40px"><span>Garita → Rectorado</span><span class="trk"><i style="width:'+Math.round(100*bikeFlow.gr/tot)+'%"></i></span><b class="num">'+bikeFlow.gr+'</b></div>'+
   '<div class="cr" style="grid-template-columns:150px 1fr 40px"><span>Rectorado → Garita</span><span class="trk"><i style="width:'+Math.round(100*bikeFlow.rg/tot)+'%"></i></span><b class="num">'+bikeFlow.rg+'</b></div>'+
   '<p class="splash-note">Se propone habilitar el préstamo en las dos direcciones. Con estos datos Servicios Generales puede analizar si la capacidad actual debe aumentar.</p></section>')}

/* ---------- Estadísticas ---------- */
const HOURLY=[["6",70],["7",430],["8",230],["9",410],["10",200],["11",390],["12",270],["13",250],["14",310],["15",660],["16",340],["17",740],["18",230],["19",120],["20",60]];
const PEAKS={7:1,9:1,11:1,15:2,17:2};
function hourlySVG(){const W=640,H=190,mx=Math.max(...HOURLY.map(x=>x[1])),bw=W/HOURLY.length;
  return '<svg viewBox="0 0 '+W+" "+(H+24)+'" width="100%" role="img" aria-label="Estudiantes por hora: picos a las 7, 9, 11, 15 y 17 horas">'+HOURLY.map((x,i)=>{const hh=Math.round(x[1]/mx*H),pk=PEAKS[+x[0]]||0;return '<rect x="'+(i*bw+6)+'" y="'+(H-hh)+'" width="'+(bw-12)+'" height="'+hh+'" rx="4" fill="'+(pk===2?"#E11D48":pk===1?"#012363":"#9FB0D6")+'"/><text x="'+(i*bw+bw/2)+'" y="'+(H+16)+'" text-anchor="middle" font-size="11" fill="#5A6788" font-family="JetBrains Mono">'+x[0]+"h</text>"+(pk?'<text x="'+(i*bw+bw/2)+'" y="'+(H-hh-5)+'" text-anchor="middle" font-size="11" font-weight="700" fill="'+(pk===2?"#E11D48":"#012363")+'" font-family="JetBrains Mono">'+x[1]+"</text>":"")}).join("")+"</svg>"}
function renderStats(){
  const moved=DEPS.reduce((a,d)=>a+d.pax,0),avg=DEPS.length?Math.round(100*DEPS.reduce((a,d)=>a+d.pax/d.cap,0)/DEPS.length):0;
  const byR=r=>DEPS.filter(d=>d.route===r).length,byB=id=>DEPS.filter(d=>d.bus===id);
  put($("#statsBox"),
   '<p class="lead">Datos para decidir a tiempo: cuánta gente se movió, a qué hora, cuántas vueltas hizo cada bus y dónde se acumula la demanda. Con esto Servicios Generales puede ajustar frecuencia, capacidad y rutas.</p>'+
   '<div class="kpis"><div class="kpi"><small>Salidas de Garita</small><b>'+DEPS.length+'</b><span>desde que abriste la consola</span></div><div class="kpi"><small>Estudiantes movilizados</small><b>'+moved+'</b><span>al salir de Garita</span></div><div class="kpi"><small>Ocupación media al salir</small><b>'+avg+'%</b><span>del cupo del bus</span></div><div class="kpi"><small>Vueltas completadas</small><b>'+TRIPS+'</b><span>Completa '+byR("completa")+' · Express '+byR("express")+'</span></div></div>'+
   '<div class="grid2"><section class="card"><div class="card-h"><h2>Aglomeración de estudiantes por hora</h2><span class="pill warn">día de ejemplo del piloto</span></div>'+hourlySVG()+'<p class="splash-note">Hay aglomeración a las 7, 9 y 11 h (azul) y mucho más a las 15 y 17 h (rojo). Son las horas que justifican el despacho de refuerzo.</p></section>'+
   '<section class="card"><div class="card-h"><h2>Desempeño por bus</h2></div><div class="tblwrap"><table class="tbl"><thead><tr><th>Bus</th><th>Salidas</th><th>Pasajeros</th><th>Última</th></tr></thead><tbody>'+buses.map(b=>{const d=byB(b.id),l=d[d.length-1];return '<tr><td><b>Bus '+bn(b)+'</b></td><td class="num">'+d.length+'</td><td class="num">'+d.reduce((a,x)=>a+x.pax,0)+'</td><td class="num">'+(l?fmtT(l.t):"—")+'</td></tr>'}).join("")+'</tbody></table></div>'+
   '<div class="row"><button class="btn sm" id="csv">Exportar CSV</button></div></section></div>'+
   '<section class="card"><div class="card-h"><h2>Concentración por parada · últimos minutos</h2></div><div class="tblwrap"><table class="tbl"><thead><tr><th>Parada</th><th>Ahora</th><th style="width:55%">Tendencia</th></tr></thead><tbody>'+STOP_IDS.map(id=>'<tr><td><b>'+esc(stopName(id))+'</b></td><td class="num">'+Math.round(students[id])+'</td><td>'+spark(hist[id],300,40)+'</td></tr>').join("")+'</tbody></table></div></section>')}
function exportCSV(){
  const rows=[["tipo","hora","bus","detalle","pasajeros","capacidad"]];
  DEPS.forEach(d=>rows.push(["salida",fmtT(d.t),"Bus "+d.bus.slice(1),d.route,d.pax,d.cap]));
  ORDERS.slice().reverse().forEach(o=>rows.push(["decision",fmtT(o.t),"Bus "+o.bus.slice(1),o.text,"",""]));
  dlCSV(rows,"movespol-reporte.csv")}
function dlCSV(rows,name){
  const csv=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(",")).join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["﻿"+csv],{type:"text/csv;charset=utf-8"}));a.download=name;document.body.appendChild(a);a.click();a.remove()}


/* ---------- Fuentes de datos y cámaras de parada ---------- */
/* Paradas con cámara institucional (por confirmar con GTSI y Seguridad). Las demás quedan como estimación. */
const CAMS={garita:"CAM-GAR-01",rectorado:"CAM-REC-01",fcnm:"CAM-FCNM-01",fiec:"CAM-FIEC-01",fcv:"CAM-FCV-01"};
function renderCam(){
  const rows=STOP_IDS.map(id=>{const n=Math.round(students[id]),cam=CAMS[id];
    return '<tr><td><b>'+esc(stopName(id))+'</b></td><td>'+(cam?pillH("ok","Cámara")+' <span class="num" style="color:var(--muted);font-size:12px">'+cam+'</span>':pillH("mute","Sin cámara"))+'</td><td class="num"><b>'+n+'</b></td><td>'+(cam?'Conteo de personas en la zona de espera':'Estimación por flujo de buses (a reemplazar al instalar cámara)')+'</td></tr>'}).join("");
  const last=DEPS.length?DEPS[DEPS.length-1]:null;
  const src=[
    ["Ubicación del bus","GPS del dispositivo del bus","Servicios Generales y estudiantes"],
    ["Tiempo de llegada (ETA)","GPS + recorrido de la ruta","Servicios Generales y estudiantes"],
    ["Cuántos van dentro del bus","Sensores ToF A/B + sensor de puerta","Solo Servicios Generales"],
    ["Estudiantes esperando en la parada","Cámaras institucionales (conteo, sin guardar video)","Solo Servicios Generales"],
    ["Mapa de concentración","Suma de las cámaras de parada","Solo Servicios Generales"]];
  put($("#camBox"),
   '<p class="lead">Cada dato tiene una sola fuente, para que los sistemas no se dupliquen: el bus cuenta a los que están adentro y las cámaras de parada cuentan a los que esperan afuera. Esta información es de uso exclusivo de Servicios Generales; el estudiante solo ve el bus y su tiempo de llegada.</p>'+
   '<div class="grid2 even"><section class="card"><div class="card-h"><h2>Quién aporta cada dato</h2></div><div class="tblwrap"><table class="tbl"><thead><tr><th>Dato</th><th>Fuente</th><th>Quién lo ve</th></tr></thead><tbody>'+src.map(r=>'<tr><td><b>'+r[0]+'</b></td><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>').join("")+'</tbody></table></div></section>'+
   '<section class="card"><div class="card-h"><h2>Cómo funcionan las cámaras</h2>'+pillH("warn","Por confirmar")+'</div><ol class="steps" style="padding-left:18px;font-size:13.5px;line-height:1.6">'+
   '<li>Se usan las cámaras que la universidad ya tiene en paradas clave; no se instalan equipos nuevos de video.</li>'+
   '<li>Un servidor interno cuenta personas en la zona marcada de la parada. El video no sale de ese servidor ni se guarda.</li>'+
   '<li>A MoveSpol solo llega un número cada 10 a 30 segundos. No se reconoce ni se identifica a nadie.</li>'+
   '<li>El conteo alimenta el mapa de concentración y las alertas de refuerzo.</li>'+
   '<li>Control de calidad: la cola vista por la cámara en Garita se contrasta con los que subieron según los sensores del bus'+(last?' (última salida: '+last.pax+' estudiantes)':'')+'. Si difieren mucho, se recalibra.</li></ol>'+
   '<p class="splash-note">Antes de operar: permiso de Seguridad y de la autoridad de la universidad, aviso visible en la parada y revisión de la ley de protección de datos.</p></section></div>'+
   '<section class="card"><div class="card-h"><h2>Estado por parada</h2><span class="pill mute">'+Object.keys(CAMS).length+' de '+STOP_IDS.length+' con cámara</span></div><div class="tblwrap"><table class="tbl"><thead><tr><th>Parada</th><th>Fuente</th><th>Esperando</th><th>Observación</th></tr></thead><tbody>'+rows+'</tbody></table></div></section>')}

/* ---------- Propuestas ---------- */
const PROP=[
 ["Consola web de Servicios Generales","Es la aplicación para quien coordina: ver dónde están los buses, la concentración en todo momento, configurar alertas y revisar estadísticas.","gerencia","Fase 1","Servidor + app estudiante + consola"],
 ["Decisión de despacho desde la consola","La decisión de despachar es de Servicios Generales: autoriza la salida, amplía la espera o refuerza una parada a partir de las alertas del mapa.","gerencia","Fase 1","Alerta → coordinador → despacho"],
 ["Consola propia para GTSI","GTSI gestiona dispositivos, usuarios, integraciones, privacidad y respaldos desde su propia interfaz, separada de la de Servicios Generales.","sensores","Fase 1","Plataforma · GTSI"],
 ["Alerta: mucha gente en una parada","El mapa de concentración avisa al coordinador para que despache un bus de refuerzo a esa parada y descongestione.","gerencia","Fase 1","Mapa de concentración"],
 ["Alerta: se acabaron las bicicletas","Aviso configurable (por ejemplo, cuando queden 5 o 7) para reponer o mover bicicletas a tiempo.","gerencia","Fase 1","Disponibilidad de bicis"],
 ["Parámetros configurables","Umbrales de concentración, bicicletas y ocupación; tiempo de espera antes de salir (3 a 5 minutos fuera de hora pico).","gerencia","Fase 1","Reglas de alerta"],
 ["Estadísticas para decidir capacidad","Vueltas, buses, tiempos, atrasos, cuánta gente se movió y a qué hora. Sirve para decidir frecuencia y si aumentar la capacidad.","gerencia","Fase 1","No es una votación de rutas"],
 ["Disponibilidad de bicicletas en la app","El estudiante ve desde el aula si hay bicicletas, sin ir hasta la parada a averiguarlo. En Fase 2 también en el tótem.","estudiante","Fase 1","App estudiante"],
 ["Bicicletas en ambos sentidos","Garita → Rectorado y también Rectorado → Garita, con inicio y fin de viaje registrados en cada estación.","estudiante","Fase 1","BiciPOL"],
 ["Aviso «no llegarás a tu clase»","Alerta preventiva cruzando el horario del estudiante con las salidas, sin bloquearle el curso. Útil para novatos.","estudiante","Fase 2","Integración de horarios · GTSI"],
 ["Apoyo con bicicleta para quien solo alcanza Express","Sugerir ruta en bicicleta desde Rectorado cuando la ruta Express no llega a su facultad.","estudiante","Fase 2","Rutas + BiciPOL"],
 ["Mapa de concentración con cámaras de parada","Las cámaras que ya tiene la universidad cuentan a los que esperan en paradas clave. Solo Servicios Generales ve el mapa; el estudiante no envía su ubicación ni ve estos datos.","sensores","Fase 1","Cámaras existentes · GTSI"],
 ["La app del estudiante solo muestra bus y tiempo de llegada","Sin conteos, sin ocupación del bus y sin mapa de concentración: el estudiante ve dónde está el bus y cuánto falta. Los conteos son para Servicios Generales.","estudiante","Fase 1","Alcance de la app"],
 ["QR en el bus para ver su estado","Con un QR el estudiante consulta el estado de la unidad sin necesidad de tótem.","estudiante","Fase 1","Alternativa económica"],
 ["Contar a todos los que suben","La capacidad debe contar sentados y de pie, y variar según el tipo de bus (por ejemplo, unas 40 a 60 personas).","sensores","Fase 1","Capacidad por unidad"],
 ["Sensor de puerta que activa el conteo","El conteo solo funciona con la puerta abierta, para evitar falsos positivos.","sensores","Fase 1","Sensores en bus"],
 ["Tótem en la segunda fase","Primera versión sin tótem o con uno solo: el celular ya muestra el tiempo de llegada. Los tótems se piden cuando el piloto demuestre que funciona.","sensores","Fase 2","Costo referencial ≈ US$ 4.000 c/u"],
 ["Sensores en bicicletas: evaluar costo","La inversión se vio alta. Revisar alternativas más económicas (sensores de peso en la estación) antes de decidir.","sensores","Fase 2","Análisis de costos"],
 ["Material para la presentación","Video del simulador, un slide para el mapa de concentración también en buses y dejar claras las dos alertas (se acabaron las bicicletas / hay mucha gente).","gerencia","Pendiente","Presentación"]
];
let propTag="todas";
function renderProp(){
  const tags=[["todas","Todas"],["gerencia","Servicios Generales"],["estudiante","App del estudiante"],["sensores","Sensores e infraestructura"]];
  const lbl={gerencia:"Servicios Generales",estudiante:"Estudiante",sensores:"Sensores / GTSI"};
  put($("#propBox"),'<p class="lead">Ideas que salieron de la reunión y que conviene incorporar a la app, ordenadas por quién las usa y en qué fase.</p><div class="tags">'+tags.map(t=>'<button data-ptag="'+t[0]+'" class="'+(propTag===t[0]?"on":"")+'">'+t[1]+'</button>').join("")+'</div><div class="pcards">'+PROP.filter(p=>propTag==="todas"||p[2]===propTag).map(p=>'<article class="pc"><b>'+esc(p[0])+'</b><p>'+esc(p[1])+'</p><div class="meta"><span class="pill dark">'+lbl[p[2]]+'</span><span class="pill '+(p[3]==="Fase 1"?"ok":p[3]==="Fase 2"?"warn":"mute")+'">'+p[3]+'</span><span class="pill mute">'+esc(p[4])+'</span></div></article>').join("")+'</div>'+
   '<div class="note"><b>Pendiente de aclarar:</b> en la reunión se mencionó un presupuesto cercano a US$ 11.000 y un costo de programadores de US$ 1.200 por ocho meses. Conviene confirmar si esa cifra es por persona o en total, porque con dos programadores el software podría superar ese presupuesto. Se recomienda preparar un desglose general de la inversión.</div>')}

/* =====================================================================
   INTERFAZ DE GTSI (plataforma, dispositivos, usuarios, datos)
   ===================================================================== */
const GV=[
 {id:"plat",t:"Plataforma",ic:"gtsi",title:"Estado de la plataforma"},
 {id:"disp",t:"Dispositivos",ic:"sens",title:"Dispositivos y sensores"},
 {id:"usr",t:"Usuarios y roles",ic:"people",title:"Usuarios, roles y permisos"},
 {id:"integ",t:"Integraciones",ic:"integ",title:"Integraciones"},
 {id:"priv",t:"Datos y privacidad",ic:"lock",title:"Datos, privacidad y auditoría"},
 {id:"sop",t:"Soporte y respaldos",ic:"tool",title:"Incidencias y respaldos"}
];
let gview="plat",incN=0,devN=0,svcT=0;
const INC=[],AUD=[];
const nowMs=()=>Date.now();
const aud=(who,txt)=>{AUD.unshift({t:clock,who,txt});if(AUD.length>80)AUD.pop()};
function openInc(title,src,sev){INC.unshift({n:++incN,t:clock,title,src,sev:sev||"media",st:"Abierta"});aud(src,"Incidencia abierta: "+title);if(page==="gtsi")toast("Nueva incidencia",title,sev==="alta"?"crit":"warn")}
const openCount=()=>INC.filter(i=>i.st!=="Resuelta").length;

const SVC=[["API de buses y paradas",38],["Mapa de concentración",52],["Despacho y alertas",61],["Notificaciones a estudiantes",74],["Base de datos y respaldo",24]].map(s=>({n:s[0],base:s[1],ms:s[1],st:"ok"}));
function mkDev(n,k,bat,st,fw){return{id:"d"+(++devN),n,k,bat,st,fw:fw||"1.4.2",ts:nowMs()-Math.random()*20000,every:15000+Math.random()*30000}}
const DEVS=[
 mkDev("Sensor de puerta · Bus 1","Sensor de puerta",92,"ok"),
 mkDev("Sensor de puerta · Bus 2","Sensor de puerta",18,"low"),
 mkDev("Sensor de puerta · Bus 3","Sensor de puerta",85,"ok"),
 mkDev("Contador de estación · Garita","Estación BiciPOL",76,"ok","1.1.0"),
 mkDev("Contador de estación · Rectorado","Estación BiciPOL",64,"ok","1.1.0"),
 mkDev("Pasarela de datos · Garita","Pasarela",null,"ok","2.0.3"),
 mkDev("Tótem · Terminal","Tótem",null,"ph2","—"),
 mkDev("Sensores en bicicletas","Sensor de bicicleta",null,"ph2","—")
];
const ROLES=["Estudiante","Coordinador (Servicios Generales)","Autoridad (solo lectura)","GTSI"];
const USERS=[
 {n:"Coordinación de Movilidad",m:"movilidad@espol.edu.ec",r:ROLES[1],on:true},
 {n:"Logística · Servicios Generales",m:"logistica@espol.edu.ec",r:ROLES[1],on:true},
 {n:"Autoridad ESPOL",m:"autoridad@espol.edu.ec",r:ROLES[2],on:true},
 {n:"Soporte GTSI",m:"soporte.gtsi@espol.edu.ec",r:ROLES[3],on:true},
 {n:"Estudiante de prueba",m:"estudiante.demo@espol.edu.ec",r:ROLES[0],on:true}
];
const PERM=[["Usar la app móvil (buses, bicis, QR)","ck","—","—","—"],["Ver mapa y buses","ck","ck","ck","ck"],["Ver concentración por parada","—","ck","ck","ck"],["Configurar alertas y rutas","—","ck","—","—"],["Decidir el despacho de buses","—","ck","—","—"],["Ver estadísticas y exportar","—","ck","ck","ck"],["Administrar usuarios y dispositivos","—","—","—","ck"],["Ver la bitácora de auditoría","—","—","ck","ck"]];
const INTEG=[
 {n:"Cuenta institucional ESPOL",d:"Ingreso de estudiantes y personal con su cuenta ESPOL.",on:true},
 {n:"Horarios de clases",d:"Permite avisar al estudiante si no llegará a tiempo a su clase. Pendiente de integrar (Fase 2).",on:false,ph2:true},
 {n:"Notificaciones push",d:"Avisos de bus cercano y de bicicletas disponibles.",on:true},
 {n:"API de buses y paradas",d:"Datos en vivo que consumen la app del estudiante y la consola de Servicios Generales.",on:true},
 {n:"Señales de celular (mapa de concentración)",d:"Cuenta señales anónimas; solo participa quien activa su ubicación.",on:true}
];
const PV={anon:true,opt:true,ret:90},BK={last:"02:00 (automático)",freq:"Diario · 02:00"};
aud("Sistema","Respaldo automático completado");
openInc("Batería baja (18%) en Sensor de puerta · Bus 2","Sistema","media");

function gStep(dt){
  svcT+=dt;if(svcT>12){svcT=0;SVC.forEach(s=>{if(s.st==="ok")s.ms=s.base+Math.round(Math.random()*9)})}
  const t=nowMs();
  DEVS.forEach(d=>{if(d.st==="ph2"||d.st==="maint"||d.st==="off")return;
    if(t-d.ts>d.every){d.ts=t;d.every=15000+Math.random()*30000}
    if(d.bat!=null){d.bat=Math.max(0,d.bat-0.0012*dt);
      if(d.bat<=20&&d.st==="ok"){d.st="low";openInc("Batería baja ("+Math.round(d.bat)+"%) en "+d.n,"Sistema","media")}
      if(d.bat<=0){d.st="off";openInc("Sin señal: "+d.n+" (batería agotada)","Sistema","alta")}}})}

const DPILL={ok:["ok","Operativo"],low:["warn","Batería baja"],maint:["mute","En mantenimiento"],off:["crit","Sin señal"],ph2:["mute","Fase 2"]};
const pillH=(c,t)=>'<span class="pill '+c+'">'+t+"</span>";
const devPill=d=>pillH(DPILL[d.st][0],DPILL[d.st][1]);
function ageTxt(d){if(d.st==="ph2")return"pendiente";if(d.st==="maint")return"—";const s=Math.max(0,Math.round((nowMs()-d.ts)/1000));return s<60?"hace "+s+" s":"hace "+Math.floor(s/60)+" min"}
const gsw=(act,i,on,label)=>'<button class="sw" data-gact="'+act+'"'+(i!=null?' data-i="'+i+'"':"")+' role="switch" aria-checked="'+on+'" aria-label="'+esc(label)+'"><i></i></button>';
const prioPill=s=>pillH(s==="alta"?"crit":s==="media"?"warn":"mute",s[0].toUpperCase()+s.slice(1));

function renderGPlat(){
  const live=DEVS.filter(d=>d.st!=="ph2"),on=live.filter(d=>d.st==="ok"||d.st==="low").length,okS=SVC.filter(s=>s.st==="ok").length,
    att=live.filter(d=>d.st==="low"||d.st==="off"),reqs=INC.filter(i=>i.src==="Servicios Generales"&&i.st!=="Resuelta"),oc=openCount();
  put($("#gPlatBox"),
   '<p class="lead">Vigilancia de los servicios de MoveSpol, los dispositivos instalados y las incidencias abiertas.</p>'+
   '<div class="kpis"><div class="kpi"><small>Servicios operativos</small><b>'+okS+'/'+SVC.length+'</b><span>API, mapa, alertas y datos</span></div>'+
   '<div class="kpi"><small>Dispositivos en línea</small><b>'+on+'/'+live.length+'</b><span>'+att.length+' requieren atención</span></div>'+
   '<div class="kpi'+(oc?" crit":"")+'"><small>Incidencias abiertas</small><b>'+oc+'</b><span>'+reqs.length+' reportadas por Servicios Generales</span></div>'+
   '<div class="kpi"><small>Último respaldo</small><b style="font-size:22px">'+esc(BK.last.split(" ")[0])+'</b><span>'+esc(BK.last.split(" ").slice(1).join(" "))+'</span></div></div>'+
   '<div class="grid2"><section class="card"><div class="card-h"><h2>Servicios</h2>'+pillH(okS===SVC.length?"ok":"warn",okS===SVC.length?"Todo operativo":(SVC.length-okS)+" con novedad")+'</div><div class="tblwrap"><table class="tbl"><thead><tr><th>Servicio</th><th>Estado</th><th>Respuesta</th><th></th></tr></thead><tbody>'+
   SVC.map((s,i)=>'<tr><td>'+esc(s.n)+'</td><td>'+(s.st==="ok"?pillH("ok","Operativo"):s.st==="warn"?pillH("warn","Lento"):pillH("mute","Reiniciando…"))+'</td><td class="num">'+s.ms+' ms</td><td><button class="btn sm ghost" data-gact="svc" data-i="'+i+'"'+(s.st==="restart"?" disabled":"")+'>Reiniciar</button></td></tr>').join("")+
   '</tbody></table></div><p class="splash-note">Valores de ejemplo para la demostración.</p></section>'+
   '<div class="stack"><section class="card"><div class="card-h"><h2>Requieren atención</h2>'+pillH(att.length?"warn":"ok",String(att.length))+'</div>'+
   (att.length?att.map(d=>'<div class="ev" style="grid-template-columns:1fr auto"><span><b>'+esc(d.n)+'</b><br><small>'+(d.st==="off"?"Sin señal":"Batería al "+Math.round(d.bat)+"%")+'</small></span><button class="btn sm ghost" data-gv-go="disp">Ver</button></div>').join(""):'<div class="empty">Todos los dispositivos reportan con normalidad.</div>')+'</section>'+
   '<section class="card"><div class="card-h"><h2>Solicitudes de Servicios Generales</h2>'+pillH(reqs.length?"warn":"mute",String(reqs.length))+'</div>'+
   (reqs.length?reqs.slice(0,4).map(i=>'<div class="ev" style="grid-template-columns:48px 1fr"><span class="num">'+fmtT(i.t)+'</span><span>'+esc(i.title)+'</span></div>').join(""):'<div class="empty">Sin solicitudes pendientes.</div>')+'</section></div></div>'+
   '<section class="card"><div class="card-h"><h2>Probar fallas</h2><span class="pill mute">demostración</span></div><div class="row" style="margin-top:0"><button class="btn ghost sm" data-gdemo="sensor">Sensor del Bus 3 sin señal</button><button class="btn ghost sm" data-gdemo="api">API lenta</button><button class="btn ghost sm" data-gdemo="bat">Batería baja en el Bus 1</button></div></section>')}

function renderGDisp(){
  const live=DEVS.filter(d=>d.st!=="ph2");
  put($("#gDispBox"),
   '<p class="lead">Inventario de los dispositivos instalados. Desde aquí GTSI reinicia, pone en mantenimiento o cambia la batería; las incidencias se cierran solas al resolver la causa.</p>'+
   '<section class="card"><div class="card-h"><h2>Inventario</h2>'+pillH("mute",live.length+" activos · "+(DEVS.length-live.length)+" en Fase 2")+'</div><div class="tblwrap"><table class="tbl"><thead><tr><th>Dispositivo</th><th>Tipo</th><th>Estado</th><th>Batería</th><th>Firmware</th><th>Último reporte</th><th>Acciones</th></tr></thead><tbody>'+
   DEVS.map((d,i)=>{const ph=d.st==="ph2",bat=d.bat==null?'<span class="nk">'+(ph?"—":"Red eléctrica")+'</span>':'<span class="num">'+Math.round(d.bat)+'%</span><div class="bar2" style="width:70px;margin:3px 0 0"><i class="'+(d.bat<=20?"l-full":d.bat<=40?"l-high":"")+'" style="width:'+Math.round(d.bat)+'%"></i></div>';
     const act=ph?'<span class="nk">Disponible en Fase 2</span>':'<div class="row" style="margin:0"><button class="btn sm ghost" data-gact="dev-restart" data-i="'+i+'"'+(d.st==="maint"?" disabled":"")+'>Reiniciar</button><button class="btn sm ghost" data-gact="dev-maint" data-i="'+i+'">'+(d.st==="maint"?"Reactivar":"Mantenimiento")+'</button>'+(d.bat!=null&&d.bat<60?'<button class="btn sm" data-gact="dev-bat" data-i="'+i+'">Cambiar batería</button>':"")+'</div>';
     return '<tr><td><b>'+esc(d.n)+'</b></td><td>'+esc(d.k)+'</td><td>'+devPill(d)+'</td><td>'+bat+'</td><td class="num">'+esc(d.fw)+'</td><td>'+ageTxt(d)+'</td><td>'+act+'</td></tr>'}).join("")+'</tbody></table></div></section>')}

function renderGUsr(){
  put($("#gUsrBox"),
   '<p class="lead">Quién puede entrar a cada parte de MoveSpol. El ingreso es con la cuenta institucional; GTSI asigna el rol y puede suspender el acceso.</p>'+
   '<section class="card" style="margin-bottom:16px"><div class="card-h"><h2>Usuarios</h2>'+pillH("mute",USERS.filter(u=>u.on).length+" con acceso")+'</div><div class="tblwrap"><table class="tbl"><thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Acceso</th></tr></thead><tbody>'+
   USERS.map((u,i)=>'<tr><td><b>'+esc(u.n)+'</b></td><td>'+esc(u.m)+'</td><td><select data-urole="'+i+'" aria-label="Rol de '+esc(u.n)+'" style="height:36px;min-width:210px">'+ROLES.map(r=>'<option'+(r===u.r?" selected":"")+'>'+r+'</option>').join("")+'</select></td><td>'+gsw("usr-toggle",i,u.on,"Acceso de "+u.n)+'</td></tr>').join("")+'</tbody></table></div></section>'+
   '<section class="card"><div class="card-h"><h2>Permisos por rol</h2></div><div class="tblwrap"><table class="tbl"><thead><tr><th>Permiso</th>'+ROLES.map(r=>'<th>'+r+'</th>').join("")+'</tr></thead><tbody>'+PERM.map(r=>'<tr><td>'+r[0]+'</td>'+r.slice(1).map(c=>'<td>'+(c==="ck"?'<span class="ck">✔</span>':'<span class="nk">—</span>')+'</td>').join("")+'</tr>').join("")+'</tbody></table></div></section>')}

function renderGInteg(){
  put($("#gIntBox"),
   '<p class="lead">Conexiones de MoveSpol con otros sistemas de ESPOL. GTSI las habilita, prueba y mantiene.</p><div class="grid3" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">'+
   INTEG.map((x,i)=>'<section class="card"><div class="card-h"><h2 style="font-size:15px">'+esc(x.n)+'</h2>'+gsw("int-toggle",i,x.on,x.n)+'</div><p class="lead" style="margin-bottom:10px">'+esc(x.d)+'</p><div class="row" style="margin-top:0;align-items:center">'+pillH(x.on?"ok":"mute",x.on?"Activa":x.ph2?"Fase 2":"Desactivada")+'<button class="btn sm ghost" data-gact="int-test" data-i="'+i+'"'+(x.on?"":" disabled")+'>Probar conexión</button></div></section>').join("")+'</div>')}

function renderGPriv(){
  put($("#gPrivBox"),
   '<p class="lead">Controles sobre la ubicación y los datos que se guardan, y registro de quién hizo cada cambio.</p>'+
   '<div class="grid2 even"><section class="card"><div class="card-h"><h2>Privacidad</h2></div>'+
   '<div class="rule"><div><b>Ubicación anónima</b><small>El mapa de concentración cuenta señales; no identifica ni rastrea a personas.</small></div><div class="rctl swrow">'+gsw("priv-anon",null,PV.anon,"Ubicación anónima")+'</div></div>'+
   '<div class="rule"><div><b>Ubicación opcional</b><small>Solo suma al mapa quien activa su ubicación en la app.</small></div><div class="rctl swrow">'+gsw("priv-opt",null,PV.opt,"Ubicación opcional")+'</div></div>'+
   '<div class="rule"><div><b>Retención de datos</b><small>Tiempo que se conservan los registros de movilidad.</small></div><div class="rctl"><select id="retSel" aria-label="Retención">'+[30,90,180,365].map(n=>'<option value="'+n+'"'+(PV.ret===n?" selected":"")+'>'+n+' días</option>').join("")+'</select></div></div></section>'+
   '<section class="card"><div class="card-h"><h2>Qué se guarda</h2></div><table class="tbl"><tbody><tr><td>Conteo de estudiantes por parada</td><td>'+pillH("ok","Anónimo")+'</td></tr><tr><td>Salidas, ocupación y vueltas de buses</td><td>'+pillH("ok","Operativo")+'</td></tr><tr><td>Disponibilidad y flujo de bicicletas</td><td>'+pillH("ok","Operativo")+'</td></tr><tr><td>Datos personales del estudiante</td><td>'+pillH("mute","Solo cuenta institucional")+'</td></tr></tbody></table></section></div>'+
   '<section class="card"><div class="card-h"><h2>Bitácora de auditoría</h2><button class="btn sm ghost" id="audCsv">Exportar CSV</button></div>'+
   (AUD.length?'<div class="tblwrap"><table class="tbl"><thead><tr><th>Hora</th><th>Quién</th><th>Acción</th></tr></thead><tbody>'+AUD.slice(0,14).map(a=>'<tr><td class="num">'+fmtT(a.t)+'</td><td>'+pillH(a.who==="GTSI"?"dark":"mute",esc(a.who))+'</td><td>'+esc(a.txt)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Sin registros todavía.</div>')+'</section>')}

function renderGSop(){
  const L=INC.slice().sort((a,b)=>(a.st==="Resuelta")-(b.st==="Resuelta")||b.n-a.n);
  put($("#gSopBox"),
   '<p class="lead">Incidencias técnicas (automáticas o reportadas por Servicios Generales) y respaldos de la información.</p>'+
   '<div class="grid2"><section class="card"><div class="card-h"><h2>Incidencias</h2>'+pillH(openCount()?"warn":"ok",openCount()+" abiertas")+'</div>'+
   (L.length?'<div class="tblwrap"><table class="tbl"><thead><tr><th>Nº</th><th>Hora</th><th>Incidencia</th><th>Origen</th><th>Prioridad</th><th>Estado</th><th></th></tr></thead><tbody>'+L.map(i=>'<tr><td class="num">'+i.n+'</td><td class="num">'+fmtT(i.t)+'</td><td>'+esc(i.title)+'</td><td>'+esc(i.src)+'</td><td>'+prioPill(i.sev)+'</td><td>'+pillH(i.st==="Resuelta"?"ok":i.st==="En atención"?"":"warn",i.st)+'</td><td>'+(i.st==="Resuelta"?"":'<div class="row" style="margin:0">'+(i.st==="Abierta"?'<button class="btn sm ghost" data-gact="inc-att" data-i="'+i.n+'">Atender</button>':"")+'<button class="btn sm" data-gact="inc-res" data-i="'+i.n+'">Resolver</button></div>')+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">No hay incidencias.</div>')+'</section>'+
   '<section class="card"><div class="card-h"><h2>Respaldos</h2>'+pillH("ok","Al día")+'</div><div class="kpi" style="border:0;padding:0 0 10px"><small>Último respaldo</small><b style="font-size:20px">'+esc(BK.last)+'</b></div>'+
   '<label class="lbl" for="bkSel">Frecuencia</label><select id="bkSel">'+["Diario · 02:00","Cada 6 horas","Semanal · domingo 02:00"].map(f=>'<option'+(BK.freq===f?" selected":"")+'>'+f+'</option>').join("")+'</select>'+
   '<div class="row"><button class="btn" data-gact="backup">Ejecutar respaldo ahora</button></div></section></div>')}

function renderG(){
  try{const q=JSON.parse(localStorage.getItem("movespol-reportes")||"[]"),seen=JSON.parse(localStorage.getItem("movespol-reportes-vistos")||"[]");q.forEach(r=>{if(seen.indexOf(r.id)<0&&!window.__own){seen.push(r.id);openInc(r.title,"Servicios Generales","media")}});localStorage.setItem("movespol-reportes-vistos",JSON.stringify(seen.slice(-60)))}catch(_){}
  $("#gclock").textContent=fmtT(clock);
  const oc=openCount();
  put($("#gnav"),GV.map(v=>'<button class="nv'+(v.id===gview?" on":"")+'" data-gv="'+v.id+'">'+svgI(v.ic)+'<span>'+v.t+'</span>'+(v.id==="sop"&&oc?'<span class="bd">'+oc+'</span>':"")+'</button>').join(""));
  if(gview==="plat")renderGPlat();else if(gview==="disp")renderGDisp();else if(gview==="usr")renderGUsr();
  else if(gview==="integ")renderGInteg();else if(gview==="priv")renderGPriv();else renderGSop()}
function goG(id){gview=id;$$(".gview").forEach(v=>v.classList.toggle("on",v.id==="g-"+id));$("#gvt").textContent=GV.find(v=>v.id===id).title;$("#gviews").scrollTop=0;renderG()}

function gAct(d){
  const a=d.gact,i=+d.i;
  if(a==="svc"){const s=SVC[i];if(s.st==="restart")return;s.st="restart";aud("GTSI","Reinicio del servicio: "+s.n);toast("Reiniciando",s.n,"");
    setTimeout(()=>{s.st="ok";s.ms=s.base;INC.forEach(c=>{if(c.title.indexOf(s.n)>=0&&c.st!=="Resuelta")c.st="Resuelta"});toast("Servicio operativo",s.n,"ok");renderAll()},1500)}
  else if(a==="dev-restart"){const x=DEVS[i];if(x.st==="off"&&x.bat<=0){toast("Sin batería","Cambia la batería de "+x.n+" antes de reiniciar.","warn");return}
    x.ts=nowMs();if(x.st==="off")x.st=x.bat<=20?"low":"ok";aud("GTSI","Reinicio de "+x.n);toast("Dispositivo reiniciado",x.n,"ok");
    INC.forEach(c=>{if(c.title.indexOf("Sin señal: "+x.n)===0&&c.st!=="Resuelta"&&x.st!=="off")c.st="Resuelta"})}
  else if(a==="dev-maint"){const x=DEVS[i];if(x.st==="maint"){x.st=x.bat!=null&&x.bat<=20?"low":"ok";x.ts=nowMs();aud("GTSI","Reactivó "+x.n)}else{x.st="maint";aud("GTSI","Puso en mantenimiento "+x.n)}}
  else if(a==="dev-bat"){const x=DEVS[i];x.bat=100;if(x.st==="low"||x.st==="off")x.st="ok";x.ts=nowMs();
    INC.forEach(c=>{if(c.title.indexOf(x.n)>=0&&c.st!=="Resuelta")c.st="Resuelta"});aud("GTSI","Cambio de batería en "+x.n);toast("Batería cambiada",x.n+" al 100%","ok")}
  else if(a==="usr-toggle"){const u=USERS[i];u.on=!u.on;aud("GTSI",(u.on?"Activó":"Suspendió")+" el acceso de "+u.m)}
  else if(a==="int-toggle"){const x=INTEG[i];x.on=!x.on;aud("GTSI",(x.on?"Activó":"Desactivó")+" la integración: "+x.n)}
  else if(a==="int-test"){toast("Conexión correcta",INTEG[i].n+" respondió en "+Math.round(28+Math.random()*60)+" ms","ok")}
  else if(a==="priv-anon"){PV.anon=!PV.anon;aud("GTSI","Ubicación anónima: "+(PV.anon?"activada":"desactivada"));if(!PV.anon)toast("Atención","Se recomienda mantener la ubicación anónima.","warn")}
  else if(a==="priv-opt"){PV.opt=!PV.opt;aud("GTSI","Ubicación opcional: "+(PV.opt?"activada":"desactivada"))}
  else if(a==="inc-att"){const c=INC.find(x=>x.n===i);if(c){c.st="En atención";aud("GTSI","Atiende la incidencia #"+c.n)}}
  else if(a==="inc-res"){const c=INC.find(x=>x.n===i);if(c){c.st="Resuelta";aud("GTSI","Resolvió la incidencia #"+c.n)}}
  else if(a==="backup"){BK.last=fmtT(clock)+" (manual)";aud("GTSI","Respaldo manual ejecutado");toast("Respaldo completado","La información quedó guardada.","ok")}
  renderAll()}
function gDemo(k){
  if(k==="sensor"){const x=DEVS.find(d=>d.n==="Sensor de puerta · Bus 3");if(x.st!=="off"){x.st="off";openInc("Sin señal: "+x.n,"Sistema","alta")}}
  else if(k==="api"){const s=SVC[0];if(s.st==="ok"){s.st="warn";s.ms=420;openInc("Latencia alta en "+s.n,"Sistema","alta")}}
  else if(k==="bat"){const x=DEVS.find(d=>d.n==="Sensor de puerta · Bus 1");if(x.st==="ok")x.bat=Math.min(x.bat,20.5)}
  renderAll()}

document.addEventListener("click",e=>{
  const t=e.target;let x;
  if((x=t.closest("[data-page]"))){setPage(x.dataset.page);return}
  if((x=t.closest("[data-gv]"))){goG(x.dataset.gv);return}
  if((x=t.closest("[data-gv-go]"))){goG(x.dataset.gvGo);return}
  if((x=t.closest("[data-gact]"))){gAct(x.dataset);return}
  if((x=t.closest("[data-gdemo]"))){gDemo(x.dataset.gdemo);return}
  if(t.closest("#audCsv")){const rows=[["hora","quien","accion"]].concat(AUD.slice().reverse().map(a=>[fmtT(a.t),a.who,a.txt]));dlCSV(rows,"movespol-auditoria.csv");return}
  if(t.closest("#uAdd")){const n=$("#uName").value.trim(),m=$("#uMail").value.trim();
    if(!n||!/^[^\s@]+@espol\.edu\.ec$/i.test(m)){toast("Revisa los datos","Escribe el nombre y un correo @espol.edu.ec.","warn");return}
    USERS.push({n,m,r:$("#uRole").value,on:true});aud("GTSI","Agregó al usuario "+m+" como "+$("#uRole").value);$("#uName").value="";$("#uMail").value="";toast("Usuario agregado",n,"ok");renderAll();return}
  if(t.closest("#dvAdd")){const n=$("#dvName").value.trim(),k=$("#dvType").value;
    if(!n){toast("Falta el nombre","Escribe el nombre o ubicación del dispositivo.","warn");return}
    DEVS.push(mkDev(n,k,(k==="Tótem"||k==="Pasarela")?null:100,"ok"));aud("GTSI","Registró el dispositivo "+n);$("#dvName").value="";toast("Dispositivo registrado",n,"ok");renderAll();return}
  if(t.closest("#rpSend")){const tx=$("#rpText").value.trim();
    if(!tx){toast("Describe el problema","Escribe qué está fallando para que GTSI pueda atenderlo.","warn");return}
    openInc($("#rpType").value+": "+tx,"Servicios Generales","media");try{const q=JSON.parse(localStorage.getItem("movespol-reportes")||"[]");q.push({id:Date.now(),title:$("#rpType").value+": "+tx});localStorage.setItem("movespol-reportes",JSON.stringify(q.slice(-30)))}catch(_){}$("#rpText").value="";toast("Reporte enviado a GTSI","Quedó registrado como incidencia.","ok");renderAll();return}
});
document.addEventListener("change",e=>{
  const el=e.target;
  if(el.dataset&&el.dataset.urole!=null){const u=USERS[+el.dataset.urole];u.r=el.value;aud("GTSI","Cambió el rol de "+u.m+" a "+u.r);renderAll();return}
  if(el.id==="retSel"){PV.ret=+el.value;aud("GTSI","Retención de datos: "+PV.ret+" días");renderAll();return}
  if(el.id==="bkSel"){BK.freq=el.value;aud("GTSI","Frecuencia de respaldo: "+BK.freq);renderAll()}
});

/* ---------- navegación y render general ---------- */
function drawNav(){put($("#nav"),VIEWS.map(v=>'<button class="nv'+(v.id===view?" on":"")+'" data-v="'+v.id+'">'+svgI(v.ic)+'<span>'+v.t+'</span>'+(v.id==="alert"&&ALERTS.filter(a=>!attended(a.key)).length?'<span class="bd">'+ALERTS.filter(a=>!attended(a.key)).length+'</span>':"")+'</button>').join(""))}
function go(id){view=id;$$(".view").forEach(v=>v.classList.toggle("on",v.id==="v-"+id));const V=VIEWS.find(v=>v.id===id);$("#vt").textContent=V.title||V.t;
  if(id==="alert")drawRules();if(id==="prop")$("#propBox").__h=null;$("#views").scrollTop=0;renderAll()}
function renderAll(){
  if(page==="gtsi"){renderG();return}
  if(page!=="adm")return;
  $("#clock").textContent=fmtT(clock);
  const att=ALERTS.filter(a=>!attended(a.key)).length,bn2=$("#bellN");bn2.hidden=!att;bn2.textContent=att;
  drawNav();
  if(view==="ctrl")renderCtrl();
  else if(view==="desp")renderDesp();
  else if(view==="alert")put($("#alList2"),alertHTML());
  else if(view==="rutas")renderRutas();
  else if(view==="bici")renderBici();
  else if(view==="cam")renderCam();
  else if(view==="stats")renderStats();
  else if(view==="prop")renderProp()}
let stuLoaded=false;
function loadStu(){if(stuLoaded)return;stuLoaded=true;
  try{const bin=atob(STU_B64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);$("#stuFrame").src=URL.createObjectURL(new Blob([u],{type:"text/html;charset=utf-8"}))}catch(e){}}
function setPage(p){page=p;$("#toasts").innerHTML="";$$(".page").forEach(x=>x.classList.toggle("on",x.id==="pg-"+p));$$("[data-page]").forEach(b=>b.classList.toggle("on",b.dataset.page===p));
  try{history.replaceState(null,"","#"+({stu:"estudiante",adm:"gerencia",gtsi:"gtsi"}[p]))}catch(e){}
  if(p==="stu")loadStu();renderAll();if(p==="adm"&&admMap)admMap.update()}
function setScenario(name){
  initSim(name);initBikes();applyCfg();ORDERS.length=0;LOG.length=0;DEPS.length=0;TRIPS=0;prev={};acks={};seenKeys={};selBus=null;selStop=null;ordN=0;
  $$("[data-scen]").forEach(b=>b.classList.toggle("on",b.dataset.scen===scen));evalAlerts();renderAll()}
function handleAct(d){
  const a=d.act;let r=null;
  if(a==="reinforce")r=reinforce(d.stop);
  else if(a==="restock")r=restock(d.stop);
  else if(a==="move")r=moveBikes(d.from);
  else if(a==="release")r=sendOrder(d.bus,d.route==="express"?"depart_ex":"depart_co");
  else if(a==="ordenar"){F.bus=d.bus;go("desp");return}
  if(d.key&&(!r||r.ok))acks[d.key]=clock;
  if(r)toast(r.ok?"Listo":"No se pudo realizar",r.msg,r.ok?"ok":"warn");
  evalAlerts();renderAll()}
document.addEventListener("click",e=>{
  const t=e.target;let x;
  if((x=t.closest("[data-v]"))){go(x.dataset.v);return}
  if((x=t.closest("[data-scen]"))){setScenario(x.dataset.scen);return}
  if(t.closest("#spBtn")){const v=[1,6,12];S.speed=v[(v.indexOf(S.speed)+1)%3];$("#spBtn").textContent=S.speed===1?"Real":"×"+S.speed;return}
  if(t.closest("#rst")){setScenario(scen);return}
  if(t.closest("#bell")){go("ctrl");return}
  if((x=t.closest("[data-fbus]"))){F.bus=x.dataset.fbus;renderAll();return}
  if(t.closest("#dpSend")){const r=sendOrder(F.bus,F.type,F);toast(r.ok?"Decisión aplicada":"No se pudo aplicar",r.msg,r.ok?"ok":"warn");evalAlerts();renderAll();return}
  if((x=t.closest("[data-mstop]"))){selStop=x.dataset.mstop;selBus=null;renderAll();return}
  if((x=t.closest("[data-mbus]"))){selBus=x.dataset.mbus;selStop=null;renderAll();return}
  if(t.closest("[data-clear]")){selBus=null;selStop=null;renderAll();return}
  if((x=t.closest("[data-act]"))){if(x.dataset.act==="ack"){acks[x.dataset.key]=clock;renderAll();return}handleAct(x.dataset);return}
  if((x=t.closest("[data-cfg]"))){const k=x.dataset.cfg;CFG[k]=!CFG[k];saveCfg();applyCfg();x.setAttribute("aria-checked",CFG[k]);renderAll();return}
  if((x=t.closest("[data-demo]"))){const k=x.dataset.demo;
    if(k==="crowd_fcnm")students.fcnm=Math.min(80,students.fcnm+34);
    else if(k==="crowd_garita")students.garita=Math.min(80,students.garita+40);
    else if(k==="bikes")bikeSt.garita.bikes=Math.min(bikeSt.garita.bikes,2);
    else if(k==="full"){const b=buses.find(y=>y.state==="moving");if(b)b.pax=Math.ceil(b.cap*0.93);else toast("Sin buses en ruta","Espera a que salga un bus para probar esta alerta.","warn")}
    evalAlerts();renderAll();return}
  if(t.closest("#rulesReset")){CFG=Object.assign({},DEFCFG);saveCfg();applyCfg();drawRules();renderAll();return}
  if(t.closest("#csv")){exportCSV();return}
  if((x=t.closest("[data-ptag]"))){propTag=x.dataset.ptag;$("#propBox").__h=null;renderAll();return}
});
document.addEventListener("input",e=>{
  const el=e.target;
  if(el.type==="range"&&el.id in CFG){CFG[el.id]=+el.value;$("#"+el.id+"V").textContent=el.value+" "+({thrStop:"estud.",thrBikes:"bicis",thrOcc:"%",waitMin:"min",expressMax:"buses"}[el.id]);saveCfg();applyCfg();evalAlerts();return}
  if(el.id==="dpStop"){F.stop=el.value;drawHint()}
  else if(el.id==="dpMin"){F.min=Math.max(1,Math.min(10,+el.value||2));drawHint()}});
document.addEventListener("change",e=>{if(e.target.id==="dpType"){F.type=e.target.value;drawExtra();drawHint()}if(e.target.id==="dpStop"){F.stop=e.target.value;drawHint()}});

/* ---------- arranque ---------- */
const S={speed:6};
hooks.after=()=>{track();bikeStep(0.25*S.speed);gStep(0.25*S.speed);evalAlerts();if(view==="ctrl"&&admMap)admMap.update()};
applyCfg();initBikes();initSim("entrada");
admMap=buildAdmMap($("#admMap"));
$("#spBtn").textContent="×"+S.speed;
$$("img[data-logo]").forEach(i=>i.src=$(".logo").src);
if($("#uRole"))ROLES.forEach(r=>{const o=document.createElement("option");o.textContent=r;$("#uRole").appendChild(o)});
setPage("adm");
evalAlerts();renderAll();
window.addEventListener("resize",()=>{if(admMap)admMap.update()});
setInterval(()=>tick(S.speed),250);
setInterval(renderAll,1000);
})();
