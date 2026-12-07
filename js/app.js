const starterItems = [
{id:1,name:"Beaker",category:"Glassware",emoji:"🧪",quantity:12,unit:"pcs",status:"Available",description:"Glass beakers, assorted sizes"},
{id:2,name:"Test Tubes",category:"Glassware",emoji:"🧫",quantity:30,unit:"pcs",status:"Available",description:"Glass test tubes"},
{id:3,name:"Graduated Cylinder",category:"Glassware",emoji:"🥛",quantity:8,unit:"pcs",status:"Available",description:"Graduated measuring cylinders"},
{id:4,name:"Erlenmeyer Flask",category:"Glassware",emoji:"⚗️",quantity:6,unit:"pcs",status:"Damaged",description:"One item needs inspection"},
{id:5,name:"Microscope",category:"Laboratory Equipment",emoji:"🔬",quantity:4,unit:"pcs",status:"Available",description:"Student laboratory microscopes"},
{id:6,name:"Thermometer",category:"Laboratory Equipment",emoji:"🌡️",quantity:10,unit:"pcs",status:"Available",description:"Laboratory thermometers"},
{id:7,name:"Digital Weighing Scale",category:"Laboratory Equipment",emoji:"⚖️",quantity:2,unit:"pcs",status:"Available",description:"Digital laboratory balance"},
{id:8,name:"Magnifying Glass",category:"Laboratory Equipment",emoji:"🔎",quantity:8,unit:"pcs",status:"Missing",description:"One record marked missing"},
{id:9,name:"Safety Goggles",category:"Safety Supplies",emoji:"🥽",quantity:20,unit:"pcs",status:"Available",description:"Protective laboratory eyewear"},
{id:10,name:"Protective Gloves",category:"Safety Supplies",emoji:"🧤",quantity:15,unit:"pairs",status:"Available",description:"Disposable laboratory gloves"},
{id:11,name:"Laboratory Coat",category:"Safety Supplies",emoji:"🥼",quantity:8,unit:"pcs",status:"Available",description:"Protective lab coats"},
{id:12,name:"Wash Bottle",category:"Laboratory Supplies",emoji:"🧴",quantity:7,unit:"pcs",status:"Available",description:"Plastic wash bottles"},
{id:13,name:"Funnel",category:"Laboratory Supplies",emoji:"🔻",quantity:10,unit:"pcs",status:"Available",description:"Laboratory funnels"},
{id:14,name:"Filter Paper",category:"Laboratory Supplies",emoji:"🗒️",quantity:2,unit:"packs",status:"Expired",description:"Sample record marked expired"}
];

let items;
try { items = JSON.parse(localStorage.getItem("spccLabInventory")) || starterItems; }
catch (e) { items = starterItems; }
let editingId = null;
const categories = ["Glassware","Laboratory Equipment","Safety Supplies","Laboratory Supplies"];
const shelfIcons = {"Glassware":"🧪","Laboratory Equipment":"🔬","Safety Supplies":"🥽","Laboratory Supplies":"🧴"};
const $ = id => document.getElementById(id);
function save(){ localStorage.setItem("spccLabInventory", JSON.stringify(items)); }
function render(){
  const q=$("search").value.trim().toLowerCase(), cat=$("categoryFilter").value, st=$("statusFilter").value;
  $("total").textContent=items.length;
  ["Available","Damaged","Expired","Missing"].forEach(s=>$(s.toLowerCase()).textContent=items.filter(i=>i.status===s).length);
  const root=$("shelves"); root.innerHTML=""; let shown=0;
  categories.forEach((category,index)=>{
    if(cat!=="All" && cat!==category) return;
    const list=items.filter(i=>i.category===category && i.name.toLowerCase().includes(q) && (st==="All" || i.status===st));
    if(!list.length) return;
    shown+=list.length;
    const section=document.createElement("section"); section.className="shelf-section";
    section.innerHTML=`<div class="shelf-heading"><h3>${shelfIcons[category]} &nbsp;${category}</h3><span>${list.length} item record${list.length===1?"":"s"}</span></div><div class="shelf"><div class="shelf-label">SHELF ${String.fromCharCode(65+index)} <span class="tag">${category}</span></div><div class="shelf-row"></div><div class="shelf-board"></div></div>`;
    const row=section.querySelector(".shelf-row");
    list.forEach(item=>{
      const card=document.createElement("article"); card.className="item";
      card.innerHTML=`<div class="item-top"><span class="item-code">LAB-${String(item.id).padStart(3,"0")}</span><span aria-hidden="true">${item.emoji||"🧪"}</span></div><div class="item-body"><h4></h4><p></p><div class="item-meta"><span class="qty">${item.quantity} ${item.unit}</span><span class="status ${item.status}">${item.status}</span></div></div><div class="item-actions"><button data-edit="${item.id}">EDIT</button><button class="delete" data-delete="${item.id}">DELETE</button></div>`;
      card.querySelector("h4").textContent=item.name;
      card.querySelector("p").textContent=item.description||"No description provided";
      row.appendChild(card);
    });
    root.appendChild(section);
  });
  if(!shown) root.innerHTML='<div class="empty">No matching inventory items. Try another search or add a new item.</div>';
}
function openForm(item=null){
  editingId=item?item.id:null;
  $("dialogTitle").textContent=item?"Edit inventory item":"Add inventory item";
  $("name").value=item?.name||"";
  $("category").value=item?.category||"Glassware";
  $("emoji").value=item?.emoji||"🧪";
  $("quantity").value=item?.quantity??1;
  $("unit").value=item?.unit||"pcs";
  $("status").value=item?.status||"Available";
  $("description").value=item?.description||"";
  $("itemDialog").showModal(); $("name").focus();
}
$("addBtn").addEventListener("click",()=>openForm());
$("cancelBtn").addEventListener("click",()=>$("itemDialog").close());
$("itemForm").addEventListener("submit",e=>{
  e.preventDefault();
  const data={name:$("name").value.trim(),category:$("category").value,emoji:$("emoji").value,quantity:Number($("quantity").value),unit:$("unit").value,status:$("status").value,description:$("description").value.trim()};
  if(!data.name) return;
  if(editingId!==null) items=items.map(i=>i.id===editingId?{...i,...data}:i);
  else {data.id=items.length?Math.max(...items.map(i=>i.id))+1:1;items.push(data);}
  try {save();render();$("itemDialog").close();}
  catch(err){alert("Unable to save. Your browser storage may be full.");}
});
$("shelves").addEventListener("click",e=>{
  const edit=e.target.closest("[data-edit]"), del=e.target.closest("[data-delete]");
  if(edit){const item=items.find(i=>i.id===Number(edit.dataset.edit));if(item)openForm(item);}
  if(del){const id=Number(del.dataset.delete),item=items.find(i=>i.id===id);if(item&&confirm(`Delete "${item.name}" from this inventory?`)){items=items.filter(i=>i.id!==id);save();render();}}
});
$("search").addEventListener("input",render);
$("categoryFilter").addEventListener("change",render);
$("statusFilter").addEventListener("change",render);
render();
