// Mind Map uses its own storage so editing a page never rewrites the project board.
function createNotebook(){
 const storageKey='serac.roadmap.notebook.v1'
 const root=$('#mind-map'), title=$('#page-title'), search=$('#page-search')
 const list=$('#page-list'), status=$('#page-status'), pin=$('#pin-page')
 const browse=$('#browse-pages'), remove=$('#delete-page')
 const date=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'})
 const formats={
  bold:v=>v===true, italic:v=>v===true, underline:v=>v===true, strike:v=>v===true,
  blockquote:v=>v===true,
  header:v=>Number.isInteger(v)&&v>=1&&v<=6,
  indent:v=>Number.isInteger(v)&&v>=1&&v<=8,
  list:v=>['ordered','bullet','checked','unchecked'].includes(v)
 }
 // Only accept text and the supported Quill formatting. Never load HTML from a backup.
 function validate(pages){
  if(!Array.isArray(pages))throw Error('Invalid notebook')
  const seen=new Set()
  return pages.map(({id,title,content,pinned,updated})=>{
   if(typeof id!=='string'||!id||seen.has(id)||typeof title!=='string'||title.length>200||
      typeof pinned!=='boolean'||!Number.isSafeInteger(updated)||isNaN(new Date(updated))||
      !Array.isArray(content)||!content.at(-1)?.insert?.endsWith('\n'))throw Error('Invalid page')
   seen.add(id)
   const ops=content.map(({insert,attributes})=>{
    if(typeof insert!=='string')throw Error('Invalid text')
    if(!attributes)return {insert}
    for(const [key,value] of Object.entries(attributes)){
     if(!Object.hasOwn(formats,key)||!formats[key](value))throw Error('Invalid formatting')
    }
    return {insert,attributes}
   })
   return {id,title,content:ops,pinned,updated}
  })
 }
 function blank(){
  return {id:id(),title:'',content:[{insert:'\n'}],updated:Date.now(),pinned:false}
 }
 let editor, current, pages=[], pending, dirty=false, unreadable=false
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey))
  if(saved){
   pages=validate(saved.pages)
   current=pages.find(p=>p.id===saved.activeId) || pages[0]
  }
 }catch{
  unreadable=true
  notify('Could not read Mind Map. Restore a notebook backup to recover your pages.')
 }
 // An unused first page is a draft, so just visiting the tab doesn't create data.
 current??=blank()
 const text=p=>p.content.map(op=>op.insert).join('')
 const name=p=>p.title.trim()||'Untitled'
 const recent=()=>[...pages].sort((a,b)=>b.updated-a.updated)
 function drawPages(){
  const term=search.value.toLocaleLowerCase().trim()
  const all=pages.length?recent():[current]
  const matches=all.filter(p=>!term||[name(p),text(p)].some(t=>t.toLocaleLowerCase().includes(term)))
  $('#page-count').textContent=term?matches.length+' of '+all.length:all.length
  let html=''
  for(const pinned of [true,false]){
   const group=matches.filter(p=>p.pinned===pinned)
   if(!group.length)continue
   html+=`<h3>${pinned?'Pinned':'Pages'}</h3>`
   for(const page of group){
    const snippet=text(page).trim().replace(/\s+/g,' ').slice(0,120)
    html+=`<button class="page-row" data-page="${esc(page.id)}" aria-current="${page===current}">
     ${icon(pinned?'pin':'doc')}<strong>${esc(name(page))}</strong>
     <small>${pages.length?date.format(page.updated):''}</small>
     <span>${esc(snippet)||'Blank page'}</span></button>`
   }
  }
  list.innerHTML=html||'<p>No matching pages</p>'
 }
 function updateInfo(){
  const words=text(current).match(/\S+/g)?.length||0
  $('#word-count').textContent=words+(words===1?' word':' words')
  pin.title=current.pinned?'Unpin page':'Pin page'
  pin.setAttribute('aria-label',pin.title)
  pin.setAttribute('aria-pressed',current.pinned)
  remove.disabled=!pages.length
 }
 function saved(){
  status.classList.remove('danger')
  status.innerHTML=pages.length?icon('done')+'Saved locally':'Saves automatically'
 }
 function write(data,active){
  localStorage.setItem(storageKey,JSON.stringify({pages:data,activeId:active.id}))
 }
 function flush(){
  clearTimeout(pending)
  if(!dirty)return
  try{
   write(pages,current)
   dirty=false
   saved()
  }catch{
   status.classList.add('danger')
   status.textContent='Unsaved. Press Ctrl+Shift+S to back up.'
   notify('Mind Map could not save. Export a backup before closing.')
  }
  drawPages()
 }
 function changed(){
  if(!pages.length)pages.push(current)
  current.updated=Date.now()
  updateInfo()
  if(!dirty)status.textContent='Saving…'
  dirty=true
  clearTimeout(pending)
  pending=setTimeout(flush,250)
 }
 function showBrowser(show){
  root.classList.toggle('browsing',show)
  browse.setAttribute('aria-expanded',show)
 }
 function loadPage(){
  title.value=current.title
  editor.setContents(current.content,'silent')
  // History and cursor positions belong to this page alone.
  editor.history.clear()
  editor.setSelection(null,'silent')
  editor.root.scrollTop=0
  if(!dirty)saved()
  updateInfo()
  showBrowser(false)
  list.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
 }
 function select(page){
  current=page
  dirty=true
  flush()
  loadPage()
  if(!reducedMotion.matches) $('.paper').animate([{opacity:.5},{opacity:1}],{duration:120,easing:'ease-out'})
 }
 function newPage(){
  open()
  if(unreadable)return
  search.value=''
  if(current.title||text(current).trim()||current.pinned){
   const page=blank()
   pages.unshift(page)
   select(page)
  }else{
   showBrowser(false)
   drawPages()
  }
  title.focus()
 }
 function open(){
  if(unreadable){
   status.classList.add('danger')
   status.textContent='Could not read Mind Map. Restore a backup with Ctrl+Shift+O.'
   title.disabled=pin.disabled=remove.disabled=true
   return
  }
  if(editor)return
  editor=new Quill('#page-body',{
   placeholder:'Start writing…',
   formats:Object.keys(formats),
   modules:{toolbar:'#formatting',history:{userOnly:true}}
  })
  editor.root.setAttribute('role','textbox')
  editor.root.setAttribute('aria-label','Page content')
  editor.root.setAttribute('aria-multiline','true')
  // Keep the text selection and active formatting intact when clicking the toolbar.
  $('#formatting').onmousedown=e=>e.preventDefault()
  editor.on('text-change',()=>{
   current.content=editor.getContents().ops
   changed()
  })
  // Quill stores checklist lines as either checked or unchecked.
  const checklist=$('#formatting [value=check]')
  editor.on('editor-change',()=>{
   const range=editor.getSelection()
   const checked=range && ['checked','unchecked'].includes(editor.getFormat(range).list)
   checklist.setAttribute('aria-pressed',!!checked)
  })
  drawPages()
  loadPage()
 }
 title.oninput=()=>{current.title=title.value;changed()}
 title.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();editor.setSelection(0)}
 }
 search.oninput=drawPages
 browse.onclick=()=>showBrowser(!root.classList.contains('browsing'))
 list.onclick=e=>{
  const button=e.target.closest('[data-page]')
  if(!button)return
  const page=pages.find(p=>p.id===button.dataset.page)
  if(page && current!==page)select(page)
  showBrowser(false)
  editor.setSelection(0,0,'user')
 }
 pin.onclick=()=>{
  current.pinned=!current.pinned
  changed()
  flush()
  list.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
 }
 remove.onclick=()=>{
  confirmAction('Delete page?',`Delete “${name(current)}” and all its notes? This cannot be undone.`,()=>{
   pages=pages.filter(page=>page!==current)
   search.value=''
   select(recent()[0]||blank())
  })
 }
 function handleKey(event){
  if(unreadable||event.isComposing)return
  if(event.key==='Escape'){
   if(document.activeElement===search && search.value){search.value='';drawPages()}
   else showBrowser(false)
   return
  }
  if(!(event.ctrlKey||event.metaKey)||event.shiftKey||event.altKey)return
  switch(event.key.toLowerCase()){
   case 'n':event.preventDefault();newPage();break
   case 's':event.preventDefault();flush();break
   case 'f':event.preventDefault();showBrowser(true);search.focus();search.select();break
  }
 }
 function replace(data){
  const active=data[0]||blank()
  write(data,active)
  clearTimeout(pending)
  dirty=unreadable=false
  title.disabled=pin.disabled=false
  search.value=''
  pages=data
  current=active
  if(editor){drawPages();loadPage()}
 }
 window.addEventListener('pagehide',flush)
 window.addEventListener('beforeunload',flush)
 return {open,newPage,handleKey,flush,validate,replace,snapshot:()=>[...pages]}
}
