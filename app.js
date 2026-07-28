const IDS=["people","hours","hourlyRate","boxes","kgPerBox","targetCost"];
const MARGIN=.005;
const DEFAULT_SCRIPT_URL="https://script.google.com/macros/s/AKfycbySe4OsIYbMhe210vPvphOR41QRdY0aJauRFtSvM410_oRYvASQbAeEqgeebkd_EJi_hw/exec";
const VARIETIES={
  "Limón":["Fino","Verna","Rodrejo","Fino verde","Eureka","Otra variedad"],
  "Naranja":["Salustiana","Navelina","Valencia Late","Powell","Navel","Navelate","Lane Late","Sanguinelli","Otra variedad"],
  "Uva":["Blanca","Roja","Otra variedad"],
  "Mandarina":["Nadorcott","Tango","Clemenvilla","Orri","Ortanique","Nova","Otra variedad"],
  "Clementina":["Clemenules","Oronules","Clemenrubí","Orogrande","Otra variedad"],
  "Pomelo":["Star Ruby","Otra variedad"],
  "Lima":[],
  "Granada":["Mollar","Acco","Wonderful","Valenciana","Otra variedad"]
};
const $=id=>document.getElementById(id);
const fields=Object.fromEntries(IDS.map(id=>[id,$(id)]));
let current=null;

function updateVarieties(selected=""){
  const species=$("species").value;
  const options=VARIETIES[species]||[];
  const noVariety=species==="Lima";
  $("variety").innerHTML="";
  const first=document.createElement("option");
  first.value=noVariety?"No aplica":"";
  first.textContent=noVariety?"No aplica":species?"Selecciona una variedad":"Selecciona primero la especie";
  $("variety").appendChild(first);
  options.forEach(name=>{
    const option=document.createElement("option");
    option.value=name;option.textContent=name;
    $("variety").appendChild(option);
  });
  $("variety").disabled=!species||noVariety;
  $("variety").value=noVariety?"No aplica":options.includes(selected)?selected:"";
}

const parse=value=>{
  let s=String(value??"").trim().replace(/\s/g,"");
  if(!s)return null;
  if(s.includes(",")&&s.includes(".")){
    s=s.lastIndexOf(",")>s.lastIndexOf(".")?s.replace(/\./g,"").replace(",","."):s.replace(/,/g,"");
  }else s=s.replace(",",".");
  const n=Number(s);
  return Number.isFinite(n)?n:NaN;
};
const fmt=(n,d=2)=>new Intl.NumberFormat("es-ES",{minimumFractionDigits:d,maximumFractionDigits:d}).format(n);
const money=(n,d=2)=>`${fmt(n,d)} €`;
const kg=(n)=>`${fmt(n,2)} kg`;
const costKg=(n)=>`${fmt(n,4)} €/kg`;

function calculate(){
  $("message").hidden=true;
  const v=Object.fromEntries(IDS.map(id=>[id,parse(fields[id].value)]));
  const invalid=IDS.filter(id=>Number.isNaN(v[id])||v[id]!==null&&v[id]<=0);
  const missing=IDS.filter(id=>v[id]===null);
  fields && IDS.forEach(id=>fields[id].closest(".field").classList.toggle("missing",v[id]===null));
  if(invalid.length){return resetResult("Usa solamente números mayores que cero.");}
  if(missing.length>1){return resetResult("Faltan demasiados datos. Deja solamente un valor por calcular.");}
  let solved=null, exact=null;
  if(missing.length===1){
    solved=missing[0];
    const p=v.people,h=v.hours,r=v.hourlyRate,b=v.boxes,k=v.kgPerBox,t=v.targetCost;
    const solutions={
      people:()=>t*b*k/(h*r),hours:()=>t*b*k/(p*r),hourlyRate:()=>t*b*k/(p*h),
      boxes:()=>p*h*r/(t*k),kgPerBox:()=>p*h*r/(t*b),targetCost:()=>p*h*r/(b*k)
    };
    exact=solutions[solved]();
    v[solved]=(solved==="people"||solved==="boxes")?Math.ceil(exact):exact;
  }
  const totalCost=v.people*v.hours*v.hourlyRate;
  const totalKg=v.boxes*v.kgPerBox;
  const realCost=totalCost/totalKg;
  const difference=realCost-v.targetCost;
  if(!Number.isFinite(realCost)||realCost<=0)return resetResult("No se puede calcular con estos datos.");

  const labels={people:"Personas recomendadas",hours:"Horas máximas",hourlyRate:"Coste máximo por hora",boxes:"Cajas mínimas",kgPerBox:"Peso necesario por caja",targetCost:"Coste real por kilo"};
  const values={people:`${v.people} personas`,hours:`${fmt(v.hours,2)} h`,hourlyRate:`${fmt(v.hourlyRate,2)} €/h`,boxes:`${v.boxes} cajas`,kgPerBox:`${fmt(v.kgPerBox,2)} kg`,targetCost:costKg(v.targetCost)};
  $("resultLabel").textContent=solved?labels[solved]:"Coste real por kilo";
  $("resultValue").textContent=solved?values[solved]:costKg(realCost);
  $("totalCost").textContent=money(totalCost);
  $("totalKg").textContent=kg(totalKg);
  $("difference").textContent=solved==="targetCost"?"—":`${difference>=0?"+":""}${fmt(difference,4)} €/kg`;

  let hint=solved?`Valor teórico: ${fmt(exact,2)}${solved==="people"?" personas":solved==="boxes"?" cajas":""}.`:"Cálculo realizado con todos los valores indicados.";
  if(solved==="people"||solved==="boxes")hint+=` Se ha redondeado hacia arriba para dar una recomendación realizable.`;
  $("resultHint").textContent=hint;
  const status=$("statusPill");
  status.className="status";
  if(solved==="targetCost"){status.textContent="Coste calculado";status.classList.add("good");}
  else if(difference<=MARGIN){status.textContent=difference<=0?"Por debajo del objetivo":"Dentro del margen";status.classList.add("good");}
  else{status.textContent="Supera el margen";status.classList.add("bad");}
  current={...v,farm:$("farm").value.trim(),manager:$("manager").value.trim(),date:$("date").value,totalCost,totalKg,realCost,difference,solvedField:solved||""};
  $("saveBtn").disabled=false;
}

