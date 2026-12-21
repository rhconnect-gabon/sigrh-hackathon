(function(){
if(!window.HTMLDialogElement)return;
var st=document.createElement('style');
st.textContent='dialog.chx{width:92vw;max-width:480px;max-height:80vh;padding:0;border:0;border-radius:18px;background:#fff;color:#0b2a4a;overflow:hidden;font-family:Roboto,Arial,sans-serif}dialog.chx[open]{display:flex;flex-direction:column}dialog.chx::backdrop{background:rgba(4,18,46,.65)}.chx-tete{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 10px 10px 16px;background:#0b2a4a;color:#fff;font-weight:700}.chx-x{flex:none;width:44px;height:44px;margin:0;padding:0;border:0;border-radius:50%;background:#fff;color:#0b2a4a;font-size:22px;font-weight:900}.chx-liste{overflow:auto}.chx-groupe{padding:10px 16px;background:#eef2f8;font-weight:900;font-size:13px}.chx-o{display:block;width:100%;margin:0;padding:14px 16px;border:0;border-bottom:1px solid #dde3ee;border-radius:0;background:#fff;color:#0b2a4a;text-align:left;font-size:16px;box-shadow:none}.chx-o.actif{background:#e3f6ec;font-weight:700}.chx-o:disabled{opacity:.45}';
document.head.appendChild(st);
function cible(e){var s=e.target&&e.target.closest&&e.target.closest('select');return s&&!s.multiple&&s.size<2&&!s.disabled?s:null;}
function ouvrir(s){
  if(document.querySelector('dialog.chx'))return;
  var d=document.createElement('dialog');d.className='chx';
  var tete=document.createElement('div');tete.className='chx-tete';
  var titre=document.createElement('span'),l=s.labels&&s.labels[0],t='';
  if(l)for(var n=l.firstChild;n;n=n.nextSibling){if(n.nodeType===3)t+=n.textContent;else if(!n.matches('select')&&!n.querySelector('select'))t+=n.textContent;}
  titre.textContent=t.trim()||s.getAttribute('aria-label')||'Choisir';
  var x=document.createElement('button');x.type='button';x.className='chx-x';x.textContent='✕';x.setAttribute('aria-label','Fermer');
  var liste=document.createElement('div');liste.className='chx-liste';
  function fermer(){d.close();d.remove();}
  x.onclick=fermer;
  d.addEventListener('close',function(){d.remove();});
  d.addEventListener('click',function(e){e.stopPropagation();if(e.target===d)fermer();});
  var groupe=null,actif=null;
  Array.prototype.forEach.call(s.options,function(o,i){
    if(o.hidden)return;
    var g=o.parentNode.tagName==='OPTGROUP'?o.parentNode:null;
    if(g&&g!==groupe){groupe=g;var h=document.createElement('div');h.className='chx-groupe';h.textContent=g.label;liste.appendChild(h);}
    var b=document.createElement('button');b.type='button';b.className='chx-o';b.textContent=o.text;b.disabled=o.disabled||!!(g&&g.disabled);
    if(i===s.selectedIndex){b.className+=' actif';actif=b;}
    b.onclick=function(){var change=s.selectedIndex!==i;s.selectedIndex=i;fermer();if(change){s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));}};
    liste.appendChild(b);
  });
  tete.append(titre,x);d.append(tete,liste);document.body.appendChild(d);d.showModal();
  if(actif)actif.scrollIntoView({block:'center'});
}
document.addEventListener('mousedown',function(e){if(cible(e))e.preventDefault();},true);
document.addEventListener('click',function(e){var s=cible(e);if(s){e.preventDefault();ouvrir(s);}},true);
document.addEventListener('keydown',function(e){var s=cible(e);if(s&&(e.key==='Enter'||e.key===' ')){e.preventDefault();ouvrir(s);}},true);
})();
