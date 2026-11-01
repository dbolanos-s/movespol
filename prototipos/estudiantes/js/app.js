(function(){"use strict";
/* ---------- generador de QR (versión 1–5, corrección L) ---------- */
function qrMatrix(text){
  const data=Array.from(new TextEncoder().encode(text));
  const VER=[null,{ec:7,d:19},{ec:10,d:34},{ec:15,d:55},{ec:20,d:80},{ec:26,d:108}];
  let v=1;while(v<5&&data.length>VER[v].d-2)v++;
  const {ec,d}=VER[v],bits=[],put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push((x>>>i)&1)};
  put(4,4);put(data.length,8);data.forEach(b=>put(b,8));
  const cap=d*8;put(0,Math.min(4,cap-bits.length));while(bits.length%8)bits.push(0);
  for(let pad=0xEC;bits.length<cap;pad^=0xEC^0x11)put(pad,8);
  const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(""),2));
  const gm=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z};
  const gen=new Array(ec).fill(0);gen[ec-1]=1;let root=1;
  for(let i=0;i<ec;i++){for(let j=0;j<ec;j++){gen[j]=gm(gen[j],root);if(j+1<ec)gen[j]^=gen[j+1]}root=gm(root,2)}
  const rem=new Array(ec).fill(0);
  cw.forEach(b=>{const f=b^rem.shift();rem.push(0);gen.forEach((c,i)=>{rem[i]^=gm(c,f)})});
  const all=cw.concat(rem),size=17+4*v;
  const M=Array.from({length:size},()=>new Array(size).fill(false)),F=Array.from({length:size},()=>new Array(size).fill(false));
  const set=(x,y,k)=>{M[y][x]=k;F[y][x]=true};
  for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  const finder=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const x=cx+dx,y=cy+dy;if(x>=0&&x<size&&y>=0&&y<size){const q=Math.max(Math.abs(dx),Math.abs(dy));set(x,y,q!==2&&q!==4)}}};
  finder(3,3);finder(size-4,3);finder(3,size-4);
  if(v>=2){const c=size-7;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(c+dx,c+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
  const fmt=mask=>{const dd=(1<<3)|mask;let r=dd;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((dd<<10)|r)^0x5412,g=i=>((b>>>i)&1)===1;
    for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
    for(let i=0;i<8;i++)set(size-1-i,8,g(i));for(let i=8;i<15;i++)set(8,size-15+i,g(i));set(8,size-8,true)};
  fmt(0);
  let k=0;
  for(let right=size-1;right>=1;right-=2){if(right===6)right=5;
    for(let vert=0;vert<size;vert++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?size-1-vert:vert;
      if(!F[y][x]&&k<all.length*8){M[y][x]=((all[k>>>3]>>>(7-(k&7)))&1)===1;k++}}}
  const cond=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
  const apply=m=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!F[y][x]&&cond[m](x,y))M[y][x]=!M[y][x]};
  const pen=()=>{let p=0;for(let a=0;a<2;a++)for(let i=0;i<size;i++){let run=1;for(let j=1;j<size;j++){const c=a?M[j][i]:M[i][j],q=a?M[j-1][i]:M[i][j-1];if(c===q){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}
    for(let y=0;y<size-1;y++)for(let x=0;x<size-1;x++){const c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3}
    let dark=0;M.forEach(r=>r.forEach(c=>{if(c)dark++}));p+=Math.floor(Math.abs(dark*20-size*size*10)/(size*size))*10;return p};
  let best=0,bp=1e9;for(let m=0;m<8;m++){apply(m);fmt(m);const p=pen();if(p<bp){bp=p;best=m}apply(m)}
  apply(best);fmt(best);return M;
}
function qrSVG(text,px){
  const M=qrMatrix(text),n=M.length,q=3;let d="";
  M.forEach((r,y)=>{let x=0;while(x<n){if(r[x]){let e=x;while(e<n&&r[e])e++;d+="M"+(x+q)+" "+(y+q)+"h"+(e-x)+"v1h-"+(e-x)+"z";x=e}else x++}});
  return '<svg viewBox="0 0 '+(n+2*q)+" "+(n+2*q)+'" width="'+px+'" height="'+px+'" shape-rendering="crispEdges" role="img" aria-label="Código QR del carnet"><rect width="100%" height="100%" fill="#fff"/><path d="'+d+'" fill="#0B1B3F"/></svg>';
}
/* =====================================================================
   SIMULADOR · rutas sobre el mapa real del campus Gustavo Galindo
   ===================================================================== */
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
function chooseRoute(b){
  if(scen==="entrada"&&students.garita>=THRESH)return expressRunning(b)<3?"express":"completa";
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
  if(b.state==="boarding"){b.timer-=dt;board(b,dt,"garita");if(b.pax>=b.cap-0.01){b.pax=b.cap;depart(b)}else if(b.timer<=0)depart(b);return}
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
   INTERFAZ DEL ESTUDIANTE
   ===================================================================== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const KEY="movespol-estudiante-v3";
const DEF={name:"Domenica Bolaños",id:"202012345",fac:"FIEC",auto:true,myStop:"garita",dest:null,notif:false,speed:6};
let S=Object.assign({},DEF);
try{const r=localStorage.getItem(KEY);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const reduceMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let tab="buses",sheet=null,filter="all",plan=null,notified={},dd=null,optRoute=null,panelExp=false,selBus=null,sheetMap=null;
const FAC_NAMES=["FIEC","FCNM","FICT","FIMCP","FADCOM","FCV","FCSH","FIMCM"];
function put(el,h){if(el.__h!==h){el.__h=h;el.innerHTML=h}}
const initials=n=>n.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase();

/* ---------- ubicación automática ---------- */
let loc={stop:"garita",src:"buscando"};
const origin=()=>S.auto?loc.stop:S.myStop;
function setLoc(stop,src){loc={stop,src};optRoute=null;renderAll()}
/* Demostración: false = el estudiante siempre sale de Garita (terminal). Pon true para usar el GPS real del celular. */
const USE_GPS=false;
function detect(){
  loc.src="buscando";
  if(!S.auto)return;
  if(!USE_GPS||!navigator.geolocation){setLoc("garita","sim");return}
  let got=false;
  const ok=p=>{got=true;const r=nearestStop(p.coords.latitude,p.coords.longitude);if(r.inside&&r.d<500)setLoc(r.id,"gps");else setLoc("garita","sim")};
  const fail=()=>{if(!got)setLoc("garita","sim")};
  try{navigator.geolocation.getCurrentPosition(ok,fail,{enableHighAccuracy:true,timeout:5000,maximumAge:30000});
    navigator.geolocation.watchPosition(ok,()=>{},{enableHighAccuracy:true,maximumAge:15000})}catch(e){fail()}
  setTimeout(()=>{if(loc.src==="buscando")setLoc("garita","sim")},5200);
}
const SRC={gps:"Detectada con tu GPS",sim:"Ubicación simulada para la demostración",buscando:"Detectando tu ubicación…",manual:"Elegida por ti"};

/* ---------- piezas visuales ---------- */
const OCCT={ok:"Disponible",high:"Ocupación alta",full:"Completo"};
function glyph(type){
  return type==="G"
  ?'<svg class="gly g" viewBox="0 0 52 26" aria-label="Bus de 55 plazas"><rect x="1" y="1" width="50" height="19" rx="5" fill="currentColor"/><g fill="#fff" opacity=".92"><rect x="5" y="5" width="7" height="7" rx="1.2"/><rect x="14" y="5" width="7" height="7" rx="1.2"/><rect x="23" y="5" width="7" height="7" rx="1.2"/><rect x="32" y="5" width="7" height="7" rx="1.2"/><rect x="42" y="5" width="7" height="11" rx="1.2"/></g><circle cx="12" cy="21" r="3.6" fill="#0B1B3F"/><circle cx="40" cy="21" r="3.6" fill="#0B1B3F"/></svg>'
  :'<svg class="gly p" viewBox="0 0 32 26" aria-label="Bus de 30 plazas"><rect x="1" y="5" width="30" height="15" rx="5" fill="currentColor"/><g fill="#fff" opacity=".92"><rect x="5" y="9" width="6" height="6" rx="1.2"/><rect x="13" y="9" width="6" height="6" rx="1.2"/><rect x="22" y="9" width="7" height="8" rx="1.2"/></g><circle cx="9" cy="21" r="3.2" fill="#0B1B3F"/><circle cx="24" cy="21" r="3.2" fill="#0B1B3F"/></svg>';
}
const routeChip=r=>'<span class="rchip '+(r==="express"?"ex":"co")+'">'+(r==="express"?"Express":"Completa")+"</span>";
const pctOf=b=>Math.min(100,Math.round(100*b.pax/b.cap));
function occBar(b){const free=Math.max(0,b.cap-Math.floor(b.pax));
  return '<div class="occ"><div class="occ-top"><b>'+OCCT[occLevel(b)]+'</b><span class="num">'+Math.floor(b.pax)+" / "+b.cap+' · '+free+' libres</span></div><div class="bar"><i class="l-'+occLevel(b)+'" style="width:'+pctOf(b)+'%"></i></div></div>'}
function nextStopOf(b){if(b.state==="queue")return null;const R=ROUTES[b.route],n=R.stops.length;return R.stops[b.state==="dwell"?(b.ri-1+n)%n:b.ri].id}
function routeAfter(route,id,max){const R=ROUTES[route],n=R.stops.length,i=R.stops.findIndex(x=>x.id===id);if(i<0)return[];const o=[];for(let k=1;k<=max&&k<=n;k++)o.push(R.stops[(i+k)%n].id);return o}
function spark(vals,w,h){
  const mx=Math.max(60,...vals),n=vals.length,pts=vals.map((v,i)=>[i*(w/(n-1)),h-3-(v/mx)*(h-8)]);
  const line=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" "),last=pts[n-1],ty=h-3-(THRESH/mx)*(h-8);
  return '<svg class="spark" viewBox="0 0 '+w+" "+h+'" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="'+w+'" y1="'+ty.toFixed(1)+'" y2="'+ty.toFixed(1)+'" stroke="#B9C6E4" stroke-dasharray="3 4"/><path d="'+line+" L"+w+" "+h+" L0 "+h+'Z" fill="rgba(36,86,230,.12)"/><path d="'+line+'" fill="none" stroke="#1E4FD0" stroke-width="2" stroke-linejoin="round"/><circle cx="'+last[0]+'" cy="'+last[1].toFixed(1)+'" r="3.4" fill="#012363"/></svg>';
}


/* ---------- textos de bus ---------- */
const timeTxt=e=>e<=0.5?"Ahora":etaMin(e);
const sinceTxt=t=>{const m=Math.max(0,Math.round(clock-t));return m<1?"hace instantes":"hace "+m+" min"};
function returnText(b){
  if(b.route==="express")return "Llega hasta FIEC, gira por FCSH y retorna a Garita";
  const ns=nextStopOf(b);const R=ROUTES.completa,i=R.stops.findIndex(x=>x.id===ns);
  return i===0||ns==="garita"?"Va de regreso a Garita":"Retorna a Garita al terminar el recorrido";
}
/* fila de bus para la hoja de una parada: llegada a ESA parada */
function busRow(b,e){
  return '<button class="busrow" data-bus="'+b.id+'"><span class="gwrap">'+glyph(b.type)+'</span><span class="bmeta"><span class="bt"><b>Bus '+b.id.slice(1)+"</b>"+routeChip(b.route)+'</span>'+
   '<span class="bt3"><span>'+esc(busWhere(b))+'</span></span></span>'+
   '<span class="bright"><small>Llega</small><b class="num">'+(e<=0.5?"Ahora":etaMin(e))+"</b></span></button>";
}

/* ---------- mapa ---------- */
const MAPW=920,MAPH=590,MAPX=110,MAPY=36;
const OFFS=Array.from({length:16},(_,i)=>{const a=i*2.399963+0.7,r=15+5.2*Math.sqrt(i);return[Math.cos(a)*r,Math.sin(a)*r*0.86]});
const FACLAB={fcnm:["FCNM","#fff"],fiec:["FIEC","#fff"],fict:["FICT","#fff"],fimcp:["FIMCP","#fff"],fadcom:["FADCOM","#fff"],fimcm:["FIMCM","#fff"],fcsh:["FCSH","#4A3B00"],fcv:["FCV","#fff"],copol:["COPOL","#1E3A8A"],rectorado:["RECTORADO","#fff"]};
const FACCOL={fcnm:"#5E419B",fiec:"#6A92AA",fict:"#3A623E",fimcp:"#2070B8",fadcom:"#E62E92",fimcm:"#0BBEC5",fcsh:"#FAE850",fcv:"#4CBB46",copol:"#F9D493",rectorado:"#D2693C"};
const FACDX={fcnm:16,fiec:8},FACDY={fadcom:-14,fimcp:-6,fiec:-4,fcv:-10};
const BIKE_ST=["garita","rectorado"];
let bikeSt,trip=null;
const SVGNS="http://www.w3.org/2000/svg";
function buildMap(el,opt){
  opt=opt||{};const mode=opt.mode||"main",bici=mode==="bici",mini=mode==="mini",gid="hg"+Math.random().toString(36).slice(2,7);
  const lineD=P=>"M"+P.pts.map(p=>p[0]+" "+p[1]).join(" L");
  let h='<svg viewBox="'+MAPX+" "+MAPY+" "+MAPW+" "+MAPH+'" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mapa del campus Gustavo Galindo">'+
  '<defs><radialGradient id="'+gid+'"><stop offset="0" stop-color="#E11D48" stop-opacity=".55"/><stop offset=".6" stop-color="#E11D48" stop-opacity=".22"/><stop offset="1" stop-color="#E11D48" stop-opacity="0"/></radialGradient></defs>'+
  '<rect x="-900" y="-900" width="3200" height="2400" fill="#F4F5F2"/><path d="'+MAP.fac.lake.d+'" fill="#A9C8F5"/><path d="'+MAP.road+'" fill="#D6D6D6"/>';
  ["copol","fcv","fcsh","fadcom","fimcm","fimcp","fiec","fict","fcnm","rectorado"].forEach(k=>{h+='<path d="'+MAP.fac[k].d+'" fill="'+FACCOL[k]+'" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>'});
  if(!bici)h+='<path class="alt" d="" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="plan" d="" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="plan2" d="" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="trail" d="" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<g class="rl-g co"><path d="'+lineD(P_COMP)+'" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path class="rl co" d="'+lineD(P_COMP)+'" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>'+
    '<g class="rl-g ex"><path class="rl ex" d="'+lineD(P_GO)+'" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 8"/></g>';
  h+='<g>';
  Object.keys(MAP.fac).forEach(k=>{if(k==="lake"){h+='<text class="lk" data-cx="'+MAP.fac.lake.cx+'" data-cy="'+(MAP.fac.lake.cy-20)+'">Lago</text>';return}
    const f=MAP.fac[k],l=FACLAB[k];h+='<text class="fl" data-cx="'+(f.cx+(FACDX[k]||0))+'" data-cy="'+(f.cy+(FACDY[k]||0))+'" fill="'+l[1]+'" '+(l[1]==="#fff"?'stroke="rgba(0,0,0,.28)"':'stroke="rgba(255,255,255,.35)"')+">"+l[0]+"</text>"});
  h+="</g>";
  if(bici){BIKE_ST.forEach(id=>{const s=STOPS[id];h+='<g class="bk" data-st="'+id+'"><circle class="hit" r="22" fill="transparent"/><circle r="15" class="bkc"/><g transform="translate(-9 -9) scale(.75)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="16" r="3.2"/><circle cx="18" cy="16" r="3.2"/><path d="M6 16l4-8h5l3 8M10 8H8M13 12l-3.5 4"/></g><g class="bkn"><rect x="7" y="-24" width="24" height="15" rx="7.5"/><text x="19" y="-13.2"></text></g><text class="slab" y="30" text-anchor="middle">'+esc(s.name)+"</text></g>"})}
  else STOP_IDS.forEach(id=>{const s=STOPS[id];
    h+='<g class="stp" data-stop="'+id+'"><circle class="hit" r="22" fill="transparent"/><circle class="pulse" r="14"/>'+
      
      '<circle class="halo" r="10"/><circle class="node" r="6.5"/>'+
      '<g class="flag"><path d="M-1 -12 V-36 L16 -30 L-1 -24" /></g>'+
      '<text class="slab" x="'+s.lab[0]+'" y="'+s.lab[1]+'" text-anchor="'+s.lab[2]+'">'+esc(s.name)+"</text>"+
      '</g>'});
  h+='<g class="bubble"><rect rx="11" ry="11" height="24"/><text y="16"></text></g><g class="buses"></g></svg>';el.innerHTML=h;
  const svg=el.firstChild,view={x:MAPX,y:MAPY,w:MAPW,h:MAPH},base=Object.assign({},view),busG=$(".buses",svg),pins={};
  if(!bici)buses.forEach(b=>{const g=document.createElementNS(SVGNS,"g");g.setAttribute("class","bpin");g.dataset.bus=b.id;const w=b.type==="G"?38:26;
    g.innerHTML='<g class="hd"><path d="M'+(w/2+10)+' 0 l-8 -6.5 v13z"/></g><rect x="'+(-w/2)+'" y="-9" width="'+w+'" height="18" rx="'+(b.type==="G"?6:7)+'" class="bb"/><text y="3.7">'+b.id+'</text><g class="eb"><circle cx="'+(w/2-1)+'" cy="-9" r="6.5"/><text x="'+(w/2-1)+'" y="-6.2">E</text></g><g class="nl"><rect x="-34" y="-36" width="68" height="18" rx="9"/><text y="-23.5"></text></g>';busG.appendChild(g);pins[b.id]=g});
  let u=1,cw=0,ch=0;
  const measure=()=>{const r=el.getBoundingClientRect();cw=r.width;ch=r.height;u=cw?view.w/cw:1};
  const setVB=()=>svg.setAttribute("viewBox",view.x.toFixed(1)+" "+view.y.toFixed(1)+" "+view.w.toFixed(1)+" "+view.h.toFixed(1));
  function fit(){
    const r=el.getBoundingClientRect();cw=r.width;ch=r.height;if(!cw||!ch)return false;
    if(mode==="main"){const top=opt.top||150,bot=ch-(panelExp?opt.panelBig():opt.panelSmall()),band=Math.max(110,bot-top);
      view.w=Math.max(1010,560*cw/band);view.h=view.w*ch/cw;view.x=578-view.w/2;view.y=330-((top+bot)/2)*view.w/cw}
    else if(mini){const s=STOPS[opt.focus];view.w=opt.w||300;view.h=view.w*ch/cw;view.x=s.x-view.w/2;view.y=s.y-view.h/2}
    else{view.w=MAPW;view.h=MAPW*ch/cw;view.x=MAPX;view.y=330-view.h/2}
    Object.assign(base,view);setVB();return true;
  }
  function update(){
    if(!cw||Math.abs(el.getBoundingClientRect().width-cw)>1){if(!fit())return}
    measure();const z=base.w/view.w,k=mini?0.85:Math.min(1,0.72+0.14*z),o=origin();
    $$(".fl,.lk",svg).forEach(t=>t.setAttribute("transform","translate("+t.dataset.cx+" "+t.dataset.cy+") scale("+(mini?u*0.95:u)+")"));
    if(bici){$$(".bk",svg).forEach(g=>{const id=g.dataset.st,st=bikeSt[id];g.setAttribute("transform","translate("+STOPS[id].x+" "+STOPS[id].y+") scale("+(u*k)+")");$(".bkn text",g).textContent=st.bikes;g.classList.toggle("none",st.bikes===0)});return}
    const pl=$(".plan",svg),pl2=$(".plan2",svg),alt=$(".alt",svg),tr=$(".trail",svg),bub=$(".bubble",svg);
    const D=pts=>pts&&pts.length?"M"+pts.map(p=>p[0].toFixed(0)+" "+p[1].toFixed(0)).join(" L"):"";
    const on=!mini&&plan&&plan.seg;
    pl.setAttribute("d",on?D(plan.seg):"");pl2.setAttribute("d",on?D(plan.seg):"");alt.setAttribute("d",on?D(plan.alt):"");tr.setAttribute("d",on?D(plan.trail):"");
    pl.style.strokeWidth=(11*u).toFixed(1);pl2.style.strokeWidth=(3*u).toFixed(1);alt.style.strokeWidth=(6*u).toFixed(1);tr.style.strokeWidth=(3.4*u).toFixed(1);tr.style.strokeDasharray=(9*u).toFixed(1)+" "+(7*u).toFixed(1);
    if(on&&plan.seg.length>2){const m=plan.seg[Math.floor(plan.seg.length/2)];bub.style.display="";bub.setAttribute("transform","translate("+m[0]+" "+m[1]+") scale("+(u)+")");const tx=$("text",bub);tx.textContent=plan.mins+" min";const w=tx.textContent.length*8+22;$("rect",bub).setAttribute("width",w);$("rect",bub).setAttribute("x",-w/2);$("rect",bub).setAttribute("y",-34);tx.setAttribute("y",-18)}else bub.style.display="none";
    const selB=!mini&&selBus?buses.find(x=>x.id===selBus):null;
    $$(".rl-g",svg).forEach(g=>{
      const isEx=g.classList.contains("ex");
      if(selB&&selB.route){g.style.opacity=(selB.route==="express")===isEx?1:0.15}
      else g.style.opacity=(filter==="all"||g.classList.contains(filter==="express"?"ex":"co"))?1:0.18});
    $$(".stp",svg).forEach(g=>{const id=g.dataset.stop,s=STOPS[id];g.setAttribute("transform","translate("+s.x+" "+s.y+") scale("+(u*k)+")");
      const isF=mini&&id===opt.focus;g.classList.toggle("mine",!mini&&id===o);g.classList.toggle("dest",!mini&&id===S.dest);
      $(".slab",g).style.opacity=mini?(isF?1:0):(id==="garita"||id===o||id===S.dest)?1:0});
    buses.forEach(b=>{const g=pins[b.id];const hide=false;g.style.display=hide?"none":"";if(hide)return;
      const P=b.route?ROUTES[b.route].P:P_COMP,s0=(b.state==="boarding"||b.state==="queue")?0:b.s,p=ptAt(P,s0),q=ptAt(P,s0+(b.state==="boarding"?10:8));
      const ang=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI,mv=b.state==="moving";
      g.setAttribute("transform","translate("+p[0]+" "+p[1]+") scale("+(u*k)+") translate(0,"+(b.state==="boarding"?-14:b.state==="queue"?16+18*qRank(b):0)+")");
      g.classList.toggle("exp",b.route==="express");g.classList.toggle("stopped",!mv);
      g.style.opacity=(selB&&selB!==b)?0.4:1;
      $(".hd",g).setAttribute("transform","rotate("+ang.toFixed(0)+")");
      const sel=!mini&&((plan&&plan.bus===b.id)||selBus===b.id);g.classList.toggle("sel",sel);
      if(sel){$(".nl text",g).textContent="Bus "+b.id.slice(1)+" · "+(b.route==="express"?"Express":"Completa");const w=Math.max(46,$(".nl text",g).textContent.length*7+18);const r=$(".nl rect",g);r.setAttribute("width",w);r.setAttribute("x",-w/2)}});
  }
  const clampC=()=>{const cx=Math.max(100,Math.min(1050,view.x+view.w/2)),cy=Math.max(20,Math.min(640,view.y+view.h/2));view.x=cx-view.w/2;view.y=cy-view.h/2};
  function zoom(f){const cx=view.x+view.w/2,cy=view.y+view.h/2,nw=Math.max(240,Math.min(base.w*1.15,view.w*f));view.h=view.h*nw/view.w;view.w=nw;view.x=cx-view.w/2;view.y=cy-view.h/2;clampC();setVB();update()}
  function reset(){fit();update()}
  if(opt.interactive){
    let drag=null,moved=0;
    svg.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y};moved=0;svg.setPointerCapture(e.pointerId)});
    svg.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));if(moved>6){measure();view.x=drag.vx-dx*u;view.y=drag.vy-dy*u;clampC();setVB();update()}});
    svg.addEventListener("pointerup",e=>{const tap=drag&&moved<=6;drag=null;if(tap){const t=document.elementFromPoint(e.clientX,e.clientY),st=t&&t.closest&&t.closest("[data-stop]"),bs=t&&t.closest&&t.closest("[data-bus]"),bk=t&&t.closest&&t.closest("[data-st]");if(bs){selBus=selBus===bs.dataset.bus?null:bs.dataset.bus;renderAll()}else if(st)openSheet("stop",st.dataset.stop);else if(bk)openSheet("bike",bk.dataset.st)}});
    svg.addEventListener("pointercancel",()=>{drag=null});
    svg.addEventListener("wheel",e=>{e.preventDefault();zoom(e.deltaY<0?0.8:1.25)},{passive:false});
  }
  fit();
  return{update,zoom,reset,fit,el};
}
let mapMain,mapBici;