function resetResult(error){
  current=null;$("saveBtn").disabled=true;$("resultLabel").textContent="Coste estimado";$("resultValue").textContent="—";
  $("totalCost").textContent=$("totalKg").textContent=$("difference").textContent="—";
  $("statusPill").className="status neutral";$("statusPill").textContent="Introduce los datos";
  $("resultHint").textContent="Completa todos los campos o deja solo uno vacío.";
  if(error){$("message").textContent=error;$("message").hidden=false;}
}
function saveDraft(){
  const draft={farm:$("farm").value,manager:$("manager").value,date:$("date").value,species:$("species").value,variety:$("variety").value,...Object.fromEntries(IDS.map(id=>[id,fields[id].value]))};
  localStorage.setItem("recoleccionDraft",JSON.stringify(draft));
}
function restore(){
  try{
    const d=JSON.parse(localStorage.getItem("recoleccionDraft")||"{}");
    ["farm","manager","date",...IDS].forEach(id=>{if(d[id]!==undefined)$(id).value=d[id];});
    if(d.species)$("species").value=d.species;
    updateVarieties(d.variety||"");
  }catch{}
  $("scriptUrl").value=localStorage.getItem("recoleccionScriptUrl")||DEFAULT_SCRIPT_URL;
  if(!$("date").value)$("date").value=new Date().toISOString().slice(0,10);
  calculate();updatePending();
}
const queue=()=>JSON.parse(localStorage.getItem("recoleccionQueue")||"[]");
const setQueue=q=>{localStorage.setItem("recoleccionQueue",JSON.stringify(q));updatePending();};
function updatePending(){$("pendingCount").textContent=queue().length;}
function payload(){
  return {...current,species:$("species").value,variety:$("variety").value,timestamp:new Date().toISOString(),margin:MARGIN,status:current.solvedField==="targetCost"?"calculado":current.difference<=MARGIN?"dentro del margen":"fuera del margen"};
}
async function transmit(item){
  const url=localStorage.getItem("recoleccionScriptUrl")||DEFAULT_SCRIPT_URL;
  if(!url)throw new Error("config");
  await fetch(url,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(item)});
}
async function saveJourney(){
  if(!current)return;
  if(!$("farm").value.trim()){
    toast("Escribe la finca antes de guardar.");
    $("farm").focus();
    return;
  }
  if(!$("manager").value.trim()){
    toast("Escribe el nombre del encargado antes de guardar.");
    $("manager").focus();
    return;
  }
  if(!$("species").value){
    toast("Selecciona la especie antes de guardar.");
    $("species").focus();
    return;
  }
  if(!$("variety").value){
    toast("Selecciona la variedad antes de guardar.");
    $("variety").focus();
    return;
  }
  const item=payload();
  try{await transmit(item);toast("Jornada enviada a Google Sheets.");}
  catch{setQueue([...queue(),item]);toast("Sin cobertura: jornada guardada como pendiente.");}
}
async function sync(){
  if(!navigator.onLine){toast("Todavía no hay conexión.");return;}
  const pending=queue();if(!pending.length){toast("No hay jornadas pendientes.");return;}
  const left=[];
  for(const item of pending){try{await transmit(item);}catch{left.push(item);}}
  setQueue(left);toast(left.length?`Quedan ${left.length} jornadas pendientes.`:"Todas las jornadas se han sincronizado.");
}
function toast(text){const el=$("toast");el.textContent=text;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),3600);}
function network(){const on=navigator.onLine;$("networkBadge").textContent=on?"En línea":"Sin cobertura";$("networkBadge").classList.toggle("offline",!on);if(on)sync();}
IDS.forEach(id=>fields[id].addEventListener("input",()=>{saveDraft();calculate();}));
["farm","manager","date"].forEach(id=>$(id).addEventListener("input",()=>{
  saveDraft();
  if(current){
    current.farm=$("farm").value.trim();
    current.manager=$("manager").value.trim();
    current.date=$("date").value;
  }
}));
$("species").addEventListener("change",()=>{updateVarieties();saveDraft();});
$("variety").addEventListener("change",saveDraft);
$("saveBtn").addEventListener("click",saveJourney);
$("syncBtn").addEventListener("click",sync);
$("clearBtn").addEventListener("click",()=>{IDS.forEach(id=>fields[id].value=id==="kgPerBox"?"18,5":"");$("farm").value="";$("manager").value="";$("species").value="";updateVarieties();saveDraft();calculate();});
$("saveSettings").addEventListener("click",()=>{const url=$("scriptUrl").value.trim();localStorage.setItem("recoleccionScriptUrl",url||DEFAULT_SCRIPT_URL);$("scriptUrl").value=url||DEFAULT_SCRIPT_URL;toast("Configuración guardada.");sync();});
addEventListener("online",network);addEventListener("offline",network);
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js"));
restore();network();
