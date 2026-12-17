"use strict";
/* Atelier de progression annuelle
   Structure : constantes -> ressources (packs) -> état -> calculs -> rendu par onglet -> actions -> démarrage. */

/* ============ Constantes ============ */
const LEVELS=['6e','5e','4e','3e','2de','1re-spe','1re-tech','1re-sci','Tle-comp','Tle-spe','Tle-exp'];
const LEVEL_NAME={'6e':'6e','5e':'5e','4e':'4e','3e':'3e','2de':'Seconde','1re-spe':'Première · spécialité','1re-tech':'Première · technologique','1re-sci':'Première · enseignement scientifique','Tle-comp':'Terminale · maths complémentaires','Tle-spe':'Terminale · maths spécialité','Tle-exp':'Terminale · maths expertes'};
/* Anciennes clés (avant l'ajout des profils) : reprises comme spécialité */
const LEGACY={'1re':'1re-spe','Tle':'Tle-spe'};
const SCOPES=[
 {id:'an',nom:'L’année du niveau choisi'},
 {id:'c4',nom:'Cycle 4 (5e à 3e)',levels:['5e','4e','3e']},
 {id:'col',nom:'Collège (6e à 3e)',levels:['6e','5e','4e','3e']},
 {id:'lyc',nom:'Lycée, parcours spécialité (Seconde, 1re spé, Tle spé)',levels:['2de','1re-spe','Tle-spe']},
 {id:'lyc-exp',nom:'Lycée, spécialité + expertes (Seconde, 1re spé, Tle spé, Tle expertes)',levels:['2de','1re-spe','Tle-spe','Tle-exp']},
 {id:'lyc-comp',nom:'Lycée, spécialité puis complémentaires (Seconde, 1re spé, Tle complémentaires)',levels:['2de','1re-spe','Tle-comp']},
 {id:'lyc-sci',nom:'Lycée, enseignement scientifique puis complémentaires (Seconde, 1re sci., Tle complémentaires)',levels:['2de','1re-sci','Tle-comp']},
 {id:'lyc-tech',nom:'Lycée technologique (Seconde, 1re technologique)',levels:['2de','1re-tech']},
 {id:'all',nom:'De la 6e à la Terminale (parcours spécialité)',levels:['6e','5e','4e','3e','2de','1re-spe','Tle-spe']}
];
const COMP=['Modéliser','Calculer','Chercher','Raisonner','Représenter','Communiquer'];
const DOM=[
 {id:'nc',nom:'Nombres et calculs'},
 {id:'eg',nom:'Espace et géométrie'},
 {id:'dp',nom:'Organisation et gestion de données, probabilités'},
 {id:'pf',nom:'Proportionnalité, fonctions, analyse'},
 {id:'pi',nom:'Algorithmique et pensée informatique'}
];
const DOMIDS=DOM.map(d=>d.id);
const DOMSHORT={nc:'Nombres et calculs',eg:'Espace et géométrie',dp:'Données et probabilités',pf:'Proportionnalité, fonctions',pi:'Algorithmique, informatique'};
const EVALS=['Quiz / test court','Évaluation sommative','Devoir maison','Tâche complexe, problème ouvert','Oral, carte mentale','Aucune'];
const FILCOL=['#d1457b','#5f8d1f','#0e7fa8','#8b5a2b','#6c5ce7','#d97706'];
const PAT=[[1,'R'],[2,'R'],[4,'T'],[8,'R'],[13,'T'],[20,'R'],[28,'T']];
const CAP=4;
const MARK={D:'Découverte',R:'Rappel',T:'Test'};
const KEY='atelier-progression-v2',OLDKEY='atelier-progression-v1';
const SCHEMA='progression-referentiel/1';
const GPAL=['#4E79A7','#F28E2B','#E15759','#76B7B2','#59A14F','#EDC948','#B07AA1','#FF9DA7','#9C755F','#BAB0AC','#2F4B7C'];
const TYPES=[
 {id:'objectifs',titre:'Thèmes et objectifs d’apprentissage',desc:'Alimente le choix des thèmes et la liste d’objectifs à cocher dans chaque séquence.'},
 {id:'automatismes',titre:'Automatismes',desc:'Alimente la banque de la grille RETA. Un pack peut regrouper des automatismes à votre façon.'},
 {id:'demonstrations',titre:'Démonstrations et propriétés',desc:'Propose des propriétés à démontrer dans chaque séquence.'}
];

/* ============ Outils ============ */
const $=id=>document.getElementById(id);
const uid=p=>p+Math.random().toString(36).slice(2,8);
const e=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const slug=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'pack';

