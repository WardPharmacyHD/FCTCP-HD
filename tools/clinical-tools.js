(() => {
"use strict";
const groups=[["wcc","hb","plt","hct"],["CRP"],["urea","na","k","creat"],["TP","Alb","ALP","ALT"],["ca","mg","po4"],["AST","CK","LDH"],["CKMB"]];
const aliases={wbc:"wcc",hgb:"hb",platelets:"plt",platelet:"plt",creatinine:"creat",sodium:"na",potassium:"k",calcium:"ca",magnesium:"mg",phosphate:"po4",albumin:"Alb"};
const sample="wcc 5.9, hb 15, plt 200, hct 43.8\nurea 4.61, na 137, k 4.02, creat 97\nca 2.34, mg 0.85, po4 1.32\nAST 20, CK 237, LDH 213.2\nCKMB 18\nVBG: pH 7.355, hco3 28.9, lact 0.5, glu 4.9, k 3.9";
function format(raw, blanks){
 const values=new Map(), gas=[], warnings=[];
 let rest=raw.replace(/^[ \t]*(?:VBG|ABG)\s*:[^\r\n]*/gim,m=>{gas.push(m.trim());return "";});
 rest=rest.replace(/(?:^|[\s,;])(wcc|wbc|hb|hgb|plt|platelets?|hct|crp|urea|na|sodium|k|potassium|creat(?:inine)?|tp|alb|albumin|alp|alt|ca|calcium|mg|magnesium|po4|phosphate|ast|ckmb|ck|ldh)\s*[:=]?\s*([<>≤≥]?\s*[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?)(?=$|[\s,;])/gi,(m,k,v)=>{
 const key=aliases[k.toLowerCase()]||groups.flat().find(x=>x.toLowerCase()===k.toLowerCase());
 if(values.has(key)) warnings.push("Duplicate "+key+": "+values.get(key)+" / "+v+" — resolve in input.");
 else values.set(key,v.trim());return " ";
 });
 rest=rest.replace(/^\s*(PRE|POST)\s*$/gim,"").replace(/[\s,;]+/g," ").trim();
 if(rest)warnings.push("Unrecognised text: "+rest);
 return {output:raw.trim()?groups.map(g=>g.filter(k=>blanks||values.has(k)).map(k=>k+(values.has(k)?" "+values.get(k):"")).join("\n")).filter(Boolean).concat(gas).join("\n\n"):"",warnings};
}
const registry=[
 {name:"Lab Results Formatter",desc:"Rearrange EMR laboratory results",mount:mountLab},
 {name:"CrCl Calculator",desc:"Cockcroft–Gault • planned"},
 {name:"eGFR Calculator",desc:"CKD-EPI • planned"}
];
const root=document.getElementById("view-clinical-tools");if(!root)return;
const el=(tag,cls,txt)=>{const n=document.createElement(tag);n.className=cls;if(txt)n.textContent=txt;return n;};
const btn=(txt,fn)=>{const b=el("button","bg-slate-700 hover:bg-slate-600 rounded-lg px-3 py-2 text-sm text-slate-100",txt);b.type="button";b.onclick=fn;return b;};
const panel=el("div","space-y-4");
function home(){panel.replaceChildren();const grid=el("div","grid grid-cols-1 sm:grid-cols-3 gap-3");registry.forEach(t=>{const b=btn(t.name,()=>{panel.replaceChildren(btn("← All tools",home));t.mount(panel);});b.className="text-left bg-slate-900 border border-slate-700 rounded-xl p-4 text-emerald-300";b.append(el("p","text-xs text-slate-400 mt-2",t.desc));if(!t.mount){b.disabled=true;b.classList.add("opacity-50");}grid.append(b);});panel.append(grid);}
function mountLab(host){
 const input=el("textarea","w-full bg-slate-950 border border-slate-700 rounded-lg p-3 font-mono text-sm text-slate-100");input.rows=10;input.placeholder="Paste raw EMR results (one result set only)";
 const output=el("textarea",input.className);output.rows=22;output.readOnly=true;
 const warn=el("p","text-amber-300 text-xs whitespace-pre-wrap");
 const status=el("p","text-slate-400 text-xs");status.setAttribute("role","status");
 const check=el("input","mr-2");check.type="checkbox";check.checked=true;
 const label=el("label","text-sm text-slate-300");label.append(check,document.createTextNode("Include blank parameters"));
 const copy=btn("Copy results",async()=>{try{await navigator.clipboard.writeText(output.value);status.textContent="Copied. Verify against EMR before documenting.";}catch{output.select();status.textContent="Clipboard unavailable; press Ctrl+C or use device copy.";}});
 function refresh(){const r=format(input.value,check.checked);output.value=r.output;warn.textContent=r.warnings.join("\n");copy.disabled=!r.output||r.warnings.length>0;status.textContent=r.warnings.length?"Resolve warnings before copying.":"";}
 input.oninput=check.onchange=refresh;
 const controls=el("div","flex flex-wrap gap-2");controls.append(btn("Example",()=>{input.value=sample;refresh();}),btn("Clear",()=>{input.value="";refresh();}),label);
 const grid=el("div","grid grid-cols-1 lg:grid-cols-2 gap-4");const left=el("div","space-y-2"),right=el("div","space-y-2");left.append(el("h3","font-bold text-slate-200","PRE — Raw EMR results"),input);right.append(el("h3","font-bold text-slate-200","POST — Formatted results"),output,copy);grid.append(left,right);
 host.append(el("h2","text-lg font-bold text-emerald-300","Lab Results Formatter"),el("p","text-xs text-slate-400","Local processing only. Do not paste patient identifiers. Verify every value and unit against EMR."),controls,grid,warn,status);refresh();
}
root.append(el("h2","text-lg font-bold text-emerald-300","Clinical Tools"),el("p","text-sm text-slate-400","Ward Pharmacy utilities • no tool data saved"),panel);home();
window.addEventListener("pagehide",home);
document.addEventListener("click",e=>{const b=e.target.closest("button");if(b&&(/logout|log out|sign out/i.test(b.textContent)||/logout/i.test(b.id)))home();},true);
})();