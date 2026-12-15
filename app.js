const $=s=>document.querySelector(s), detail=$('#detail'), zoom=$('#zoom'), toast=$('#toast')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+({
 arrow:'M4 12h16m-7-7 7 7-7 7',close:'M5 5l14 14M5 19 19 5',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',copy:'M8 8h13v13H8zM4 16H3V3h13v1',expand:'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6'
})[k]+'"/></svg>'
$('#warning').hidden=!staff
for(let i=0;i<34;i++){
 $('#waves').innerHTML+='<path stroke="'+(i===9?'#f1b900':i<9?'#78aec9':'#226595')+'" stroke-width="'+(i===9?4:1)+'" d="M0 '+(222-i*2)+' C230 '+(245-i*7)+' 260 '+(-145+i*12)+' 465 '+(87+i*4)+' S680 '+(166-i*8)+' 740 '+(-50+i*4)+'"/>'
}
const nav=$('main nav'), input=$('input')
let filter='All collections', current, timer
function tabs(arr,active){return arr.map(t=>'<button aria-pressed="'+(t===active)+'">'+t+'</button>').join('')}
const path=(r,f)=>'assets/'+r.key+'/'+encodeURIComponent(f)
const date=r=>'<div class="date">'+(r.date?r.date+' <span>·</span> ':'')+'<span>'+r.label+'</span></div>'
function render(){
 const q=input.value.toLowerCase().trim()
 const list=eventsData.filter(r=>(filter==='All collections'||r.group===filter)&&[r.name,r.date,r.label,r.group,...r.copy.flat(),...r.images.map(a=>a.title+' '+a.alt)].join(' ').toLowerCase().includes(q))
 $('#count').textContent=list.length+' collection'+(list.length===1?'':'s')+' · '+list.reduce((n,r)=>n+r.images.length,0)+(list.reduce((n,r)=>n+r.images.length,0)===1?' PNG':' PNGs')
 $('#cards').innerHTML=list.map(r=>'<a class="card" href="#'+r.key+'"><img alt="" src="'+path(r,r.images[0].file)+'"><div class="info">'+date(r)+'<h3>'+r.name+'</h3><div class="row"><small>'+r.images.length+' PNG'+(r.images.length===1?'':'s')+' &nbsp;·&nbsp; '+r.copy.length+' text items</small>'+icon('arrow')+'</div></div></a>').join('')||'<button class="secondary" id="reset">No matches. Clear filters</button>'
}
nav.innerHTML=tabs([filter,...new Set(eventsData.map(r=>r.group))],filter)
nav.onclick=e=>{if(e.target.tagName==='BUTTON'){filter=e.target.textContent;nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===e.target));render()}}
input.oninput=render
$('#cards').onclick=e=>{if(e.target.id==='reset'){input.value='';nav.firstChild.click()}}
render()
const link=(f,label,style='primary')=>'<a class="btn '+style+'" download target="_blank" rel="noopener" href="'+path(current,f)+'">'+icon('download')+esc(label)+'</a>'
const close='<button class="close" aria-label="Close">'+icon('close')+'</button>'
const copier=(i,alt=false)=>'<button class="secondary" data-copy="'+i+'" data-alt="'+alt+'">'+icon('copy')+(alt?'Copy alt text':'Copy text')+'</button>'
function panel(text){
 const r=current
 detail.scrollTop=0
 detail.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',Boolean(i)===text))
 const extras=r.files.filter(f=>f.endsWith('.txt')===text).map(f=>link(f,f.endsWith('.pdf')?'Print flyer (PDF)':text?'Full text file':f,'secondary')).join('')
 $('.content').innerHTML=(!text&&location.protocol==='file:'?'<p class="local">Local preview · If a PNG opens in a new tab, right-click it and choose Save Image As.</p>':'')+(r.note?'<p class="note">'+r.note+'</p>':'')+(text?
 r.copy.map(([title,value],i)=>'<details '+(!i?'open':'')+'><summary>'+title+'</summary>'+copier(i)+'<p>'+esc(value)+'</p></details>').join(''):
 '<div class="gallery">'+r.images.map((a,i)=>'<article class="asset"><button class="preview" data-preview="'+i+'" aria-label="Preview '+esc(a.title)+'"><img alt="'+esc(a.alt)+'" src="'+path(r,a.file)+'">'+icon('expand')+'</button><div class="info">'+(a.hold?'<div class="note">Hold for route check</div>':'')+'<strong>'+esc(a.title)+'</strong><br><small>'+a.size+' px</small>'+link(a.file,'Download PNG')+copier(i,true)+'<details><summary>View alt text</summary><p>'+esc(a.alt)+'</p></details></div></article>').join('')+'</div>')+'<div class="extras">'+extras+'</div>'
}
function route(){
 current=eventsData.find(r=>'#'+r.key===location.hash)
 if(zoom.open)zoom.close()
 if(!current){detail.close();return}
 const r=current
 detail.innerHTML='<div class="top"><div class="row"><div class="intro">'+date(r)+'<h2 id="heading">'+r.name+'</h2></div><div class="row">'+link(r.key+'.zip','Download collection (ZIP)')+close+'</div></div><nav aria-label="Collection contents">'+tabs(['Graphics ('+r.images.length+')','Copy ('+r.copy.length+')'],'')+'</nav></div><div class="content"></div>'
 panel(false)
 detail.showModal()
}
window.onhashchange=route
route()
detail.onclose=()=>{if(current)history.replaceState(null,'',location.pathname+location.search)}
async function copyValue(value,b){
 let ok=false
 try{await navigator.clipboard.writeText(value);ok=true}catch{
 const t=document.createElement('textarea');t.value=value;detail.append(t);t.focus();t.select()
 try{ok=document.execCommand('copy')}catch{}t.remove();b.focus()
 }
 detail.append(toast);toast.textContent=ok?'Copied to clipboard':'Select and copy the text manually'
 clearTimeout(timer);timer=setTimeout(()=>toast.textContent='',2200)
 if(!ok)b.parentElement.querySelector('details')?.setAttribute('open','')
}
for(const d of [detail,zoom])d.onclick=e=>{
 const b=e.target.closest('button')
 if(e.target===d||b?.matches('.close'))return d.close()
 if(!b)return
 if(b.closest('nav'))return panel(b.textContent.startsWith('Copy'))
 const {copy,alt,preview}=b.dataset
 if(copy!==undefined)return copyValue(alt==='true'?current.images[copy].alt:current.copy[copy][1],b)
 if(preview!==undefined){
 const a=current.images[preview]
 zoom.innerHTML='<div class="row">'+link(a.file,'Download PNG')+close+'</div><img alt="'+esc(a.alt)+'" src="'+path(current,a.file)+'">'
 zoom.showModal()
 }
}