/* ============ Ressources : packs de référentiel ============ */
/* Un pack contient thèmes+objectifs, automatismes, regroupements, démonstrations. Tout pack importé est nettoyé. */
function cleanPack(o){
  o=o&&typeof o==='object'?o:{};
  const s=(v,n)=>String(v==null?'':v).slice(0,n||400);
  const arr=(v,n)=>Array.isArray(v)?v.slice(0,n||500):[];
  return {
    schema:SCHEMA,id:s(o.id,60)||uid('p'),nom:s(o.nom,120)||'Pack sans nom',
    niveau:LEVELS.includes(LEGACY[o.niveau]||o.niveau)?(LEGACY[o.niveau]||o.niveau):'*',annee:s(o.annee,30),statut:s(o.statut,40),note:s(o.note,600),
    sources:arr(o.sources,40).map(x=>({titre:s(x&&x.titre,200),url:/^https:\/\//i.test((x&&x.url)||'')?s(x.url,600):'',date:s(x&&x.date,40),note:s(x&&x.note,300)})),
    themes:arr(o.themes,200).map(t=>({id:s(t&&t.id,40)||uid('t'),dom:DOMIDS.includes(t&&t.dom)?t.dom:'nc',nom:s(t&&t.nom,150),
      objectifs:arr(t&&t.objectifs,80).map(x=>({id:s(x&&x.id,50)||uid('o'),texte:s(x&&x.texte,400)}))})),
    automatismes:arr(o.automatismes,600).map(a=>({id:s(a&&a.id,50)||uid('a'),dom:DOMIDS.includes(a&&a.dom)?a.dom:'nc',theme:s(a&&a.theme,120),label:s(a&&a.label,200),verifie:!(a&&a.verifie===false)})),
    groupes:arr(o.groupes,100).map(g=>({id:s(g&&g.id,50)||uid('g'),nom:s(g&&g.nom,120),automatismes:arr(g&&g.automatismes,200).map(x=>s(x,50))})),
    demonstrations:arr(o.demonstrations,400).map(d=>({id:s(d&&d.id,50)||uid('d'),theme:s(d&&d.theme,40),texte:s(d&&d.texte,400)})),
    proposition:cleanProp(o.proposition)
  };
}
/* Proposition par défaut : une progression de départ que le pack peut fournir (facultatif). */
function cleanProp(q){
  if(!q||typeof q!=='object'||!Array.isArray(q.sequences)||!q.sequences.length)return null;
  const s=(v,n)=>String(v==null?'':v).slice(0,n||400),arr=(v,n)=>Array.isArray(v)?v.slice(0,n||100):[];
  return {
    note:s(q.note,400),
    sequences:arr(q.sequences,80).map(x=>({id:s(x&&x.id,40)||uid('q'),titre:s(x&&x.titre,150),themes:arr(x&&x.themes,10).map(y=>s(y,40)),semaines:clamp(parseInt(x&&x.semaines,10)||1,1,20),
      competences:arr(x&&x.competences,6).filter(c=>COMP.includes(c)),evaluation:EVALS.includes(x&&x.evaluation)?x.evaluation:'',prerequis:arr(x&&x.prerequis,10).map(y=>s(y,40)),reprise:s(x&&x.reprise,40)})),
    fils:arr(q.fils,10).map(f=>({nom:s(f&&f.nom,150),desc:s(f&&f.desc,300),themes:arr(f&&f.themes,10).map(y=>s(y,40)),chaque:clamp(parseInt(f&&f.chaque,10)||3,1,12),debut:clamp(parseInt(f&&f.debut,10)||1,1,40)})),
    automatismes:arr(q.automatismes,200).map(a=>({id:s(a&&a.id,50),seq:s(a&&a.seq,40)}))
  };
}
const OFF={};
(window.REFERENTIELS_OFFICIELS||[]).forEach(p=>{const c=cleanPack(p);c.id='officiel-'+c.niveau;c.officiel=true;OFF[c.niveau]=c;});

/* ============ État ============ */
let S=null,tab='seq',sel=null,DL=null,editPack=null,EMBED=false;
function newLevel(){return {weeks:36,seqs:[],fils:[],auto:[],grp:{groups:[],vide:false},src:{objectifs:'officiel',automatismes:'officiel',demonstrations:'officiel'},cache:{},origine:null};}
function mkSeq(o){return Object.assign({id:uid('s'),titre:'Nouvelle séquence',dom:'nc',themes:[],objs:[],objectif:'',weeks:2,comp:[],activites:'',props:'',prereq:[],prereqTxt:'',evalType:'Quiz / test court',eval:'',reprise:null},o||{});}
function normLevel(v){
  const d=newLevel(),a=x=>Array.isArray(x)?x:[];
  v=v&&typeof v==='object'?v:{};
  d.weeks=clamp(parseInt(v.weeks,10)||36,10,40);
  d.seqs=a(v.seqs).map(s=>{const q=mkSeq(s);q.themes=a(q.themes);q.objs=a(q.objs);q.comp=a(q.comp).filter(c=>COMP.includes(c));q.prereq=a(q.prereq);q.weeks=clamp(parseInt(q.weeks,10)||1,1,30);if(!DOMIDS.includes(q.dom))q.dom='nc';return q;});
  d.fils=a(v.fils).map(f=>({id:f.id||uid('f'),nom:String(f.nom||''),desc:String(f.desc||''),color:FILCOL.includes(f.color)?f.color:FILCOL[0],themes:a(f.themes),weeks:a(f.weeks).map(Number).filter(n=>n>=1&&n<=60)}));
  d.auto=a(v.auto).map(x=>({id:x.id||uid('a'),label:String(x.label||''),dom:DOMIDS.includes(x.dom)?x.dom:'nc',theme:String(x.theme||''),seq:x.seq||null,intro:x.intro||null,cells:x.cells&&typeof x.cells==='object'?x.cells:{}}));
  d.grp={vide:!!(v.grp&&v.grp.vide),groups:a(v.grp&&v.grp.groups).slice(0,40).map((g,i)=>({id:String(g&&g.id||uid('g')).slice(0,50),nom:String(g&&g.nom||'').slice(0,120),col:/^#[0-9a-f]{6}$/i.test(g&&g.col)?g.col:GPAL[i%GPAL.length],items:a(g&&g.items).map(x=>String(x).slice(0,50)).slice(0,300)}))};
  d.src=Object.assign(d.src,v.src&&typeof v.src==='object'?v.src:{});
  d.cache=v.cache&&typeof v.cache==='object'?v.cache:{};
  d.origine=['vierge','proposition','proposition-auto','perso'].includes(v.origine)?v.origine:null;
  return d;
}
function emptyState(){return {v:2,titre:'Ma progression de mathématiques',niveau:S?S.niveau:'5e',scope:'an',packs:[],levels:{}};}
function migrate(o){
  if(!o||typeof o!=='object')return null;
  let st;
  if(o.v===1&&Array.isArray(o.seqs)){
    const v=newLevel();v.weeks=(o.meta&&o.meta.weeks)||36;
    v.seqs=o.seqs.map(s=>{s=Object.assign({},s);s.objs=(s.objs||[]).map(k=>{const m=/^(\w+):(\d+)$/.exec(k);return m?`${m[1]}-${(+m[2])+1}`:k;});return s;});
    v.fils=o.fils||[];v.auto=o.auto||[];
    v.origine=o.example?'proposition':null;
    st={v:2,titre:(o.meta&&o.meta.titre)||'',niveau:'5e',scope:'an',packs:[],levels:{'5e':v}};
  }else if(o.v===2&&o.levels&&typeof o.levels==='object')st=o;
  else return null;
  st.packs=(Array.isArray(st.packs)?st.packs:[]).map(cleanPack);
  Object.keys(LEGACY).forEach(k=>{if(st.levels&&st.levels[k]&&!st.levels[LEGACY[k]]){st.levels[LEGACY[k]]=st.levels[k];}if(st.levels)delete st.levels[k];if(st.niveau===k)st.niveau=LEGACY[k];});
  st.niveau=LEVELS.includes(st.niveau)?st.niveau:'5e';
  st.scope=SCOPES.some(x=>x.id===st.scope)?st.scope:'an';
  st.titre=String(st.titre||'Ma progression de mathématiques').slice(0,150);
  if(st.example&&st.levels['5e']&&!st.levels['5e'].origine)st.levels['5e'].origine='proposition';
  delete st.example;
  const lv2={};
  LEVELS.forEach(L=>{if(st.levels[L]){const v=normLevel(st.levels[L]);TYPES.forEach(t=>{if(v.src[t.id]!=='officiel'&&!st.packs.some(p=>p.id===v.src[t.id]))v.src[t.id]='officiel';});lv2[L]=v;}});
  st.levels=lv2;
  return st;
}
const lv=L=>{L=L||S.niveau;if(!S.levels[L])S.levels[L]=newLevel();return S.levels[L];};
const V=()=>lv(S.niveau);
let saveT;
function save(){
  if(EMBED)return;
  clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(x){}},250);
}
function loadSaved(){
  try{
    const el=$('etat-embarque');
    if(el&&el.textContent.trim()){const st=migrate(JSON.parse(el.textContent));if(st){EMBED=true;return st;}}
  }catch(x){}
  try{const j=localStorage.getItem(KEY)||localStorage.getItem(OLDKEY);if(j){const st=migrate(JSON.parse(j));if(st)return st;}}catch(x){}
  return null;
}

/* ---- Résolution des ressources actives pour une classe ---- */
function packFor(L,type){
  const id=lv(L).src[type];let p=null;
  if(id&&id!=='officiel')p=S.packs.find(x=>x.id===id)||null;
  return p||OFF[L]||null;
}
const themesOf=L=>{const p=packFor(L,'objectifs');return p?p.themes:[];};
const autosOf=L=>{const p=packFor(L,'automatismes');return p?p.automatismes:[];};
const groupsOf=L=>{const p=packFor(L,'automatismes');return p?p.groupes:[];};
const demosOf=L=>{const p=packFor(L,'demonstrations');return p?p.demonstrations:[];};
function themeInfo(L,id){
  const t=themesOf(L).find(x=>x.id===id);
  if(t)return Object.assign({absent:false},t);
  const c=lv(L).cache[id];
  return {id,dom:(c&&c.dom)||'nc',nom:(c&&c.nom)||id,objectifs:[],absent:true};
}
function countOf(p,type){if(!p)return 0;return type==='objectifs'?p.themes.reduce((a,t)=>a+t.objectifs.length,0):(p[type]||[]).length;}

/* ============ Proposition par défaut ============ */
function every(k,start,n){const a=[];for(let w=start;w<=n;w+=k)a.push(w);return a;}
const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
/* Construit la progression de départ d'une classe : celle que fournit le pack des thèmes, sinon une proposition générée
   (un thème par séquence, domaines alternés, durée selon le nombre d'objectifs). Renvoie null sans thèmes. */
function buildProposition(L){
  const cur=lv(L),pk=packFor(L,'objectifs'),th=pk?pk.themes:[],bank=autosOf(L);
  const v=newLevel();v.weeks=cur.weeks;v.src=Object.assign({},cur.src);
  const known=id=>th.find(x=>x.id===id);
  const remember=ids=>ids.forEach(id=>{const t0=known(id);if(t0)v.cache[id]={nom:t0.nom,dom:t0.dom};});
  const prop=pk&&pk.proposition;
  if(prop){
    const idm={};
    prop.sequences.forEach(d=>{
      const ids=d.themes.filter(known),t0=known(ids[0]);remember(ids);
      const s=mkSeq({titre:d.titre,themes:ids,dom:t0?t0.dom:'nc',weeks:d.semaines,comp:d.competences,evalType:d.evaluation||(d.semaines>=3?'Évaluation sommative':'Quiz / test court')});
      idm[d.id]=s;v.seqs.push(s);
    });
    prop.sequences.forEach(d=>{
      const s=idm[d.id];s.prereq=d.prerequis.map(x=>idm[x]&&idm[x].id).filter(Boolean);
      if(d.reprise&&idm[d.reprise]){s.reprise=idm[d.reprise].id;if(!s.prereq.includes(s.reprise))s.prereq.push(s.reprise);}
    });
    prop.fils.forEach((f,i)=>{const ids=f.themes.filter(known);remember(ids);v.fils.push({id:uid('f'),nom:f.nom,desc:f.desc,color:FILCOL[i%FILCOL.length],themes:ids,weeks:every(f.chaque,f.debut,v.weeks)});});
    prop.automatismes.forEach(x=>{const b=bank.find(a=>a.id===x.id),s=idm[x.seq];if(b)v.auto.push({id:uid('a'),label:b.label,dom:b.dom,theme:b.theme||'',seq:s?s.id:null,intro:null,cells:{}});});
    v.origine='proposition';
  }else if(th.length){
    const seqTh=th.filter(t0=>t0.dom!=='pi'),piTh=th.filter(t0=>t0.dom==='pi');
    const byDom=DOMIDS.map(d=>seqTh.filter(t0=>t0.dom===d)).filter(a=>a.length),order=[];
    for(let i=0;order.length<seqTh.length;i++)byDom.forEach(a=>{if(a[i])order.push(a[i]);});
    const usable=Math.max(1,v.weeks-Math.round(v.weeks*0.08));
    const wt=t0=>Math.max(1,t0.objectifs.length),wsum=order.reduce((a,t0)=>a+wt(t0),0)||1;
    const dur=order.map(t0=>clamp(Math.round(wt(t0)/wsum*usable),1,4));
    let tot=dur.reduce((a,b)=>a+b,0);
    while(tot>v.weeks&&Math.max(...dur)>1){const i=dur.indexOf(Math.max(...dur));dur[i]--;tot--;}
    order.forEach((t0,i)=>{remember([t0.id]);v.seqs.push(mkSeq({titre:t0.nom,themes:[t0.id],dom:t0.dom,weeks:dur[i],evalType:dur[i]>=3?'Évaluation sommative':'Quiz / test court'}));});
    piTh.forEach((t0,i)=>{remember([t0.id]);v.fils.push({id:uid('f'),nom:t0.nom,desc:'Repris régulièrement, hors séquence dédiée',color:FILCOL[i%FILCOL.length],themes:[t0.id],weeks:every(3,2,v.weeks)});});
    const used=new Set();
    v.seqs.forEach(s=>{const nm=norm(themeInfo(L,s.themes[0]).nom);bank.filter(b=>norm(b.theme)===nm&&!used.has(b.label)).slice(0,2).forEach(b=>{used.add(b.label);v.auto.push({id:uid('a'),label:b.label,dom:b.dom,theme:b.theme||'',seq:s.id,intro:null,cells:{}});});});
    v.origine='proposition-auto';
  }else return null;
  planAllOn(v);
  return v;
}
function proposalInfo(L){const p=buildProposition(L);return p?{n:p.seqs.length,fils:p.fils.length,auto:p.auto.length,curated:p.origine==='proposition'}:null;}
function applyProposition(L){const p=buildProposition(L);if(!p)return false;S.levels[L]=p;return true;}
function seedState(){
  S=emptyState();S.niveau='5e';S.titre='Ma progression de mathématiques';
  applyProposition('5e');
  return S;
}

/* ============ Calculs ============ */
function layout(v){v=v||V();let c=1;v.seqs.forEach(s=>{s.weeks=Math.max(1,s.weeks|0);s._s=c;s._e=c+s.weeks-1;c+=s.weeks;});return c-1;}
const Nw=v=>{v=v||V();return Math.max(v.weeks|0,layout(v));};
const seqAt=(w,v)=>(v||V()).seqs.find(s=>w>=s._s&&w<=s._e);
function countsExcept(v,skip){const c={};v.auto.forEach(a=>{if(a===skip)return;for(const w in a.cells)c[w]=(c[w]||0)+1;});return c;}
function planOneOn(v,a){
  const n=Nw(v);
  const s=v.seqs.find(x=>x.id===a.seq);
  const start=s?s._s:clamp(a.intro|0||1,1,n);
  a.cells={};const c=countsExcept(v,a);
  const put=(w,m)=>{let x=w,k=0;while(x<=n&&(c[x]||0)>=CAP&&k<2){x++;k++;}if(x<=n&&!a.cells[x]){a.cells[x]=m;c[x]=(c[x]||0)+1;}};
  put(start,'D');PAT.forEach(p=>put(start+p[0],p[1]));a.intro=start;
}
function planAllOn(v){layout(v);v.auto.forEach(a=>a.cells={});v.auto.forEach(a=>planOneOn(v,a));}
function touches(v){
  const r={};DOM.forEach(d=>r[d.id]={main:new Set(),touch:new Set()});
  v.seqs.forEach(s=>{for(let w=s._s;w<=s._e;w++)r[s.dom].main.add(w);});
  v.fils.forEach(f=>{const L=S.niveau;const ds=new Set((f.themes||[]).map(t=>themeInfo(L,t).dom));ds.forEach(d=>f.weeks.forEach(w=>r[d].touch.add(w)));});
  v.auto.forEach(a=>{if(r[a.dom])for(const w in a.cells)r[a.dom].touch.add(+w);});
  return r;
}
function coverage(L){const v=lv(L),c=new Set();v.seqs.forEach(s=>s.themes.forEach(t=>c.add(t)));v.fils.forEach(f=>(f.themes||[]).forEach(t=>c.add(t)));return c;}
const cur=()=>V().seqs.find(s=>s.id===sel)||V().seqs[0]||null;
const wlabel=s=>s.weeks>1?`S${s._s}–S${s._e}`:`S${s._s}`;
const hasContent=L=>!!(S.levels[L]&&S.levels[L].seqs.length);

/* ============ Rendu général ============ */
function say(t){const m=$('msg');m.textContent=t||'';if(t)setTimeout(()=>{if(m.textContent===t)m.textContent='';},5000);}
function renderHead(){
  const L=S.niveau,v=V(),total=layout(v),W=v.weeks|0;
  $('meta-titre').value=S.titre;$('meta-weeks').value=W;
  $('niveau').innerHTML=LEVELS.map(x=>`<option value="${x}" ${x===L?'selected':''}>${LEVEL_NAME[x]}${hasContent(x)?' ●':''}</option>`).join('');
  const off=OFF[L];
  $('subtitle').textContent=`Programme de mathématiques, ${LEVEL_NAME[L]}. `+(off&&off.themes.length?`Référentiel chargé (${off.statut||'sans statut'}).`:'Pas encore de référentiel officiel pour cette classe : voir l’onglet Ressources.')+' Chapitre, unité et séquence désignent ici la même chose.';
  let b='';
  if(EMBED)b+=`<div class="banner"><span>Version enregistrée de cette progression. Vos modifications ne sont pas conservées automatiquement : utilisez l’onglet Exporter pour enregistrer à nouveau.</span></div>`;
  if((v.origine==='proposition'||v.origine==='proposition-auto')&&v.seqs.length){
    const pn=packFor(L,'objectifs'),note=v.origine==='proposition'?'Proposition par défaut de la classe de '+LEVEL_NAME[L]+(pn&&pn.proposition&&pn.proposition.note?'. '+pn.proposition.note:' : un point de départ, sans valeur officielle.'):'Proposition générée à partir du référentiel : un thème par séquence, domaines alternés, durées selon le nombre d’objectifs. Un point de départ à retravailler.';
    b+=`<div class="banner"><span>${e(note)} Modifiez, supprimez ou déplacez ce que vous voulez.</span><button class="btn sm" data-act="blank">Partir de zéro</button><button class="btn sm" data-act="banner-ok">Compris</button></div>`;
  }
  $('banner').innerHTML=b;
  const th=themesOf(L),cov=coverage(L),cv=th.filter(t=>cov.has(t.id)).length,over=total>W;
  $('stats').innerHTML=`
   <div class="stat ${over?'bad':''}"><b>${total} / ${W}</b><span>semaines planifiées${over?' (dépassement)':''}</span></div>
   <div class="stat"><b>${v.seqs.length}</b><span>séquences</span></div>
   <div class="stat"><b>${th.length?cv+' / '+th.length:'–'}</b><span>thèmes du référentiel abordés</span></div>
   <div class="stat"><b>${v.fils.length}</b><span>fils rouges</span></div>
   <div class="stat"><b>${v.auto.length}</b><span>automatismes programmés</span></div>`;
  const T=[['seq','Séquences'],['fil','Fils rouges'],['auto','Automatismes (RETA)'],['grp','Regroupements'],['res','Ressources'],['view','Vue d’ensemble'],['export','Exporter']];
  $('tabs').innerHTML=T.map(t=>`<button class="tab" role="tab" aria-selected="${tab===t[0]}" data-act="tab" data-v="${t[0]}">${t[1]}</button>`).join('');
}
function render(){
  layout(V());
  if(!sel||!V().seqs.find(s=>s.id===sel))sel=V().seqs[0]?V().seqs[0].id:null;
  renderHead();
  const f={seq:rSeq,fil:rFil,auto:rAuto,grp:rGrp,res:rRes,view:rView,export:rExport}[tab];
  const gw0=document.querySelector('.gridwrap'),keepX=gw0?gw0.scrollLeft:0;
  $('app').innerHTML=f();
  const gw=document.querySelector('.gridwrap');if(gw)gw.scrollLeft=keepX;
  save();
}
function weekHead(n){let h='<div class="lab wk" style="min-height:26px"></div>';for(let w=1;w<=n;w++)h+=`<div class="wk">${w}</div>`;return h;}
function bandRowFor(v,n,label){
  let h=`<div class="lab"><b>${e(label)}</b></div>`,used=0;
  v.seqs.forEach(s=>{h+=`<div class="band" style="--c:var(--d-${s.dom});grid-column:span ${s.weeks}" title="${e(s.titre)} (${wlabel(s)})"><span>${e(s.titre)}</span></div>`;used+=s.weeks;});
  if(used<n)h+=`<div style="grid-column:span ${n-used}"></div>`;
  return h;
}
const bandRow=(n,label)=>bandRowFor(V(),n,label||'Séquences');
const goRes=`<button class="btn sm" data-act="tab" data-v="res">Ressources</button>`;

/* --- Séquences --- */
function rSeq(){
  const L=S.niveau,v=V(),s=cur();
  const th=themesOf(L),cov=coverage(L),unc=th.filter(t=>!cov.has(t.id));
  const list=v.seqs.map((q,i)=>`
   <li class="card ${q.id===sel?'sel':''}" style="--c:var(--d-${q.dom})" draggable="true" data-seqcard data-id="${q.id}">
     <span class="grip" title="Glisser pour déplacer" aria-hidden="true">⠿</span>
     <button class="cbody" data-act="sel" data-v="${q.id}"><span class="ct">${i+1}. ${e(q.titre)}</span><span class="cm">${wlabel(q)} · ${q.weeks} sem.${q.reprise?' · reprise':''}</span></button>
     <span class="cmv"><button class="btn" data-act="up" data-v="${q.id}" aria-label="Monter" ${i===0?'disabled':''}>▲</button><button class="btn" data-act="down" data-v="${q.id}" aria-label="Descendre" ${i===v.seqs.length-1?'disabled':''}>▼</button></span>
   </li>`).join('');
  const left=`<div><div class="toolbar" style="margin-top:0"><button class="btn pri" data-act="add-seq">+ Nouvelle séquence</button></div>
   <ul class="list" id="seqlist">${list||'<li class="empty">Aucune séquence pour la classe de '+e(LEVEL_NAME[L])+'. Ajoutez-en une, ou cliquez sur un thème ci-dessous.</li>'}</ul>
   ${unc.length?`<div class="panel" style="margin-top:14px;padding:12px"><h3>Pas encore abordés</h3><p class="small mute" style="margin:4px 0 8px">Cliquez sur un thème pour créer sa séquence.</p><div class="chips">${unc.map(t=>`<button class="chip" style="--c:var(--d-${t.dom})" data-act="add-theme" data-v="${e(t.id)}">${e(t.nom)}</button>`).join('')}</div></div>`:''}</div>`;
  const start=(!v.seqs.length&&v.origine!=='vierge')?startPanel(L):'';
  return `${start}<div class="split">${left}${s?editor(s):`<div class="panel"><p>Ajoutez une séquence pour commencer.</p>${th.length?'':'<p class="mute small">Aucun référentiel n’est chargé pour cette classe : les séquences restent libres. Vous pouvez charger ou créer un référentiel dans '+goRes+'.</p>'}</div>`}</div>`;
}
function startPanel(L){
  const pi=proposalInfo(L),nm=LEVEL_NAME[L];
  return `<div class="panel" style="margin-bottom:16px"><h3>Comment démarrer la classe de ${e(nm)} ?</h3>
   <div class="srcgrid">
    <div class="srccard"><h3>Page vierge</h3><p class="small mute" style="margin:0">Vous construisez votre progression séquence par séquence, avec les thèmes du référentiel comme repères.</p><div><button class="btn" data-act="start-blank">Commencer à vide</button></div></div>
    <div class="srccard"><h3>Proposition par défaut</h3>${pi?`<p class="small mute" style="margin:0">${pi.curated?'Une progression préparée pour cette classe':'Une progression générée à partir du référentiel (un thème par séquence, domaines alternés)'} : ${pi.n} séquence${pi.n>1?'s':''}, ${pi.fils} fil${pi.fils>1?'s':''} rouge${pi.fils>1?'s':''}, ${pi.auto} automatisme${pi.auto>1?'s':''}. Modifiable à volonté.</p><div><button class="btn pri" data-act="start-prop">Charger la proposition</button></div>`
      :`<p class="small mute" style="margin:0">Pas de proposition possible pour l’instant : aucun thème n’est chargé pour la classe de ${e(nm)}. Chargez un référentiel ou un pack dans ${goRes}.</p><div><button class="btn" disabled>Charger la proposition</button></div>`}</div>
   </div></div>`;
}
function editor(s){
  const L=S.niveau,v=V(),prior=v.seqs.filter(q=>q.id!==s.id),th=themesOf(L);
  const grp=DOM.map(d=>{const ts=th.filter(t=>t.dom===d.id);return ts.length?`<div class="themegrp" style="--c:var(--d-${d.id})"><span class="gl">${e(d.nom)}</span>${ts.map(t=>`<button class="chip" style="--c:var(--d-${d.id})" aria-pressed="${s.themes.includes(t.id)}" data-act="tgl-theme" data-v="${e(t.id)}">${e(t.nom)}</button>`).join('')}</div>`:'';}).join('');
  const orphans=s.themes.filter(id=>!th.some(t=>t.id===id)).map(id=>{const i=themeInfo(L,id);return `<button class="chip warnchip" aria-pressed="true" style="--c:var(--d-${i.dom})" data-act="tgl-theme" data-v="${e(id)}" title="Ce thème n’existe pas dans le référentiel actif. Cliquez pour le retirer.">${e(i.nom)} (hors référentiel)</button>`;}).join('');
  const objs=s.themes.map(tid=>{const t=themeInfo(L,tid);return t.objectifs.length?`<div><b class="small">${e(t.nom)}</b><div class="objs">${t.objectifs.map(o=>`<label><input type="checkbox" data-act="tgl-obj" data-v="${e(o.id)}" ${s.objs.includes(o.id)?'checked':''}><span>${e(o.texte)}</span></label>`).join('')}</div></div>`:'';}).join('');
  const fl=v.fils.filter(f=>f.weeks.some(w=>w>=s._s&&w<=s._e));
  const warnPre=s.prereq.map(id=>v.seqs.find(q=>q.id===id)).filter(q=>q&&q._s>=s._s);
  const myauto=v.auto.filter(a=>Object.keys(a.cells).some(w=>w>=s._s&&w<=s._e));
  const demos=demosOf(L).filter(d=>!s.themes.length||!d.theme||s.themes.includes(d.theme));
  return `<div class="panel"><div class="fields">
   <div class="row2">
    <div class="field"><label for="f-titre">Titre de la séquence</label><input id="f-titre" type="text" data-in="seq" data-k="titre" value="${e(s.titre)}"></div>
    <div class="field"><span class="lbl">Durée et position</span><div class="stepper"><button class="btn sm" data-act="wk-" aria-label="Une semaine de moins">−</button><b>${s.weeks}</b><button class="btn sm" data-act="wk+" aria-label="Une semaine de plus">+</button><span class="mute small">semaine${s.weeks>1?'s':''} · ${wlabel(s)}</span></div></div>
    <div class="field"><label for="f-dom">Domaine <span class="hint">donne la couleur</span></label><select id="f-dom" data-in="seq" data-k="dom" data-re="1">${DOM.map(d=>`<option value="${d.id}" ${s.dom===d.id?'selected':''}>${e(DOMSHORT[d.id])}</option>`).join('')}</select></div>
   </div>
   <div class="field"><span class="lbl">Thèmes du programme <span class="hint">le premier choisi donne sa couleur à la séquence</span></span>${grp||`<div class="empty">Aucun thème dans le référentiel actif pour la classe de ${e(LEVEL_NAME[L])}. Choisissez un domaine ci-dessus, ou chargez un référentiel dans ${goRes}.</div>`}${orphans?`<div class="chips" style="margin-top:6px">${orphans}</div>`:''}</div>
   ${objs?`<div class="field"><span class="lbl">Objectifs d’apprentissage visés <span class="hint">cochez ceux de cette séquence</span></span>${objs}</div>`:''}
   <div class="field"><label for="f-objectif">Objectif d’enseignement <span class="hint">ce que les élèves sauront faire à la fin</span></label><textarea id="f-objectif" data-in="seq" data-k="objectif">${e(s.objectif)}</textarea></div>
   <div class="field"><span class="lbl">Compétences majeures mobilisées</span><div class="chips">${COMP.map(c=>`<button class="chip" style="--c:var(--d-${s.dom})" aria-pressed="${s.comp.includes(c)}" data-act="tgl-comp" data-v="${c}">${c}</button>`).join('')}</div></div>
   <div class="row2">
    <div class="field"><label for="f-act">Activités saillantes <span class="hint">situation problème, activité numérique, outil logiciel…</span></label><textarea id="f-act" data-in="seq" data-k="activites">${e(s.activites)}</textarea></div>
    <div class="field"><label for="f-props">Propriétés à démontrer</label><textarea id="f-props" data-in="seq" data-k="props">${e(s.props)}</textarea>
     ${demos.length?`<div class="sugg"><span class="small mute">Propositions du pack actif :</span>${demos.map(d=>`<button class="chip" data-act="add-demo" data-v="${e(d.id)}">+ ${e(d.texte)}</button>`).join('')}</div>`:''}</div>
   </div>
   <div class="field"><span class="lbl">Prérequis</span>
     <textarea id="f-pre" data-in="seq" data-k="prereqTxt" placeholder="Notions attendues à l’entrée de la séquence" style="min-height:48px">${e(s.prereqTxt)}</textarea>
     ${prior.length?`<div class="chips" style="margin-top:6px"><span class="small mute" style="align-self:center">S’appuie sur :</span>${prior.map(q=>`<button class="chip ${s.prereq.includes(q.id)&&q._s>=s._s?'warnchip':''}" style="--c:var(--d-${q.dom})" aria-pressed="${s.prereq.includes(q.id)}" data-act="tgl-pre" data-v="${q.id}">${e(q.titre)}</button>`).join('')}</div>`:''}
     ${warnPre.map(q=>`<div class="note">« ${e(q.titre)} » est placée après cette séquence. Déplacez l’une des deux.</div>`).join('')}
   </div>
   <div class="row2">
    <div class="field"><label for="f-evt">Évaluation prévue</label><select id="f-evt" data-in="seq" data-k="evalType">${EVALS.map(x=>`<option ${x===s.evalType?'selected':''}>${e(x)}</option>`).join('')}</select></div>
    <div class="field"><label for="f-ev">Précisions sur l’évaluation</label><input id="f-ev" type="text" data-in="seq" data-k="eval" value="${e(s.eval)}" placeholder="Date, contenu, barème, modalités"></div>
   </div>
   <div class="field"><span class="lbl">Ce qui se tisse pendant ces semaines</span>
    <div class="chips">${fl.map(f=>`<span class="chip" style="border-color:${e(f.color)}"><i class="dotc" style="--c:${e(f.color)}"></i>${e(f.nom)}</span>`).join('')||'<span class="small mute">Aucun fil rouge.</span>'}</div>
    <div class="small mute" style="margin-top:6px">${myauto.length?myauto.length+' automatisme'+(myauto.length>1?'s':'')+' au programme : '+e(myauto.map(a=>a.label).slice(0,4).join(' · '))+(myauto.length>4?'…':''):'Aucun automatisme programmé sur ces semaines.'}</div></div>
   <div class="todo"><button class="btn" data-act="reprise">Programmer une reprise (1 semaine)</button><button class="btn" data-act="dup">Dupliquer</button><button class="btn danger" data-act="del-seq">Supprimer</button></div>
  </div></div>`;
}

/* --- Fils rouges --- */
function rFil(){
  const L=S.niveau,v=V(),n=Nw(v),th=themesOf(L);
  const cards=v.fils.map(f=>`<div class="filcard" style="--c:${e(f.color)}">
    <input type="text" data-in="fil" data-id="${f.id}" data-k="nom" value="${e(f.nom)}" aria-label="Nom du fil rouge" style="font-weight:600">
    <input type="text" data-in="fil" data-id="${f.id}" data-k="desc" value="${e(f.desc||'')}" aria-label="Description" placeholder="Ce qui est travaillé, sous quelle forme">
    <div class="chips">${(f.themes||[]).map(t=>{const i=themeInfo(L,t);return `<button class="chip" style="--c:var(--d-${i.dom})" data-act="fil-th-rm" data-id="${f.id}" data-v="${e(t)}" title="Retirer ce thème">${e(i.nom)} ×</button>`;}).join('')}
      ${th.length?`<select data-filtheme="${f.id}" aria-label="Rattacher un thème du programme" style="width:auto"><option value="">+ thème du programme</option>${th.filter(t=>!(f.themes||[]).includes(t.id)).map(t=>`<option value="${e(t.id)}">${e(t.nom)}</option>`).join('')}</select>`:''}</div>
    <div class="inl" data-fil="${f.id}">Toutes les <input type="number" min="1" max="12" value="3" data-ev> semaines à partir de la <input type="number" min="1" max="${n}" value="1" data-st> <button class="btn sm" data-act="fil-every" data-id="${f.id}">Répartir</button></div>
    <div class="inl"><span class="sw">${FILCOL.map(c=>`<button style="--c:${c}" aria-label="Couleur" aria-pressed="${c===f.color}" data-act="fil-col" data-id="${f.id}" data-v="${c}"></button>`).join('')}</span><span class="mute">${f.weeks.length} semaine${f.weeks.length>1?'s':''}</span><button class="btn sm danger" data-act="fil-del" data-id="${f.id}" style="margin-left:auto">Supprimer</button></div>
  </div>`).join('');
  let g=`<div class="grid" style="--n:${n}">${weekHead(n)}${bandRow(n)}`;
  v.fils.forEach(f=>{g+=`<div class="lab"><i class="dotc" style="--c:${e(f.color)}"></i><span class="ln" title="${e(f.nom)}">${e(f.nom)}</span></div>`;for(let w=1;w<=n;w++)g+=`<button class="cell ${f.weeks.includes(w)?'m-on':''}" style="--c:${e(f.color)}" data-act="fil-cell" data-id="${f.id}" data-w="${w}" aria-label="${e(f.nom)} semaine ${w}" aria-pressed="${f.weeks.includes(w)}"></button>`;});
  g+='</div>';
  return `<h2>Fils rouges</h2><p class="mute" style="max-width:70ch">Un fil rouge est un sujet repris régulièrement, hors des séquences où il est enseigné en bloc. Choisissez les semaines où il revient : cliquez sur une case ou utilisez « Répartir ».</p>
   <div class="toolbar"><button class="btn pri" data-act="fil-add">+ Nouveau fil rouge</button></div>
   <div class="filcards">${cards||'<p class="mute">Aucun fil rouge.</p>'}</div>
   ${v.fils.length?`<div class="gridwrap">${g}</div>`:''}`;
}

/* --- Automatismes RETA --- */
function autoLoad(v,n){const c=Array(n+2).fill(0),d=Array.from({length:n+2},()=>new Set());v.auto.forEach(a=>{for(const w in a.cells){c[+w]++;d[+w].add(a.dom);}});return {c,d};}
function rAuto(){
  const L=S.niveau,v=V(),n=Nw(v),Ld=autoLoad(v,n);
  const bankAll=autosOf(L),used=new Set(v.auto.map(a=>a.label));
  const byKey={};bankAll.forEach(a=>{const k=a.dom+'|'+(a.theme||'');(byKey[k]=byKey[k]||[]).push(a);});
  const bank=Object.keys(byKey).sort((x,y)=>DOMIDS.indexOf(x.split('|')[0])-DOMIDS.indexOf(y.split('|')[0])).map(k=>{const [d,t]=k.split('|');return `<optgroup label="${e(DOMSHORT[d]+(t?' · '+t:''))}">${byKey[k].map(b=>`<option value="${e(b.id)}" ${used.has(b.label)?'disabled':''}>${e(b.label)}</option>`).join('')}</optgroup>`;}).join('');
  const sets=groupsOf(L).map(g=>`<option value="g:${e(g.id)}">Regroupement : ${e(g.nom)} (${g.automatismes.length})</option>`).join('')+Object.keys(byKey).map(k=>{const [d,t]=k.split('|');return t?`<option value="t:${e(k)}">Thème : ${e(t)} (${byKey[k].length})</option>`:'';}).join('');
  let g=`<div class="grid" style="--n:${n};--lab:330px">${weekHead(n)}${bandRow(n)}`;
  v.auto.forEach(a=>{
    g+=`<div class="lab" data-arow="${a.id}"><span class="grip" draggable="true" data-autograb data-id="${a.id}" title="Glisser pour changer l’ordre" aria-hidden="true">⋮⋮</span><i class="dotc" style="--c:var(--d-${a.dom})"></i><span class="ln" title="${e(a.label)}">${e(a.label)}</span>
      <select data-in="auto" data-id="${a.id}" data-k="seq" data-re="plan" aria-label="Séquence d’introduction"><option value="">Semaine libre</option>${v.seqs.map(s=>`<option value="${s.id}" ${a.seq===s.id?'selected':''}>${e((s.titre).slice(0,28))}</option>`).join('')}</select>
      <button class="x" data-act="auto-up" data-id="${a.id}" title="Monter" aria-label="Monter">↑</button><button class="x" data-act="auto-down" data-id="${a.id}" title="Descendre" aria-label="Descendre">↓</button><button class="x" data-act="auto-plan" data-id="${a.id}" title="Replanifier selon le schéma RETA" aria-label="Replanifier">↻</button><button class="x" data-act="auto-del" data-id="${a.id}" title="Retirer" aria-label="Retirer">×</button></div>`;
    for(let w=1;w<=n;w++){const m=a.cells[w];g+=`<button class="cell ${m?'m-'+m:''}" style="--c:var(--d-${a.dom})" data-arow="${a.id}" data-act="auto-cell" data-id="${a.id}" data-w="${w}" aria-label="${e(a.label)} semaine ${w}${m?' : '+MARK[m]:''}" title="${m?MARK[m]:''}">${m||''}</button>`;}
  });
  g+=`<div class="lab"><b>Charge de la semaine</b></div>`;
  for(let w=1;w<=n;w++){const c=Ld.c[w];g+=`<div class="ld ${c===0?'lo':c>CAP?'hi':'ok'}" title="${c} automatisme${c>1?'s':''}">${c}</div>`;}
  g+=`<div class="lab"><b>Alternance des domaines</b></div>`;
  for(let w=1;w<=n;w++)g+=`<div class="alt">${[...Ld.d[w]].map(d=>`<i style="--c:var(--d-${d})"></i>`).join('')}</div>`;
  g+='</div>';
  const empty=[],over=[],mono=[];
  for(let w=1;w<=n;w++){if(Ld.c[w]===0)empty.push('S'+w);else if(Ld.c[w]>CAP)over.push('S'+w);if(Ld.c[w]>=3&&Ld.d[w].size===1)mono.push('S'+w);}
  const msgs=[];
  if(v.auto.length){
    if(empty.length)msgs.push(`Semaines sans automatisme : ${empty.join(', ')}.`);
    if(over.length)msgs.push(`Plus de ${CAP} automatismes dans la même semaine : ${over.join(', ')}.`);
    if(mono.length)msgs.push(`Un seul domaine travaillé sur plusieurs automatismes : ${mono.join(', ')}. Alternez les domaines.`);
  }
  const pk=packFor(L,'automatismes'),unv=pk&&pk.automatismes.some(a=>a.verifie===false);
  return `<h2>Automatismes, selon le principe RETA</h2>
   <p class="mute" style="max-width:75ch">Répéter, Étaler, se Tester, Alterner. Chaque automatisme est introduit dans une séquence, puis revient à intervalles qui s’allongent (1, 2, 4, 8, 13, 20, 28 semaines), avec des tests espacés. « Tout planifier » applique ce schéma et décale d’une ou deux semaines quand une semaine est déjà chargée (plus de ${CAP} automatismes). Vous pouvez ensuite corriger case par case.</p>
   <div class="legend"><span><i class="m-D cell" style="--c:var(--d-nc)">D</i> Découverte</span><span><i class="m-R cell" style="--c:var(--d-nc)">R</i> Rappel</span><span><i class="m-T cell" style="--c:var(--d-nc)">T</i> Test</span><span>Cliquez sur une case pour changer son état.</span></div>
   ${bankAll.length?`<div class="toolbar"><select id="bankSel" aria-label="Automatisme du pack actif"><option value="">Choisir un automatisme</option>${bank}</select><button class="btn" data-act="auto-add">Ajouter</button>
     ${sets?`<select id="setSel" aria-label="Thème ou regroupement entier"><option value="">Ajouter tout un thème ou un regroupement</option>${sets}</select><button class="btn" data-act="auto-add-set">Ajouter l’ensemble</button>`:''}</div>`:`<div class="empty">Le pack actif ne contient aucun automatisme pour la classe de ${e(LEVEL_NAME[L])}. Chargez ou créez un pack dans ${goRes}, ou écrivez les vôtres ci-dessous.</div>`}
   <div class="toolbar"><input type="text" id="customLab" placeholder="Ou écrire le vôtre" aria-label="Automatisme personnalisé"><select id="customDom" aria-label="Domaine">${DOM.map(d=>`<option value="${d.id}">${e(DOMSHORT[d.id])}</option>`).join('')}</select><button class="btn" data-act="auto-add-custom">Ajouter le mien</button>
     <button class="btn pri" data-act="auto-planall" style="margin-left:auto">Tout planifier</button></div>
   ${v.auto.length?`<div class="gridwrap">${g}</div>`:'<p class="mute">Aucun automatisme programmé.</p>'}
   <div class="msgs">${msgs.map(m=>`<div>${e(m)}</div>`).join('')}</div>
   ${unv?`<p class="small mute">Certains automatismes du pack actif sont marqués « niveau non vérifié » (liste du cycle entier). Retirez ceux qui ne relèvent pas de la classe de ${e(LEVEL_NAME[L])}.</p>`:''}`;
}

/* --- Ressources --- */
function srcOptions(L,type){
  const nb=p=>{const n=countOf(p,type);return n?' ('+n+')':' (vide)';};
  const o=[['officiel',OFF[L]&&countOf(OFF[L],type)?'Officiel : '+OFF[L].nom+nb(OFF[L])+', '+(OFF[L].statut||'sans statut'):'Officiel (pas encore chargé)']];
  S.packs.filter(p=>p.niveau===L||p.niveau==='*').forEach(p=>o.push([p.id,'Mon pack : '+p.nom+nb(p)]));
  return o;
}
function rRes(){
  const L=S.niveau,v=V(),off=OFF[L];
  const srcs=off&&off.sources.length?`<ul class="doclist">${off.sources.map(x=>`<li>${x.url?`<a href="${e(x.url)}" target="_blank" rel="noopener noreferrer">${e(x.titre)}</a>`:e(x.titre)}${x.date?' · '+e(x.date):''}${x.note?'<br><span class="mute small">'+e(x.note)+'</span>':''}</li>`).join('')}</ul>`:'<p class="mute small">Aucun document source n’est encore renseigné pour cette classe.</p>';
  const cards=TYPES.map(t=>{
    const p=packFor(L,t.id),user=p&&!p.officiel,n=countOf(p,t.id);
    return `<div class="srccard"><h3>${e(t.titre)}<span class="badge ${n?'ok':'warn'}">${n} élément${n>1?'s':''}</span></h3>
     <div class="small mute">${e(t.desc)}</div>
     <label class="small" for="src-${t.id}"><b>Source utilisée en ${e(LEVEL_NAME[L])}</b></label>
     <select id="src-${t.id}" data-in="src" data-t="${t.id}">${srcOptions(L,t.id).map(o=>`<option value="${e(o[0])}" ${(v.src[t.id]===o[0])?'selected':''}>${e(o[1])}</option>`).join('')}</select>
     <div><button class="btn sm" data-act="pk-dup" data-t="${t.id}">${user?'Modifier ce pack':'Dupliquer pour modifier'}</button></div></div>`;
  }).join('');
  const packs=S.packs.map(p=>`<div class="packrow"><span class="pn">${e(p.nom)} <span class="badge">${p.niveau==='*'?'toutes classes':e(LEVEL_NAME[p.niveau])}</span></span>
    <span class="small mute">${p.themes.length} thèmes · ${p.automatismes.length} automatismes · ${p.groupes.length} regroupements · ${p.demonstrations.length} démonstrations</span>
    ${(p.niveau===L||p.niveau==='*')?`<button class="btn sm" data-act="pk-use" data-id="${p.id}">Utiliser en ${e(LEVEL_NAME[L])}</button>`:''}
    <button class="btn sm" data-act="pk-edit" data-id="${p.id}">Éditer</button><button class="btn sm" data-act="pk-export" data-id="${p.id}">Exporter</button><button class="btn sm danger" data-act="arm" data-next="pk-del" data-id="${p.id}">Supprimer</button></div>`).join('');
  const ep=S.packs.find(p=>p.id===editPack);
  return `<h2>Ressources de la classe de ${e(LEVEL_NAME[L])}</h2>
   <p class="mute" style="max-width:75ch">Les thèmes, les automatismes et les démonstrations proposés dans l’outil viennent d’un pack. Le pack officiel fournit la base ; vous pouvez en choisir un autre, ou le modifier pour regrouper les contenus à votre façon. Chaque type de ressource se choisit séparément.</p>
   <div class="panel"><h3>Documents officiels de référence ${off?`<span class="badge ${off.themes.length?'warn':''}">${e(off.statut||'sans statut')}</span>`:''}</h3>${srcs}${off&&off.note?`<p class="small mute" style="margin:8px 0 0">${e(off.note)}</p>`:''}</div>
   <div class="srcgrid">${cards}</div>
   <div class="panel"><h3>Mes packs</h3>
    ${packs||'<p class="empty">Aucun pack personnel. Dupliquez le pack officiel pour le modifier, ou importez un pack.</p>'}
    <div class="toolbar"><button class="btn" data-act="pk-new">+ Nouveau pack vide pour ${e(LEVEL_NAME[L])}</button><button class="btn" data-act="pk-import">Importer un pack (fichier)…</button></div>
    <div class="inl2"><input type="text" id="packUrl" placeholder="Ou une adresse https:// vers un pack .json" aria-label="Adresse d’un pack"><button class="btn" data-act="pk-url">Charger</button></div>
   </div>
   ${ep?packEditor(ep):''}`;
}
function packEditor(p){
  const themeOpts=sel=>`<option value="">Tous les thèmes</option>${p.themes.map(t=>`<option value="${e(t.id)}" ${sel===t.id?'selected':''}>${e(t.nom)}</option>`).join('')}`;
  const domOpts=d=>DOM.map(x=>`<option value="${x.id}" ${d===x.id?'selected':''}>${e(DOMSHORT[x.id])}</option>`).join('');
  const attr=`data-pid="${p.id}"`;
  return `<div class="panel" style="margin-top:14px"><h3>Édition du pack « ${e(p.nom)} »</h3>
   <div class="row2" style="margin-top:8px">
    <div class="field"><label for="pk-nom">Nom du pack</label><input id="pk-nom" type="text" data-in="packf" ${attr} data-k="nom" value="${e(p.nom)}"></div>
    <div class="field"><label for="pk-niv">Classe</label><select id="pk-niv" data-in="packf" ${attr} data-k="niveau" data-re="1"><option value="*" ${p.niveau==='*'?'selected':''}>Toutes les classes</option>${LEVELS.map(x=>`<option value="${x}" ${p.niveau===x?'selected':''}>${LEVEL_NAME[x]}</option>`).join('')}</select></div>
   </div>
   <div class="field" style="margin-top:8px"><label for="pk-note">Note <span class="hint">d’où viennent ces contenus, ce qui reste à vérifier</span></label><textarea id="pk-note" data-in="packf" ${attr} data-k="note" style="min-height:48px">${e(p.note)}</textarea></div>
   <details class="pe" open><summary>Thèmes et objectifs (${p.themes.length})</summary>
    ${p.themes.map(t=>`<div class="pe-item"><input type="text" data-in="packit" ${attr} data-coll="themes" data-iid="${t.id}" data-k="nom" value="${e(t.nom)}" aria-label="Nom du thème"><select data-in="packit" ${attr} data-coll="themes" data-iid="${t.id}" data-k="dom" aria-label="Domaine">${domOpts(t.dom)}</select><button class="btn sm danger" data-act="pk-del" data-pid="${p.id}" data-coll="themes" data-iid="${t.id}" aria-label="Supprimer le thème">×</button>
      <textarea data-in="packobj" ${attr} data-iid="${t.id}" aria-label="Objectifs, un par ligne" placeholder="Un objectif par ligne">${e(t.objectifs.map(o=>o.texte).join('\n'))}</textarea></div>`).join('')}
    <button class="btn sm" data-act="pk-add" data-pid="${p.id}" data-coll="themes">+ Thème</button></details>
   <details class="pe" open><summary>Automatismes (${p.automatismes.length})</summary>
    ${p.automatismes.map(a=>`<div class="pe-item auto"><input type="text" data-in="packit" ${attr} data-coll="automatismes" data-iid="${a.id}" data-k="label" value="${e(a.label)}" aria-label="Automatisme"><select data-in="packit" ${attr} data-coll="automatismes" data-iid="${a.id}" data-k="dom" aria-label="Domaine">${domOpts(a.dom)}</select><input type="text" data-in="packit" ${attr} data-coll="automatismes" data-iid="${a.id}" data-k="theme" value="${e(a.theme)}" aria-label="Thème" placeholder="Thème"><button class="btn sm danger" data-act="pk-del" data-pid="${p.id}" data-coll="automatismes" data-iid="${a.id}" aria-label="Supprimer">×</button></div>`).join('')}
    <button class="btn sm" data-act="pk-add" data-pid="${p.id}" data-coll="automatismes">+ Automatisme</button></details>
   <details class="pe" open><summary>Regroupements d’automatismes (${p.groupes.length})</summary>
    <p class="small mute">Un regroupement rassemble des automatismes que vous voulez programmer ensemble. Dans l’onglet Automatismes, il s’ajoute d’un seul geste.</p>
    ${p.groupes.map(g=>`<div class="field" style="margin:10px 0"><div class="inl2"><input type="text" data-in="packit" ${attr} data-coll="groupes" data-iid="${g.id}" data-k="nom" value="${e(g.nom)}" aria-label="Nom du regroupement"><button class="btn sm danger" data-act="pk-del" data-pid="${p.id}" data-coll="groupes" data-iid="${g.id}">Supprimer</button></div>
      <div class="chips" style="margin-top:6px">${p.automatismes.map(a=>`<button class="chip" style="--c:var(--d-${a.dom})" aria-pressed="${g.automatismes.includes(a.id)}" data-act="pk-grp-tgl" data-pid="${p.id}" data-iid="${g.id}" data-v="${e(a.id)}">${e(a.label.length>46?a.label.slice(0,45)+'…':a.label)}</button>`).join('')||'<span class="small mute">Ajoutez d’abord des automatismes.</span>'}</div></div>`).join('')}
    <button class="btn sm" data-act="pk-add" data-pid="${p.id}" data-coll="groupes">+ Regroupement</button></details>
   <details class="pe" open><summary>Démonstrations et propriétés (${p.demonstrations.length})</summary>
    ${p.demonstrations.map(d=>`<div class="pe-item demo"><input type="text" data-in="packit" ${attr} data-coll="demonstrations" data-iid="${d.id}" data-k="texte" value="${e(d.texte)}" aria-label="Démonstration"><select data-in="packit" ${attr} data-coll="demonstrations" data-iid="${d.id}" data-k="theme" aria-label="Thème">${themeOpts(d.theme)}</select><button class="btn sm danger" data-act="pk-del" data-pid="${p.id}" data-coll="demonstrations" data-iid="${d.id}" aria-label="Supprimer">×</button></div>`).join('')}
    <button class="btn sm" data-act="pk-add" data-pid="${p.id}" data-coll="demonstrations">+ Démonstration</button></details>
  </div>`;
}

/* --- Vue d'ensemble --- */
function rView(){
  const sc=SCOPES.find(x=>x.id===S.scope)||SCOPES[0];
  const bar=`<div class="toolbar" style="margin-top:0"><label class="small" for="scopeSel"><b>Échelle</b></label><select id="scopeSel" data-in="scope">${SCOPES.map(x=>`<option value="${x.id}" ${x.id===sc.id?'selected':''}>${e(x.nom)}</option>`).join('')}</select></div>`;
  return `<h2>Vue d’ensemble</h2>${bar}${sc.id==='an'?yearView():multiView(sc)}`;
}
function yearView(){
  const L=S.niveau,v=V(),n=Nw(v),T=touches(v),Ld=autoLoad(v,n);
  let g=`<div class="grid" style="--n:${n};--lab:250px">${weekHead(n)}${bandRow(n)}`;
  g+=`<div class="lab"><b>Évaluations</b></div>`;
  for(let w=1;w<=n;w++){const s=v.seqs.find(q=>q._e===w);const has=s&&s.evalType&&s.evalType!=='Aucune';g+=`<div class="evm" ${has?`title="${e(s.titre)} : ${e(s.evalType)}${s.eval?' ('+e(s.eval)+')':''}"`:''}>${has?'◆':''}</div>`;}
  g+=`<div class="sec">Fils rouges</div>`;
  v.fils.forEach(f=>{g+=`<div class="lab"><i class="dotc" style="--c:${e(f.color)}"></i><span class="ln">${e(f.nom)}</span></div>`;for(let w=1;w<=n;w++)g+=`<div class="${f.weeks.includes(w)?'pres main':''}" style="--c:${e(f.color)}"></div>`;});
  g+=`<div class="sec">Automatismes</div><div class="lab"><b>Nombre par semaine</b></div>`;
  for(let w=1;w<=n;w++){const c=Ld.c[w];g+=`<div class="heat" style="background:color-mix(in srgb,var(--ink) ${Math.min(c,5)*9}%,var(--surface))">${c||''}</div>`;}
  g+=`<div class="sec">Présence de chaque domaine (foncé : séquence, clair : fil rouge ou automatisme)</div>`;
  DOM.forEach(d=>{g+=`<div class="lab"><i class="dotc" style="--c:var(--d-${d.id})"></i><span class="ln" title="${e(d.nom)}">${e(DOMSHORT[d.id])}</span></div>`;for(let w=1;w<=n;w++){const k=T[d.id].main.has(w)?'main':T[d.id].touch.has(w)?'touch':'';g+=`<div class="pres ${k}" style="--c:var(--d-${d.id})"></div>`;}});
  g+='</div>';
  const msgs=[];const W=v.weeks|0,tot=layout(v);
  if(!v.seqs.length)msgs.push('Aucune séquence pour cette classe.');
  if(tot>W)msgs.push(`Les séquences occupent ${tot} semaines pour ${W} disponibles. Retirez ${tot-W} semaine${tot-W>1?'s':''}.`);
  else if(tot<W&&v.seqs.length)msgs.push(`Il reste ${W-tot} semaine${W-tot>1?'s':''} libre${W-tot>1?'s':''} en fin d'année (révisions, marge, évaluations).`);
  v.seqs.filter(s=>s.weeks>=4).forEach(s=>msgs.push(`« ${s.titre} » dure ${s.weeks} semaines d'affilée. Pensez à la scinder et à programmer une reprise plus loin.`));
  if(v.seqs.length)DOM.forEach(d=>{
    const all=new Set([...T[d.id].main,...T[d.id].touch]);
    if(!all.size){msgs.push(`${DOMSHORT[d.id]} : aucune séquence, aucun fil rouge, aucun automatisme.`);return;}
    let best=0,bs=0,run=0,st=1;for(let w=1;w<=n;w++){if(all.has(w)){run=0;}else{if(run===0)st=w;run++;if(run>best){best=run;bs=st;}}}
    if(best>=8)msgs.push(`${DOMSHORT[d.id]} : plus rien de S${bs} à S${bs+best-1} (${best} semaines). Prévoyez un rappel.`);
  });
  v.fils.filter(f=>f.weeks.length<3).forEach(f=>msgs.push(`Le fil « ${f.nom} » n'apparaît que ${f.weeks.length} fois : trop peu pour tenir lieu de fil rouge.`));
  const th=themesOf(L),cov=coverage(L);
  const stats=DOM.map(d=>{const ss=v.seqs.filter(s=>s.dom===d.id);return `<tr><td><i class="dotc" style="--c:var(--d-${d.id});display:inline-block"></i> ${e(d.nom)}</td><td class="c">${ss.length}</td><td class="c">${ss.reduce((a,s)=>a+s.weeks,0)}</td><td class="c">${ss.length?Math.max(...ss.map(s=>s.weeks)):'–'}</td><td class="c">${new Set([...T[d.id].main,...T[d.id].touch]).size}</td></tr>`;}).join('');
  return `<p class="mute" style="max-width:75ch">Les séquences, les fils rouges et les automatismes de la classe de ${e(LEVEL_NAME[L])} sur le même calendrier. Cette vue sert à repérer les contenus massés et les domaines qui disparaissent trop longtemps.</p>
   <div class="gridwrap">${g}</div>
   <div class="msgs">${msgs.length?msgs.map(m=>`<div>${e(m)}</div>`).join(''):'<div class="ok">Aucune alerte.</div>'}</div>
   <div class="panel"><h3>Ventilation par domaine</h3><div class="tbl" style="margin-top:8px;max-height:none"><table class="t"><thead><tr><th>Domaine</th><th>Séquences</th><th>Semaines en séquence</th><th>Séquence la plus longue</th><th>Semaines avec une trace</th></tr></thead><tbody>${stats}</tbody></table></div></div>
   ${th.length?`<div class="panel" style="margin-top:14px"><h3>Couverture du référentiel de ${e(LEVEL_NAME[L])}</h3><div class="cov">${th.map(t=>`<div><span class="${cov.has(t.id)?'y':'n'}">${cov.has(t.id)?'✓':'✗'}</span><span>${e(t.nom)}</span></div>`).join('')}</div></div>`:''}`;
}
function multiView(sc){
  const Ls=sc.levels,vs=Ls.map(L=>[L,lv(L)]);
  const n=Math.max(1,...vs.map(([L,v])=>Nw(v)));
  let g=`<div class="grid" style="--n:${n};--lab:110px">${weekHead(n)}`;
  vs.forEach(([L,v])=>{g+=v.seqs.length?bandRowFor(v,n,LEVEL_NAME[L]):`<div class="lab"><b>${e(LEVEL_NAME[L])}</b></div><div class="empty" style="grid-column:span ${n};justify-content:flex-start;padding:0 10px;font-size:13px">Aucune séquence</div>`;});
  g+='</div>';
  const bars=vs.map(([L,v])=>{
    const tot={};v.seqs.forEach(s=>tot[s.dom]=(tot[s.dom]||0)+s.weeks);
    const sum=Object.values(tot).reduce((a,b)=>a+b,0);
    return `<b class="small">${e(LEVEL_NAME[L])}</b><div class="dombar" role="img" aria-label="Répartition des semaines par domaine en ${e(LEVEL_NAME[L])}">${sum?DOMIDS.filter(d=>tot[d]).map(d=>`<span style="flex:${tot[d]};--c:var(--d-${d})" title="${e(DOMSHORT[d])} : ${tot[d]} semaine${tot[d]>1?'s':''}">${tot[d]}</span>`).join(''):''}</div>`;
  }).join('');
  // matrice thèmes x classes
  const rows={};
  const row=(id,nom,dom)=>rows[id]=rows[id]||{id,nom,dom,cells:{},ref:{}};
  vs.forEach(([L,v])=>{
    themesOf(L).forEach(t=>{const r=row(t.id,t.nom,t.dom);r.ref[L]=true;});
    v.seqs.forEach(s=>s.themes.forEach(id=>{const i=themeInfo(L,id),r=row(id,i.nom,i.dom);const c=r.cells[L]=r.cells[L]||{w:0,t:[],trace:0};c.w+=s.weeks;c.t.push(s.titre);}));
    v.fils.forEach(f=>(f.themes||[]).forEach(id=>{const i=themeInfo(L,id),r=row(id,i.nom,i.dom);const c=r.cells[L]=r.cells[L]||{w:0,t:[],trace:0};c.trace+=f.weeks.length;}));
  });
  const list=Object.values(rows).sort((a,b)=>DOMIDS.indexOf(a.dom)-DOMIDS.indexOf(b.dom)||a.nom.localeCompare(b.nom,'fr'));
  const filled=vs.filter(([L,v])=>v.seqs.length).map(([L])=>L);
  const mx=list.map(r=>`<tr><td><i class="dotc" style="--c:var(--d-${r.dom});display:inline-block"></i> ${e(r.nom)}</td>${Ls.map(L=>{const c=r.cells[L];
    if(c&&c.w)return `<td class="mx main" style="--c:var(--d-${r.dom})" title="${e(c.t.join(' ; '))}">${c.w}</td>`;
    if(c&&c.trace)return `<td class="mx touch" style="--c:var(--d-${r.dom})" title="Fil rouge : ${c.trace} semaines">◦</td>`;
    return `<td class="mx ref">${r.ref[L]?'–':''}</td>`;}).join('')}</tr>`).join('');
  const msgs=[];
  const emptyL=vs.filter(([L,v])=>!v.seqs.length).map(([L])=>LEVEL_NAME[L]);
  if(emptyL.length)msgs.push(`Pas encore de séquence pour : ${emptyL.join(', ')}. Choisissez la classe en haut de la page pour la construire.`);
  if(filled.length>=2){
    const once=list.filter(r=>filled.filter(L=>r.cells[L]&&(r.cells[L].w||r.cells[L].trace)).length===1&&Object.keys(r.cells).length);
    if(once.length)msgs.push(`Notions rencontrées dans une seule classe de cette échelle : ${once.slice(0,12).map(r=>r.nom).join(', ')}${once.length>12?'…':''}.`);
  }
  filled.forEach(L=>{const miss=themesOf(L).filter(t=>!coverage(L).has(t.id));if(miss.length)msgs.push(`${LEVEL_NAME[L]} : au programme mais non planifié : ${miss.slice(0,8).map(t=>t.nom).join(', ')}${miss.length>8?'…':''}.`);});
  const dl=DOM.map(d=>`<span><i class="dotc" style="--c:var(--d-${d.id})"></i> ${e(DOMSHORT[d.id])}</span>`).join('');
  return `<p class="mute" style="max-width:75ch">Les progressions de plusieurs classes côte à côte, pour voir où une notion est introduite, reprise ou absente d’une année à l’autre. Les classes se construisent une par une, avec le choix de la classe en haut de la page.</p>
   <h3>Calendrier des classes</h3><div class="gridwrap" style="margin-top:8px">${g}</div>
   <h3 style="margin-top:18px">Répartition des semaines par domaine</h3><div class="legend">${dl}</div><div class="dombars">${bars}</div>
   <h3 style="margin-top:18px">Notions d’une classe à l’autre</h3><p class="small mute" style="margin:4px 0 8px">Le nombre indique les semaines passées sur le thème en séquence, ◦ une présence en fil rouge, un tiret un thème du référentiel non planifié. Les thèmes se rapprochent d’une classe à l’autre lorsque les référentiels leur donnent le même identifiant.</p>
   ${list.length?`<div class="tbl" style="max-height:none"><table class="t"><thead><tr><th>Thème</th>${Ls.map(L=>`<th class="c">${e(LEVEL_NAME[L])}</th>`).join('')}</tr></thead><tbody>${mx}</tbody></table></div>`:'<div class="empty">Aucun thème pour le moment : chargez des référentiels ou rattachez vos séquences à des thèmes.</div>'}
   <div class="msgs">${msgs.map(m=>`<div>${e(m)}</div>`).join('')||'<div class="ok">Aucune alerte.</div>'}</div>`;
}

/* --- Export --- */
function exportRows(){
  const v=V(),n=Nw(v),rows=[];layout(v);
  const H=['Semaines','Séquences',...COMP,'Activités (situation problème, numérique, etc)','Automatismes','Propriétés à démontrer','Evaluations','Fils rouges',"Objectif d'enseignement",'Pré-requis'];
  for(let w=1;w<=n;w++){
    const s=seqAt(w,v),first=s&&s._s===w,last=s&&s._e===w;
    const au=v.auto.filter(a=>a.cells[w]).map(a=>`${a.label} (${MARK[a.cells[w]].toLowerCase()})`).join(' ; ');
    const fl=v.fils.filter(f=>f.weeks.includes(w)).map(f=>f.nom).join(' ; ');
    const pre=s&&first?[s.prereqTxt,...s.prereq.map(id=>{const q=v.seqs.find(x=>x.id===id);return q?q.titre:'';})].filter(Boolean).join(' ; '):'';
    rows.push([w,s?s.titre+(s.reprise?' (reprise)':''):'',...COMP.map(c=>s&&s.comp.includes(c)?'x':''),first?s.activites:'',au,first?s.props:'',last&&s.evalType!=='Aucune'?[s.evalType,s.eval].filter(Boolean).join(' : '):'',fl,first?[...s.themes.map(t=>themeInfo(S.niveau,t).nom),s.objectif].filter(Boolean).join(' – '):'',pre]);
  }
  return {H,rows};
}
const csvCell=x=>{x=String(x==null?'':x);return /[;"\n\r]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x;};
const toCSV=()=>{const {H,rows}=exportRows();return '﻿'+[H,...rows].map(r=>r.map(csvCell).join(';')).join('\r\n');};
const toTSV=()=>{const {H,rows}=exportRows();return [H,...rows].map(r=>r.map(x=>String(x==null?'':x).replace(/[\t\r\n]+/g,' ')).join('\t')).join('\n');};
function standaloneHTML(){
  const c=document.documentElement.cloneNode(true);
  c.querySelectorAll('script:not([data-app])').forEach(x=>x.remove());
  ['banner','stats','tabs','msg','app'].forEach(id=>{const x=c.querySelector('#'+id);if(x)x.innerHTML='';});
  const sub=c.querySelector('#subtitle');if(sub)sub.textContent='';
  const nv=c.querySelector('#niveau');if(nv)nv.innerHTML='';
  c.removeAttribute('data-theme');
  const copy=JSON.parse(JSON.stringify(S));copy.saved=new Date().toISOString();
  c.querySelector('#etat-embarque').textContent=JSON.stringify(copy).replace(/</g,'\\u003c');
  return '<!DOCTYPE html>\n'+c.outerHTML;
}
function rExport(){
  const {H,rows}=exportRows(),L=S.niveau;
  return `<h2>Exporter et reprendre son travail</h2>
   <div class="srcgrid">
    <div class="srccard"><h3>Page autonome</h3><p class="small mute" style="margin:0">Un fichier HTML qui contient l’outil complet et toute votre progression, avec ses visuels. Il s’ouvre par double-clic, sans connexion, et se partage par courriel ou sur un ENT.</p><div><button class="btn pri" data-act="exp-html">Enregistrer la page autonome</button></div></div>
    <div class="srccard"><h3>Sauvegarde</h3><p class="small mute" style="margin:0">Un fichier JSON avec toutes les classes et vos packs. Pour reprendre là où vous en étiez, ouvrez-le dans l’outil.</p><div class="inl2"><button class="btn" data-act="exp-json">Enregistrer la sauvegarde</button><button class="btn" data-act="exp-import">Ouvrir une sauvegarde…</button><button class="btn" data-act="exp-json-copy">Copier</button></div></div>
    <div class="srccard"><h3>Tableau de la classe de ${e(LEVEL_NAME[L])}</h3><p class="small mute" style="margin:0">Les colonnes de votre modèle Excel, semaine par semaine, avec en plus les fils rouges, l’objectif d’enseignement et les prérequis.</p><div class="inl2"><button class="btn" data-act="exp-csv">Enregistrer en CSV</button><button class="btn" data-act="exp-tsv">Copier pour Excel</button></div></div>
   </div>
   <p class="small mute">${EMBED?'Cette page est une version enregistrée : rien n’est gardé automatiquement.':'Votre travail est aussi gardé automatiquement dans ce navigateur, sur cet ordinateur.'} Pour le conserver ailleurs ou changer d’ordinateur, utilisez la page autonome ou la sauvegarde.</p>
   <h3 style="margin-top:16px">Aperçu du tableau, classe de ${e(LEVEL_NAME[L])}</h3>
   <div class="tbl" style="margin-top:8px"><table class="t"><thead><tr>${H.map((h,i)=>`<th>${e(i>=2&&i<8?h.slice(0,4)+'.':h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((x,i)=>`<td class="${i>=2&&i<8?'c':''}">${e(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
   <div class="toolbar" style="margin-top:16px"><button class="btn danger" data-act="arm" data-next="level">Vider la classe de ${e(LEVEL_NAME[L])}</button>${proposalInfo(L)?`<button class="btn danger" data-act="arm" data-next="proposal">Repartir de la proposition par défaut de ${e(LEVEL_NAME[L])}</button>`:''}<button class="btn danger" data-act="arm" data-next="all">Tout effacer (classes et packs)</button></div>`;
}

/* ============ Actions ============ */
async function saveFile(name,data,mime,label){
  if(DL){
    try{await DL.save({filename:name,data});say(label+' prêt.');}
    catch(x){say(x&&x.code==='declined'?'Téléchargement annulé.':'Le téléchargement a échoué. Utilisez « Copier » à la place.');}
    return;
  }
  try{const b=new Blob([data],{type:mime}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);say(label+' téléchargé.');}
  catch(x){say('Le téléchargement n’est pas possible ici. Utilisez « Copier ».');}
}
async function copyText(t,label){
  try{await navigator.clipboard.writeText(t);say(label+' copié dans le presse-papiers.');}
  catch(x){const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;left:-9999px';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy');}catch(y){}ta.remove();say(ok?label+' copié.':'La copie a été refusée par le navigateur. Utilisez le téléchargement.');}
}
function move(id,d){const a=V().seqs,i=a.findIndex(s=>s.id===id),j=i+d;if(i<0||j<0||j>=a.length)return;const [x]=a.splice(i,1);a.splice(j,0,x);}
function addPack(o){
  if(!o||o.schema!==SCHEMA){say('Ce fichier n’est pas un pack de référentiel de cet outil (champ schema attendu : '+SCHEMA+').');return false;}
  const c=cleanPack(o);c.id=uid('p');S.packs.push(c);editPack=c.id;render();say('Pack « '+c.nom+' » ajouté. Choisissez-le comme source ci-dessus.');return true;
}
function setTheme(L,id,on){const v=lv(L);const s=cur();if(!s)return;if(on){const i=themeInfo(L,id);v.cache[id]={nom:i.nom,dom:i.dom};}}
const A={
 tab:t=>{tab=t.dataset.v;render();},
 'grp-add':()=>{const g=V().grp.groups;g.push({id:uid('g'),nom:'Nouveau regroupement',col:GPAL[g.length%GPAL.length],items:[]});render();},
 'grp-themes':()=>{V().grp.vide=false;const m=new Map();autosOf(S.niveau).forEach(a=>{const k=a.theme||DOMSHORT[a.dom];if(!m.has(k))m.set(k,[]);m.get(k).push(a.id);});V().grp.groups=[...m].map(([nom,items],i)=>({id:uid('g'),nom,col:GPAL[i%GPAL.length],items}));render();say('Un regroupement par thème a été créé : renommez, fusionnez ou déplacez à votre guise.');},
 'grp-pack':()=>{V().grp.groups=packGroups(S.niveau);V().grp.vide=false;render();say('Regroupements du pack rechargés.');},
 'grp-up':t=>{const a=V().grp.groups,i=a.findIndex(g=>g.id===t.dataset.gid);if(i>0){[a[i-1],a[i]]=[a[i],a[i-1]];render();}},
 'grp-down':t=>{const a=V().grp.groups,i=a.findIndex(g=>g.id===t.dataset.gid);if(i>=0&&i<a.length-1){[a[i+1],a[i]]=[a[i],a[i+1]];render();}},
 'grp-del':t=>{const v=V();v.grp.groups=v.grp.groups.filter(g=>g.id!==t.dataset.gid);if(!v.grp.groups.length)v.grp.vide=true;render();},
 'grp-svg':t=>{const parts=sankeyParts(S.niveau),i=+t.dataset.i,gs=parts[i];if(!gs)return;const titre='Automatismes de '+LEVEL_NAME[S.niveau]+(parts.length>1?' — partie '+(i+1)+' sur '+parts.length:'');saveFile('regroupements-'+S.niveau+(parts.length>1?'-partie'+(i+1):'')+'.svg','<?xml version="1.0" encoding="UTF-8"?>\n'+sankeySVG(gs,titre),'image/svg+xml','Diagramme');},
 sel:t=>{sel=t.dataset.v;render();},
 'add-seq':()=>{const s=mkSeq({});V().seqs.push(s);sel=s.id;render();say('Séquence ajoutée à la fin. Faites-la glisser à sa place.');},
 'add-theme':t=>{const th=themeInfo(S.niveau,t.dataset.v);V().cache[th.id]={nom:th.nom,dom:th.dom};const s=mkSeq({titre:th.nom,themes:[th.id],dom:th.dom,weeks:2});V().seqs.push(s);sel=s.id;render();say('Séquence créée à la fin de la liste.');},
 'del-seq':()=>{const s=cur();if(!s)return;const v=V();v.seqs=v.seqs.filter(q=>q.id!==s.id);v.seqs.forEach(q=>{q.prereq=q.prereq.filter(x=>x!==s.id);if(q.reprise===s.id)q.reprise=null;});v.auto.forEach(a=>{if(a.seq===s.id)a.seq=null;});sel=null;render();say('Séquence supprimée.');},
 up:t=>{move(t.dataset.v,-1);render();},down:t=>{move(t.dataset.v,1);render();},
 'wk+':()=>{const s=cur();if(s&&s.weeks<30){s.weeks++;render();}},
 'wk-':()=>{const s=cur();if(s&&s.weeks>1){s.weeks--;render();}},
 'tgl-comp':t=>{const s=cur(),x=t.dataset.v;s.comp=s.comp.includes(x)?s.comp.filter(y=>y!==x):[...s.comp,x];render();},
 'tgl-theme':t=>{
   const s=cur(),L=S.niveau,x=t.dataset.v;
   if(s.themes.includes(x)){s.themes=s.themes.filter(y=>y!==x);const info=themeInfo(L,x);s.objs=s.objs.filter(k=>!info.objectifs.some(o=>o.id===k));}
   else{s.themes.push(x);const i=themeInfo(L,x);V().cache[x]={nom:i.nom,dom:i.dom};}
   if(s.themes.length)s.dom=themeInfo(L,s.themes[0]).dom;
   if(s.themes.length===1&&s.titre==='Nouvelle séquence')s.titre=themeInfo(L,s.themes[0]).nom;
   render();},
 'tgl-obj':t=>{const s=cur(),x=t.dataset.v;s.objs=s.objs.includes(x)?s.objs.filter(y=>y!==x):[...s.objs,x];save();},
 'tgl-pre':t=>{const s=cur(),x=t.dataset.v;s.prereq=s.prereq.includes(x)?s.prereq.filter(y=>y!==x):[...s.prereq,x];render();},
 'add-demo':t=>{const s=cur(),d=demosOf(S.niveau).find(x=>x.id===t.dataset.v);if(!d)return;if(!s.props.includes(d.texte))s.props=(s.props?s.props.replace(/\s+$/,'')+'\n':'')+d.texte;render();},
 reprise:()=>{const s=cur();if(!s)return;const c=mkSeq({titre:s.titre+' (reprise)',themes:[...s.themes],dom:s.dom,weeks:1,comp:[...s.comp],prereq:[s.id],reprise:s.id,evalType:'Quiz / test court'});V().seqs.push(c);sel=c.id;render();say('Reprise ajoutée à la fin. Faites-la glisser plus loin dans l’année.');},
 dup:()=>{const s=cur();if(!s)return;const c=JSON.parse(JSON.stringify(s));c.id=uid('s');c.titre+=' (copie)';V().seqs.splice(V().seqs.indexOf(s)+1,0,c);sel=c.id;render();},
 'fil-add':()=>{const v=V();v.fils.push({id:uid('f'),nom:'Nouveau fil rouge',desc:'',color:FILCOL[v.fils.length%FILCOL.length],themes:[],weeks:[]});render();},
 'fil-del':t=>{const v=V();v.fils=v.fils.filter(f=>f.id!==t.dataset.id);render();},
 'fil-col':t=>{V().fils.find(f=>f.id===t.dataset.id).color=t.dataset.v;render();},
 'fil-cell':t=>{const f=V().fils.find(x=>x.id===t.dataset.id),w=+t.dataset.w;f.weeks=f.weeks.includes(w)?f.weeks.filter(x=>x!==w):[...f.weeks,w].sort((a,b)=>a-b);render();},
 'fil-every':t=>{const f=V().fils.find(x=>x.id===t.dataset.id),box=t.closest('[data-fil]');const k=Math.max(1,+box.querySelector('[data-ev]').value||3),st=Math.max(1,+box.querySelector('[data-st]').value||1);f.weeks=every(k,st,Nw());render();},
 'fil-th-rm':t=>{const f=V().fils.find(x=>x.id===t.dataset.id);f.themes=f.themes.filter(x=>x!==t.dataset.v);render();},
 'auto-add':()=>{const id=$('bankSel').value;if(!id)return;const b=autosOf(S.niveau).find(x=>x.id===id);if(!b)return;const v=V(),a={id:uid('a'),label:b.label,dom:b.dom,theme:b.theme||'',seq:null,intro:1,cells:{}};v.auto.push(a);planOneOn(v,a);render();},
 'auto-add-set':()=>{
   const val=$('setSel').value;if(!val)return;const L=S.niveau,v=V(),bank=autosOf(L);let items=[];
   if(val.startsWith('g:')){const g=groupsOf(L).find(x=>x.id===val.slice(2));items=g?g.automatismes.map(id=>bank.find(b=>b.id===id)).filter(Boolean):[];}
   else{const k=val.slice(2);items=bank.filter(b=>b.dom+'|'+(b.theme||'')===k);}
   const used=new Set(v.auto.map(a=>a.label));let n=0;
   items.forEach(b=>{if(used.has(b.label))return;const a={id:uid('a'),label:b.label,dom:b.dom,theme:b.theme||'',seq:null,intro:1,cells:{}};v.auto.push(a);planOneOn(v,a);n++;});
   render();say(n?n+' automatisme'+(n>1?'s':'')+' ajouté'+(n>1?'s':'')+'.':'Tout est déjà dans la grille.');},
 'auto-add-custom':()=>{const l=$('customLab').value.trim();if(!l)return;const v=V(),a={id:uid('a'),label:l,dom:$('customDom').value,theme:'',seq:null,intro:1,cells:{}};v.auto.push(a);planOneOn(v,a);render();},
 'auto-up':t=>{moveAuto(t.dataset.id,-1);},
 'auto-down':t=>{moveAuto(t.dataset.id,1);},
 'auto-del':t=>{const v=V();v.auto=v.auto.filter(a=>a.id!==t.dataset.id);render();},
 'auto-plan':t=>{planOneOn(V(),V().auto.find(a=>a.id===t.dataset.id));render();say('Automatisme replanifié.');},
 'auto-planall':()=>{planAllOn(V());render();say('Tous les automatismes sont replanifiés selon RETA.');},
 'auto-cell':t=>{const a=V().auto.find(x=>x.id===t.dataset.id),w=+t.dataset.w,o=['','D','R','T'];const nx=o[(o.indexOf(a.cells[w]||'')+1)%4];if(nx)a.cells[w]=nx;else delete a.cells[w];render();},
 /* ressources */
 'pk-dup':t=>{
   const L=S.niveau,v=V(),type=t.dataset.t,p=packFor(L,type);
   if(p&&!p.officiel){editPack=p.id;render();return;}
   const c=cleanPack(p?JSON.parse(JSON.stringify(p)):{niveau:L});
   c.id=uid('p');c.nom=LEVEL_NAME[L]+' : ma version';c.niveau=L;c.statut='personnel';c.note=p?'Copie de « '+p.nom+' »'+(p.statut?' ('+p.statut+')':'')+'.':'';
   S.packs.push(c);v.src[type]=c.id;editPack=c.id;render();say('Copie créée et choisie comme source. Modifiez-la ci-dessous.');},
 'pk-new':()=>{const c=cleanPack({nom:'Mon pack '+LEVEL_NAME[S.niveau],niveau:S.niveau,statut:'personnel'});S.packs.push(c);editPack=c.id;render();},
 'pk-edit':t=>{editPack=t.dataset.id;render();},
 'pk-use':t=>{const v=V(),p=S.packs.find(x=>x.id===t.dataset.id);if(!p)return;const used=TYPES.filter(x=>countOf(p,x.id)>0);used.forEach(x=>v.src[x.id]=p.id);render();say(used.length?'Pack choisi pour : '+used.map(x=>x.titre.toLowerCase()).join(', ')+'.':'Ce pack est vide : ajoutez-y des contenus avant de l’utiliser.');},
 'pk-export':t=>{const p=S.packs.find(x=>x.id===t.dataset.id);if(p)saveFile('pack-'+slug(p.nom)+'.json',JSON.stringify(p,null,2),'application/json','Pack');},
 'pk-import':()=>$('importpack').click(),
 'pk-url':async()=>{const u=($('packUrl').value||'').trim();if(!/^https:\/\//i.test(u)){say('L’adresse doit commencer par https://.');return;}
   try{const r=await fetch(u,{credentials:'omit'});if(!r.ok)throw new Error();addPack(await r.json());}
   catch(x){say('Chargement impossible : l’adresse ne répond pas, ou le site n’autorise pas la lecture depuis cette page.');}},
 'pk-add':t=>{
   const p=S.packs.find(x=>x.id===t.dataset.pid),c=t.dataset.coll;if(!p)return;
   if(c==='themes')p.themes.push({id:uid('t'),dom:'nc',nom:'Nouveau thème',objectifs:[]});
   if(c==='automatismes')p.automatismes.push({id:uid('a'),dom:'nc',theme:'',label:'Nouvel automatisme',verifie:true});
   if(c==='groupes')p.groupes.push({id:uid('g'),nom:'Nouveau regroupement',automatismes:[]});
   if(c==='demonstrations')p.demonstrations.push({id:uid('d'),theme:'',texte:'Nouvelle démonstration'});
   render();},
 'pk-del':t=>{const p=S.packs.find(x=>x.id===t.dataset.pid),c=t.dataset.coll;if(!p)return;p[c]=p[c].filter(x=>x.id!==t.dataset.iid);if(c==='automatismes')p.groupes.forEach(g=>g.automatismes=g.automatismes.filter(i=>i!==t.dataset.iid));render();},
 'pk-grp-tgl':t=>{const p=S.packs.find(x=>x.id===t.dataset.pid),g=p&&p.groupes.find(x=>x.id===t.dataset.iid);if(!g)return;const x=t.dataset.v;g.automatismes=g.automatismes.includes(x)?g.automatismes.filter(y=>y!==x):[...g.automatismes,x];render();},
 /* export */
 'exp-html':()=>saveFile('progression-'+slug(S.titre)+'.html',standaloneHTML(),'text/html','Page autonome'),
 'exp-csv':()=>saveFile('progression-'+S.niveau+'.csv',toCSV(),'text/csv','Tableau'),
 'exp-tsv':()=>copyText(toTSV(),'Tableau'),
 'exp-json':()=>saveFile('progression-sauvegarde.json',JSON.stringify(S,null,1),'application/json','Sauvegarde'),
 'exp-json-copy':()=>copyText(JSON.stringify(S),'Sauvegarde'),
 'exp-import':()=>$('importfile').click(),
 blank:()=>{const o=V();S.levels[S.niveau]=Object.assign(newLevel(),{weeks:o.weeks,src:o.src,origine:'vierge'});sel=null;tab='seq';render();say('Page vierge. Ajoutez votre première séquence.');},
 'banner-ok':()=>{V().origine='perso';render();},
 'start-blank':()=>{V().origine='vierge';render();},
 'start-prop':()=>{if(applyProposition(S.niveau)){sel=null;render();say('Proposition chargée. Elle est entièrement modifiable.');}else say('Aucune proposition possible : aucun thème n’est chargé pour cette classe.');},
 arm:t=>{
   if(t.classList.contains('armed')){
     const n=t.dataset.next;
     if(n==='level'){A.blank();say('Classe vidée.');return;}
     else if(n==='all'){const nv=S.niveau;S=emptyState();S.niveau=nv;sel=null;editPack=null;say('Tout est effacé.');}
     else if(n==='proposal'){if(applyProposition(S.niveau)){sel=null;tab='seq';say('Proposition par défaut rechargée.');}}
     else if(n==='grp-clear'){V().grp.groups=[];V().grp.vide=true;say('Les automatismes sont remis en vrac.');}
     else if(n==='pk-del'){const id=t.dataset.id;S.packs=S.packs.filter(p=>p.id!==id);LEVELS.forEach(L=>{if(S.levels[L])TYPES.forEach(x=>{if(S.levels[L].src[x.id]===id)S.levels[L].src[x.id]='officiel';});});if(editPack===id)editPack=null;say('Pack supprimé.');}
     render();
   }else{t.classList.add('armed');t.textContent='Confirmer';setTimeout(()=>{if(t.isConnected)render();},4000);}
 }
};
document.addEventListener('click',ev=>{const t=ev.target.closest('[data-act]');if(!t||t.tagName==='INPUT')return;const f=A[t.dataset.act];if(f)f(t);});
function readFile(file,cb){const r=new FileReader();r.onload=()=>{try{cb(JSON.parse(r.result));}catch(x){say('Ce fichier n’est pas un JSON valide.');}};r.readAsText(file);}
document.addEventListener('change',ev=>{
  const t=ev.target;
  if(t.dataset.act==='tgl-obj'){A['tgl-obj'](t);return;}
  if(t.dataset.filtheme){if(t.value){const f=V().fils.find(x=>x.id===t.dataset.filtheme);f.themes=f.themes||[];if(!f.themes.includes(t.value)){f.themes.push(t.value);const i=themeInfo(S.niveau,t.value);V().cache[t.value]={nom:i.nom,dom:i.dom};}render();}return;}
  if(t.id==='importfile'){const file=t.files&&t.files[0];if(!file)return;readFile(file,o=>{const st=migrate(o);if(!st){say('Ce fichier n’est pas une sauvegarde de cet outil.');return;}S=st;EMBED=false;sel=null;tab='seq';render();say('Sauvegarde ouverte.');});t.value='';return;}
  if(t.id==='importpack'){const file=t.files&&t.files[0];if(!file)return;readFile(file,o=>addPack(o));t.value='';return;}
  if(t.dataset.in==='niveau'){S.niveau=LEVELS.includes(t.value)?t.value:'5e';sel=null;render();return;}
  if(t.dataset.in==='grpmv'){if(t.value){moveChip(t.dataset.id,t.value==='__free'?'':t.value);render();}return;}
  if(t.dataset.in==='scope'){S.scope=t.value;render();return;}
  if(t.dataset.in==='src'){V().src[t.dataset.t]=t.value;render();return;}
  if(t.dataset.re==='plan'){const a=V().auto.find(x=>x.id===t.dataset.id);a.seq=t.value||null;planOneOn(V(),a);render();return;}
  if(t.dataset.re)render();
});
document.addEventListener('input',ev=>{
  const t=ev.target,kind=t.dataset.in,k=t.dataset.k;if(!kind)return;
  const P=()=>S.packs.find(p=>p.id===t.dataset.pid);
  if(kind==='grpf'){const g=V().grp.groups.find(x=>x.id===t.dataset.gid);if(g&&k){g[k]=k==='col'&&!/^#[0-9a-f]{6}$/i.test(t.value)?g.col:t.value;if(k==='col'){const b=t.closest('.gbox');if(b)b.style.setProperty('--gc',g.col);}save();refreshSankey();}return;}
  if(kind==='weeks'){const n=parseInt(t.value,10);if(n>=10&&n<=40){V().weeks=n;save();}return;}
  if(kind==='meta'){S.titre=t.value;save();return;}
  if(kind==='packf'){const p=P();if(p&&k){p[k]=t.value;save();}return;}
  if(kind==='packit'){const p=P(),it=p&&p[t.dataset.coll].find(x=>x.id===t.dataset.iid);if(it&&k){it[k]=t.value;save();}return;}
  if(kind==='packobj'){const p=P(),th=p&&p.themes.find(x=>x.id===t.dataset.iid);if(th){const lines=t.value.split('\n').map(x=>x.trim()).filter(Boolean);th.objectifs=lines.map((x,i)=>th.objectifs[i]?{id:th.objectifs[i].id,texte:x}:{id:uid('o'),texte:x});save();}return;}
  if(!k)return;
  const o=kind==='seq'?cur():kind==='fil'?V().fils.find(f=>f.id===t.dataset.id):kind==='auto'?V().auto.find(a=>a.id===t.dataset.id):null;
  if(!o||(kind==='auto'&&k==='seq'))return;
  o[k]=t.value;
  if(kind==='seq'&&k==='titre'){const c=document.querySelector(`[data-seqcard][data-id="${o.id}"] .ct`);if(c)c.textContent=(V().seqs.indexOf(o)+1)+'. '+o.titre;}
  save();
});

/* ============ Regroupements d'automatismes + diagramme de Sankey ============ */
function grpData(L){
  const bank=autosOf(L),by=new Map(bank.map(a=>[a.id,a])),seen=new Set();
  const groups=lv(L).grp.groups.map(g=>({id:g.id,nom:g.nom,col:g.col,items:g.items.filter(i=>by.has(i)&&!seen.has(i)&&seen.add(i)).map(i=>by.get(i))}));
  return {groups,free:bank.filter(a=>!seen.has(a.id))};
}
function wrapTxt(t,n,max){
  const w=String(t).split(/\s+/),l=[];let c='';
  w.forEach(x=>{if((c+' '+x).trim().length>n&&c){l.push(c);c=x;}else c=(c+' '+x).trim();});
  if(c)l.push(c);
  if(l.length>max){const k=l.slice(0,max);k[max-1]=k[max-1].replace(/[\s,;:.]+$/,'').slice(0,n-1)+'…';return k;}
  return l;
}
function sankeyParts(L){
  const d=grpData(L),gs=d.groups.filter(g=>g.items.length);
  if(d.free.length)gs.push({id:'',nom:'Non classés',col:'#BAB0AC',items:d.free});
  const n=gs.reduce((a,g)=>a+g.items.length,0),k=Math.max(1,Math.ceil(n/22)),target=n/k,parts=[];
  let cur=[],c=0;
  gs.forEach(g=>{if(cur.length&&c+g.items.length>target*1.15&&parts.length<k-1){parts.push(cur);cur=[];c=0;}cur.push(g);c+=g.items.length;});
  if(cur.length)parts.push(cur);
  return parts;
}
function sankeySVG(groups,titre){
  const W=1600,H=1131,LN=620,RN=1130,TH=22,top=100,avail=H-top-50,FONT="font-family=\"Marianne, 'Segoe UI', Arial, sans-serif\"";
  const items=[];groups.forEach(g=>g.items.forEach(it=>items.push({it,g})));
  const n=items.length,G=groups.length;if(!n)return '';
  const slot=Math.min(58,avail/n),t=Math.min(36,slot*0.72),pad=18;
  const lh=n*slot,lstart=top+(avail-lh)/2,rh=n*t+(G-1)*pad,rstart=top+(avail-rh)/2;
  let out=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ${FONT} role="img" aria-label="${e(titre)}"><rect width="${W}" height="${H}" fill="#ffffff"/><text x="30" y="52" font-size="26" font-weight="700" fill="#111">${e(titre)}</text>`;
  let links='',nodes='',labs='',li=0,ry=rstart;
  groups.forEach(g=>{
    const gy=ry;let k=0;
    g.items.forEach(it=>{
      const y0=lstart+li*slot+(slot-t)/2,y1=gy+k*t,x0=LN+TH,x1=RN,xm=(x0+x1)/2;
      links+=`<path d="M${x0},${y0.toFixed(1)}C${xm},${y0.toFixed(1)} ${xm},${y1.toFixed(1)} ${x1},${y1.toFixed(1)}L${x1},${(y1+t).toFixed(1)}C${xm},${(y1+t).toFixed(1)} ${xm},${(y0+t).toFixed(1)} ${x0},${(y0+t).toFixed(1)}Z" fill="${g.col}" fill-opacity="0.45"><title>${e(it.label)} → ${e(g.nom)}</title></path>`;
      nodes+=`<rect x="${LN}" y="${y0.toFixed(1)}" width="${TH}" height="${t.toFixed(1)}" fill="${g.col}"/>`;
      const ls=wrapTxt(it.label,66,2),fs=ls.length>1?14:15,ly=y0+t/2-(ls.length-1)*fs*0.6+fs*0.35;
      labs+=`<text x="${LN-10}" y="${ly.toFixed(1)}" text-anchor="end" font-size="${fs}" fill="#111">${ls.map((x,j)=>`<tspan x="${LN-10}" dy="${j?fs*1.2:0}">${e(x)}</tspan>`).join('')}<title>${e(it.label)}</title></text>`;
      k++;li++;
    });
    const hh=g.items.length*t;
    nodes+=`<rect x="${RN}" y="${gy.toFixed(1)}" width="${TH}" height="${hh.toFixed(1)}" fill="${g.col}"/>`;
    const gl=wrapTxt(g.nom||'Sans nom',36,3),gfs=19,gy0=gy+hh/2-(gl.length-1)*gfs*0.6+gfs*0.35;
    labs+=`<text x="${RN+TH+12}" y="${gy0.toFixed(1)}" font-size="${gfs}" font-weight="700" fill="#111">${gl.map((x,j)=>`<tspan x="${RN+TH+12}" dy="${j?gfs*1.2:0}">${e(x)}</tspan>`).join('')}</text>`;
    ry+=hh+pad;
  });
  return out+links+nodes+labs+'</svg>';
}
function sankeyHTML(L){
  const parts=sankeyParts(L);
  if(!parts.length)return '<p class="mute">Aucun automatisme dans le pack choisi pour cette classe.</p>';
  const base='Automatismes de '+LEVEL_NAME[L];
  return parts.map((gs,i)=>{
    const titre=base+(parts.length>1?' — partie '+(i+1)+' sur '+parts.length:'');
    return `<figure class="sk"><div class="skbar"><b>${e(titre)}</b><button class="btn sm" data-act="grp-svg" data-i="${i}">Télécharger en SVG</button></div>${sankeySVG(gs,titre)}</figure>`;
  }).join('');
}
function refreshSankey(){const b=$('sankeyBox');if(b)b.innerHTML=sankeyHTML(S.niveau);}
function packGroups(L){return groupsOf(L).map((g,i)=>({id:uid('g'),nom:g.nom,col:GPAL[i%GPAL.length],items:g.automatismes.slice()}));}
function rGrp(){
  const L=S.niveau,v0=V();
  if(!v0.grp.groups.length&&!v0.grp.vide&&groupsOf(L).length&&autosOf(L).length)v0.grp.groups=packGroups(L);
  const d=grpData(L),bank=autosOf(L),pg=groupsOf(L),ng=d.groups.length;
  if(!bank.length)return `<div class="srccard"><h3>Regroupements d’automatismes</h3><p class="mute">Aucun automatisme n’est disponible pour la classe de ${e(LEVEL_NAME[L])}. Choisissez un pack dans l’onglet Ressources ou ajoutez-en dans un pack personnel.</p></div>`;
  const chip=a=>`<div class="gchip" draggable="true" data-chip="${e(a.id)}" style="--c:var(--d-${a.dom})"><i class="dotc" style="--c:var(--d-${a.dom})"></i><span class="gl" title="${e(a.label)}">${e(a.label)}</span><select class="mv" data-in="grpmv" data-id="${e(a.id)}" aria-label="Déplacer vers un regroupement"><option value="">↪</option>${d.groups.map(g=>`<option value="${e(g.id)}">${e(g.nom||'Sans nom')}</option>`).join('')}<option value="__free">Non classés</option></select></div>`;
  const box=(g,i)=>`<section class="gbox" data-gdrop="${e(g.id)}" style="--gc:${g.col}"><header><input type="color" data-in="grpf" data-gid="${e(g.id)}" data-k="col" value="${g.col}" aria-label="Couleur"><input type="text" class="gn" data-in="grpf" data-gid="${e(g.id)}" data-k="nom" value="${e(g.nom)}" placeholder="Nom du regroupement" aria-label="Nom du regroupement"><span class="small mute">${g.items.length}</span><button class="x" data-act="grp-up" data-gid="${e(g.id)}" title="Monter" aria-label="Monter">↑</button><button class="x" data-act="grp-down" data-gid="${e(g.id)}" title="Descendre" aria-label="Descendre">↓</button><button class="x" data-act="grp-del" data-gid="${e(g.id)}" title="Supprimer (les automatismes repassent en non classés)" aria-label="Supprimer">×</button></header><div class="gbody">${g.items.map(chip).join('')||'<p class="small mute gempty">Déposez des automatismes ici</p>'}</div></section>`;
  return `<div class="srccard"><h3>Regroupements d’automatismes</h3>
   <p class="small mute" style="max-width:80ch">Rassemblez les automatismes de la classe de ${e(LEVEL_NAME[L])} en familles, comme vous voulez les travailler. Glissez un automatisme d’un regroupement à l’autre, ou utilisez le bouton ↪ de chaque ligne. Le diagramme en dessous se met à jour et se télécharge en SVG, prêt à insérer dans un document.</p>
   <div class="toolbar" style="margin:8px 0 14px"><button class="btn pri" data-act="grp-add">+ Regroupement</button><button class="btn" data-act="grp-themes">Un regroupement par thème du programme</button>${pg.length?`<button class="btn" data-act="grp-pack">Revenir aux regroupements proposés (${pg.length})</button>`:''}${ng?`<button class="btn danger" data-act="arm" data-next="grp-clear">Tout remettre en vrac</button>`:''}</div>
   <div class="gboard">${d.groups.map(box).join('')}<section class="gbox gfree" data-gdrop="" style="--gc:#BAB0AC"><header><b>Non classés</b><span class="small mute">${d.free.length}</span></header><div class="gbody">${d.free.map(chip).join('')||'<p class="small mute gempty">Tout est classé.</p>'}</div></section></div></div>
   <div id="sankeyBox" class="sankeybox">${sankeyHTML(L)}</div>`;
}
let dragChip=null;
function moveChip(id,gid,beforeId){
  const gs=V().grp.groups;gs.forEach(g=>{g.items=g.items.filter(x=>x!==id);});
  if(gid){const g=gs.find(x=>x.id===gid);if(g){const i=beforeId?g.items.indexOf(beforeId):-1;if(i>=0)g.items.splice(i,0,id);else g.items.push(id);}}
}
document.addEventListener('dragstart',ev=>{const c=ev.target.closest&&ev.target.closest('[data-chip]');if(!c)return;dragChip=c.dataset.chip;ev.dataTransfer.effectAllowed='move';try{ev.dataTransfer.setData('text/plain',dragChip);}catch(x){}c.classList.add('arow-drag');});
document.addEventListener('dragover',ev=>{if(!dragChip)return;const b=ev.target.closest('[data-gdrop]');if(!b)return;ev.preventDefault();document.querySelectorAll('.gover').forEach(x=>x.classList.remove('gover'));b.classList.add('gover');});
document.addEventListener('drop',ev=>{if(!dragChip)return;const b=ev.target.closest('[data-gdrop]');if(!b)return;ev.preventDefault();const c=ev.target.closest('[data-chip]');moveChip(dragChip,b.dataset.gdrop,c&&c.dataset.chip!==dragChip?c.dataset.chip:null);dragChip=null;render();});
document.addEventListener('dragend',()=>{dragChip=null;document.querySelectorAll('.gover,.arow-drag').forEach(x=>x.classList.remove('gover','arow-drag'));});

/* Glisser-déposer des séquences */
function moveAuto(id,d){const a=V().auto,i=a.findIndex(x=>x.id===id),j=i+d;if(i<0||j<0||j>=a.length)return;const [x]=a.splice(i,1);a.splice(j,0,x);render();}
let dragId=null,dragAuto=null;
function markAuto(id,cls){document.querySelectorAll('[data-arow="'+id+'"]').forEach(x=>x.classList.add(cls));}
function clearAuto(){document.querySelectorAll('.arow-before,.arow-after,.arow-drag').forEach(x=>x.classList.remove('arow-before','arow-after','arow-drag'));}
document.addEventListener('dragstart',ev=>{const g=ev.target.closest&&ev.target.closest('[data-autograb]');if(!g)return;dragAuto=g.dataset.id;ev.dataTransfer.effectAllowed='move';try{ev.dataTransfer.setData('text/plain',dragAuto);}catch(x){}markAuto(dragAuto,'arow-drag');});
document.addEventListener('dragover',ev=>{if(!dragAuto)return;const el=ev.target.closest('[data-arow]');if(!el)return;ev.preventDefault();clearAuto();markAuto(dragAuto,'arow-drag');const id=el.dataset.arow;if(id===dragAuto)return;const r=el.getBoundingClientRect();markAuto(id,ev.clientY>r.top+r.height/2?'arow-after':'arow-before');});
document.addEventListener('drop',ev=>{if(!dragAuto)return;const el=ev.target.closest('[data-arow]');if(!el)return;ev.preventDefault();const tid=el.dataset.arow,r=el.getBoundingClientRect(),after=ev.clientY>r.top+r.height/2,a=V().auto;if(tid!==dragAuto){const i=a.findIndex(x=>x.id===dragAuto);const [x]=a.splice(i,1);let j=a.findIndex(y=>y.id===tid);if(after)j++;a.splice(j,0,x);}dragAuto=null;clearAuto();render();});
document.addEventListener('dragend',()=>{dragAuto=null;clearAuto();});
function clearMarks(){document.querySelectorAll('.drop-before,.drop-after,.dragging').forEach(x=>x.classList.remove('drop-before','drop-after','dragging'));}
document.addEventListener('dragstart',ev=>{const li=ev.target.closest&&ev.target.closest('[data-seqcard]');if(!li)return;dragId=li.dataset.id;ev.dataTransfer.effectAllowed='move';try{ev.dataTransfer.setData('text/plain',dragId);}catch(x){}li.classList.add('dragging');});
document.addEventListener('dragover',ev=>{if(!dragId)return;const li=ev.target.closest('[data-seqcard]');if(!li)return;ev.preventDefault();document.querySelectorAll('.drop-before,.drop-after').forEach(x=>x.classList.remove('drop-before','drop-after'));const r=li.getBoundingClientRect();li.classList.add(ev.clientY>r.top+r.height/2?'drop-after':'drop-before');});
document.addEventListener('drop',ev=>{
  if(!dragId)return;const li=ev.target.closest('[data-seqcard]');if(!li)return;ev.preventDefault();
  const r=li.getBoundingClientRect(),after=ev.clientY>r.top+r.height/2,tid=li.dataset.id,a=V().seqs;
  if(tid!==dragId){const i=a.findIndex(s=>s.id===dragId);const [x]=a.splice(i,1);let j=a.findIndex(s=>s.id===tid);if(after)j++;a.splice(j,0,x);sel=dragId;}
  dragId=null;clearMarks();render();
});
document.addEventListener('dragend',()=>{dragId=null;clearMarks();});

/* ============ Démarrage ============ */
S=loadSaved()||seedState();
render();
(async()=>{try{if(window.claude&&window.claude.use){DL=await window.claude.use('downloads');}}catch(x){DL=null;}})();