/* ---------- Buses (pantalla principal) ---------- */
function planModel(){
  const o=origin(),d=S.dest;if(!d||d===o)return null;
  const out={};
  buses.forEach(x=>{if(x.state==="queue")return;const e=eta(x,o),l=legTime(x.route,o,d);if(e==null||l==null)return;const arr=e+l;if(!out[x.route]||arr<out[x.route].arr)out[x.route]={b:x,e,l,arr,route:x.route}});
  const served=["express","completa"].filter(r=>legTime(r,o,d)!=null);
  /* la ruta se elige con el filtro del mapa (Todas / Completa / Express); en "Todas" se toma la más rápida */
  let sel=filter!=="all"&&served.includes(filter)?filter:null;
  if(!sel){const rs=Object.keys(out).sort((a,b)=>out[a].arr-out[b].arr);sel=rs[0]||served[0]||null}
  return{o,d,out,served,sel};
}
function segFor(route,a,b){const R=ROUTES[route];const sa=R.stops.find(x=>x.id===a),sb=R.stops.find(x=>x.id===b);return sa&&sb?segPts(R.P,sa.s,sb.s):null}
function renderOD(){
  const o=origin(),d=S.dest;
  $("#odO").textContent=STOPS[o].name;$("#odS").textContent=SRC[S.auto?loc.src:"manual"];
  const dEl=$("#odD");dEl.textContent=d?STOPS[d].name:"¿A dónde vas?";dEl.classList.toggle("ph",!d);
  $("#od").classList.toggle("open",!!dd);
  const box=$("#dd");box.hidden=!dd;
  if(!dd){box.__h="";return}
  let h="";
  if(dd==="o")h+='<button class="ddi auto" data-act="auto"><span class="ddn"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg></span><span><b>Garita</b><small>Mi ubicación en la demostración</small></span></button>';
  STOP_IDS.filter(i=>dd==="o"?true:i!==o).forEach(i=>{const cur=dd==="o"?(!S.auto&&S.myStop===i):S.dest===i;
    h+='<button class="ddi'+(cur?" on":"")+'" data-pick="'+i+'"><span class="ddn"><svg viewBox="0 0 24 24"><path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg></span><span><b>'+esc(STOPS[i].name)+"</b><small>"+esc(STOPS[i].sub)+"</small></span></button>"});
  if(dd==="d"&&d)h+='<button class="ddi clear" data-act="clear"><span class="ddn">×</span><span><b>Quitar destino</b></span></button>';
  put(box,h);
}
/* dónde está / de dónde sale cada bus (sin destino ni tiempos) */
function busWhere(b){
  if(b.state==="queue")return "En espera en Garita · aborda cuando salga el anterior";
  if(b.state==="boarding")return "Abordando en Garita · sale en breve";
  const ev=b.evt,id=ev?ev.id:"garita";
  if(b.state==="dwell")return "En parada "+stopName(id);
  return "Salió de "+stopName(id);
}
const qRank=b=>buses.filter(x=>x.state==="queue").sort((a,c)=>a.qAt-c.qAt).indexOf(b);
function nextToLeave(){
  const bo=buses.find(b=>b.state==="boarding");if(bo)return bo;
  return buses.filter(b=>b.state==="queue").sort((a,b)=>a.qAt-b.qAt)[0]||null;
}
/* panel de selección: los 3 buses */
function busesHTML(){
  const o=origin(),nx=nextToLeave();
  const arr=buses.slice().sort((a,b)=>{const ea=eta(a,o),eb=eta(b,o);if(ea==null&&eb==null)return a.qAt-b.qAt;if(ea==null)return 1;if(eb==null)return -1;return ea-eb});
  let h='<h3 class="sec">Buses <small>Toca uno para verlo en el mapa</small></h3>';
  const myStop=origin();arr.forEach(b=>{const on=selBus===b.id,eMy=eta(b,myStop);
    h+='<div class="bsel'+(on?" on":"")+'" data-selbus="'+b.id+'" role="button" tabindex="0" aria-pressed="'+on+'"><span class="gwrap">'+glyph(b.type)+'</span><span class="evm"><span class="fl-t"><b>Bus '+b.id.slice(1)+"</b>"+(b.route?routeChip(b.route):'<span class="rchip co">En espera</span>')+(b.state==="boarding"?'<span class="nxt">Abordando</span>':nx===b?'<span class="nxt">Próximo a salir</span>':"")+'</span><small>'+esc(busWhere(b))+'</small></span><span class="evr"><b class="num">'+(eMy==null?"—":eMy<=0.5?"Ahora":etaMin(eMy))+"</b><small>a "+esc(stopName(myStop))+'</small><button class="mini-link" data-bus="'+b.id+'">Detalle</button></span></div>'});
  return h;
}
/* sugerencia: subir, esperar o no hay bus */
function advice(pm,x){
  const o=pm.o;
  if(!x){
    const q=o==="garita"&&buses.some(b=>b.state==="queue");
    return{k:"wait",t:q?"Espera: el siguiente bus sale en breve de Garita":"Espera: aún no hay un bus en camino para esta ruta",s:"Te avisamos aquí apenas haya uno disponible."};
  }
  const b=x.b,here=x.e<=0.5,mins=Math.max(1,Math.round(x.e/60));
  if(here)return{k:"go",t:"Hay un bus en la parada: súbete ahora",s:"Bus "+b.id.slice(1)+" está en "+stopName(o)+"."};
  if(x.e<=120)return{k:"soon",t:"Espera, tu bus ya viene",s:"Bus "+b.id.slice(1)+" llega en ≈ "+mins+" min."};
  return{k:"wait",t:"Espera el bus "+b.id.slice(1),s:"Llega a "+stopName(o)+" en ≈ "+mins+" min."};
}
function panelHTML(){
  const o=origin(),pm=planModel();plan=null;let h="";
  if(S.dest&&S.dest===o){S.dest=null;save()}
  if(!pm){h+='<p class="hint top">Elige tu destino arriba y te decimos si te conviene esperar o subir al bus.</p>'}
  else{
    if(!pm.served.length)h+='<p class="hint top">No hay una ruta directa entre estas paradas.</p>';
    else{
      const x=pm.out[pm.sel],adv=advice(pm,x);
      if(x){
        const b=x.b,e=x.e,R=ROUTES[pm.sel],status=b.state==="boarding"&&pm.o==="garita"?"Abordando · sale en "+Math.max(1,Math.ceil(b.timer/60))+" min":e<=0.5?"En la parada":e<=120?"Ya viene":"En camino";
        const seg=segFor(pm.sel,pm.o,pm.d),otherR=pm.served.find(r=>r!==pm.sel);
        plan={seg,alt:otherR?segFor(otherR,pm.o,pm.d):null,bus:b.id,e,mins:Math.max(1,Math.round(x.l/60)),route:pm.sel};
        const bs=R.stops.find(s=>s.id===pm.o);let trail=null;if(bs&&b.state==="moving")trail=segPts(R.P,b.s,bs.s);plan.trail=trail;
        const seq=[pm.o];let ri=R.stops.findIndex(s=>s.id===pm.o);for(let k=0;k<R.stops.length;k++){ri=(ri+1)%R.stops.length;seq.push(R.stops[ri].id);if(R.stops[ri].id===pm.d)break}
        h+='<div class="plancard"><div class="adv '+adv.k+'"><b>'+esc(adv.t)+"</b><span>"+esc(adv.s)+'</span></div><div class="pl-bus"><span class="gwrap">'+glyph(b.type)+'</span><div><b>Bus '+b.id.slice(1)+'</b> '+routeChip(pm.sel)+'<small>'+status+'</small></div><b class="num big">'+(b.state==="boarding"&&pm.o==="garita"?Math.max(1,Math.ceil(b.timer/60))+" min":timeTxt(e))+"</b></div>"+occBar(b)+
          '<div class="pl-steps">'+seq.map((id,i)=>'<span class="st'+(i===0?" o":i===seq.length-1?" d":"")+'"><i></i>'+esc(stopName(id))+"</span>").join("")+'</div><p class="pl-foot">Llegas a '+esc(stopName(pm.d))+" hacia las <b class=\"num\">"+fmtT(clock+x.arr/60)+"</b> · viaje de "+plan.mins+" min</p></div>";
      }else{
        h+='<div class="plancard"><div class="adv '+adv.k+'"><b>'+esc(adv.t)+"</b><span>"+esc(adv.s)+"</span></div></div>";
      }
    }
  }
  h+=busesHTML();
  return h;
}
const PEOPLE_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.6 3-5.4 6-5.4s5.4 1.8 6 5.4"/><circle cx="17" cy="9" r="2.4"/><path d="M17 14.4c2.2.2 3.7 1.7 4.2 4.6"/></svg>';
function renderBuses(){
  const box=$("#v-buses");
  if(!box.dataset.ready){
    box.dataset.ready=1;
    box.innerHTML='<div class="mapbox full" id="mapMain"></div>'+
    '<div class="odcard" id="od"><div class="od-row"><div class="od-ic"><i class="o"></i><i class="dots"></i><svg viewBox="0 0 24 24"><path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg></div>'+
    '<div class="od-f"><button class="odf" data-dd="o"><small>Desde</small><b id="odO">—</b></button><button class="odf" data-dd="d"><small>Hasta</small><b id="odD" class="ph">¿A dónde vas?</b></button></div></div><div class="od-s" id="odS"></div><div class="dd" id="dd" hidden></div></div>'+
    '<div class="zoomfab"><button data-z="in" aria-label="Acercar">+</button><button data-z="out" aria-label="Alejar">−</button><button data-z="all" aria-label="Centrar mapa"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>'+
    '<section class="panel" id="panel"><button class="handle" data-act="panel" aria-label="Ampliar o reducir panel"><i></i></button><div class="pbody" id="pbody"></div></section>';
    mapMain=buildMap($("#mapMain"),{mode:"main",interactive:true,top:94,panelSmall:()=>panelPx(false),panelBig:()=>panelPx(true)});
    mapMain.fit();
  }
  renderOD();put($("#pbody"),panelHTML());
  mapMain.update();
}
const panelPx=exp=>{const h=$("#v-buses").clientHeight||600;return Math.round(h*(exp?0.64:0.30))};
function setPanel(exp){panelExp=exp;const p=$("#panel");if(p){p.classList.toggle("exp",exp);p.style.height=panelPx(exp)+"px"}if(mapMain){mapMain.fit();mapMain.update()}}

