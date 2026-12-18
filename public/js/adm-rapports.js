// Administration : rapports officiels — export imprimable (PDF/impression, Word, Excel, CSV) de tout tableau ou graphique,
// avec sélection des lignes et rapport collectif. S'ajoute tout seul sous chaque tableau et chaque graphique de l'admin.
(()=>{
const ENTETE=['RÉPUBLIQUE GABONAISE','Union – Travail – Justice'],LIEU='Libreville',SIGN='Le responsable';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const E=(t,p,...k)=>{const e=document.createElement(t);Object.entries(p||{}).forEach(([a,v])=>a.slice(0,2)==='on'?e[a]=v:e.setAttribute(a,v));k.flat().forEach(c=>c!=null&&e.append(c));return e;};
const jour=()=>new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()||'rapport';
const filtres=()=>{const f=A.fo||{};return [f.m&&'Ministère : '+f.m,f.d&&'Direction : '+f.d].filter(Boolean).join(' · ');};
const panier=[];

// ---------- Lecture des données affichées ----------
const titreDe=el=>{
for(let n=el;n&&n!==document.body;n=n.parentElement){let p=n.previousElementSibling;
while(p){if(/^H[1-3]$/.test(p.tagName)&&p.textContent.trim())return p.textContent.trim();p=p.previousElementSibling;}}
const o=document.querySelector('.onglets .on,.onglets .actif,.onglets .active,.onglets [aria-selected="true"]');
return o?o.textContent.trim():'Rapport';};

const lireTable=t=>{
const hr=t.tHead&&t.tHead.rows[0],ent=hr?[...hr.cells]:[];
const lg=[...t.rows].filter(r=>!hr||r.parentElement!==t.tHead);
const nbc=Math.max(ent.length,0,...lg.map(r=>r.cells.length));
const keep=[...Array(nbc).keys()].filter(i=>{
if(ent[i]&&ent[i].textContent.trim())return true;
return lg.some(r=>r.cells[i]&&!r.cells[i].querySelector('button,input,select,a')&&r.cells[i].textContent.trim());});
const cel=c=>c?{t:c.innerText.replace(/\s+/g,' ').trim(),bg:c.style.background||c.style.backgroundColor||'',fg:c.style.color||''}:{t:''};
return {type:'table',titre:titreDe(t),filtres:filtres(),img:'',
ent:keep.map(i=>ent[i]?ent[i].textContent.trim():''),
lignes:lg.map(r=>keep.map(i=>cel(r.cells[i])))};};

const lireGraph=cv=>{
let ch=null;try{ch=window.Chart&&Chart.getChart&&Chart.getChart(cv);}catch(e){}
const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;
const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(cv,0,0);
let img='';try{img=c.toDataURL('image/png');}catch(e){}
const v=d=>d==null?'':typeof d==='object'?(d.y!=null?d.y:JSON.stringify(d)):d;
let ent=[],lignes=[];
if(ch&&ch.data){const ds=ch.data.datasets||[];ent=['',...ds.map(d=>d.label||'Valeur')];
lignes=(ch.data.labels||[]).map((l,i)=>[{t:String(l)},...ds.map(d=>({t:String(v(d.data[i]))}))]);}
return {type:'graph',titre:titreDe(cv),filtres:filtres(),img,ent,lignes};};

// ---------- Modèle officiel ----------
const tableHTML=b=>{
const th=b.ent.some(Boolean)?'<thead><tr>'+b.ent.map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr></thead>':'';
const tr=b.lignes.map(r=>'<tr>'+r.map(c=>{const s=(c.bg?'background:'+c.bg+';':'')+(c.fg?'color:'+c.fg+';':'');
return '<td'+(s?' style="'+esc(s)+'"':'')+'>'+esc(c.t)+'</td>';}).join('')+'</tr>').join('');
return '<table>'+th+'<tbody>'+tr+'</tbody></table>';};
const blocHTML=(b,masque)=>'<section>'+(masque?'':'<h2>'+esc(b.titre)+'</h2>')+(b.filtres?'<p class="fl">'+esc(b.filtres)+'</p>':'')
+(b.img?'<img src="'+b.img+'" alt="">':'')+(b.lignes.length?tableHTML(b):'')+'</section>';

const page=(titre,blocs,sign,auto)=>{
const css='@page{size:A4;margin:16mm 14mm 18mm;@bottom-center{content:"Page " counter(page) " / " counter(pages);font:10px Arial,sans-serif;color:#555}}'
+'*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font:12px/1.45 Arial,sans-serif;color:#111;margin:0}'
+'.ent{text-align:center;line-height:1.3}.ent b{font-size:14px;letter-spacing:.5px}.ent i{display:block;font-size:11px;color:#444}'
+'.ent hr{width:90px;border:0;border-top:2px solid #111;margin:6px auto}h1{text-align:center;font-size:18px;margin:18px 0 4px}'
+'.meta{text-align:center;color:#444;font-size:11px;margin-bottom:14px}h2{font-size:14px;margin:18px 0 4px;border-bottom:1px solid #999;padding-bottom:2px}'
+'.fl{margin:2px 0 6px;color:#444;font-size:11px}table{border-collapse:collapse;width:100%;margin:6px 0;font-size:11px}'
+'th,td{border:1px solid #888;padding:4px 5px;text-align:left;vertical-align:top}th{background:#e8ecf0}tr{page-break-inside:avoid}'
+'img{max-width:100%;margin:6px 0}.sig{display:flex;justify-content:space-between;margin-top:34px;page-break-inside:avoid}'
+'.sig div{min-width:42%;text-align:center}.cachet{height:70px;border:1px dashed #999;margin-top:6px}';
return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>'+esc(titre)+'</title><style>'+css+'</style></head><body>'
+'<div class="ent"><b>'+ENTETE[0]+'</b><i>'+ENTETE[1]+'</i><hr></div><h1>'+esc(titre)+'</h1><div class="meta">Édité le '+jour()+'</div>'
+blocs.map(b=>blocHTML(b,blocs.length===1&&b.titre===titre)).join('')
+(sign?'<div class="sig"><div>Fait à '+LIEU+', le '+jour()+'<br><br>'+SIGN+'</div><div>Cachet<div class="cachet"></div></div></div>':'')
+(auto?'<script>onload=function(){setTimeout(function(){print()},400)}<\/script>':'')+'</body></html>';};

// ---------- Sorties ----------
const sortie=(fmt,titre,blocs,sign)=>{
const nom=slug(titre)+'-'+new Date().toISOString().slice(0,10);
if(fmt==='csv'){const L=[];blocs.forEach(b=>{L.push([b.titre]);if(b.ent.some(Boolean))L.push(b.ent);b.lignes.forEach(r=>L.push(r.map(c=>c.t)));L.push([]);});A.csv(nom,L);return;}
if(fmt==='print'){const w=window.open('','_blank');
if(!w){alert('Autorise les fenêtres pop-up pour imprimer, puis réessaie.');return;}
w.document.open();w.document.write(page(titre,blocs,sign,true));w.document.close();return;}
const T=fmt==='doc'?['application/msword','doc']:['application/vnd.ms-excel','xls'];
const a=E('a',{href:URL.createObjectURL(new Blob(['\ufeff'+page(titre,blocs,fmt==='doc'&&sign)],{type:T[0]+';charset=utf-8'})),download:nom+'.'+T[1]});
document.body.append(a);a.click();a.remove();};

// ---------- Fenêtres ----------
const ferme=()=>document.querySelectorAll('.rp-ov').forEach(o=>o.remove());
const fenetre=(titre,corps)=>{ferme();
const ov=E('div',{class:'rp-ov',onclick:e=>{if(e.target===ov)ferme();}},
E('div',{class:'rp-sheet'},E('div',{class:'rp-t'},titre,E('button',{type:'button',class:'rp-x',onclick:ferme},'✕')),...corps));
document.body.append(ov);};
const formats=get=>E('div',{class:'rp-f'},[['print','Imprimer / PDF'],['doc','Word'],['xls','Excel'],['csv','CSV']].map(([f,l])=>
E('button',{type:'button',class:'btn mini',onclick:()=>{const g=get();if(g)sortie(f,g.titre,g.blocs,g.sign);}},l)));
const champ=(l,e)=>E('label',{class:'rp-lb'},l,e);

let pil;
const pastille=()=>{if(!pil){pil=E('button',{type:'button',class:'rp-pil',onclick:ouvrirPanier});document.body.append(pil);}
pil.style.display=panier.length?'block':'none';pil.textContent='Rapport collectif ('+panier.length+')';};

const ouvrir=el=>{
const base=el.tagName==='CANVAS'?lireGraph(el):lireTable(el);
const ti=E('input',{type:'text',value:base.titre,class:'rp-in'});
const sg=E('input',{type:'checkbox',checked:''});
const cases=[],liste=E('div',{class:'rp-l'}),cpt=E('span');
const maj=()=>{cpt.textContent=cases.filter(c=>c.checked).length+' / '+cases.length+' lignes';};
const tout=E('input',{type:'checkbox',checked:'',onchange:()=>{cases.forEach(c=>c.checked=tout.checked);maj();}});
if(base.type==='table')base.lignes.forEach(r=>{const c=E('input',{type:'checkbox',checked:'',onchange:maj});cases.push(c);
liste.append(E('label',{class:'rp-r'},c,E('span',null,r.map(x=>x.t).filter(Boolean).slice(0,3).join(' · ')||'(ligne vide)')));});
maj();
const get=()=>{const L=base.type==='table'?base.lignes.filter((_,i)=>cases[i].checked):base.lignes;
if(base.type==='table'&&!L.length){alert('Sélectionne au moins une ligne.');return null;}
const t=ti.value.trim()||base.titre;return {titre:t,blocs:[{...base,titre:t,lignes:L}],sign:sg.checked};};
const ajout=E('button',{type:'button',class:'btn mini second',onclick:()=>{const g=get();if(!g)return;panier.push(g.blocs[0]);pastille();ferme();}},'Ajouter au rapport collectif');
fenetre('Exporter : '+base.titre,[
champ('Titre du document',ti),
...(base.type==='table'?[E('div',{class:'rp-r'},E('label',{class:'rp-r'},tout,'Tout sélectionner'),cpt),liste]:[E('p',{class:'rp-n'},'Le graphique est exporté en image, avec ses données en tableau.')]),
E('label',{class:'rp-r'},sg,'Signature et cachet'),
formats(get),ajout]);};

const ouvrirPanier=()=>{
const ti=E('input',{type:'text',value:'Rapport collectif',class:'rp-in'}),sg=E('input',{type:'checkbox',checked:''}),liste=E('div',{class:'rp-l'});
const rend=()=>liste.replaceChildren(...panier.map((b,i)=>E('div',{class:'rp-r'},
E('span',null,b.titre+' — '+(b.img?'graphique':'tableau')+(b.lignes.length?' ('+b.lignes.length+' lignes)':'')),
E('button',{type:'button',class:'rp-x',onclick:()=>{panier.splice(i,1);pastille();panier.length?rend():ferme();}},'✕'))));
rend();
fenetre('Rapport collectif',[champ('Titre du rapport',ti),liste,E('label',{class:'rp-r'},sg,'Signature et cachet'),
formats(()=>panier.length?{titre:ti.value.trim()||'Rapport collectif',blocs:panier.slice(),sign:sg.checked}:null),
E('button',{type:'button',class:'btn mini second',onclick:()=>{panier.length=0;pastille();ferme();}},'Vider le rapport')]);};

// ---------- Boutons sous chaque tableau et graphique ----------
document.head.append(E('style',null,'.rp-bar{margin:6px 0;display:flex;justify-content:flex-end}.rp-ov{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9999;display:flex;align-items:flex-end;justify-content:center}'
+'.rp-sheet{background:#fff;color:#111;width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:14px 14px 0 0;padding:14px;box-sizing:border-box}'
+'.rp-t{font-weight:700;font-size:16px;display:flex;justify-content:space-between;gap:8px;margin-bottom:10px}.rp-x{border:0;background:none;font-size:16px;cursor:pointer}'
+'.rp-lb{display:block;font-size:12px;color:#444}.rp-in{width:100%;box-sizing:border-box;padding:8px;margin:4px 0 10px;font:inherit}'
+'.rp-l{max-height:34vh;overflow:auto;border:1px solid #ccd;border-radius:8px;padding:2px 8px;margin:6px 0 10px}'
+'.rp-r{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:5px 0;font-size:13px}.rp-l .rp-r{border-bottom:1px solid #eee}label.rp-r{justify-content:flex-start}'
+'.rp-n{font-size:13px;color:#444}.rp-f{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}'
+'.rp-pil{display:none;position:fixed;left:12px;bottom:12px;z-index:9000;background:#0b5a36;color:#fff;border:0;border-radius:20px;padding:10px 14px;font-weight:700}'));
let tm;
const scan=()=>document.querySelectorAll('table:not([data-rp]),canvas:not([data-rp])').forEach(el=>{
if(el.closest('.rp-ov'))return;
if(el.tagName==='TABLE'&&el.rows.length<2)return;
el.dataset.rp='1';
const p=el.parentElement,ancre=el.tagName==='TABLE'&&p&&/overflow/.test(p.getAttribute('style')||'')?p:el.tagName==='CANVAS'?p:el;
ancre.before(E('div',{class:'rp-bar'},E('button',{type:'button',class:'btn mini second',onclick:()=>ouvrir(el)},'⬇ Exporter / Imprimer')));});
new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(scan,200);}).observe(document.body,{childList:true,subtree:true});
scan();
})();
