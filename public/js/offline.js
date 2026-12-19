/* offline.js : mode hors ligne RHConnect (SDK compat). À charger juste après /__/firebase/init.js */
(function(){
if(window.__offl||!window.firebase||!firebase.firestore)return;window.__offl=1;
var FS=firebase.firestore,db=FS();
try{db.enablePersistence({synchronizeTabs:true}).catch(function(e){console.warn('cache local',e&&e.code);});}catch(e){}
var pending=0,el=null,okT=null,flash='',flashT=null;
function upd(){
 if(!el)return;
 var s=function(bg,t){el.style.background=bg;el.textContent=t;el.style.display='block';};
 if(flash)s('#c62828',flash);
 else if(!navigator.onLine)s('#b26a00','📴 Hors ligne'+(pending?' · '+pending+' en attente':''));
 else if(pending)s('#1565c0','🔄 Synchronisation…');
 else if(okT)s('#2e9d5b','✅ Synchronisé');
 else el.style.display='none';
}
function done(w){
 pending=Math.max(0,pending-1);
 if(w&&!pending&&navigator.onLine){clearTimeout(okT);okT=setTimeout(function(){okT=null;upd();},2000);}
 upd();
}
function bad(){
 flash='⚠️ Une saisie a été refusée par le serveur';
 clearTimeout(flashT);flashT=setTimeout(function(){flash='';upd();},6000);
}
/* Écriture : part dans la file locale, n'attend pas le serveur hors réseau */
function wr(p){
 var late=false;pending++;upd();
 p.then(function(){done(true);},function(e){console.warn('sync',e&&e.code);done(false);if(late)bad();});
 return Promise.race([p,new Promise(function(r){setTimeout(function(){late=true;r();},navigator.onLine?2500:0);})]);
}
/* Lecture : serveur si possible, sinon cache local */
function slow(p){return new Promise(function(res,rej){
 var t=setTimeout(function(){rej({code:'slow'});},6000);
 p.then(function(v){clearTimeout(t);res(v);},function(e){clearTimeout(t);rej(e);});});}
function rd(orig,self,args){
 if(args[0]&&args[0].source)return orig.apply(self,args);
 var cache=function(){return orig.call(self,{source:'cache'});};
 if(!navigator.onLine)return cache();
 return slow(orig.apply(self,args)).catch(function(e){
  if(e&&(e.code==='slow'||e.code==='unavailable'||e.code==='deadline-exceeded'))return cache();
  throw e;});
}
try{
 var DR=FS.DocumentReference.prototype,CR=FS.CollectionReference.prototype,QR=FS.Query.prototype,WB=FS.WriteBatch.prototype;
 var oSet=DR.set,oUp=DR.update,oDel=DR['delete'],oCommit=WB.commit,oDG=DR.get,oQG=QR.get;
 DR.set=function(){return wr(oSet.apply(this,arguments));};
 DR.update=function(){return wr(oUp.apply(this,arguments));};
 DR['delete']=function(){return wr(oDel.apply(this,arguments));};
 CR.add=function(d){var r=this.doc();return wr(oSet.call(r,d)).then(function(){return r;});};
 WB.commit=function(){return wr(oCommit.apply(this,arguments));};
 DR.get=function(){return rd(oDG,this,arguments);};
 QR.get=function(){return rd(oQG,this,arguments);};
}catch(e){console.warn('offline.js : interception impossible',e);}
function init(){
 el=document.createElement('div');
 el.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:52px;z-index:1400;padding:4px 12px;border-radius:14px;font:600 12px system-ui,sans-serif;color:#fff;display:none;pointer-events:none;box-shadow:0 2px 8px #0004';
 document.body.appendChild(el);
 addEventListener('online',upd);addEventListener('offline',upd);
 pending++;db.waitForPendingWrites().catch(function(){}).then(function(){done(false);});
 upd();
}
if(document.body)init();else addEventListener('DOMContentLoaded',init);
})();