/* ---------- BiciPOL ---------- */
function initBikes(){bikeSt={garita:{bays:12,bikes:8},rectorado:{bays:12,bikes:6}};trip=null}
function renderBici(){
  const box=$("#v-bici");
  if(!box.dataset.ready){box.dataset.ready=1;box.innerHTML='<h1 class="ttl">BiciPOL</h1><div id="biciState"></div><div class="mapbox bici" id="mapBici" style="margin-top:14px"></div><h3 class="sec">Estaciones</h3><div id="stations"></div><p class="foot">Reserva una bicicleta y escanea tu carnet QR en la estación. El sistema registra tu reserva con el mismo QR que usas en los buses.</p>';mapBici=buildMap($("#mapBici"),{mode:"bici",interactive:true})}
  let h="";
  if(!trip)h='<div class="bcard idle"><div><b>Sin reserva</b><small>Tu QR no tiene una bicicleta asignada.</small></div></div>';
  else{const left=Math.max(0,Math.ceil(trip.left)),mm=String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0");
    h='<div class="bcard on"><div class="bc-top"><div><small>'+(trip.phase==="riding"?"Viaje en curso":"Reserva activa")+'</small><b>Bici #'+trip.bike+" · "+esc(stopName(trip.from))+"</b></div>"+(trip.phase==="reserved"?'<span class="num big">'+mm+"</span>":'<span class="num big">'+Math.max(1,Math.round(clock-trip.t0))+" min</span>")+"</div>"+
    (trip.phase==="reserved"?'<div class="bc-qr">'+qrSVG("MOVESPOL|"+S.id+"|BICI"+trip.bike,150)+'<p>Escanea este QR en la estación para desbloquear tu bicicleta. Se reserva por 5 minutos.</p></div><div class="bc-act"><button class="btn" data-act="unlock">Simular escaneo en la estación</button><button class="btn ghost" data-act="cancel">Cancelar reserva</button></div>':'<div class="bc-act"><button class="btn" data-act="return">Devolver en una estación</button></div>')+"</div>";}
  put($("#biciState"),h);
  put($("#stations"),BIKE_ST.map(id=>{const st=bikeSt[id],p=Math.round(100*st.bikes/st.bays);return '<div class="srow"><div class="sr-m"><b>'+esc(stopName(id))+'</b><span class="bar thin"><i style="width:'+p+'%"></i></span><small>'+st.bikes+" de "+st.bays+' bicicletas disponibles</small></div><button class="smallbtn" data-act="reserve" data-st="'+id+'"'+(trip||st.bikes===0?" disabled":"")+">Reservar</button></div>"}).join(""));
  mapBici.update();
}
function stepBikes(dt){if(trip&&trip.phase==="reserved"){trip.left-=dt;if(trip.left<=0){bikeSt[trip.from].bikes++;toast("Reserva vencida","La bicicleta volvió a estar disponible.");trip=null}}}

