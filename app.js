const $ = selector => document.querySelector(selector)
const paths = {
 plus:'M5 12h14M12 5v14', close:'M6 6l12 12M18 6L6 18',
 board:'M3 5h4v14H3zM10 5h4v10h-4zM17 5h4v12h-4z',
 notebook:'M6 3h12q2 0 2 2v14q0 2-2 2H6q-1 0-1-1V4q0-1 1-1zM3 7h4m-4 5h4m-4 5h4M11 8h5m-5 4h3',
 pin:'M14 3l7 7-3 1-4 4-1 5-9-9 5-1 4-4zM9 15l-6 6',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
 bold:'M6 4h7a4 4 0 0 1 0 8H6zm0 8h8a4 4 0 1 1 0 8H6z',
 italic:'M10 4h9M5 20h9m-5 0 6-16',
 underline:'M6 3v8a6 6 0 0 0 12 0V3M4 21h16',
 strike:'M17 6C16 2 6 2 6 7c0 2 1 3 4 4m4 2c3 1 4 2 4 4 0 5-11 5-12 1M3 12h18',
 ordered:'M10 6h11M10 12h11M10 18h11M3 5l2-1v5m-2 6a2 2 0 1 1 3 2l-3 3h4',
 checklist:'M20 12v7q0 2-2 2H5q-2 0-2-2V6q0-2 2-2h10M8 11l4 4 9-10',
 quote:'M4 6h6v7l-4 5H4l3-6H4zm10 0h6v7l-4 5h-2l3-6h-3z',
 idea:'M9 17c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8zM10 21h4',
 arrow:'M4 12h16m-6-6 6 6-6 6',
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
// Preserve the preset order used in local saves and exported backups.
const art = ['scan','chat','wave','doc','bars','cube','bot','gear']
const esc = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const id = () => crypto.randomUUID()
function sample(lane, image, department, name, description, count, steps) {
 return {id:id(),sample:true,lane,image,manualIcon:false,department,name,description,steps:steps.split('|').map((name,i)=>({name,done:i<count}))}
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
 ['AI', ['#cceff2','#085b65','ai']],
 ['Quick Win', ['#ffe3c8','#8d4008','quick-win']],
 ['Accounting/Finance', ['#dbe7ff','#194eb1','finance']],
 ['Engineering', ['#eee3ff','#6c32ae','engineering']],
 ['Project Management', ['#d9f6df','#186432','project-management']],
 ['IT', ['#c7f5e3','#006047','it']],
 ['Supply Chain', ['#fff1a9','#755100']],
 ['Human Resources', ['#daf3ff','#075b84']],
 ['Other', ['#ebedf1','#485466','other']]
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
const futureDepartment=$('#future-department'), futureQuery=$('#future-query')
futureDepartment.innerHTML=departmentFilter.innerHTML
futureDepartment.onchange=futureQuery.oninput=renderFuture
// Future entries share the roadmap's saves and backups, outside the numbered board lanes.
const FUTURE='future'
const key='serac.roadmap.v1'
let projects, view='board', listMode=false, filter=0, timer
const filters=['All projects','Not started','Partially complete','All milestones done','Maintaining']
const panel=$('#panel'), menu=$('#menu'), query=$('#query')
const notebook=createNotebook()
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
// Older projects used preset 0 as the default and did not track the selection.
function usesManualIcon(p){
 return p.manualIcon ?? (!p.sample && p.image>0)
}
function projectLogo(p){
 if(p.logo)return `<img draggable="false" class="tile custom-logo" src="${esc(p.logo)}" alt="">`
 const [,ink,symbol]=departments.get(departmentOf(p))
 if(symbol && !usesManualIcon(p)){
 return `<span aria-hidden="true" class="tile department-logo" data-symbol="${symbol}" style="color:${ink};--symbol:url('icons/${symbol}.svg')"></span>`
 }
 return `<span class="tile preset-logo" style="color:${ink}">${icon(art[p.image])}</span>`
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
function logoFields(){
 return `<fieldset class="branding"><legend>Project logo</legend>
 <div class="logo-row">
 <span id="preview"></span>
 <input type="file" id="logo-file" hidden accept="image/png,image/jpeg,image/svg+xml,image/webp">
 <button type="button" id="upload" title="PNG, JPG, SVG or WebP up to 10 MB"></button>
 <button type="button" id="remove-logo">Use default</button>
 </div>
 <small id="logo-note" role="status"></small>
 <div class="icons">${art.map((name,i)=>`<button type="button" class="tile" data-art="${i}" aria-label="${name}">${icon(name)}</button>`).join('')}</div></fieldset>`
}
function setupLogoEditor(p){
 // Keep edits local until the form is saved, including asynchronous uploads.
 const draft={image:p?.image??0,logo:p?.logo??null,manualIcon:p?usesManualIcon(p):false}
 const fieldset=$('.branding'), submit=fieldset.form.querySelector('.primary')
 const fileInput=$('#logo-file'), upload=$('#upload'), reset=$('#remove-logo')
 const department=$('#department'), note=$('#logo-note')
 function preview(){
 const {image,logo,manualIcon}=draft
 const [fill,ink,symbol]=departments.get(department.value)
 fieldset.style.setProperty('--department-fill',fill)
 fieldset.style.setProperty('--department-ink',ink)
 $('#preview').innerHTML=projectLogo({...draft,department:department.value})
 upload.textContent=logo?'Replace logo':'Upload logo'
 reset.hidden=!logo && !manualIcon
 if(!fieldset.disabled){
 note.classList.remove('danger')
 note.textContent=logo?'Uploaded logo':manualIcon?'Selected icon':
 symbol?'Automatic · '+department.value:'Automatic · Default icon'
 }
 fieldset.querySelectorAll('[data-art]').forEach(b=>b.setAttribute('aria-pressed',manualIcon && !logo && +b.dataset.art===image))
 }
 department.onchange=preview
 reset.onclick=()=>{
 Object.assign(draft,{image:0,logo:null,manualIcon:false})
 preview()
 }
 $('.icons').onclick=e=>{
 const button=e.target.closest('[data-art]')
 if(!button)return
 Object.assign(draft,{image:+button.dataset.art,logo:null,manualIcon:true})
 preview()
 }
 upload.onclick=()=>fileInput.click()
 fileInput.onchange=async()=>{
 const file=fileInput.files[0]
 if(!file)return
 fileInput.value=''
 submit.disabled=fieldset.disabled=true
 note.textContent='Preparing logo…'
 try{
 const logo=await thumbnail(file)
 if(!fieldset.isConnected)return
 Object.assign(draft,{image:0,logo,manualIcon:false})
 fieldset.disabled=false
 preview()
 }catch(error){
 note.textContent=error.message
 note.classList.add('danger')
 }finally{
 submit.disabled=fieldset.disabled=false
 }
 }
 preview()
 return draft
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
 const future=view===FUTURE, writing=view==='mind-map'
 const label=future||writing?view:undefined
 document.querySelectorAll('#create span').forEach(s=>s.setAttribute('aria-hidden',s.dataset.for!==label))
 $('.toolbar').hidden=future||writing
 $('#mind-map').hidden=!writing
 $('#future').hidden=!future
 $('#projects').hidden=view!=='board'
 $('#analytics').hidden=view!=='analytics'
 if(writing)return notebook.open()
 if(future){
 renderFuture()
 return
 }
 $('#filter').classList.toggle('active',!!filter)
 $('#filter').innerHTML=icon('filter')+(filter?filters[filter]:'Filter')
 const root=$('#projects')
 const reporting=view==='analytics'
 $('#report-heading').hidden=$('#year').hidden=!reporting
 $('#list-toggle').hidden=reporting
 $('#list-toggle').setAttribute('aria-pressed',listMode)
 $('#list-toggle').title=listMode?'Show cards':'Show list'
 $('.toolbar .search').hidden=$('#filter').hidden=reporting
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
 if(view==='mind-map')return notebook.handleKey(e)
 const search=view===FUTURE?futureQuery:query
 if(e.key==='Escape'){menu.hidden=true;search.value='';render()}
 if(view!=='analytics' && e.key==='/' && document.activeElement!==search){e.preventDefault();search.focus()}
})
$('main').onscroll=window.onresize=()=>menu.hidden=true
query.oninput=render
$('#filter').onclick=e=>popup(e.currentTarget,filters.map((name,i)=>[name,()=>{filter=i;render()},i===filter]))
$('#list-toggle').onclick=()=>{
 listMode=!listMode
 changePage()
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
let pageTransition
reducedMotion.onchange=()=>pageTransition?.skipTransition()
// Crossfade the fixed-size content area only. Keep typing and filtering synchronous.
function changePage(resetScroll=false){
 function update(){
 render()
 if(resetScroll)$('main').scrollTop=0
 }
 pageTransition?.skipTransition()
 if(reducedMotion.matches || !document.startViewTransition){
 pageTransition=null
 update()
 return
 }
 const transition=document.startViewTransition(()=>{
 if(pageTransition===transition)update()
 })
 pageTransition=transition
 // A second click can skip the snapshot before the first fade starts.
 transition.ready.catch(error=>{
 if(error.name!=='AbortError')throw error
 })
 transition.finished.then(()=>{
 if(pageTransition===transition)pageTransition=null
 })
}
function switchView(next){
 if(next===view)return
 if(view==='mind-map')notebook.flush()
 view=next
 changePage(true)
}
$('#views').onclick=e=>{
 const b=e.target.closest('button')
 if(b)switchView(b.dataset.view)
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
 const reduce=reducedMotion.matches
 for(const el of document.querySelectorAll('.card')){
 const old=oldPositions.get(el.dataset.id)
 if(!old)continue
 const rect=el.getBoundingClientRect()
 if(!reduce && (old.top!==rect.top || old.left!==rect.left)){
 el.animate([{translate:`${old.left-rect.left}px ${old.top-rect.top}px`},{translate:'0 0'}],{duration:170,easing:'ease-out'})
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
 actions.push(['Delete project',()=>confirmAction('Delete project?',p.name+' and all its milestones will be removed.',()=>{projects=projects.filter(x=>x!==p);save()})])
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
 $('#confirm').onclick=()=>{action();panel.close()}
}
const addedDate=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'})
function renderFuture(){
 const all=projects.filter(p=>p.lane===FUTURE)
 const term=futureQuery.value.trim().toLowerCase(), department=futureDepartment.value
 const matches=all.filter(p=>(!department||departmentOf(p)===department) &&
 [p.name,p.description,departmentOf(p)].some(text=>text.toLowerCase().includes(term)))
 futureDepartment.classList.toggle('active',!!department)
 $('#future-count').textContent=matches.length===all.length?all.length:matches.length+' of '+all.length
 $('.future-columns').hidden=!matches.length
 $('#future-list').innerHTML=matches.map(p=>`<li data-id="${p.id}">
 <button class="idea-name" title="Edit future project">${projectLogo(p)}<strong>${esc(p.name)}</strong>${p.description?`<span class="idea-description">${esc(p.description)}</span>`:''}</button>
 ${badge(p)}<time datetime="${p.added}">${addedDate.format(new Date(p.added+'T00:00:00'))}</time>
 <button class="promote" aria-label="Move to board: ${esc(p.name)}">Move to board ${icon('arrow')}</button>
 <button class="bare options" aria-label="Options for ${esc(p.name)}">${icon('more')}</button>
 </li>`).join('')
 const empty=$('#future-empty')
 empty.hidden=!!matches.length
 if(matches.length)return
 empty.innerHTML=all.length?
 `${icon('search')}<h3>No matching projects</h3><button>Clear filters</button>`:
 `${icon('idea')}<h3>No future projects yet</h3><p>Save ideas here until you’re ready to move them to the board.</p>
 <button>${icon('plus')}Add a future project</button>`
 empty.querySelector('button').onclick=()=>{
 if(!all.length)return editFuture()
 futureQuery.value=futureDepartment.value=''
 renderFuture()
 }
}
$('#future-list').onclick=e=>{
 const row=e.target.closest('li')
 if(!row)return
 const p=projects.find(item=>item.id===row.dataset.id)
 const options=e.target.closest('.options')
 if(options){
 popup(options,[
 ['Edit future project',()=>editFuture(p)],
 ['Delete future project',()=>confirmAction('Delete future project?',`Remove “${p.name}” from Future Projects?`,()=>{
 projects=projects.filter(item=>item!==p)
 save()
 })]
 ])
 }else if(e.target.closest('.promote'))edit(p,1)
 else editFuture(p)
}
function editFuture(p=null){
 show(p?'Edit future project':'New future project',`<form id="future-editor">
 <label>Project name<input required maxlength="120" id="name" placeholder="What would you like to explore?" value="${esc(p?.name??'')}"></label>
 <label>Description<textarea id="description" rows="4" placeholder="Add context or a first step (optional)">${esc(p?.description??'')}</textarea></label>
 <label>Department<select id="department">${departmentOptions}</select></label>
 ${logoFields()}
 <div class="bottom"><button type="button" id="cancel">Cancel</button><button class="primary">${p?'Save changes':'Add to list'}</button></div></form>`)
 $('#department').value=p?departmentOf(p):(futureDepartment.value||'Other')
 const branding=setupLogoEditor(p)
 $('#cancel').onclick=()=>panel.close()
 $('#name').focus()
 $('#future-editor').onsubmit=e=>{
 e.preventDefault()
 const name=$('#name').value.trim()
 if(!name){$('#name').focus();return}
 if(!p){
 p={id:id(),lane:FUTURE,added:localDay(),steps:[]}
 projects.unshift(p)
 }
 Object.assign(p,branding,{name,description:$('#description').value.trim(),department:$('#department').value})
 if(futureDepartment.value!==p.department)futureDepartment.value=''
 futureQuery.value=''
 save()
 panel.close()
 }
}
$('#create').onclick=()=>{
 if(view==='mind-map')return notebook.newPage()
 if(view===FUTURE)return editFuture()
 edit()
}
function edit(p=null,lane=p?.lane??0,back=false){
 const promoting=p?.lane===FUTURE
 show(promoting?'Move to board':p?'Edit project':'New project',`<form id="editor">
 <label>Project name<input id="name" required maxlength="120" placeholder="What are you working on?" value="${esc(p?.name??'')}"></label>
 <label>Description<textarea id="description" rows="2" placeholder="Add a short overview">${esc(p?.description??'')}</textarea></label>
 <div class="classification"><label>Roadmap stage<select id="stage">${laneOrder.map(i=>`<option value="${i}" ${lane===i?'selected':''}>${lanes[i][0]}</option>`).join('')}</select></label>
 <label>Department<select id="department">${departmentOptions}</select></label></div>
 <div class="classification dates">
 <label>Start date<input type="date" id="started" max="${localDay()}"></label>
 <div id="delivered-label"><label><span id="delivery-caption">Completion month</span><input type="month" id="delivered"></label>
 <label class="precision"><input type="checkbox" id="exact-date">Use exact date</label></div></div>
 ${logoFields()}
 ${p&&!promoting?'':'<label>Milestones<textarea id="initial" rows="3" placeholder="Enter one milestone per line, or add them later"></textarea></label>'}
 <div class="bottom"><button type="button" id="cancel">Cancel</button><button class="primary">${promoting?'Move to board':p?'Save changes':'Create project'}</button></div></form>`)
 $('#department').value=p?departmentOf(p):(departmentFilter.value||'Other')
 configureDates(p)
 const branding=setupLogoEditor(p)
 $('#cancel').onclick=()=>back?detail(p):panel.close()
 $('#name').focus()
 $('#editor').onsubmit=e=>{
 e.preventDefault()
 const name=$('#name').value.trim()
 if(!name){$('#name').focus();return}
 if(!p){
 p={id:id()}
 projects.unshift(p)
 }
 if($('#initial'))p.steps=$('#initial').value.split('\n').map(t=>t.trim()).filter(Boolean).map(name=>({name,done:false}))
 Object.assign(p,branding,{name,department:$('#department').value,description:$('#description').value.trim(),lane:Number($('#stage').value),started:$('#started').value,
 delivered:$('#stage').value==='3'?$('#delivered').value:'',sample:false})
 if(departmentFilter.value!==p.department)departmentFilter.value=''
 filter=0;query.value=''
 if(promoting){
 persist()
 panel.close()
 switchView('board')
 notify('Moved to '+lanes[p.lane][0])
 return
 }
 save()
 if(back)detail(p)
 else panel.close()
 }
}
function stageLabel(p){
 return (p.lane===3?icon('done'):'')+lanes[p.lane][0]
}
function detail(p){
 const ink=departments.get(departmentOf(p))[1]
 show(p.name,`${badge(p)}<p>${esc(p.description)}</p><div class="row"><strong id="current-stage" aria-live="polite">${stageLabel(p)}</strong><button id="edit">Edit project</button></div>
 <div id="upkeep" style="--department-ink:${ink}" ${p.lane===3?'':'hidden'}>${maintenanceToggle(p)}</div>
 <div id="meter" style="--tone:${ink}">${progress(p)}</div>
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
 $('#current-stage').innerHTML=stageLabel(p)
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
 const pages=notebook.snapshot()
 const data=pages.length?{version:2,projects,pages}:projects
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.download='AIryan Serac Project Matrix.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function restore(){
 const input=document.createElement('input')
 input.type='file';input.accept='.json'
 input.onchange=async()=>{
 try{
 const data=JSON.parse(await input.files[0].text())
 const legacy=Array.isArray(data)
 if(!legacy && data.version!==2)throw Error()
 const pages=legacy?null:notebook.validate(data.pages)
 const clean=(legacy?data:data.projects).map(p=>{
 if(typeof p.name!=='string'||typeof p.description!=='string'||!Number.isInteger(p.image)||!art[p.image])throw Error()
 if(p.lane===FUTURE){
 if(!validDay(p.added)||p.sample||p.steps.length)throw Error()
 }else if(!Number.isInteger(p.lane)||!lanes[p.lane])throw Error()
 if(p.started && !validDay(p.started))throw Error()
 if(p.delivered && !validDelivery(p.delivered))throw Error()
 if(p.started && p.delivered && p.started.slice(0,p.delivered.length)>p.delivered)throw Error()
 if(p.notes!=null && typeof p.notes!=='string')throw Error()
 if(p.manualIcon!=null && typeof p.manualIcon!=='boolean')throw Error()
 if(p.logo!=null && (typeof p.logo!=='string'||p.logo.length>120000||!/^data:image[/](webp|png);base64,[a-zA-Z0-9+/]+=*$/.test(p.logo)))throw Error()
 const steps=p.steps.map(({name,done})=>{
 if(typeof name!=='string'||typeof done!=='boolean')throw Error()
 return {name,done}
 })
 return {...p,department:departmentOf(p),id:id(),steps,sample:p.sample===true}
 })
 const futureCount=clean.filter(p=>p.lane===FUTURE).length
 const summary=`Board (${clean.length-futureCount}) and Future Projects (${futureCount})`
 const message=pages?`Replace ${summary} and Mind Map (${pages.length} pages) with this backup?`:
 `Replace ${summary} with this backup? Your Mind Map pages will stay as they are.`
 confirmAction('Restore backup?',message,()=>{
 // Check both saves before swapping the live workspace. Roll back on a quota error.
 try{
 const previous=localStorage.getItem(key)
 localStorage.setItem(key,JSON.stringify(clean))
 try{if(pages)notebook.replace(pages)}
 catch(error){
 if(previous===null)localStorage.removeItem(key)
 else localStorage.setItem(key,previous)
 throw error
 }
 }catch{notify('Could not save the backup. Your current workspace was kept.');return}
 projects=clean
 departmentFilter.value=query.value=futureDepartment.value=futureQuery.value=''
 filter=0
 render()
 },'Restore')
 }catch{notify('Unable to read this roadmap backup.')}
 }
 input.click()
}
render()
