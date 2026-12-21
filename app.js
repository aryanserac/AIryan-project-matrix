const $ = selector => document.querySelector(selector)
const paths = {
 plus:'M5 12h14M12 5v14', close:'M6 6l12 12M18 6L6 18',
 board:'M3 5h4v14H3zM10 5h4v10h-4zM17 5h4v12h-4z',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 filter:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 now:'M12 2a10 10 0 1 1-10 10M3 8l.3-.6M6 4l.6-.4M12 7v5l3 2',
 next:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M9 12h6m-3-3 3 3-3 3',
 vision:'M2 10l12-6 3 7-13 4zM14 4l3-1 3 8-3 1M20 6l2-1M11 13l-4 8m5-8 5 8',
 more:'M5 12h.1M12 12h.1M19 12h.1',
 done:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
 scan:'M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4M5 12q7-10 14 0-7 10-14 0M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 chat:'M4 17V6q0-3 3-3h10q3 0 3 3v9q0 3-3 3h-7l-6 4zM8 9h8m-8 4h5',
 wave:'M2 12h5l3-9 4 18 3-9h5',
 doc:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4',
 bars:'M4 20V9h3v11zm7 0V4h3v16zm7 0v-7h3v7z',
 cube:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
 bot:'M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2M12 7V3H9M8 12v2m8-2v2M1 12v3m22-3v3',
 gear:'M4 4h16v16H4zM9 9h6v6H9zM1 9h3m-3 6h3m16-6h3m-3 6h3M9 1v3m6-3v3M9 20v3m6-3v3'
}
function icon(name) {
 return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='more'?3:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
const lanes = [['In progress','now','#3478ed'],['Near future','next','#e79524'],['Long-term vision','vision','#895de1'],['Completed','done','#169668']]
// Stored projects and backups use the original lane indices.
const laneOrder = [3, 0, 1, 2]
const art = [
 ['scan','#2563db','#e7efff'],['chat','#774bd5','#efe9ff'],['wave','#008e82','#dff6f1'],
 ['doc','#cd7215','#fff0d9'],['bars','#1474b4','#e1f3ff'],['cube','#7753d1','#efeaff'],
 ['bot','#c35178','#fce7ef'],['gear','#14835d','#dcf6ea']
]
const esc = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const id = () => crypto.randomUUID()
function sample(lane, image, department, name, description, count, steps) {
 return {id:id(),sample:true,lane,image,department,name,description,steps:steps.split('|').map((name,i)=>({name,done:i<count}))}
}
function examples(){
 return [
 sample(0,0,'Engineering','Visual Quality Inspection','Detect bottle and cap defects in real time using computer vision.',3,'Collect line images|Label defects|Train baseline model|Validate on the line|Deploy pilot'),
 sample(0,1,'IT','Service Copilot','Help service engineers troubleshoot machines using technical manuals.',2,'Select manuals|Build search index|Connect language model|Evaluate responses|Test with service team|Launch'),
 sample(0,2,'Engineering','Predictive Maintenance','Identify early signs of equipment failure from sensor data.',1,'Map sensors|Collect history|Model anomalies|Test alerts'),
 sample(1,3,'Project Management','Document Intelligence','Extract key specifications from customer RFQs and technical documents.',0,'Gather RFQs|Define fields|Build extraction flow|Measure accuracy'),
 sample(1,4,'Supply Chain','Filling Line Analytics','Surface production trends and bottlenecks across filling lines.',0,'Connect data sources|Define metrics|Build dashboard|Verify results|Roll out'),
 sample(2,5,'Engineering','Digital Twin','Simulate filling machine performance to optimize setup before commissioning.',0,'Select pilot machine|Model components|Connect telemetry|Validate simulation'),
 sample(2,6,'Engineering','Autonomous Line Control','Explore self-adjusting machine settings for more efficient production.',0,'Define objectives|Develop simulator|Evaluate control strategies')
 ]
}
const departments = new Map([
 ['Supply Chain', ['#fff1a9','#755100']],
 ['Accounting/Finance', ['#dbe7ff','#194eb1']],
 ['Engineering', ['#eee3ff','#6c32ae']],
 ['Project Management', ['#d9f6df','#186432']],
 ['IT', ['#c7f5e3','#006047']],
 ['Human Resources', ['#daf3ff','#075b84']],
 ['Other', ['#ebedf1','#485466']]
])
function departmentOf(p){
 return departments.has(p.department)?p.department:'Other'
}
function badge(p){
 const name=departmentOf(p)
 const [fill,ink]=departments.get(name)
 return `<span class="department" style="background:${fill};color:${ink}">${name}</span>`
}
const departmentOptions=Array.from(departments.keys(),name=>`<option>${name}</option>`).join('')
const departmentFilter=$('#department-filter')
departmentFilter.innerHTML='<option value="">All departments</option>'+departmentOptions
departmentFilter.onchange=render
const key='serac.roadmap.v1'
let projects, view='board', listMode=false, filter=0, timer
const filters=['All projects','Not started','Partially complete','All milestones done','Maintaining']
const panel=$('#panel'), menu=$('#menu'), query=$('#query')
function notify(message){
 clearTimeout(timer)
 $('#toast').textContent=message
 timer=setTimeout(()=>$('#toast').textContent='',3500)
}
try { projects=JSON.parse(localStorage.getItem(key)) ?? examples() }
catch { projects=examples(); notify('Cannot read saved data in this browser.') }
function persist(){
 try { localStorage.setItem(key,JSON.stringify(projects));return true }
 catch { alert('Changes are only in memory. Press Ctrl+Shift+S to export a backup before closing.');return false }
}
function save(){
 persist()
 render()
}
function stats(p){
 const total=p.steps.length, done=p.steps.filter(s=>s.done).length
 return {done,total,percent:total?Math.round(done/total*100):0,state:!done?1:total===done?3:2}
}
function progress(p){
 const {done,total,percent}=stats(p)
 return `<div class="meta">${icon('done')}${total?done+' of '+total:'No'} milestone${total===1?'':'s'}<strong>${percent}%</strong></div>
 <div class="track"><div style="width:${percent}%"></div></div>`
}
function tile(n,button=false){
 const [name,ink,light]=art[n], tag=button?'button':'span'
 return `<${tag} class="tile" style="--light:${light};--ink:${ink}" ${button?`type="button" data-art="${n}" aria-label="${name}"`:''}>${icon(name)}</${tag}>`
}
function projectLogo({logo,image}){
 return logo ? `<img draggable="false" class="tile custom-logo" src="${esc(logo)}" alt="">` : tile(image)
}

// Keep a small transparent copy in the project so backups are self-contained.
async function thumbnail(file){
 if(file.size>10*1024*1024)throw Error('Choose a logo under 10 MB.')
 const img=new Image()
 img.src=URL.createObjectURL(file)
 try{
 await img.decode()
 const scale=128/Math.max(img.naturalWidth,img.naturalHeight)
 const canvas=document.createElement('canvas')
 canvas.width=Math.max(1,Math.round(img.naturalWidth*scale))
 canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
 return canvas.toDataURL('image/webp',.94)
 }catch{
 throw Error('Could not read this logo. Try a PNG, JPG, SVG or WebP file.')
 }finally{URL.revokeObjectURL(img.src)}
}
function maintenanceToggle(p){
 return `<label class="maintenance"><input type="checkbox" aria-label="Maintaining ${esc(p.name)}" ${p.maintaining===true?'checked':''}>Maintaining</label>`
}
function matchesFilter(p){
 if(filters[filter]==='Maintaining')return p.lane===3 && p.maintaining===true
 return !filter||stats(p).state===filter
}
function card(p){
 const [fill,ink]=departments.get(departmentOf(p))
 return `<article class="card" style="--department-fill:${fill};--department-ink:${ink}" draggable="true" data-id="${p.id}">
 <div class="tools">${projectLogo(p)}${badge(p)}<button class="bare options" aria-label="Options for ${esc(p.name)}">${icon('more')}</button></div>
 <div><h3><button aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown" title="Drag to reorder or press Alt + ↑ / ↓">${esc(p.name)}</button></h3>${p.description?`<p>${esc(p.description)}</p>`:''}</div>
 <div class="progress">${progress(p)}
 ${p.lane===3?`<div class="completed-tools">${maintenanceToggle(p)}<button class="completion-date" title="Edit completion date">${esc(deliveryLabel(p.delivered))}</button></div>`:''}</div></article>`
}
function render(){
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view))
 $('#filter').classList.toggle('active',!!filter)
 $('#filter').innerHTML=icon('filter')+(filter?filters[filter]:'Filter')
 const root=$('#projects')
 const reporting=view==='analytics'
 root.hidden=reporting
 $('#analytics').hidden=!reporting
 $('#list-toggle').hidden=reporting
 $('#list-toggle').setAttribute('aria-pressed',listMode)
 $('#list-toggle').title=listMode?'Show cards':'Show list'
 $('.search').hidden=$('#filter').hidden=reporting
 $('.toolbar').classList.toggle('reporting',reporting)
 if(reporting){
 renderAnalytics()
 return
 }
 root.className=listMode?'list':'board'
 const department=departmentFilter.value
 departmentFilter.classList.toggle("active",!!department)
 const term=query.value.toLowerCase().trim()
 root.innerHTML=laneOrder.map(i=>{
 const [name,symbol,color]=lanes[i]
 const matches=projects.filter(p=>p.lane===i && matchesFilter(p) &&
 (!department||departmentOf(p)===department) &&
 [p.name,p.description,departmentOf(p),...p.steps.map(s=>s.name)].some(t=>t.toLowerCase().includes(term)))
 return `<section class="lane" data-lane="${i}" style="--tone:${color}">
 <h2>${icon(symbol)}${name}<span class="count">${matches.length}</span><button class="bare" aria-label="Add to ${name}">${icon('plus')}</button></h2>
 ${matches.map(card).join('') || (term||filter||department?'<p style="padding:12px">No matching projects</p>':'')}
 <button class="add">${icon('plus')}Add project</button></section>`
 }).join('')
}
function popup(anchor,items){
 menu.innerHTML=items.map(([label,fn,active])=>`<button ${active?'aria-pressed="true"':''} class="${label.startsWith('Delete')?'danger':''}">${label}</button>`).join('')
 menu.hidden=false
 const rect=anchor.getBoundingClientRect()
 menu.style.left=Math.max(5,rect.right-menu.offsetWidth)+'px'
 menu.style.top=(rect.bottom+menu.offsetHeight+8<innerHeight?rect.bottom+6:Math.max(4,rect.top-menu.offsetHeight-6))+'px'
 Array.from(menu.children).forEach((button,i)=>button.onclick=()=>{menu.hidden=true;items[i][1]()})
 menu.firstChild.focus()
}
document.addEventListener('click',()=>menu.hidden=true,true)
document.addEventListener('keydown',e=>{
 if(panel.open)return
 if((e.ctrlKey||e.metaKey)&&e.shiftKey){
 const action={s:backup,o:restore}[e.key.toLowerCase()]
 if(action){e.preventDefault();action();return}
 }
 if(e.key==='Escape'){menu.hidden=true;query.value='';render()}
 if(view!=='analytics' && e.key==='/' && document.activeElement!==query){e.preventDefault();query.focus()}
})
window.onscroll=window.onresize=()=>menu.hidden=true
query.oninput=render
$('#filter').onclick=e=>popup(e.currentTarget,filters.map((name,i)=>[name,()=>{filter=i;render()},i===filter]))
$('#list-toggle').onclick=()=>{
 listMode=!listMode
 render()
}
$('#views').onclick=e=>{
 const b=e.target.closest('button')
 if(b){view=b.dataset.view;render();window.scrollTo(0,0)}
}
// The project array is also the priority order persisted in saves and backups.
function laneCards(lane){
 return Array.from(lane.querySelectorAll('.card'))
}
function placeProject(p,lane,index){
 const oldPositions=new Map(Array.from(document.querySelectorAll('.card'),el=>[el.dataset.id,el.getBoundingClientRect()]))
 const stage=Number(lane.dataset.lane)
 const ids=new Set(laneCards(lane).map(el=>el.dataset.id))
 const visible=projects.filter(item=>ids.has(item.id))
 if(p.lane===stage){
 // Rearrange only the visible slots so filtered-out projects retain their rank.
 const old=visible.indexOf(p)
 if(old===index)return
 visible.splice(old,1)
 visible.splice(index,0,p)
 let next=0
 projects=projects.map(item=>ids.has(item.id)?visible[next++]:item)
 }else{
 projects.splice(projects.indexOf(p),1)
 setStage(p,stage)
 const before=visible[index]
 const at=before?projects.indexOf(before):visible.length?projects.indexOf(visible.at(-1))+1:projects.length
 projects.splice(at,0,p)
 }
 save()
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 for(const el of document.querySelectorAll('.card')){
 const old=oldPositions.get(el.dataset.id)
 if(!old)continue
 const rect=el.getBoundingClientRect()
 if(!reduce && (old.top!==rect.top || old.left!==rect.left)){
 el.animate([{translate:`${old.left-rect.left}px ${old.top-rect.top}px`},{translate:'0 0'}],{duration:210,easing:'ease-out'})
 }
 if(el.dataset.id===p.id){
 el.querySelector('h3 button').focus({preventScroll:true})
 el.scrollIntoView({block:'nearest',behavior:reduce?'instant':'smooth'})
 }
 }
}
function shiftPriority(card,delta){
 const lane=card.closest('.lane')
 const cards=laneCards(lane)
 const index=cards.indexOf(card)+delta
 if(index<0||index>=cards.length)return
 placeProject(projects.find(p=>p.id===card.dataset.id),lane,index)
}
$('#projects').onkeydown=e=>{
 const card=e.target.closest('.card')
 if(!card||!e.altKey||!['ArrowUp','ArrowDown'].includes(e.key))return
 e.preventDefault()
 shiftPriority(card,e.key==='ArrowUp'?-1:1)
}
$('#projects').onchange=e=>{
 if(!e.target.matches('.maintenance input'))return
 const p=projects.find(item=>item.id===e.target.closest('.card').dataset.id)
 p.maintaining=e.target.checked
 if(matchesFilter(p))persist()
 else save()
}
$('#projects').onclick=e=>{
 if(e.target.closest('.maintenance'))return
 const card=e.target.closest('.card')
 if(!card){
 if(e.target.closest('button'))edit(null,+e.target.closest('.lane').dataset.lane)
 return
 }
 const p=projects.find(x=>x.id===card.dataset.id)
 if(e.target.closest('.completion-date')){
 if(validDay(p.delivered))edit(p)
 else assignMonth(p)
 return
 }
 const options=e.target.closest('.options')
 if(!options){detail(p);return}
 const actions=[['Edit project',()=>edit(p)]]
 if(card.previousElementSibling.matches('.card'))actions.push(['↑ Move up',()=>shiftPriority(card,-1)])
 if(card.nextElementSibling.matches('.card'))actions.push(['↓ Move down',()=>shiftPriority(card,1)])
 for(const i of laneOrder){
 if(p.lane!==i)actions.push(['Move to '+lanes[i][0],()=>{
 const target=document.querySelector(`.lane[data-lane="${i}"]`)
 placeProject(p,target,laneCards(target).length)
 }])
 }
 actions.push(['Delete project',()=>confirmAction('Delete project?',p.name+' and all its milestones will be removed.',()=>{projects=projects.filter(x=>x!==p)})])
 popup(options,actions)
}
let dragging
function clearDrop(){
 document.querySelectorAll('.over,.insert-before,.insert-after').forEach(el=>el.classList.remove('over','insert-before','insert-after'))
}
function endDrag(){
 clearDrop()
 document.querySelector('.dragging')?.classList.remove('dragging')
 dragging=null
}
function dropPosition(lane,y){
 const cards=laneCards(lane).filter(el=>el.dataset.id!==dragging.id)
 const before=cards.find(el=>{
 const rect=el.getBoundingClientRect()
 return y<rect.top+rect.height/2
 })
 return {before,last:cards.at(-1),index:before?cards.indexOf(before):cards.length}
}
document.ondragstart=e=>{
 const card=e.target.closest('.card')
 if(!card)return
 menu.hidden=true
 dragging=projects.find(p=>p.id===card.dataset.id)
 e.dataTransfer.effectAllowed='move'
 e.dataTransfer.setData('text/plain',dragging.name)
 card.classList.add('dragging')
}
document.ondragover=e=>{
 if(!dragging)return
 clearDrop()
 const lane=e.target.closest('.lane')
 if(!lane)return
 e.preventDefault()
 e.dataTransfer.dropEffect='move'
 lane.classList.add('over')
 const {before,last}=dropPosition(lane,e.clientY)
 if(before)before.classList.add('insert-before')
 else if(last)last.classList.add('insert-after')
}
document.ondragend=endDrag
document.ondrop=e=>{
 if(!dragging)return
 e.preventDefault()
 const lane=e.target.closest('.lane')
 const p=dragging
 const position=lane && dropPosition(lane,e.clientY)
 endDrag()
 if(lane)placeProject(p,lane,position.index)
}
function show(title,body){
 panel.innerHTML=`<div class="row"><h2 id="heading">${esc(title)}</h2><button aria-label="Close" class="bare" id="close">${icon('close')}</button></div>${body}`
 $('#close').onclick=()=>panel.close()
 if(!panel.open)panel.showModal()
}
function confirmAction(title,message,action,label='Delete'){
 show(title,`<p>${esc(message)}</p><div class="bottom"><button id="cancel">Cancel</button><button class="danger" id="confirm">${label}</button></div>`)
 $('#cancel').onclick=()=>panel.close()
 $('#confirm').onclick=()=>{action();save();panel.close()}
}
$('#create').onclick=()=>edit()
function edit(p=null,lane=p?.lane??0,back=false){
 let image=p?.image??0, logo=p?.logo??null
 show(p?'Edit project':'New project',`<form id="editor">
 <label>Project name<input id="name" required maxlength="120" placeholder="What are you working on?" value="${esc(p?.name??'')}"></label>
 <label>Description<textarea id="description" rows="2" placeholder="Add a short overview">${esc(p?.description??'')}</textarea></label>
 <div class="classification"><label>Roadmap stage<select id="stage">${laneOrder.map(i=>`<option value="${i}" ${lane===i?'selected':''}>${lanes[i][0]}</option>`).join('')}</select></label>
 <label>Department<select id="department">${departmentOptions}</select></label></div>
 <div class="classification dates">
 <label>Start date<input type="date" id="started" max="${localDay()}"></label>
 <div id="delivered-label"><label><span id="delivery-caption">Completion month</span><input type="month" id="delivered"></label>
 <label class="precision"><input type="checkbox" id="exact-date">Use exact date</label></div></div>
 <fieldset class="branding"><legend>Project logo</legend>
 <div class="logo-row">
 <span id="preview"></span>
 <input type="file" id="logo-file" hidden accept="image/png,image/jpeg,image/svg+xml,image/webp">
 <button type="button" id="upload"></button>
 <button type="button" id="remove-logo">Remove</button>
 </div>
 <small id="logo-note" role="status"></small>
 <div class="icons">${art.map((_,i)=>tile(i,true)).join('')}</div></fieldset>
 ${p?'':'<label>Milestones<textarea id="initial" rows="3" placeholder="Enter one milestone per line, or add them later"></textarea></label>'}
 <div class="bottom"><button type="button" id="cancel">Cancel</button><button class="primary">${p?'Save changes':'Create project'}</button></div></form>`)
 $('#department').value=p?departmentOf(p):(departmentFilter.value||'Other')
 configureDates(p)
 const editor=$('#editor'), fileInput=$('#logo-file'), upload=$('#upload')
 const note=$('#logo-note'), submit=editor.querySelector('.primary')
 function choose(n,custom=null){
 image=n
 logo=custom
 $('#preview').innerHTML=projectLogo({image,logo})
 upload.textContent=logo?'Replace logo':'Upload logo'
 $('#remove-logo').hidden=!logo
 note.textContent='PNG, JPG, SVG or WebP · Up to 10 MB'
 note.classList.remove('danger')
 document.querySelectorAll('[data-art]').forEach(b=>b.setAttribute('aria-pressed',!logo && +b.dataset.art===image))
 }
 choose(image,logo)
 $('#remove-logo').onclick=()=>choose(image)
 upload.onclick=()=>fileInput.click()
 fileInput.onchange=async()=>{
 const file=fileInput.files[0]
 if(!file)return
 fileInput.value=''
 submit.disabled=upload.disabled=true
 editor.querySelector('.branding').disabled=true
 note.textContent='Preparing logo…'
 try{
 const result=await thumbnail(file)
 if(editor.isConnected)choose(image,result)
 }catch(error){
 note.textContent=error.message
 note.classList.add('danger')
 }finally{
 submit.disabled=upload.disabled=false
 editor.querySelector('.branding').disabled=false
 }
 }
 $('.icons').onclick=e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.art)}
 $('#cancel').onclick=()=>back?detail(p):panel.close()
 $('#name').focus()
 $('#editor').onsubmit=e=>{
 e.preventDefault()
 const name=$('#name').value.trim()
 if(!name){$('#name').focus();return}
 if(!p){
 p={id:id(),steps:$('#initial').value.split('\n').map(t=>t.trim()).filter(Boolean).map(name=>({name,done:false}))}
 projects.unshift(p)
 }
 Object.assign(p,{name,image,logo,department:$('#department').value,description:$('#description').value.trim(),lane:Number($('#stage').value),started:$('#started').value,
 delivered:$('#stage').value==='3'?$('#delivered').value:'',sample:false})
 if(departmentFilter.value!==p.department)departmentFilter.value=''
 filter=0;query.value='';save()
 if(back)detail(p)
 else panel.close()
 }
}
function celebrate(){
 const burst=document.createElement('div')
 burst.className='celebration'
 burst.style.top=panel.scrollTop+'px'
 burst.style.height=panel.clientHeight+'px'
 burst.innerHTML=`<span role="status">${icon('done')} Project complete!</span>`
 panel.append(burst)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const colors=['#15996c','#386ced','#945ae3','#f7b732','#ef7591']
 for(let i=0;i<32;i++){
 const piece=document.createElement('i')
 piece.style.background=colors[i%colors.length]
 burst.append(piece)
 const x=(Math.random()-.5)*panel.clientWidth*.94
 const height=35+Math.random()*85
 const frames=Array.from({length:21},(_,j)=>{
 const t=j/20
 const y=height*(4*t*t-4*t)+175*t*t
 return {transform:`translate(${x*t}px,${y}px) rotate(${i*26+t*520}deg)`,opacity:Math.min(1,(1-t)*4)}
 })
 piece.animate(frames,{duration:950+Math.random()*380,delay:Math.random()*100,fill:'both'})
 }
 }
 setTimeout(()=>burst.remove(),1800)
}
function detail(p){
 show(p.name,`${badge(p)}<p>${esc(p.description)}</p><div class="row"><strong id="current-stage" aria-live="polite">${lanes[p.lane][0]}</strong><button id="edit">Edit project</button></div>
 <div id="upkeep" ${p.lane===3?'':'hidden'}>${maintenanceToggle(p)}</div>
 <div id="meter" style="--tone:${lanes[p.lane][2]}">${progress(p)}</div>
 <div id="steps"></div>
 <form id="append"><input required aria-label="New milestone" placeholder="Add a milestone"><button class="primary">Add</button></form>
 <label for="notes">Notes</label>
 <textarea id="notes" rows="3" placeholder="Decisions, updates, or links…">${esc(p.notes??'')}</textarea>
 <div class="bottom"><small id="note-status"></small><button id="finish">Done</button></div>`)
 $('#heading').insertAdjacentHTML('afterbegin',projectLogo(p))
 $('#upkeep input').onchange=e=>{
 p.maintaining=e.target.checked
 save()
 }
 $('#notes').oninput=e=>{
 p.notes=e.target.value
 p.sample=false
 $('#note-status').textContent=persist()?'Notes saved':'Notes not saved'
 }
 $('#finish').onclick=()=>panel.close()
 $('#edit').onclick=()=>edit(p,p.lane,true)
 let wasComplete=stats(p).state===3
 function refresh(reopen=false){
 const complete=stats(p).state===3
 const finished=complete && !wasComplete
 wasComplete=complete
 if(finished)setStage(p,3)
 else if(reopen && p.lane===3)setStage(p,0)
 $('#upkeep').hidden=p.lane!==3
 $('#current-stage').textContent=lanes[p.lane][0]
 $('#meter').style.setProperty('--tone',lanes[p.lane][2])
 panel.querySelector('.celebration')?.remove()
 if(finished)celebrate()
 save()
 const width=$('#meter .track div').style.width
 $('#meter').innerHTML=progress(p)
 const bar=$('#meter .track div')
 const end=bar.style.width
 bar.style.width=width
 bar.getBoundingClientRect()
 bar.style.width=end
 }
 function draw(){
 $('#steps').innerHTML=p.steps.map(s=>`<div class="check"><input type="checkbox" aria-label="Complete ${esc(s.name)}" ${s.done?'checked':''}><input type="text" aria-label="Milestone name" value="${esc(s.name)}"><button class="bare" aria-label="Remove milestone">${icon('close')}</button></div>`).join('')
 document.querySelectorAll('.check').forEach((el,i)=>{
 const [box,text,remove]=el.children,s=p.steps[i]
 box.onchange=()=>{s.done=box.checked;refresh(!box.checked)}
 text.onchange=()=>{s.name=text.value.trim()||s.name;text.value=s.name;p.sample=false;save()}
 text.onkeydown=e=>{if(e.key==='Enter')text.blur()}
 remove.onclick=()=>{p.steps.splice(i,1);draw();refresh()}
 })
 }
 draw()
 $('#append').onsubmit=e=>{
 e.preventDefault()
 const input=$('#append input')
 if(!input.value.trim())return
 p.steps.push({name:input.value.trim(),done:false})
 p.sample=false;input.value='';draw();refresh(true);input.focus()
 }
}
function backup(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(projects,null,2)],{type:'application/json'}))
 a.download='serac-roadmap.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function restore(){
 const input=document.createElement('input')
 input.type='file';input.accept='.json'
 input.onchange=async()=>{
 try{
 const data=JSON.parse(await input.files[0].text())
 const clean=data.map(p=>{
 if(typeof p.name!=='string'||typeof p.description!=='string'||!Number.isInteger(p.image)||!art[p.image]||!Number.isInteger(p.lane)||!lanes[p.lane])throw Error()
 if(p.started && !validDay(p.started))throw Error()
 if(p.delivered && !validDelivery(p.delivered))throw Error()
 if(p.started && p.delivered && p.started.slice(0,p.delivered.length)>p.delivered)throw Error()
 if(p.notes!=null && typeof p.notes!=='string')throw Error()
 if(p.logo!=null && (typeof p.logo!=='string'||p.logo.length>120000||!/^data:image[/](webp|png);base64,[a-zA-Z0-9+/]+=*$/.test(p.logo)))throw Error()
 const steps=p.steps.map(({name,done})=>{
 if(typeof name!=='string'||typeof done!=='boolean')throw Error()
 return {name,done}
 })
 return {...p,department:departmentOf(p),id:id(),steps,sample:p.sample===true}
 })
 confirmAction('Restore backup?',`Replace your current roadmap with ${clean.length} projects from this file?`,()=>{projects=clean;departmentFilter.value='';query.value='';filter=0},'Restore')
 }catch{notify('Unable to read this roadmap backup.')}
 }
 input.click()
}
render()