/* ---------- Perfil ---------- */
function renderPerfil(){
  const box=$("#v-perfil");if(box.dataset.ready)return;box.dataset.ready=1;
  box.innerHTML='<section class="prof"><div class="avatar" id="pAv" aria-hidden="true">'+esc(initials(S.name))+'</div><div class="pinfo"><h1 id="pName">'+esc(S.name)+'</h1><p class="num" id="pId">Matrícula '+esc(S.id)+'</p><p class="fac"><span id="pFac">'+esc(S.fac)+"</span>Estudiante ESPOL</p></div></section>"+
  '<section class="carnet" aria-label="Carnet digital"><div class="qrbox" id="qrBox"></div><div class="cinfo"><small>Carnet MoveSpol</small><b class="num" id="cId">'+esc(S.id)+'</b><p>Tu QR sirve para abordar y para registrar tu reserva de BiciPOL.</p><span class="bstate" id="bState"></span></div></section>'+
  '<h3 class="sec">Mis datos</h3><form class="form" autocomplete="off" onsubmit="return false"><label>Nombre<input id="fName" value="'+esc(S.name)+'" maxlength="40"></label><label>Matrícula<input id="fId" inputmode="numeric" value="'+esc(S.id)+'" maxlength="12"></label>'+
  '<label>Mi facultad<select id="fFac">'+FAC_NAMES.map(f=>"<option"+(f===S.fac?" selected":"")+">"+f+"</option>").join("")+"</select></label></form>"+
  '<div class="switch"><div><b>Detectar mi parada automáticamente</b><small>Usa tu ubicación para saber en qué parada estás.</small></div><button class="sw" id="swAuto" role="switch" aria-checked="'+S.auto+'"><i></i></button></div>'+
  '<div class="switch"><div><b>Avisarme cuando mi bus esté cerca</b><small>Un aviso cuando falten 2 minutos y otro cuando llegue.</small></div><button class="sw" id="swNotif" role="switch" aria-checked="'+S.notif+'"><i></i></button></div>'+
  '<p class="foot">MoveSpol · prototipo para estudiantes de la ESPOL. Aquí solo ves dónde está el bus y en cuánto tiempo llega. No se identifica ni se rastrea a nadie.</p>';
  drawQR();
}
function drawQR(){const q=$("#qrBox");if(q)q.innerHTML=qrSVG("MOVESPOL|"+S.id+"|"+S.name,128)}
function syncPerfil(){
  const bs=$("#bState");if(bs)bs.innerHTML=trip?'<i></i>BiciPOL · '+(trip.phase==="riding"?"En viaje":"Reservada en "+esc(stopName(trip.from))):'<i class="off"></i>BiciPOL · Sin reserva';
}

