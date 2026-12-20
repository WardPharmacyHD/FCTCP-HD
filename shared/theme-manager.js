/* CPRC-inspired shared theme engine — draft, no automatic mounting. */
(() => {
'use strict';
const key='hd.appearance.v1';
const palettes=[
['Classic Dark','#1c2b36','#1c2b36','#ffffff'],['Dark Header','#1c2b36','#ffffff','#1c2b36'],
['Slate','#3a3f51','#3a3f51','#ffffff'],['Slate Header','#3a3f51','#ffffff','#3a3f51'],
['Classic White','#1c2b36','#ffffff','#1c2b36'],['Ocean Light','#1199bb','#dce6e9','#1199bb'],
['Purple','#7266ba','#3a3f51','#ffffff'],['Purple Header','#7266ba','#3a3f51','#7266ba'],
['Cyan','#23b7e5','#1c2b36','#ffffff'],['Cyan Header','#23b7e5','#1c2b36','#23b7e5'],
['Green','#27c24c','#3a3f51','#ffffff'],['Green Header','#27c24c','#3a3f51','#27c24c'],
['Coral Red','#f4494d','#3a3f51','#ffffff'],['Red Header','#ef151b','#3a3f51','#ef151b']];
const defaults={theme:-1,dark:false};
function normalize(v){return {theme:Number.isInteger(v?.theme)&&v.theme>=-1&&v.theme<palettes.length?v.theme:-1,dark:v?.dark===true};}
function read(){try{return normalize(JSON.parse(localStorage.getItem(key)));}catch{return {...defaults};}}
let state=read();
const root=document.documentElement;
function lum(hex){const a=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2];}
function ink(hex){return lum(hex)>.179?'#000000':'#ffffff';}
function apply(){
 const enabled=state.theme!==-1; root.toggleAttribute('data-hd-theme',enabled);
 if(!enabled){root.removeAttribute('data-hd-dark');return;}
 const [,accent,nav,header]=palettes[state.theme];
 const vars={accent,nav,header,'on-accent':ink(accent),'on-nav':ink(nav),'on-header':ink(header)};
 for(const [k,v] of Object.entries(vars))root.style.setProperty('--hd-'+k,v);
 root.dataset.hdDark=String(state.dark);
}
function set(v){state=normalize(v);try{localStorage.setItem(key,JSON.stringify(state));}catch{}apply();refresh();}
let panel=null, trigger=null;
function refresh(){if(!panel)return;panel.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.choice)===state.theme)));panel.querySelector('input').checked=state.dark;panel.querySelector('input').disabled=state.theme===-1;}
function mount(button){if(panel)throw Error('Theme selector already mounted');trigger=button;panel=document.createElement('section');panel.className='hd-theme-panel';panel.hidden=true;panel.setAttribute('aria-label','Appearance settings');panel.id='hd-appearance-panel';button.setAttribute('aria-controls',panel.id);button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','Appearance settings');
 const heading=document.createElement('h2');heading.textContent='Appearance settings';panel.append(heading);
 const grid=document.createElement('div');grid.className='hd-theme-grid';
 palettes.forEach(([name,accent,nav,header],i)=>{const b=document.createElement('button');b.type='button';b.dataset.choice=i;b.className='hd-theme-choice';const preview=document.createElement('span');preview.className='hd-theme-preview';preview.style.setProperty('--preview-header',header);preview.style.setProperty('--preview-nav',nav);preview.style.setProperty('--preview-accent',accent);preview.setAttribute('aria-hidden','true');const label=document.createElement('span');label.textContent=name;b.append(preview,label);b.addEventListener('click',()=>set({...state,theme:i}));grid.append(b);});panel.append(grid);
 const label=document.createElement('label');const check=document.createElement('input');check.type='checkbox';check.addEventListener('change',()=>set({...state,dark:check.checked}));label.append(check,' Dark workspace');panel.append(label);
 const reset=document.createElement('button');reset.type='button';reset.textContent='Reset to original';reset.addEventListener('click',()=>set(defaults));panel.append(reset);document.body.append(panel);
 function close(){panel.hidden=true;button.setAttribute('aria-expanded','false');}
 button.addEventListener('click',()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)panel.querySelector('button').focus();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){close();button.focus();}});document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!button.contains(e.target))close();});refresh();apply();}
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){state=read();apply();refresh();}});
 window.HDTheme={apply,mount,get:()=>({...state}),set,reset:()=>set(defaults)};
})();
