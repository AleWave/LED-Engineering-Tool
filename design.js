(()=>{'use strict';
const E=window.LETDesignEngine,$=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])),fmt=n=>Number(n).toLocaleString('it-IT',{maximumFractionDigits:3}),clone=x=>JSON.parse(JSON.stringify(x));
const KEY='let-design-catalog-v12',DRAFT='let-design-draft-v12';
const root=$('design'),admin=$('designAdmin');
let cat=E.defaults(),origin='Catalogo iniziale',current=null,tab='products',savedDraft=null;
function download(name,data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function status(s){$('desStatus').textContent=s}
function ast(s){$('daStatus').textContent=s}
function readLocal(){try{const raw=localStorage.getItem(KEY);if(raw){cat=E.validate(JSON.parse(raw));origin='Catalogo locale';}savedDraft=JSON.parse(localStorage.getItem(DRAFT)||'null')}catch{origin='Catalogo iniziale (dati locali non leggibili)'}}
readLocal();
const opt=(v,t=v)=>'<option value="'+esc(v)+'">'+esc(t)+'</option>';
const options=(a)=>a.map(b=>opt(b)).join('');
const label=(t,el)=>'<label>'+esc(t)+el+'</label>';
const num=(name,v='',extra='')=>'<input type="number" name="'+name+'" value="'+esc(v??'')+'" '+extra+'>';
const txt=(name,v='',extra='')=>'<input name="'+name+'" value="'+esc(v??'')+'" '+extra+'>';
const ck=(name,t,on=false)=>'<label><input type="checkbox" name="'+name+'" '+(on?'checked':'')+'> '+esc(t)+'</label>';
const select=(name,values)=>'<select name="'+name+'">'+values+'</select>';
function modes(brand){const m=[];for(const fps of [60,120,240])for(const hdr of [false,true])for(const three of [false,true])for(const low of [false,true]){const v={fps,hdr,three,low};if(E.validMode(brand,v))m.push(E.modeKey(v))}return m}
function modeName(k){return k.replace(/^(\d+)/,'$1 Hz').replace('+hdr',' + 10 bit/HDR').replace('+3d',' + 3D').replace('+low',' + Low latency')}
root.innerHTML=`<div class="des-heading"><div><h1>Configuratore LEDwall</h1><p class="muted">Schermi standard · rettangolari · un formato cabinet</p></div><button type="button" id="desGoAdmin">Amministrazione cataloghi</button></div>
<form id="desForm"><fieldset><legend>Schermo</legend><div class="fields">
<label>Prodotto / variante<select name="product" required></select></label>
<label>Base (m)<input name="w" type="number" min="0.001" step="any" placeholder="6" required></label>
<label>Altezza (m)<input name="h" type="number" min="0.001" step="any" placeholder="3" required></label>
<label>Sistema di controllo<select name="brand" required></select></label>
</div><p id="desProductInfo" class="muted"></p><label>Backup<select name="backup"></select></label>
<details id="desAdv"><summary>Funzionalità opzionali</summary><div class="fields"><label>Frame rate<select name="fps"><option>60</option><option>120</option><option>240</option></select></label><div class="checks des-features">${ck('hdr','10 bit / HDR')}${ck('three','3D')}${ck('low','Low latency')}</div></div></details>
<p id="desError" class="bad" role="alert"></p><div class="actions"><button type="submit" class="primary" id="desCalc">Calcola configurazione</button><button type="button" id="desReset">Ripristina</button><button type="button" id="desImport">Apri progetto JSON</button><input id="desProjectFile" type="file" accept=".json,application/json" hidden></div></fieldset></form>
<p id="desStatus" class="muted" aria-live="polite"></p><div id="desResults" hidden></div>`;
admin.innerHTML=`<div class="des-heading"><div><h1>Amministrazione LEDwall</h1><p class="muted">Cataloghi e parametri di dimensionamento</p></div><button id="daBack">Torna al configuratore</button></div>
<div class="notice">Modifiche salvate in questo browser. Per distribuire il catalogo, esportare <b>ledwall-catalog.json</b> e sostituirlo nella cartella <b>data</b> su GitHub. Gli altri browser possono caricare il catalogo pubblicato. Questa pagina non è un’area protetta da autenticazione.</div>
<div class="actions des-tabs"><button data-tab="products" class="active">Prodotti LED</button><button data-tab="controllers">Centraline</button><button data-tab="rules">Regole di calcolo</button></div>
<div class="actions des-tools"><button id="daExport">Esporta catalogo JSON</button><button id="daImport">Importa catalogo JSON</button><button id="daPublished">Carica catalogo pubblicato</button><input id="daFile" type="file" accept=".json,application/json" hidden></div><p class="muted" id="daStatus" aria-live="polite"></p><div id="daContent"></div>`;
const form=$('desForm'),f=form.elements;
const getP=()=>cat.products.find(p=>p.id===f.product.value);
const getMode=()=>({fps:Number(f.fps.value),hdr:f.hdr.checked,three:f.three.checked,low:f.low.checked});
function inputState(){return {product:f.product.value,w:f.w.value,h:f.h.value,brand:f.brand.value,backup:f.backup.value,mode:getMode()}}
function draft(){try{localStorage.setItem(DRAFT,JSON.stringify(inputState()))}catch{}}
function invalidate(){current=null;$('desResults').hidden=true}
function syncedBrand(preferred,backup){
const p=getP(),old=preferred||f.brand.value;f.brand.innerHTML=options(p?.brands||[]);
if(p?.brands.includes(old))f.brand.value=old;
const b=f.brand.value,prev=backup||f.backup.value;
f.backup.innerHTML=opt('off','Disattivato')+opt('same','Stessa centralina')+(b==='Sinapsi'?'':opt('separate','Centralina separata'));
f.backup.value=[...f.backup.options].some(o=>o.value===prev)?prev:b==='Sinapsi'?'same':'separate';
if(!backup)f.backup.value=b==='Sinapsi'?'same':'separate';
$('desAdv').hidden=b==='Sinapsi'||!b;
for(const [field,flag] of [['hdr','hdr'],['three','3d'],['low','low']]){const show=E.flags[b]?.includes(flag);f[field].disabled=!show;f[field].closest('label').hidden=!show;if(!show)f[field].checked=false}
if(b==='Sinapsi')f.fps.value='60';
$('desProductInfo').textContent=p?`${p.w} × ${p.h} mm · ${p.px} × ${p.py} px / cabinet · ${p.demo?'PRODOTTO DIMOSTRATIVO':''}`:'Inserire almeno un prodotto tramite Amministrazione.';
}
function refreshProducts(state=inputState()){
 f.product.innerHTML=opt('','Seleziona prodotto')+[...cat.products].sort((a,b)=>a.name.localeCompare(b.name)).map(p=>opt(p.id,`${p.name} · P${fmt(p.pitch)} · ${p.w}×${p.h} mm`)).join('');
 if(cat.products.some(p=>p.id===state?.product))f.product.value=state.product;
 syncedBrand(state?.brand,state?.backup);
 f.w.value=state?.w??'';f.h.value=state?.h??'';
 if(state?.mode){f.fps.value=String(state.mode.fps);f.hdr.checked=!!state.mode.hdr&&!f.hdr.disabled;f.three.checked=!!state.mode.three&&!f.three.disabled;f.low.checked=!!state.mode.low&&!f.low.disabled;if(f.brand.value==='Sinapsi')f.fps.value='60';if(!f.fps.value)f.fps.value='60'}
 checkGeometry();invalidate();
}
function checkGeometry(){
 const p=getP();let error='';
 f.w.setCustomValidity('');f.h.setCustomValidity('');
 if(p&&f.w.value&&Math.abs(Number(f.w.value)*1000/p.w-Math.round(Number(f.w.value)*1000/p.w))>1e-8){const m='Base: multipli di '+fmt(p.w/1000)+' m.';f.w.setCustomValidity(m);error+=m+' '}
 if(p&&f.h.value&&Math.abs(Number(f.h.value)*1000/p.h-Math.round(Number(f.h.value)*1000/p.h))>1e-8){const m='Altezza: multipli di '+fmt(p.h/1000)+' m.';f.h.setCustomValidity(m);error+=m}
 $('desError').textContent=error;$('desCalc').disabled=!p||!!error||!f.w.value||!f.h.value;
}
refreshProducts(savedDraft||{});
form.addEventListener('input',e=>{if(e.target===f.product)syncedBrand();if(e.target===f.brand)syncedBrand(f.brand.value);checkGeometry();invalidate();draft()});
$('desReset').onclick=()=>{form.reset();refreshProducts({});draft();status('')};
$('desGoAdmin').onclick=()=>document.querySelector('[data-page=designAdmin]').click();$('daBack').onclick=()=>document.querySelector('[data-page=design]').click();
const metric=(t,v)=>'<div><span>'+esc(t)+'</span><strong>'+esc(v)+'</strong></div>';
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function calculate(){
const p=getP(),state=inputState();if(!p)throw Error('Selezionare un prodotto.');
const g=E.geometry(p,Number(state.w),Number(state.h)),pow=E.power(p,g,cat.power),sig=E.solve(cat,p,g,state.brand,state.mode,state.backup),s=sig.chosen?.s||sig.baseline;
const backup=state.backup==='off'?0:1,lines=s?.count,rows=[
['Alimentazione principale',pow.lines??'N/D',p.powerIn+'…'],
['Alimentazione link',pow.links??'N/D',p.powerLink],
['Segnale principale',lines===undefined?'N/D':lines*(1+backup),p.dataIn+'…'],
['Segnale link',lines===undefined?'N/D':g.n-lines,p.dataLink]
];
const result={schema:'let-design-project-1',date:new Date().toISOString(),state,product:clone(p),geometry:g,power:pow,signal:sig,cables:rows};
const mode=modeName(E.modeKey(state.mode)),back=state.backup==='off'?'Disattivato':state.backup==='same'?'Stessa centralina':'Centralina separata';
const report=`<h2>${esc(p.name)}</h2><p>${esc(state.brand)} · ${esc(mode)} · Backup: ${esc(back)}</p>
${p.demo?'<p class="notice">Prodotto e codici dimostrativi, non utilizzare per un ordine.</p>':''}
<div class="metrics des-metrics">${metric('Dimensioni',fmt(Number(state.w))+' × '+fmt(Number(state.h))+' m')}${metric('Superficie',fmt(g.area)+' m²')}${metric('Cabinet',g.n+' pz · '+g.x+'×'+g.y)}${metric('Risoluzione nativa',g.px+' × '+g.py)}${metric('Rapporto d’aspetto',g.ratio)}${metric('Peso',fmt(g.kg)+' kg')}${metric('Consumo massimo',fmt(g.watts)+' W')}${metric('Pixel totali',fmt(g.pixels))}</div>
<h2>Alimentazione</h2>${pow.error?'<p class="notice">'+esc(pow.error)+'</p>':table(['Linee','Cabinet max/linea','Potenza utilizzabile/linea'],[[pow.lines,pow.max,fmt(pow.usable)+' W']])}
<h2>Segnale</h2>${sig.error?'<p class="notice">'+esc(sig.error)+'</p>':table(['Porte primarie','Porte backup','Porte totali','Capacità/porta'],[[lines,lines*backup,lines*(1+backup),fmt(s.pixels)+' px']])}
${s&&!s.optimal?'<p class="notice">Configurazione realizzabile; minimo globale non dimostrato (limite teorico '+s.lower+' porte).</p>':''}
${s&&!s.limitsKnown?'<p class="notice">Limiti massimi di larghezza/altezza per porta incompleti: numero porte preliminare.</p>':''}
<h2>Distinta cavi</h2>${table(['Tipologia','Quantità','Codice articolo'],rows)}<p class="muted">Backup su catena con collegamento di ritorno: raddoppia i cavi principali segnale, non i link interni. Lunghezza cavi principali da definire.</p>
<h2>Centraline</h2>${sig.options.length?table(['Scelta','Modello','Quantità','Porte primarie / backup','Verifica'],sig.options.map((o,i)=>[i===0?(o.complete&&!o.c.demo?'Prima scelta':'Prima scelta preliminare'):(o.complete&&!o.c.demo?'Alternativa':'Alternativa preliminare'),o.c.name+(o.c.demo?' (DEMO)':''),o.units,o.s.count+' / '+(o.s.count*backup),o.c.demo?'Dati dimostrativi':o.complete?'Compatibile con i limiti registrati':'Limiti tecnici incompleti'])):'<p class="notice">Nessuna centralina compatibile verificabile nel catalogo per questa configurazione. Il numero di porte, se presente, usa i limiti generali del sistema.</p>'}
${sig.excluded?.length?'<details><summary>Centraline escluse</summary>'+table(['Modello','Motivo'],sig.excluded.map(o=>[o.name,o.reason]))+'</details>':''}
<p class="muted">Dimensionamento preliminare. Verificare schede tecniche, condizioni operative, protezioni, cavi, connettori, distribuzione elettrica e compatibilità effettiva prima dell’installazione. Peso riferito ai cabinet, esclusi struttura e accessori.</p>`;
current={result,report};
$('desResults').innerHTML='<div class="des-result">'+report+'<div class="actions"><button id="desPrint" class="primary">Stampa / salva PDF</button><button id="desSave">Esporta progetto JSON</button></div></div>';$('desResults').hidden=false;
$('desPrint').onclick=()=>{$('printArea').innerHTML='<h1>LET · Configurazione LEDwall</h1><p>V1.2 · '+esc(new Date().toLocaleDateString('it-IT'))+'</p>'+current.report;window.print()};
$('desSave').onclick=()=>download('LET-configurazione-LEDwall.json',current.result);
status('');draft();
}
form.onsubmit=e=>{e.preventDefault();try{calculate()}catch(err){invalidate();status(err.message)}};
$('desImport').onclick=()=>$('desProjectFile').click();
$('desProjectFile').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>5e6)throw Error('File troppo grande.');const j=JSON.parse(await file.text());if(j.schema!=='let-design-project-1'||!j.state||!j.product||typeof j.state.product!=='string'||!j.state.mode||!E.validMode(j.state.brand,j.state.mode)||!['off','same','separate'].includes(j.state.backup)||!Number.isFinite(Number(j.state.w))||!Number.isFinite(Number(j.state.h)))throw Error('File progetto non valido.');const existing=cat.products.find(p=>p.id===j.state.product);if(!existing)throw Error('Prodotto non presente nel catalogo corrente. Importare prima il catalogo associato.');refreshProducts(j.state);draft();status('Progetto caricato. Calcolare nuovamente usando il catalogo corrente.' );}catch(err){status(err.message)}finally{e.target.value=''}};
function saveCat(next){E.validate(next);localStorage.setItem(KEY,JSON.stringify(next));cat=next;origin='Catalogo locale';refreshProducts();renderAdmin();ast('Salvato in questo browser. Esporta il catalogo per distribuirlo.')}
function update(fn){try{const next=clone(cat);fn(next);saveCat(next);return true}catch(err){ast(err.message);return false}}
function categoryTitle(){return {products:'Prodotti LED',controllers:'Centraline',rules:'Regole di calcolo'}[tab]}
admin.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;renderAdmin()});
$('daExport').onclick=()=>download('ledwall-catalog.json',cat);
$('daImport').onclick=()=>$('daFile').click();
$('daFile').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>5e6)throw Error('File troppo grande.');const j=E.validate(JSON.parse(await file.text()));if(confirm('Sostituire il catalogo LEDwall locale? Esportare prima un backup se necessario.'))saveCat(j)}catch(err){ast(err.message)}finally{e.target.value=''}};
async function published(explicit){try{const res=await fetch('data/ledwall-catalog.json',{cache:'no-store'});if(!res.ok)throw Error('Catalogo pubblicato non disponibile.');const j=E.validate(await res.json());if(explicit){if(!confirm('Sostituire il catalogo locale con quello pubblicato?'))return;localStorage.removeItem(KEY)}else if(localStorage.getItem(KEY))return;cat=j;origin='Catalogo pubblicato';refreshProducts();renderAdmin();ast(origin)}catch(err){if(explicit)ast(err.message)}}
$('daPublished').onclick=()=>published(true);
function renderAdmin(){
 admin.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
 const area=$('daContent'),items=cat[tab],rows=items.map((r,i)=>{
const cells=tab==='products'?[r.name,r.pitch,r.w+'×'+r.h,r.px+'×'+r.py,r.demo?'DEMO':'Reale']:tab==='controllers'?[r.brand,r.name,r.ports,r.total??'N/D',r.modes.length,r.source||'—']:[r.brand,modeName(r.mode),fmt(r.pixels),r.width??'N/D',r.height??'N/D'];
 return '<tr data-search="'+esc(cells.join(' ').toLowerCase())+'">'+cells.map(v=>'<td>'+esc(v)+'</td>').join('')+'<td class="des-row-actions"><button data-edit="'+i+'">Modifica</button> '+(tab!=='rules'?'<button data-copy="'+i+'">Duplica</button> ':'')+'<button data-del="'+i+'">Elimina</button></td></tr>'});
 const heads=tab==='products'?['Prodotto','Pitch','Formato mm','Risoluzione','Tipo']:tab==='controllers'?['Marca','Modello','Porte','Pixel totali','Modalità','Fonte / note']:['Marca','Funzioni','Pixel/porta','Larghezza max','Altezza max'];
 area.innerHTML=(tab==='rules'?'<fieldset><legend>Alimentazione</legend><form id="daPower"><div class="fields">'+label('Potenza disponibile per linea (W)',num('watts',cat.power.watts,'min="1" step="any"'))+label('Margine da lasciare inutilizzato (%)',num('margin',cat.power.margin,'min="0" max="99.99" step="any"'))+'</div><p class="muted">Inserire valori concordati con il responsabile elettrico; nessun valore preimpostato.</p><button class="primary">Salva impostazioni alimentazione</button></form></fieldset><p class="muted">Regole esatte per ciascuna combinazione di funzioni. I limiti per modalità avanzate non vengono dedotti dai 650.000 pixel standard.</p>':'')+'<div class="des-heading"><h2>'+categoryTitle()+' <small class="muted">('+items.length+')</small></h2><button class="primary" id="daNew">Aggiungi</button></div><input id="daSearch" placeholder="Cerca nel catalogo" aria-label="Cerca nel catalogo"><div class="scroll"><table><thead><tr>'+heads.concat('Azioni').map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
 $('daSearch').oninput=e=>area.querySelectorAll('tr[data-search]').forEach(r=>r.hidden=!r.dataset.search.includes(e.target.value.toLowerCase()));
 $('daNew').onclick=()=>edit(tab,-1);
 area.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(tab,Number(b.dataset.edit)));
 area.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>edit(tab,-1,items[Number(b.dataset.copy)]));
 area.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('Eliminare questa voce dal catalogo?'))update(c=>c[tab].splice(Number(b.dataset.del),1))});
 if(tab==='rules')$('daPower').onsubmit=e=>{e.preventDefault();const d=new FormData(e.target),v=k=>d.get(k)===''?null:Number(d.get(k));update(c=>{c.power={watts:v('watts'),margin:v('margin')}})};
 ast(origin);
}
const dialog=document.createElement('dialog');dialog.id='daDialog';document.body.append(dialog);
const id=()=>globalThis.crypto?.randomUUID?.()||'let-'+Date.now()+'-'+Math.random().toString(36).slice(2);
function edit(kind,index,copy){
 const item=clone(copy||cat[kind][index]||{});if(copy){item.id=id();item.name+=' (copia)'}
 const isP=kind==='products',isC=kind==='controllers',r=kind==='rules',req='required min="1" step="1"',positive='required min="0.000001" step="any"',optional='min="1" step="1"';
 const brand=item.brand||'Colorlight';
 let body;
 if(isP)body='<div class="fields">'+label('Nome prodotto',txt('name',item.name,'required'))+label('Pixel pitch (mm)',num('pitch',item.pitch,positive))+label('Larghezza cabinet (mm)',num('w',item.w,req))+label('Altezza cabinet (mm)',num('h',item.h,req))+label('Pixel orizzontali',num('px',item.px,req))+label('Pixel verticali',num('py',item.py,req))+label('Peso cabinet (kg)',num('kg',item.kg,positive))+label('Consumo massimo (W/m²)',num('wm2',item.wm2,positive))+label('Alimentazione principale – codice senza lunghezza',txt('powerIn',item.powerIn,'required'))+label('Alimentazione link – codice completo',txt('powerLink',item.powerLink,'required'))+label('Segnale principale – codice senza lunghezza',txt('dataIn',item.dataIn,'required'))+label('Segnale link – codice completo',txt('dataLink',item.dataLink,'required'))+'</div><h3>Sistemi di controllo compatibili</h3><div class="checks">'+E.BRANDS.map(b=>ck('brand:'+b,b,item.brands?.includes(b)??true)).join('')+ck('demo','Dati dimostrativi',!!item.demo)+'</div>';
 if(isC)body='<div class="fields">'+label('Marca',select('brand',options(E.BRANDS)))+label('Modello',txt('name',item.name,'required'))+label('Numero porte',num('ports',item.ports,req))+label('Capacità totale utile (px)',num('total',item.total,optional))+label('Larghezza schermo max (px)',num('width',item.width,optional))+label('Altezza schermo max (px)',num('height',item.height,optional))+label('Limite pixel per porta (opzionale)',num('portPixels',item.portPixels,optional))+label('Larghezza per porta max (px)',num('portWidth',item.portWidth,optional))+label('Altezza per porta max (px)',num('portHeight',item.portHeight,optional))+label('Fonte / note',txt('source',item.source))+'</div><p class="muted">Lasciare vuoto se sconosciuto. Le capacità devono essere effettivamente utilizzabili nelle modalità dichiarate; se differiscono, creare profili distinti dello stesso modello.</p><div class="checks">'+ck('same','Backup stessa centralina',item.same??true)+ck('separate','Backup centralina separata',item.separate??true)+ck('demo','Dati dimostrativi',!!item.demo)+'</div><h3>Combinazioni supportate</h3><p class="muted">Selezionare solo le combinazioni effettivamente supportate.</p><div class="checks" id="daModes"></div>';
 if(r)body='<div class="fields">'+label('Sistema di controllo',select('brand',options(E.BRANDS)))+label('Combinazione funzioni',select('mode',''))+label('Pixel massimi per porta',num('pixels',item.pixels,req))+label('Larghezza rettangolo max (px)',num('width',item.width,optional))+label('Altezza rettangolo max (px)',num('height',item.height,optional))+'</div><p class="muted">Se i limiti dimensionali non sono noti, lasciare vuoto: il calcolo sarà preliminare.</p>';
 dialog.innerHTML='<div class="dialog-head"><h2>'+(index<0?'Aggiungi':'Modifica')+' · '+categoryTitle()+'</h2><button id="daClose" type="button">Chiudi ×</button></div><form id="daEdit">'+body+'<p class="bad" id="daEditError" role="alert"></p><div class="actions"><button class="primary">Salva</button></div></form>';
 const ef=$('daEdit'),el=ef.elements;
 $('daClose').onclick=()=>dialog.close();
 if(isC||r){
 el.brand.value=brand;
 function sync(initial){
 if(isC){$('daModes').innerHTML=modes(el.brand.value).map(k=>ck('mode:'+k,modeName(k),initial?(item.modes||['60']).includes(k):k==='60')).join('');el.separate.disabled=el.brand.value==='Sinapsi';if(el.separate.disabled)el.separate.checked=false}
 else {el.mode.innerHTML=modes(el.brand.value).map(k=>opt(k,modeName(k))).join('');if(initial&&item.mode)el.mode.value=item.mode}
 }
 sync(true);el.brand.onchange=()=>sync(false);
 }
 ef.onsubmit=e=>{e.preventDefault();try{
 const d=new FormData(ef),n=k=>d.get(k)===''?null:Number(d.get(k)),t=k=>String(d.get(k)??'').trim(),b=k=>d.has(k);let obj;
 if(isP)obj={id:item.id||id(),name:t('name'),pitch:n('pitch'),w:n('w'),h:n('h'),px:n('px'),py:n('py'),kg:n('kg'),wm2:n('wm2'),powerIn:t('powerIn'),powerLink:t('powerLink'),dataIn:t('dataIn'),dataLink:t('dataLink'),brands:E.BRANDS.filter(x=>b('brand:'+x)),demo:b('demo')};
 if(isC)obj={id:item.id||id(),brand:t('brand'),name:t('name'),ports:n('ports'),total:n('total'),width:n('width'),height:n('height'),portWidth:n('portWidth'),portHeight:n('portHeight'),portPixels:n('portPixels'),modes:modes(t('brand')).filter(k=>b('mode:'+k)),same:b('same'),separate:b('separate'),source:t('source'),demo:b('demo')};
 if(r)obj={brand:t('brand'),mode:t('mode'),pixels:n('pixels'),width:n('width'),height:n('height')};
 const next=clone(cat);if(index>=0)next[kind][index]=obj;else next[kind].push(obj);saveCat(next);dialog.close()
 }catch(err){$('daEditError').textContent=err.message}}
 dialog.showModal();
}
renderAdmin();published(false);
})();