/* ---------- hoja inferior ---------- */
function openSheet(kind,id){sheet={kind,id};$("#sheetBg").classList.add("on");$("#sheet").classList.add("on");renderSheet()}
function closeSheet(){sheet=null;sheetMap=null;const b=$("#sheetBody");if(b)b.dataset.k="";$("#sheetBg").classList.remove("on");$("#sheet").classList.remove("on")}
function busDetail(b){
  const R=b.route?ROUTES[b.route]:null;
  let h='<div class="bd-head"><span class="gwrap big">'+glyph(b.type)+'</span><div><h2>Bus '+b.id.slice(1)+'</h2><p>Ubicación en tiempo real</p></div>'+(b.route?routeChip(b.route):"")+"</div>";
  const ns=nextStopOf(b);
  h+='<div class="facts"><div><small>Estado</small><b>'+({boarding:"Abordando en Garita",dwell:"En parada",moving:"En recorrido",queue:"En espera en Garita"}[b.state])+'</b></div><div><small>Siguiente parada</small><b>'+(ns?esc(stopName(ns)):"—")+"</b></div></div>";
  if(R){h+='<h3 class="sec">Recorrido</h3><ol class="tl">';const nS=R.stops.length,start=b.state==="boarding"?0:b.state==="dwell"?(b.ri-1+nS)%nS:b.ri;
    for(let kk=0;kk<nS;kk++){const st=R.stops[(start+kk)%nS],e=eta(b,st.id);h+='<li class="'+(e!=null&&e<=0.5?"now":"")+'"><i></i><b>'+esc(stopName(st.id))+'</b><span class="num">'+(e==null?"—":e<=0.5?"En parada":etaMin(e))+"</span></li>"}
    h+="</ol><p class=\"note\">"+esc(returnText(b))+".</p>"}
  else h+='<p class="note">Este bus espera su turno en Garita.</p>';
  return h;
}
/* hoja de parada: zoom de la parada + estudiantes (sin gráfica de líneas) */
function stopSkeleton(id){
  const s=STOPS[id];
  return '<div class="sd-head"><span class="pn big"><svg viewBox="0 0 24 24"><path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg></span><div><h2>'+esc(s.name)+"</h2><p>"+esc(s.sub)+"</p></div></div>"+
  '<div class="mapbox mini sdmap" id="sdMap"></div>'+
  '<h3 class="sec">Próximos buses</h3><div id="sdNext"></div>'+
  '<div class="two"><button class="btn" data-dest="'+id+'" data-close="1">Ir a esta parada</button><button class="btn ghost" data-mystop="'+id+'">Estoy aquí</button></div>';
}
function updateStopSheet(id){
  const info=stopInfo(id);
  put($("#sdNext"),info.list.length?'<div class="blist">'+info.list.slice(0,3).map(x=>busRow(x.b,x.e)).join("")+"</div>":'<p class="hint">'+(info.queued.length?"Hay buses esperando turno en Garita.":"No hay buses en camino a esta parada ahora mismo.")+"</p>");
  if(sheetMap)sheetMap.update();
}
function bikeDetail(id){const st=bikeSt[id];return '<div class="sd-head"><span class="pn big">B</span><div><h2>Estación '+esc(stopName(id))+"</h2><p>BiciPOL</p></div></div><div class=\"occ\"><div class=\"occ-top\"><b>Disponible</b><span class=\"num\">"+st.bikes+" / "+st.bays+'</span></div><div class="bar"><i style="width:'+Math.round(100*st.bikes/st.bays)+'%"></i></div></div><button class="btn" style="margin-top:14px" data-act="reserve" data-st="'+id+'" data-close="1"'+(trip||st.bikes===0?" disabled":"")+">Reservar bicicleta</button>"}
function renderSheet(){
  if(!sheet)return;const body=$("#sheetBody");
  if(sheet.kind==="stop"){
    const key="stop:"+sheet.id;
    if(body.dataset.k!==key){body.dataset.k=key;body.innerHTML=stopSkeleton(sheet.id);body.scrollTop=0;sheetMap=buildMap($("#sdMap"),{mode:"mini",focus:sheet.id,w:330})}
    updateStopSheet(sheet.id);return;
  }
  sheetMap=null;let h="";
  if(sheet.kind==="bus"){const b=buses.find(x=>x.id===sheet.id);h=b?busDetail(b):""}else h=bikeDetail(sheet.id);
  if(body.dataset.k===h)return;body.dataset.k=h;const sc=body.scrollTop;body.innerHTML=h;body.scrollTop=sc;
}

