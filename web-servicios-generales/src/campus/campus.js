// Geometría ESTÁTICA del campus (rutas y paradas del prototipo). No contiene datos en vivo.
// Las coordenadas son del esquema SVG, NO son coordenadas GPS reales: hay que calibrarlas con las paradas reales.
import { MAP } from './mapaData.js';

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
export { STOPS, STOP_IDS, ROUTES, P_COMP, P_GO, ptAt, mod };
