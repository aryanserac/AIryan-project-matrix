// Use local calendar dates for entries, and UTC midnight for elapsed-day arithmetic.
function localDay(){
 const now=new Date()
 return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
function validDay(value){
 return typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
 Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value)
}
function setStage(p,stage){
 if(stage===0 && !p.started)p.started=localDay()
 if(stage===3 && p.lane!==3)p.delivered=localDay()
 if(stage!==3)p.delivered=''
 p.lane=stage
}
function validMonth(value){
 return typeof value==='string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && validDay(value+'-01')
}
function validDelivery(value){
 return validMonth(value)||validDay(value)
}
function deliveryLabel(value){
 if(!validMonth(value))return value||'Assign month'
 return monthNames[Number(value.slice(5))-1]+' '+value.slice(0,4)
}
function assignMonth(p){
 show('Assign completion month',`<p>${esc(p.name)}</p>
 <form id="month-form"><label>Completed in<input id="completion-month" type="month" required max="${localDay().slice(0,7)}" min="${(p.started||'').slice(0,7)}"></label>
 <div class="bottom"><button type="button" id="cancel">Cancel</button><button class="primary">Save month</button></div></form>`)
 const input=$('#completion-month')
 input.value=p.delivered||''
 $('#cancel').onclick=()=>panel.close()
 $('#month-form').onsubmit=e=>{
 e.preventDefault()
 if(!validMonth(input.value))return
 p.delivered=input.value
 p.sample=false
 reportYear=input.value.slice(0,4)
 selectedMonth=null
 save()
 panel.close()
 notify('Completed in '+deliveryLabel(p.delivered))
 }
 input.focus()
}
function configureDates(p){
 const stage=$('#stage'), start=$('#started'), end=$('#delivered')
 const exact=$('#exact-date')
 start.value=p?.started||''
 exact.checked=validDay(p?.delivered)
 let automatic=!start.value
 function sync(){
 const completed=stage.value==='3'
 if(automatic)start.value=stage.value==='0' && p?.lane!==0?localDay():''
 $('#delivered-label').hidden=end.disabled=!completed
 $('#delivery-caption').textContent=exact.checked?'Delivery date':'Completion month'
 end.min=start.value.slice(0,exact.checked?10:7)
 end.max=localDay().slice(0,exact.checked?10:7)
 start.max=completed && exact.checked && end.value?end.value:localDay()
 }
 function switchType(value){
 end.type=exact.checked?'date':'month'
 end.value=exact.checked?(validDay(value)?value:''):value.slice(0,7)
 sync()
 }
 exact.onchange=()=>switchType(end.value)
 start.oninput=()=>{automatic=false;sync()}
 end.onchange=stage.onchange=sync
 switchType(p?.delivered||'')
}
let reportYear=localDay().slice(0,4), selectedMonth=null
const monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
function deliveryStats(items,year){
 const completed=items.filter(p=>p.lane===3)
 const delivered=completed.filter(p=>validDelivery(p.delivered) && p.delivered.startsWith(year+'-'))
 const months=monthNames.map(()=>[])
 for(const p of delivered)months[Number(p.delivered.slice(5,7))-1].push(p)
 const durations=delivered.filter(p=>validDay(p.delivered)&&validDay(p.started)&&p.started<=p.delivered)
 .map(p=>(Date.parse(p.delivered)-Date.parse(p.started))/86400000).sort((a,b)=>a-b)
 const mid=durations.length/2
 const median=durations.length?(durations[Math.floor(mid)]+durations[Math.ceil(mid)-1])/2:null
 return {completed,delivered,months,median,timed:durations.length}
}
function renderAnalytics(){
 const root=$('#analytics')
 departmentFilter.classList.toggle('active',!!departmentFilter.value)
 const scope=projects.filter(p=>!p.sample && (!departmentFilter.value || departmentOf(p)===departmentFilter.value))
 const current=localDay().slice(0,4)
 const years=new Set([current,String(Number(current)-1),reportYear])
 for(const p of projects)if(!p.sample && validDelivery(p.delivered))years.add(p.delivered.slice(0,4))
 const {completed,delivered,months,median,timed}=deliveryStats(scope,reportYear)
 const active=scope.filter(p=>p.lane===0)
 const undated=completed.filter(p=>!validDelivery(p.delivered))
 const peak=Math.max(1,...months.map(m=>m.length))
 const monthLabel=selectedMonth===null?reportYear:monthNames[selectedMonth]+' '+reportYear
 const rows=[...(selectedMonth===null?delivered:months[selectedMonth])].sort((a,b)=>b.delivered.localeCompare(a.delivered))
 const groups=Array.from(departments,([name,colors])=>({
 name,colors,count:scope.filter(p=>departmentOf(p)===name && p.lane!==3).length
 })).filter(g=>g.count).sort((a,b)=>b.count-a.count)
 function metric(label,value,caption){
 return `<div class="stat"><span>${label}</span><strong>${value}</strong><small>${caption}</small></div>`
 }
 function entry(p){
 return `<button class="delivery" data-project="${p.id}">${projectLogo(p)}<strong>${esc(p.name)}</strong>${badge(p)}<span>${deliveryLabel(p.delivered)}</span></button>`
 }
 root.innerHTML=`
 <div class="report-title"><h2>Delivery overview</h2>
 <select id="year" aria-label="Delivery year">${[...years].sort().reverse().map(y=>`<option ${y===reportYear?'selected':''}>${y}</option>`).join('')}</select></div>
 <div class="metrics">
 ${metric('Delivered in '+reportYear,delivered.length,'Projects with a delivery date')}
 ${metric('Median delivery time',median===null?'—':median+' d',timed?'Based on '+timed+' dated project'+(timed===1?'':'s'):'Needs start and delivery dates')}
 ${metric('In progress',active.length,'Active projects today')}
 ${metric('Completion rate',scope.length?Math.round(completed.length*100/scope.length)+'%':'—',completed.length+' of '+scope.length+' projects · all years')}
 </div>
 <div class="charts">
 <section class="report-box"><h3>Monthly deliveries · ${reportYear}</h3>
 <p>Choose a month to see its projects below.</p>
 <div class="months">${months.map((m,i)=>`<button data-month="${i}" aria-pressed="${selectedMonth===i}" aria-label="${monthNames[i]} · ${m.length} delivered">
 <b>${m.length}</b><span style="height:${Math.max(2,122*m.length/peak)}px"></span>${monthNames[i]}</button>`).join('')}</div></section>
 <section class="report-box"><h3>Open projects by department</h3><p>In progress and planned · all years</p>
 <div class="workload">${groups.map(g=>`<div>${g.name}<b>${g.count}</b><div class="track"><div style="width:${g.count/groups[0].count*100}%;background:${g.colors[1]}"></div></div></div>`).join('')||'<p>No open projects in this selection.</p>'}</div></section>
 </div>
 <section class="report-box"><div class="report-title"><h3>Delivered · ${monthLabel} (${rows.length})</h3>${selectedMonth===null?'':'<button id="all-months">Show full year</button>'}</div>
 ${rows.map(entry).join('')||'<p>No deliveries recorded for this period.</p>'}</section>
 ${undated.length?`<section class="report-box"><h3>Missing delivery dates</h3><p>Select a project to include it in the monthly chart.</p>${undated.map(entry).join('')}</section>`:''}
 <p class="report-note">Each completed project counts once, on its latest delivery date. Reopened projects leave the chart until completed again.</p>
 ${projects.some(p=>p.sample)?'<div class="sample-note">Sample projects are excluded. <button id="clear-examples">Remove samples</button></div>':''}`
 $('#year').onchange=e=>{reportYear=e.target.value;selectedMonth=null;renderAnalytics()}
 root.onclick=e=>{
 const button=e.target.closest('button')
 if(!button)return
 if(button.hasAttribute('data-month') || button.id==='all-months'){
 const month=Number(button.dataset.month)
 selectedMonth=button.id==='all-months'||selectedMonth===month?null:month
 renderAnalytics()
 root.querySelector(`[data-month="${month}"]`)?.focus({preventScroll:true})
 }else if(button.dataset.project){
 const p=projects.find(item=>item.id===button.dataset.project)
 if(p.delivered)detail(p)
 else assignMonth(p)
 }else if(button.id==='clear-examples'){
 confirmAction('Remove sample projects?','This removes the example projects, including changes to their completion status.',()=>{projects=projects.filter(p=>!p.sample)})
 }
 }
}