/* ---------- avisos ---------- */
function toast(title,msg){const el=document.createElement("div");el.className="toast";el.innerHTML="<b>"+esc(title)+"</b><span>"+esc(msg)+"</span>";const t=$("#toasts");t.appendChild(el);while(t.children.length>2)t.firstChild.remove();setTimeout(()=>el.remove(),4600)}
function nativeNotify(title,body){
  try{if(NATIVE&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications){window.Capacitor.Plugins.LocalNotifications.schedule({notifications:[{id:Date.now()%2147483647,title,body}]});return}}catch(e){}
  try{if("Notification" in window&&Notification.permission==="granted")new Notification(title,{body})}catch(e){}
  try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}
}
function reminders(){
  if(!S.notif||!plan)return;const k=plan.bus;
  if(plan.e>5&&plan.e<=120&&!notified[k+"s"]){notified[k+"s"]=true;const m="El bus "+k.slice(1)+" llega a "+stopName(origin())+" en ≈ "+Math.max(1,Math.round(plan.e/60))+" min.";toast("Tu bus ya viene",m);nativeNotify("MoveSpol",m)}
  if(plan.e<=0.5&&!notified[k+"h"]){notified[k+"h"]=true;const m="El bus "+k.slice(1)+" está en "+stopName(origin())+".";toast("Tu bus llegó",m);nativeNotify("MoveSpol",m)}
  if(plan.e>200){notified[k+"s"]=false;notified[k+"h"]=false}
}
async function setNotif(on){
  if(on){try{if(NATIVE&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications){const r=await window.Capacitor.Plugins.LocalNotifications.requestPermissions();on=r.display==="granted"}
    else if("Notification" in window&&Notification.permission==="default")await Notification.requestPermission()}catch(e){}}
  S.notif=on;save();$("#swNotif").setAttribute("aria-checked",on);
}

