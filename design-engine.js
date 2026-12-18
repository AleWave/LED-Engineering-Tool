/* LET v1.2 — motore indipendente dalla UI */
(function(root){
'use strict';
const BRANDS=['Colorlight','NovaStar','AOTO','Sinapsi'];
const flags={Colorlight:['hdr','3d','low'],NovaStar:['hdr','3d','low'],AOTO:['hdr'],Sinapsi:[]};
const isPos=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const int=n=>isPos(n)&&Number.isSafeInteger(n);
function modeKey(m){return [String(m.fps),m.hdr?'hdr':'',m.three?'3d':'',m.low?'low':''].filter(Boolean).join('+')}
function baseMode(){return {fps:60,hdr:false,three:false,low:false}}
function validMode(b,m){return BRANDS.includes(b)&&[60,120,240].includes(m.fps)&&(b!=='Sinapsi'||m.fps===60)&&(!m.hdr||flags[b].includes('hdr'))&&(!m.three||flags[b].includes('3d'))&&(!m.low||flags[b].includes('low'))}
function defaults(){
return {schema:'let-design-catalog-1',power:{watts:null,margin:null},products:[
{id:'demo-195',name:'ESEMPIO – Indoor P1.95',pitch:1.953125,w:500,h:500,px:256,py:256,kg:8,wm2:600,brands:[...BRANDS],powerIn:'DEMO-PWR-IN-',powerLink:'DEMO-PWR-LINK-050',dataIn:'DEMO-DATA-IN-',dataLink:'DEMO-DATA-LINK-050',demo:true}
],controllers:[8,16,24].map(ports=>({id:'sinapsi-'+ports,brand:'Sinapsi',name:'Sinapsi '+ports,ports,total:null,width:null,height:null,portWidth:null,portHeight:null,portPixels:null,modes:['60'],same:true,separate:false,source:'Numero porte e modalità backup forniti dall’utente; altri limiti da integrare.',demo:false})),rules:BRANDS.map(brand=>({brand,mode:'60',pixels:650000,width:null,height:null}))}
}
function geometry(p,w,h){
if(!isPos(w)||!isPos(h))throw Error('Inserire base e altezza positive.');
const nx=w*1000/p.w,ny=h*1000/p.h;
if(Math.abs(nx-Math.round(nx))>1e-8||Math.abs(ny-Math.round(ny))>1e-8)throw Error('Dimensioni non realizzabili: usare multipli di '+p.w+' mm in base e '+p.h+' mm in altezza.');
const x=Math.round(nx),y=Math.round(ny);
if(x<1||y<1||x>250||y>250||x*y>20000)throw Error('Dimensioni fuori dal limite operativo del configuratore (250 cabinet per asse, 20.000 totali).');
const px=x*p.px,py=y*p.py,n=x*y,area=n*p.w*p.h/1e6;
if(!Number.isSafeInteger(px*py))throw Error('Risoluzione fuori limite.');
let a=px,b=py;while(b){[a,b]=[b,a%b]}
return {x,y,n,px,py,pixels:px*py,area,kg:n*p.kg,watts:area*p.wm2,ratio:(px/a)+':'+(py/a)}
}
function power(p,g,settings){
if(!isPos(settings.watts)||typeof settings.margin!=='number'||settings.margin<0||settings.margin>=100)return {error:'Configurare potenza disponibile e margine nell’amministrazione.'};
const usable=settings.watts*(1-settings.margin/100),unit=p.wm2*p.w*p.h/1e6,max=Math.floor((usable+1e-8)/unit);
if(max<1)return {error:'Un cabinet supera la potenza utilizzabile per linea.',usable};
const lines=Math.ceil(g.n/max);
return {usable,unit,max,lines,links:g.n-lines};
}
// Rettangoli pieni, senza sovrapposizioni: DP per tagli orizzontali/verticali.
// Se il lower bound è raggiunto il numero è ottimo; altrimenti ricerca esatta limitata.
function partition(x,y,max,wx=x,hy=y){
max=Math.floor(max);wx=Math.min(x,Math.floor(wx));hy=Math.min(y,Math.floor(hy));
if(max<1||wx<1||hy<1)return null;
let areaMax=0;for(let a=1;a<=wx;a++)areaMax=Math.max(areaMax,a*Math.min(hy,Math.floor(max/a)));
const lower=Math.ceil(x*y/areaMax);
const dp=Array.from({length:x+1},()=>new Int32Array(y+1));
const cuts=Array.from({length:x+1},()=>new Int16Array(y+1));
for(let a=1;a<=x;a++)for(let b=1;b<=y;b++){
 if(a<=wx&&b<=hy&&a*b<=max){dp[a][b]=1;continue}
 let best=a*b,cut=0;
 for(let i=1;i<=Math.floor(a/2);i++){const v=dp[i][b]+dp[a-i][b];if(v<best||cut===0){best=v;cut=i}if(best===Math.ceil(a*b/areaMax))break}
 if(best!==Math.ceil(a*b/areaMax))for(let j=1;j<=Math.floor(b/2);j++){const v=dp[a][j]+dp[a][b-j];if(v<best||cut===0){best=v;cut=-j}if(best===Math.ceil(a*b/areaMax))break}
 dp[a][b]=best;cuts[a][b]=cut;
}
let count=dp[x][y];if(count===lower)return {count,lower,optimal:true};
if(x*y>160||count-lower>8)return {count,lower,optimal:false};
const shapes=[];for(let h=1;h<=hy;h++)for(let w=1;w<=wx&&w*h<=max;w++)shapes.push({w,h});shapes.sort((a,b)=>b.w*b.h-a.w*a.h);
let nodes=0,aborted=false;const board=new Uint8Array(x*y);
function search(remaining,slots){
 if(!remaining)return true;if(slots<=0||Math.ceil(remaining/areaMax)>slots)return false;
 if(++nodes>85000){aborted=true;return false}
 let i=0;while(board[i])i++;
 const a=i%x,b=Math.floor(i/x);
 for(const {w,h} of shapes){if(a+w>x||b+h>y||remaining-w*h>(slots-1)*areaMax)continue;
 let ok=true;for(let yy=b;yy<b+h&&ok;yy++)for(let xx=a;xx<a+w;xx++)if(board[yy*x+xx]){ok=false;break}
 if(!ok)continue;for(let yy=b;yy<b+h;yy++)board.fill(1,yy*x+a,yy*x+a+w);
 if(search(remaining-w*h,slots-1))return true;
 for(let yy=b;yy<b+h;yy++)board.fill(0,yy*x+a,yy*x+a+w);
 if(aborted)return false;
 }return false;
}
for(let n=lower;n<count;n++){board.fill(0);if(search(x*y,n))return {count:n,lower,optimal:true};if(aborted)return {count,lower,optimal:false}}
return {count,lower,optimal:true}
}
function signal(p,g,rule,c=null){
if(!rule||!int(rule.pixels))return null;
const min=(...a)=>Math.min(...a.filter(isPos),Infinity);
const px=min(rule.pixels,c?.portPixels),w=min(rule.width,c?.portWidth),h=min(rule.height,c?.portHeight);
const max=Math.floor(px/(p.px*p.py)),wx=Math.min(g.x,Math.floor(w/p.px)),hy=Math.min(g.y,Math.floor(h/p.py));
const part=partition(g.x,g.y,max,wx,hy);
return part?{...part,pixels: Number(px),cabMax:max,limitsKnown:Number.isFinite(w)&&Number.isFinite(h)}:null
}
function solve(cat,p,g,brand,mode,backup){
if(!validMode(brand,mode)||!p.brands.includes(brand))throw Error('Sistema o modalità non compatibili con il prodotto.');
if(!['off','same','separate'].includes(backup)||(brand==='Sinapsi'&&backup==='separate'))throw Error('Backup non compatibile.');
const key=modeKey(mode),rule=cat.rules.find(r=>r.brand===brand&&r.mode===key);
if(!rule)return {error:'Limite per porta non configurato per '+brand+' / '+key+'. Inserire una regola per questa esatta combinazione di funzioni.',options:[]};
const baseline=signal(p,g,rule);
if(!baseline)return {error:'Un cabinet non rientra nei limiti della porta.',options:[]};
const options=[],excluded=[],cache=new Map();
for(const c of cat.controllers.filter(c=>c.brand===brand)){
 const name=c.name;
 if(!c.modes.includes(key)){excluded.push({name,reason:'Combinazione funzioni non dichiarata'});continue}
 if(backup==='same'&&!c.same||backup==='separate'&&!c.separate){excluded.push({name,reason:'Modalità backup non supportata'});continue}
 if((c.total&&g.pixels>c.total)||(c.width&&g.px>c.width)||(c.height&&g.py>c.height)){excluded.push({name,reason:'Limite complessivo o dimensionale superato'});continue}
 const ck=[c.portPixels,c.portWidth,c.portHeight].join('/');
 if(!cache.has(ck))cache.set(ck,signal(p,g,rule,c));
 const s=cache.get(ck);
 const avail=backup==='same'?Math.floor(c.ports/2):c.ports;
 if(!s||s.count>avail){excluded.push({name,reason:'Porte insufficienti per una configurazione verificata'});continue}
 const units=backup==='separate'?2:1,complete=!!(c.total&&c.width&&c.height&&s.limitsKnown);
 options.push({c,s,units,complete,used:s.count*(backup==='off'?1:2),avail,unused:avail-s.count});
}
options.sort((a,b)=>Number(a.c.demo)-Number(b.c.demo)||Number(b.complete)-Number(a.complete)||a.units-b.units||a.unused-b.unused||(a.c.total??Infinity)-(b.c.total??Infinity)||a.c.ports-b.c.ports||a.c.name.localeCompare(b.c.name));
return {baseline,options,excluded,rule,chosen:options[0]??null}
}
function validate(cat){
const fail=m=>{throw Error(m)};
if(cat?.schema!=='let-design-catalog-1'||!Array.isArray(cat.products)||!Array.isArray(cat.controllers)||!Array.isArray(cat.rules)||!cat.power)fail('Formato catalogo non valido.');
if(cat.products.length>2000||cat.controllers.length>1000||cat.rules.length>1000)fail('Catalogo troppo grande.');
const str=x=>typeof x==='string'&&x.trim().length>0&&x.length<=500;
const opt=n=>n===null||int(n);
const ids=new Set();
for(const p of cat.products){if(!p||!str(p.id)||ids.has(p.id)||!str(p.name)||!isPos(p.pitch)||![p.w,p.h,p.px,p.py].every(int)||p.w>100000||p.h>100000||p.px>100000||p.py>100000||!isPos(p.kg)||!isPos(p.wm2)||!Array.isArray(p.brands)||!p.brands.length||!p.brands.every(b=>BRANDS.includes(b))||![p.powerIn,p.powerLink,p.dataIn,p.dataLink].every(str)||typeof p.demo!=='boolean')fail('Prodotto non valido: '+(p?.name||''));ids.add(p.id)}
ids.clear();
const keys=b=>{const out=[];for(const fps of [60,120,240])for(const hdr of [false,true])for(const three of [false,true])for(const low of [false,true]){const m={fps,hdr,three,low};if(validMode(b,m))out.push(modeKey(m))}return out};
for(const c of cat.controllers){if(!c||!str(c.id)||ids.has(c.id)||!BRANDS.includes(c.brand)||!str(c.name)||!int(c.ports)||c.ports>2048||![c.total,c.width,c.height,c.portWidth,c.portHeight,c.portPixels].every(opt)||!Array.isArray(c.modes)||!c.modes.length||!c.modes.every(m=>keys(c.brand).includes(m))||typeof c.same!=='boolean'||typeof c.separate!=='boolean'||c.brand==='Sinapsi'&&c.separate||typeof c.source!=='string'||typeof c.demo!=='boolean')fail('Centralina non valida: '+(c?.name||''));ids.add(c.id)}
ids.clear();for(const r of cat.rules){const k=r?.brand+'|'+r?.mode;if(!r||!BRANDS.includes(r.brand)||!keys(r.brand).includes(r.mode)||ids.has(k)||!int(r.pixels)||!opt(r.width)||!opt(r.height))fail('Regola non valida o duplicata: '+k);ids.add(k)}
if(!(cat.power.watts===null||isPos(cat.power.watts))||!(cat.power.margin===null||typeof cat.power.margin==='number'&&cat.power.margin>=0&&cat.power.margin<100))fail('Parametri alimentazione non validi.');
return cat
}
const api={BRANDS,flags,defaults,baseMode,modeKey,validMode,geometry,power,partition,signal,solve,validate};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LETDesignEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