/* ---------- navegación y eventos ---------- */
function go(t){tab=t;dd=null;$$(".view").forEach(v=>v.classList.toggle("on",v.id==="v-"+t));$$("[data-tab]").forEach(b=>b.classList.toggle("on",b.dataset.tab===t));
  const m=$("#main");m.classList.toggle("stage",t==="buses");m.scrollTop=0;renderAll();
  if(t==="buses"){setPanel(panelExp)}}
function renderAll(){
  $("#clock").textContent=fmtT(clock);
  if(tab==="buses")renderBuses();else if(tab==="bici")renderBici();else{renderPerfil();syncPerfil()}
  renderSheet();
}
function setScenario(name){
  initSim(name);initBikes();notified={};plan=null;optRoute=null;selBus=null;
  $$("[data-scen]").forEach(b=>b.classList.toggle("on",b.dataset.scen===name));
  ["v-bici"].forEach(i=>{const e=$("#"+i);if(e)e.dataset.ready=""});
  renderAll();
}
function setDest(id){S.dest=id;optRoute=null;dd=null;save();renderAll();if(!panelExp)setPanel(false)}
function setOrigin(id){S.auto=false;S.myStop=id;if(S.dest===id)S.dest=null;optRoute=null;dd=null;save();const sw=$("#swAuto");if(sw)sw.setAttribute("aria-checked","false");renderAll()}
document.addEventListener("click",e=>{
  const t=e.target;let x;
  if((x=t.closest("[data-scen]"))){setScenario(x.dataset.scen);return}
  if(t.closest("#spBtn")){const v=[1,6,12];S.speed=v[(v.indexOf(S.speed)+1)%3];save();$("#spBtn").textContent=S.speed===1?"Real":"×"+S.speed;return}
  if(t.closest("#rst")){setScenario(scen);return}
  if((x=t.closest("[data-tab]"))){go(x.dataset.tab);return}
  if((x=t.closest("[data-dd]"))){dd=dd===x.dataset.dd?null:x.dataset.dd;renderOD();return}
  if((x=t.closest("[data-pick]"))){const id=x.dataset.pick;dd==="o"?setOrigin(id):setDest(id);return}
  if(dd&&!t.closest("#od")){dd=null;renderOD()}
  if((x=t.closest("[data-dest]"))){setDest(x.dataset.dest);if(x.dataset.close){closeSheet();go("buses")}return}
  if((x=t.closest("[data-open]"))){const[k,i]=x.dataset.open.split(":");openSheet(k,i);return}
  if((x=t.closest("[data-bus]"))&&!t.closest("svg")){openSheet("bus",x.dataset.bus);return}
  if((x=t.closest("[data-selbus]"))){selBus=selBus===x.dataset.selbus?null:x.dataset.selbus;renderAll();return}
  if((x=t.closest("[data-mystop]"))){setOrigin(x.dataset.mystop);closeSheet();go("buses");return}
  if((x=t.closest("[data-z]"))&&mapMain){x.dataset.z==="in"?mapMain.zoom(0.7):x.dataset.z==="out"?mapMain.zoom(1.4):mapMain.reset();return}
  if((x=t.closest("[data-f]"))){filter=x.dataset.f;$$("#filt button").forEach(b=>b.classList.toggle("on",b===x));renderAll();return}
  if(t.closest("#sheetBg")||t.closest("#sheetClose")){closeSheet();return}
  if(t.closest("#swNotif")){setNotif(!S.notif);return}
  if(t.closest("#swAuto")){S.auto=!S.auto;save();$("#swAuto").setAttribute("aria-checked",S.auto);if(S.auto)detect();renderAll();return}
  if((x=t.closest("[data-act]"))){
    const a=x.dataset.act;
    if(a==="panel")setPanel(!panelExp);
    else if(a==="swap"){const o=origin(),d=S.dest;if(d){S.auto=false;S.myStop=d;S.dest=o;optRoute=null;save();renderAll()}else{dd="d";renderOD()}}
    else if(a==="chg"){dd="o";renderOD()}
    else if(a==="clear"){S.dest=null;dd=null;optRoute=null;save();renderAll()}
    else if(a==="auto"){S.auto=true;dd=null;save();const sw=$("#swAuto");if(sw)sw.setAttribute("aria-checked","true");detect();renderAll()}
    else if(a==="reserve"&&!trip){const id=x.dataset.st,st=bikeSt[id];if(st.bikes>0){st.bikes--;trip={phase:"reserved",from:id,left:300,bike:String(1+Math.floor(Math.random()*15)).padStart(2,"0")};if(x.dataset.close)closeSheet();go("bici");toast("Bici reservada","Escanea tu QR en la estación "+stopName(id)+".")}}
    else if(a==="cancel"&&trip){bikeSt[trip.from].bikes++;trip=null;renderAll()}
    else if(a==="unlock"&&trip){trip.phase="riding";trip.t0=clock;toast("Bici desbloqueada","Tu QR registró el retiro. ¡Buen viaje!");renderAll()}
    else if(a==="return"&&trip){const to=BIKE_ST.find(i=>i!==trip.from)||trip.from;bikeSt[to].bikes=Math.min(bikeSt[to].bays,bikeSt[to].bikes+1);toast("Bici devuelta","Viaje registrado en "+stopName(to)+".");trip=null;renderAll()}
    return}
});
document.addEventListener("input",e=>{
  if(e.target.id==="fName"){S.name=e.target.value.trim()||DEF.name;save();$("#pName").textContent=S.name;$("#pAv").textContent=initials(S.name);drawQR()}
  if(e.target.id==="fId"){e.target.value=e.target.value.replace(/\D/g,"");S.id=e.target.value||DEF.id;save();$("#pId").textContent="Matrícula "+S.id;$("#cId").textContent=S.id;drawQR()}
});
document.addEventListener("change",e=>{if(e.target.id==="fFac"){S.fac=e.target.value;save();$("#pFac").textContent=S.fac}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeSheet();if(dd){dd=null;renderOD()}}
  if(e.key==="Enter"&&e.target.dataset){
    if(e.target.dataset.open){const[k,i]=e.target.dataset.open.split(":");openSheet(k,i)}
    else if(e.target.dataset.selbus){selBus=selBus===e.target.dataset.selbus?null:e.target.dataset.selbus;renderAll()}}});
/* arrastrar el panel */
{let st=null;document.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest(".handle");if(h)st={y:e.clientY,moved:false}});
 document.addEventListener("pointermove",e=>{if(st&&Math.abs(e.clientY-st.y)>12)st.moved=true});
 document.addEventListener("pointerup",e=>{if(!st)return;const dy=e.clientY-st.y;if(st.moved){setPanel(dy<0);}st=null},true)}
window.addEventListener("resize",()=>{if(mapMain){mapMain.fit();mapMain.update()}if(sheetMap){sheetMap.fit();sheetMap.update()}});

/* ---------- presentación de inicio (solo al abrir) ---------- */
function hideSplash(){const sp=$("#splash");if(!sp||sp.classList.contains("out"))return;sp.classList.add("out");setTimeout(()=>sp.remove(),600)}
$("#skipSplash").onclick=hideSplash;$("#splash").addEventListener("click",hideSplash);
setTimeout(hideSplash,reduceMotion?700:2700);
hooks.after=()=>{stepBikes(0.25*S.speed);reminders();if(tab==="buses"&&mapMain)mapMain.update()};
initBikes();$("#spBtn").textContent=S.speed===1?"Real":"×"+S.speed;
$("#main").classList.add("stage");
renderAll();setPanel(false);detect();
setInterval(()=>tick(S.speed),250);
setInterval(renderAll,1000);

})();
