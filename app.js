const $=q=>document.querySelector(q)
const modal=$('#modal'),content=$('#content'),input=$('#import input')
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const paths={
 tag:'<path d="M3 3h9l9 9-9 9-9-9Z"/><circle cx="8" cy="8" r="1"/>',
 people:'<circle cx="12" cy="8" r="3.3"/><path d="M6.5 20v-1a5.5 5.5 0 0 1 11 0v1M5.5 5.5a3 3 0 0 0 0 6M2 19v-1q0-3 3-4m13.5-8.5a3 3 0 0 1 0 6M22 19v-1q0-3-3-4"/>',
 house:'<path d="M3 10 12 3l9 7v11h-6v-7H9v7H3Z"/>',
 compass:'<circle cx="12" cy="12" r="9.5"/><path d="m16.5 7.5-2.8 6.2-6.2 2.8 2.8-6.2Z"/>',
 heart:'<path d="M20 5.7a5.4 5.4 0 0 0-7.6 0l-.4.5-.5-.5A5.4 5.4 0 0 0 3.8 13l8.2 7.8 8.2-7.8a5.4 5.4 0 0 0-.2-7.3Z"/>',
 couple:'<circle cx="9" cy="7" r="3.6"/><path d="M2 20v-1a7 6 0 0 1 14 0v1M16 4a3.5 3.5 0 0 1 0 7m2 3q4 1 4 6"/>',
 link:'<path d="m10 13.8 4-4M7.3 10.1 5 12.5a4.6 4.6 0 0 0 6.5 6.5l2.4-2.4m2.8-2.7 2.4-2.4A4.6 4.6 0 0 0 12.5 5l-2.4 2.4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
 gift:'<rect x="2.5" y="8" width="19" height="4.5" rx="1"/><path d="M4.5 13v8h15v-8M12 8v13M12 8Q5 8 5 5a2.5 2.5 0 0 1 4-2q2 1 3 5Zm0 0q7 0 7-3a2.5 2.5 0 0 0-4-2q-2 1-3 5Z"/>',
 tree:'<path d="M12 2 6.5 9H9l-5 5h3l-4 5h18l-4-5h3l-5-5h2.5L12 2Zm0 17v3"/>',
 cake:'<path d="M4 20v-8q0-2 2-2h12q2 0 2 2v8M2 20h20M4 15q2 2 4 0 2-2 4 0t4 0q2-2 4 0M8 10V7m4 3V7m4 3V7M8 4v-.5M12 4V3m4 1v-.5"/>',
 filter:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 arrow:'<path d="M6 18 18 6M7 6h11v11"/>',down:'<path d="m6 9 6 6 6-6"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 user:'<circle cx="12" cy="7.5" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/>'
}
const icon=(name,size=20)=>`<svg class="icon ${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`
const pages={home:["house","Home"],esplora:['compass','Esplora'],wishlist:['heart','La mia wishlist'],coppia:['couple','In coppia'],gruppi:['people','Gruppi']}
const occ={Tutti:'grid',Natale:'tree',Compleanno:'cake',Anniversario:'heart',Altro:'gift'}
let state,tab,occasion='Tutti',query='',category='',sort='',limit='',visible=[],pending=null,timer,job=0
function notify(msg){
 $('#toast').textContent=msg;$('#toast').className='show'
 clearTimeout(timer);timer=setTimeout(()=>$('#toast').className='',3500)
}
const endpoint='https://qdlqvskwuvkjtwkvwyhv.supabase.co',publishable='sb_publishable_B9dWkwefnHfDy4Ddhci58g_NP3Gth8t'
const client=window.supabase.createClient(endpoint,publishable,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'fiocco-auth-v1'}})
const defaults={catalog:[{"key":"camera","title":"Instax Mini 13 Rosa","description":"Fotocamera istantanea Fujifilm con specchietto per selfie, autoscatto e modalità macro.","price":89,"category":"Tecnologia","occasion":"Compleanno","url":"https://www.mediaworld.it/it/product/_fotocamera-istantanea-compatta-fujifilm-ins-mini-13-pink-rosa-756221.html","image":"https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_191605465/fee_786_587_png","currency":"EUR"},{"key":"silver","title":"Sony WH-1000XM5","description":"Cuffie wireless over-ear color argento con cancellazione del rumore e custodia rigida.","price":246.35,"category":"Tecnologia","occasion":"Natale","url":"https://www.amazon.it/dp/B09Y2LL45F","image":"https://m.media-amazon.com/images/I/61-rQj6wZnL._AC_SL1500_.jpg","currency":"EUR"},{"key":"gel","title":"Liquid Gel Bloom Pink","description":"Gel rosa autolivellante per unghie, in flacone da 14 ml.","price":21.9,"category":"Beauty","occasion":"Compleanno","url":"https://cactusforyou.com/products/liquid-gel-bloom-pink-14-ml","image":"https://cactusforyou.com/cdn/shop/files/liquid-gel-bloom-pink-14-ml-cactus-for-you-4463814.jpg?v=1790047933","currency":"EUR"},{"key":"cassa","title":"Marshall Middleton II","description":"Diffusore Bluetooth portatile Marshall nella versione color crema.","price":265.99,"category":"Tecnologia","occasion":"Anniversario","url":"https://www.mediaworld.it/it/product/_marshall-middleton-ii-521265.html","image":"https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_160700360/fee_786_587_png","currency":"EUR"},{"key":"lego","title":"LEGO Bouquet di fiori rosa","description":"Un bouquet da costruire della serie LEGO Botanicals, set 10342.","price":56.99,"category":"Hobby","occasion":"Anniversario","url":"https://www.mediaworld.it/it/product/_lego-bouquet-di-fiori-rosa-416964.html","image":"https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_167977015/fee_786_587_png","currency":"EUR"},{"key":"bag","title":"Borsa a mano Berry","description":"Borsa morbida Carpisa con doppi manici, zip e tracolla regolabile.","price":39.95,"category":"Moda","occasion":"Natale","url":"https://www.carpisa.it/it-it/products/borsa-a-mano-donna-berry?variant=54914971566407","image":"https://www.carpisa.it/cdn/shop/files/BSD5850154652301_01_basechild.jpg?v=1788947697","currency":"EUR"},{"key":"ikea","title":"BLÅHAJ • Squalo di peluche","description":"Squalo azzurro di peluche IKEA lungo 100 cm.","price":25,"category":"Casa","occasion":"Compleanno","url":"https://www.ikea.com/it/it/p/blahaj-peluche-squalo-30373588/","image":"https://www.ikea.com/it/it/images/products/blahaj-peluche-squalo__0710175_pe727378_s5.jpg","currency":"EUR"},{"key":"stanley","title":"Stanley Quencher ProTour","description":"Bicchiere termico da 1,18 l con manico e cannuccia pieghevole.","price":45,"category":"Casa","occasion":"Natale","url":"https://eu.stanley1913.com/it/products/quencher-protour-flip-straw-tumbler-1-18-l?variant=53785956417921","image":"https://eu.stanley1913.com/cdn/shop/files/Web_PNG_Square-TheQuencherProTourFlipStrawTumbler40OZ-RoseQuartz2.0Fade-Front_caa5e836-80d3-408e-93e4-ff3164ddd31b.png?v=1770908924","currency":"EUR"}],cats:['Tecnologia','Beauty','Moda','Casa','Hobby','Gioielli','Alimentari','Animali','Altro'],lists:['Natale','Compleanno','Anniversario','Altro'],mine:[],user:null,partner:null,groups:[]}
async function requestFunction(name,data,session){
 const r=await fetch(endpoint+'/functions/v1/'+name,{method:'POST',headers:{apikey:publishable,'Content-Type':'application/json',...(session?{Authorization:'Bearer '+session.access_token}:{})},body:JSON.stringify(data),signal:AbortSignal.timeout(25000)})
 const v=await r.json()
 if(name==='import-product'&&r.status===422&&v.suggestion)return v.suggestion
 if(!r.ok||v.error)throw Error(typeof v.error==='string'?v.error:'Servizio non disponibile. Riprova.')
 return v
}
async function api(action,data={}){
 if(action==='logout'){
   const {error}=await client.auth.signOut({scope:'local'})
   if(error)throw Error('Disconnessione non riuscita. Riprova.')
   return {...defaults}
 }
 const {data:{session}}=await client.auth.getSession()
 if(!session){
   if(action==='state')return {...defaults}
   throw Error('Accedi per continuare.')
 }
 if(action==='import'){
   const sku=mediaId(data.url)
   const match=defaults.catalog.find(item=>item.url===data.url||(sku&&mediaId(item.url)===sku))
   try{
    const live=await requestFunction('import-product',data,session)
    if(!match)return live
    if(live.partial)return {...match,cached:true}
    return {...match,...live,title:live.title||match.title,image:live.image||match.image,
      price:live.price??match.price,description:live.description||match.description,
      category:live.category==='Altro'?match.category:live.category}
   }catch(e){if(match)return {...match,cached:true};throw e}
 }
 const {data:result,error}=await client.rpc('fiocco',{action,payload:data})
 if(error)throw Error(error.code==='P0001'?error.message:'Operazione non riuscita. Verifica la connessione e riprova.')
 return {...defaults,...result}
}
function show(title,html,wide=false){
 modal.className=wide?'wide':''
 modal.innerHTML=`<div class="dialogHead"><h2 id="modalTitle">${h(title)}</h2><button class="round" aria-label="Chiudi" data-act="close">${icon('close')}</button></div><div class="inside">${html}<p class="error" role="alert"></p></div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function error(e){if(modal.open)$('#modal .error').textContent=e.message;else notify(e.message)}
const close=()=>{job++;modal.close()}
modal.onclick=e=>{if(e.target===modal&&e.clientX>=0){const r=modal.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)close()}}
modal.oncancel=()=>{job++}
function reset(){byCategory=false;byOccasion=false;occasion='Tutti';query=category=sort=limit=''}
function go(dest){
 if(location.hash!=='#'+dest)location.hash=dest
 else route()
}
function route(){
 if(!state)return
 close();reset()
 const parts=location.hash.slice(1).split('/')
 const [page,id]=parts
 const mode=parts.at(-1)
 if(mode==='categorie')byCategory=true
 const selectedOccasion=state.lists.find(n=>n.toLowerCase()===mode)
 if(selectedOccasion){byOccasion=true;occasion=selectedOccasion}
 tab=Object.hasOwn(pages,page)?page:'home';groupId=Number(id)||0;memberId=0
 render();window.scrollTo(0,0);mediaRoute()
}
window.onhashchange=route
$('#linkIcon').innerHTML=icon('link',25)
$('#import button').innerHTML=icon('plus',21)+'<span>Aggiungi</span>'
$('#import button').setAttribute('aria-label','Aggiungi regalo')
const shortLink=matchMedia('(max-width: 480px)')
function placeholder(){ input.placeholder=shortLink.matches?'Incolla un link…':'Incolla il link del prodotto…' }
shortLink.addEventListener('change',placeholder);placeholder()

let byCategory=false,byOccasion=false
function scope(){return tab==='gruppi'?currentGroup():tab==='wishlist'||tab==='coppia'?state.partner:null}
function scopeId(){return tab==='gruppi'?groupId:0}
function customCats(){return scope()?.categories||[]}
function categoryOf(g){
 const id=g.categoryMap?.[scopeId()]||g.customCategoryId
 return customCats().find(c=>c.id===id)?.name||g.category
}
function byName(a,b){return a.localeCompare(b,'it',{sensitivity:'base'})}
function groupItems(group){
 return group.members.filter(m=>!memberId||memberId===m.id).flatMap(m=>m.gifts.map(item=>({...item,by:m.self?'Tu':m.name,self:m.self})))
}
function categorySort(items){
 items.sort((a,b)=>byName(categoryOf(a),categoryOf(b))||byName(a.title,b.title))
}
function catTitle(g,i){
 if(!byCategory||category||i&&categoryOf(visible[i-1])===categoryOf(g))return ''
 return `<h3 class="catTitle">${h(categoryOf(g))}</h3>`
}
function catToggle(){
 return `<button class="outline byCat" data-act="toggleCategories" aria-pressed="${byCategory}">${byCategory?icon('gift',17)+'Occasioni':icon('tag',17)+'Categorie'}</button>`
}
function catBar(){
 const items=tab==='gruppi'?groupItems(currentGroup()):list()
 const names=[...new Set([...customCats().map(c=>c.name),...items.map(categoryOf)])].sort(byName)
 if(category&&!names.includes(category))names.push(category)
 return `<div class="catBar"><button class="chip" data-cat="" aria-pressed="${!category}">Tutte</button>
 ${names.map(n=>`<button class="chip" data-cat="${h(n)}" aria-pressed="${n===category}">${h(n)}</button>`).join('')}
 ${scope()?`<button class="chip newCat" data-act="createCategory">${icon('plus',17)}Nuova categoria</button>`:''}</div>`
}
function newCategory(){
 const id=scopeId()
 show('Nuova categoria',`<p>${id?'Per il gruppo “'+h(scope().name)+'”':'Per te e '+h(state.partner.name)}</p><form id="categoryForm"><label>Nome<input name="categoryName" autocomplete="off" maxlength="40" placeholder="Es. Viaggi" required></label><button class="primary">Crea categoria</button></form>`)
 $('#categoryForm input').focus()
 $('#categoryForm').onsubmit=async e=>{
  e.preventDefault()
  const f=e.target,btn=f.querySelector('button')
  btn.disabled=true
  try{
   state=await api('category/create',{name:f.categoryName.value.trim(),groupId:id})
   close();category='';render();notify('Categoria creata')
  }catch(err){error(err)}finally{btn.disabled=false}
 }
}
function selectCustom(cats,id,assigned,label){
 if(!cats?.length)return ''
 return `<label class="customSelect">${h(label)}<select data-scope="${id}"><option value="0">Categoria del prodotto</option>${cats.map(c=>`<option value="${c.id}" ${assigned===c.id?'selected':''}>${h(c.name)}</option>`).join('')}</select></label>`
}
function assignForm(g){
 if(!customCats().length||!(tab==='wishlist'||tab==='gruppi'&&g.self))return ''
 return `<form id="assignCategory">${selectCustom(customCats(),scopeId(),g.customCategoryId||g.categoryMap?.[scopeId()],scopeId()?'Categoria del gruppo':'Categoria di coppia')}<button class="outline">Salva categoria</button></form>`
}
function wireAssignment(g){
 const form=$('#assignCategory')
 if(!form)return
 form.onsubmit=async e=>{
  e.preventDefault()
  const categoryId=Number(form.querySelector('select').value)
  try{
   state=await api('category/assign',{giftId:g.id,groupId:scopeId(),categoryId})
   close();category='';render();notify('Categoria salvata')
  }catch(err){error(err)}
 }
}

const importForm=$('#import')
function drawHome(){
 const me=state.user,p=state.partner,groups=state.groups||[]
 const count=n=>n===1?'1 desiderio':n+' desideri'
 content.innerHTML=`<section class="together">
 <div><strong>${icon('heart',17)} ${me?'Ciao, '+h(me.name):'Wishlist condivise'}</strong>
 <h1>${p?'In coppia con <em>'+h(p.name)+'</em>':me?'Chi vuoi <em>invitare?</em>':'I desideri <em>tra noi.</em>'}</h1>
 <p>${p?(p.gifts.length?count(p.gifts.length)+' nella sua wishlist.':'La sua wishlist è ancora vuota.'):me?'Collega il tuo partner con un codice o crea un gruppo con gli amici.':'Crea la tua wishlist e condividila con il partner o con gli amici più stretti.'}</p>
 ${me?`<a class="primary" href="#coppia">${p?'Apri la sua wishlist':'Invita il partner'} ${icon('arrow',18)}</a>`:'<button class="primary" data-act="register">Crea la tua wishlist '+icon('arrow',18)+'</button>'}
 </div><img src="./insieme.svg" alt=""></section>
 <div class="spaces">
 <section class="space"><a href="#wishlist"><i>${icon('heart',24)}</i><h2>La mia wishlist</h2>${icon('arrow')}</a>
 <p>${me&&state.mine.length?count(state.mine.length)+' · Aggiungine un altro con un link.':'Hai visto qualcosa che ti piace? Salvalo qui.'}</p><div id="quick"></div></section>
 <section class="space"><a href="#gruppi"><i>${icon('people',24)}</i><h2>I miei gruppi</h2>${icon('arrow')}</a>
 ${groups.length?groups.slice(0,3).map(g=>`<a class="friends" href="#gruppi/${g.id}">${avatars(g)}<b>${h(g.name)}</b><small>${membersLabel(g)}</small></a>`).join(''):'<p>Una lista per gli amici, una per la famiglia. Scegli tu cosa condividere.</p>'}
 ${me?'<div class="actions"><button data-act="newGroup">'+icon('plus',17)+'Crea gruppo</button><button data-act="joinGroup">Ho un codice</button></div>':'<a class="startGroup" href="#gruppi">Scopri i gruppi '+icon('arrow',16)+'</a>'}</section></div>
 <a class="inspiration" href="#esplora">${icon('compass')} Esplora le idee regalo ${icon('arrow',16)}</a>`
 $('#quick').append(importForm)
}
function render(){
 $('nav').innerHTML=Object.entries(pages).filter(([k])=>k!=="esplora").map(([k,[i,t]])=>`<a href="#${k}" ${tab===k?'aria-current="page"':''}>${icon(i)}${t}</a>`).join('')
 $('#account').innerHTML=state.user?`<button class="profile" data-act="account"><b>${h(state.user.name[0].toUpperCase())}</b><span>${h(state.user.name)}</span>${icon('down',16)}</button>`:'<button data-act="login">Accedi</button><button class="primary" data-act="register">Registrati</button>'
 const pair=tab==='coppia',explore=tab==='esplora'
 $('.hero').hidden=pair||tab==='gruppi'||tab==='home'
 if(tab!=='home')$('.copy').append(importForm)
 $('#footnote').textContent=explore?'Prezzi indicativi. Verifica le offerte sul sito del negozio.':'Wishlist di coppia e di gruppo'
 if(tab==='home'){drawHome();return}
 if(!explore&&!state.user){
   content.innerHTML=`<div class="empty">${icon(pages[tab][0],40)}<h2>${tab==='gruppi'?'I miei gruppi':pair?'Condividete i vostri desideri':'La mia wishlist'}</h2><p>${tab==='gruppi'?'Accedi per creare un gruppo o entrare con un codice.':pair?'Crea il tuo account e invita il partner con un codice.':'Accedi per ritrovare i regali che desideri.'}</p><button class="primary" data-act="register">Registrati</button><button data-act="login">Accedi</button></div>`;return
 }
 if(tab==='gruppi'){drawGroups();return}
 if(pair&&!state.partner){pairing();return}
 const title=explore?'Idee regalo':pair?'Wishlist di '+state.partner.name:'La mia wishlist'
 content.innerHTML=`${pair?'<div class="paired">'+icon('couple')+'In coppia con '+h(state.partner.name)+'<button data-act="leave">Scollega</button></div>':''}
 <div class="toolbar"><h2>${h(title)}</h2>
 ${byCategory?'':`<div class="chips">${Object.entries(occ).filter(([n])=>n!=='Altro'||(!explore&&list().some(g=>g.occasion==='Altro'))).map(([n,i])=>`<button class="chip" aria-pressed="${occasion===n}" data-occ="${n}">${icon(i,18)}${n}</button>`).join('')}</div>`}
 <div class="tools">${catToggle()}<button class="round" data-act="search" aria-label="Cerca regali">${icon('search')}</button><button class="outline ${category||sort||limit?'on':''}" data-act="filter" aria-label="Filtri">${icon('filter',18)}<span>Filtri</span></button></div></div>
 ${byCategory?catBar():''}
 <div id="searchBox" ${query?'':'hidden'}>${icon('search')}<input type="search" placeholder="Cerca un regalo o un negozio" aria-label="Cerca" value="${h(query)}"><button data-act="search" aria-label="Chiudi ricerca">${icon('close')}</button></div>
 <div id="grid"></div>`
 $('#searchBox input').oninput=e=>{query=e.target.value;grid()};grid()
}
function list(){return tab==='esplora'?state.catalog:tab==='wishlist'?state.mine:state.partner.gifts}
function merchant(g){
 if(!g.url)return g.category
 const site=new URL(g.url).hostname.replace(/^(www\.|eu\.)/,'')
 return ({'amazon.it':'Amazon','mediaworld.it':'MediaWorld','cactusforyou.com':'Cactus For You','carpisa.it':'Carpisa','stanley1913.com':'Stanley','ikea.com':'IKEA','lush.com':'Lush','moleskine.com':'Moleskine','bialetti.com':'Bialetti'})[site]||site
}
function price(g){
 if(g.price==null||g.price==='')return ''
 return new Intl.NumberFormat('it-IT',{style:'currency',currency:g.currency||'EUR'}).format(g.price)
}
function photo(g){
 const index=defaults.catalog.findIndex(item=>item.image===g.image)
 return `<div class="photo tone${index>=0?index:g.id%8||0} ${index<0?'external':''}">${icon('gift',54)}${g.image?`<img alt="" src="${h(g.image)}" loading="lazy" referrerpolicy="no-referrer">`:''}</div>`
}
document.addEventListener('error',e=>{if(e.target.matches?.('.photo img'))e.target.remove()},true)
function saved(g){return state.mine.find(a=>a.url&&a.url===g.url)}
function grid(){
 visible=list().filter(g=>(occasion==='Tutti'||occasion===g.occasion)&&(!category||categoryOf(g)===category)&&(!limit||g.price!=null&&g.currency==='EUR'&&g.price<=Number(limit))&&[g.title,merchant(g),categoryOf(g),g.category,g.description].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 if(byCategory)categorySort(visible)
 else if(sort==='az')visible.sort((a,b)=>a.title.localeCompare(b.title,'it'))
 if(sort==='up'||sort==='down')visible.sort((a,b)=>a.price==null?1:b.price==null?-1:(a.price-b.price)*(sort==='up'?1:-1))
 $('#grid').innerHTML=visible.map((g,i)=>{
 const active=tab==='wishlist'||!!saved(g)
 return `${catTitle(g,i)}<article><button class="card" data-detail="${i}">${photo(g)}<span class="source">${h(merchant(g))}${byCategory?' · '+h(categoryOf(g)):''} ${g.url?icon('arrow',13):''}</span><strong>${h(g.title)}</strong><span class="amount">${price(g)}</span></button>
 ${tab==='coppia'?'':`<button class="like ${active?'active':''}" aria-label="${active?'Rimuovi dalla wishlist':'Aggiungi alla wishlist'} · ${h(g.title)}" data-like="${i}">${icon('heart',21)}</button>`}</article>`
 }).join('')||`<div class="empty">${icon('gift',38)}<h2>${list().length?'Nessun risultato':'Ancora nessun desiderio'}</h2>${list().length?'<button data-act="reset">Azzera filtri e ricerca</button>':tab==='wishlist'?'<p>Usa il link di un negozio o scegli un’idea da Esplora.</p><button class="primary" data-act="browse">Esplora</button>':'<p>Qui vedrai i regali aggiunti dal partner.</p>'}</div>`
}

let groupId=0,memberId=0
function currentGroup(){return (state.groups||[]).find(g=>g.id===groupId)}
function membersLabel(g){return g.members.length===1?'1 persona':g.members.length+' persone'}
function avatars(g){
 return `<span class="avatars" aria-hidden="true">${g.members.slice(0,5).map((m,i)=>`<b class="tone${i}">${h(m.name[0].toUpperCase())}</b>`).join('')}</span>`
}
function coupleBanner(){
 const p=state.partner
 return `<a class="coupleBanner" href="#coppia">
 <div><h1>${p?'In coppia con <em>'+h(p.name)+'</em>':'La tua coppia'}</h1>
 <span class="primary">${icon('heart',18)}${p?'Vedi la sua wishlist':'Invita il partner'} ${icon('arrow',17)}</span></div>
 <svg class="pairArt" viewBox="0 0 360 184" aria-hidden="true" fill="none" stroke="#432328" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8">
 <ellipse cx="176" cy="166" rx="113" ry="7" stroke="none" fill="#edb7ac"/>
 <path d="M116 132q-15 17-11 30m29-27 4 25m75-25-4 26m24-33q11 14 11 31" stroke-width="6"/>
 <path fill="#fffdf5" d="M107 154q-17-7-21 5-2 7 11 6h13q5-6-3-11Zm26 3q5-6 15 0t0 9h-14q-6-1-1-9Zm83-1q-10-6-18 2t6 8h13Zm23 1q8-10 20 1t-21 7Z"/>
 <g transform="rotate(-12 125 96)">
 <path d="M124 147C96 125 52 96 63 63 71 38 102 35 124 64 148 32 183 49 184 77 185 102 150 131 124 147Z" fill="#f95361"/>
 <path d="M77 69q2-9 12-12" stroke="white" stroke-width="5"/>
 <path d="M105 87q5-9 11 0m26 0q5-9 11 0m-31 6q7 12 15 0"/>
 <path d="M97 96h7m50 0h7" stroke="#ffb5ad" stroke-width="6"/>
 </g>
 <g transform="rotate(13 228 94)">
 <path d="M229 147C198 125 155 94 166 62 175 35 210 38 229 63 251 34 286 43 290 72 293 101 255 130 229 147Z" fill="#ffabbf"/>
 <path d="M179 67q3-9 11-11" stroke="white" stroke-width="5"/>
 <path d="M198 85q5 9 11 0m25 0q5 9 11 0m-30 9q7 10 14 0"/>
 <path d="M191 96h7m47 0h7" stroke="#fc6c80" stroke-width="6"/>
 </g>
 <path d="M176 34C168 27 153 18 163 11Q171 6 176 16C180 4 198 10 190 21Z" stroke="none" fill="#e53343"/>
 <path d="M40 95q2 15 13 16-11 3-13 17-2-14-13-17 11-1 13-16ZM302 13q1 14 12 16-11 2-12 16-2-14-13-16 11-2 13-16Z" fill="#ffcc47" stroke-width="2.1"/>
 <path d="M51 46 39 41m22-6-6-11m247 91 8 8m-3-20 12 3" stroke="#ec4647" stroke-width="4"/>
 </svg></a>`
}
function drawGroups(){
 const groups=state.groups||[]
 const group=currentGroup()
 if(group){
   const selected=group.members.find(m=>m.id===memberId)
   if(!selected)memberId=0
   content.innerHTML=`<div class="groupPage">
   <a class="back" href="#gruppi">← Tutti i gruppi</a>
   <div class="groupTop"><div><h2>${h(group.name)}</h2><p>${membersLabel(group)} · ${group.admin?'Amministri questo gruppo':'Fai parte del gruppo'}</p></div>
   <div class="rowActions">${group.admin?`<button class="outline" data-act="code" data-id="${group.id}">${icon('link')}Invita</button>`:''}
   <button class="primary" data-act="share">${icon('plus')}Condividi regalo</button></div></div>
   <div class="groupModes"><button data-act="peopleView" aria-pressed="${!byCategory&&!byOccasion}">Persone</button><button data-act="occasionView" aria-pressed="${byOccasion}">Occasioni</button><button data-act="toggleCategories" aria-pressed="${byCategory}">Categorie</button></div>
   <div class="groupView">${byCategory?'':byOccasion?`<div class="chips">${Object.entries(occ).filter(([n])=>n!=='Altro'||groupItems(group).some(g=>g.occasion==='Altro')).map(([n,i])=>`<button class="chip" aria-pressed="${occasion===n}" data-occ="${n}">${icon(i,18)}${n}</button>`).join('')}</div>`:`<div class="members"><button class="chip" data-member="0" aria-pressed="${!memberId}">Tutti</button>
   ${group.members.map(m=>`<button class="chip" data-member="${m.id}" aria-pressed="${m.id===memberId}">${h(m.self?'Tu':m.name)} <small>${m.gifts.length}</small></button>`).join('')}</div>`}</div>
   ${byCategory?catBar():''}<div id="grid"></div><button class="exitGroup" data-act="exitGroup">${group.admin?'Elimina gruppo':'Esci dal gruppo'}</button></div>`
   visible=groupItems(group).filter(g=>(!category||categoryOf(g)===category)&&(occasion==='Tutti'||g.occasion===occasion))
   if(byCategory)categorySort(visible)
   $('#grid').innerHTML=visible.map((g,i)=>`${catTitle(g,i)}<article><button class="card" data-detail="${i}">${photo(g)}<span class="source">${h(g.by)} · ${h(byCategory?categoryOf(g):g.occasion)}</span><strong>${h(g.title)}</strong><span class="amount">${price(g)}</span></button></article>`).join('')||
    `<div class="empty">${icon('gift',37)}<h2>Nessun regalo condiviso</h2><p>${selected&&!selected.self?'Qui vedrai i desideri che questa persona condividerà.':'Scegli quali regali della tua wishlist mostrare al gruppo.'}</p></div>`
   return
 }
 content.innerHTML=`<div class="groupPage">${coupleBanner()}
 <div class="groupTop"><div><h2>I miei gruppi</h2><p>Decidi tu quali regali mostrare in ogni gruppo.</p></div>
 <div class="rowActions"><button class="outline" data-act="joinGroup">${icon('link',18)}Ho un codice</button><button class="primary" data-act="newGroup">${icon('plus',18)}Crea gruppo</button></div></div>
 <div class="groupList">${groups.map(g=>`<a class="groupTile" href="#gruppi/${g.id}">${avatars(g)}<h3>${h(g.name)}</h3><span>${membersLabel(g)} · ${g.admin?'Amministro':'Partecipo'} ${icon('arrow',18)}</span></a>`).join('')||`<div class="empty">${icon('people',40)}<h2>Con chi vuoi condividere i desideri?</h2><p>Crea un gruppo per la famiglia o per gli amici, oppure entra con il loro codice.</p></div>`}</div>
 </div>`
}
function invitation(type){
 const couple=type==='couple'
 const name=state.partner?.name
 const switcher=`<div class="inviteTabs"><button aria-pressed="${couple}" data-act="newCouple">${icon('heart',17)}Coppia</button><button aria-pressed="${!couple}" data-act="newGroup">${icon('people',19)}Gruppo</button></div>`
 let html=''
 if(couple){
    html=name?`<p>Sei già in coppia con ${h(name)}. Puoi creare anche più gruppi.</p><button class="outline" data-act="pairing">Vedi coppia</button>`:
    `<p>Un invito per due persone. Dopo il collegamento vedrete le vostre wishlist complete.</p>${inviteCode(state.user.invite,0)}`
 }else{
    html=`<p>Più persone possono entrare con lo stesso codice. Scegli tu quali regali condividere.</p>
    <form id="createGroup"><label>Nome del gruppo<input name="groupName" placeholder="Es. Famiglia" maxlength="50" required autocomplete="off"></label>
    <button class="primary">Crea gruppo e genera codice</button></form>`
 }
 show('Nuovo invito',switcher+html)
 if(!couple)$('#createGroup').onsubmit=async e=>{
   e.preventDefault()
   const f=e.target,btn=f.querySelector('button')
   btn.disabled=true
   try{
    const before=new Set((state.groups||[]).map(g=>g.id))
    const result=await api('group/create',{name:f.groupName.value})
    state=result
    const g=state.groups.find(g=>!before.has(g.id)&&g.admin)
    render();groupCode(g.id)
   }catch(err){error(err)}finally{btn.disabled=false}
 }
}
function inviteCode(code,id){
 return `<div class="codeBlock">${code?`<strong class="code">${h(code)}</strong>
 <button class="primary" data-act="copyCode" data-id="${id}">Copia codice</button>`:''}
 <button class="${code?'switch':'primary'}" data-act="refreshCode" data-id="${id}">${id?'Genera nuovo codice':code?'Sostituisci codice':'Genera codice'}</button></div>`
}
function groupCode(id){
 const g=state.groups.find(g=>g.id===id)
 show(g.name,`<p>${g.invite?'Vale 24 ore. Un nuovo codice sostituisce il precedente.':'Il codice è scaduto. Puoi generarne uno nuovo per 24 ore.'} Membri e regali resteranno invariati.</p>
 ${inviteCode(g.invite,id)}<button class="outline groupOpen" data-act="openGroup" data-id="${id}">Apri gruppo ${icon('arrow',17)}</button>`)
}
function joinForm(){
 return `<form id="pair"><input name="code" aria-label="Codice di invito" required placeholder="Codice di invito" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="primary">Usa codice</button></form>`
}
function wireJoin(){
 $('#pair').onsubmit=async e=>{
  e.preventDefault()
  const code=e.target.code.value.trim().toUpperCase()
  const group=code.startsWith('G')
  const btn=e.target.querySelector('button');btn.disabled=true
  try{
   const before=new Set((state.groups||[]).map(g=>g.id))
   state=await api(group?'group/join':'join',{code})
   close()
   if(group){
    const added=state.groups.find(g=>!before.has(g.id))
    go(added?'gruppi/'+added.id:'gruppi');notify('Hai aderito al gruppo')
   }else{go('coppia');notify('Account collegati')}
  }catch(err){error(err)}finally{btn.disabled=false}
 }
}
function pairing(){
 content.innerHTML=`<div class="pairing"><h1>In coppia</h1><p>Collegate due account per vedere le vostre wishlist. Ognuno modifica solo la propria.</p>
 <div class="twocol"><section><h2>Invita il partner</h2><p>Il codice di coppia dura 24 ore e si usa una sola volta.</p>
 ${state.user.invite?`<strong class="code">${state.user.invite}</strong><button class="primary" data-act="copyCode" data-id="0">Copia codice</button>`:''}
 <button class="outline" data-act="newCouple">${state.user.invite?'Gestisci invito':'Crea invito'}</button></section>
 <section><h2>Hai un codice?</h2><p>Inserisci il codice ricevuto per collegare la coppia o entrare in un gruppo.</p>${joinForm()}</section></div>
 <a class="coupleLink" href="#gruppi">${icon('people')}Vai ai gruppi ${icon('arrow',16)}</a></div>`
 wireJoin()
}
function chooseGift(){
 const group=currentGroup()
 const items=state.mine.filter(g=>!(g.groupIds||[]).includes(group.id))
 show('Condividi un regalo',`<p>Scegli un desiderio da condividere con “${h(group.name)}”. Anche la descrizione sarà visibile.</p>
 <div class="giftPicker">${items.map(g=>`<button data-act="shareOne" data-id="${g.id}">${photo(g)}<span>${h(g.title)}</span>${icon('plus',18)}</button>`).join('')||'<p>Nessun altro regalo da condividere.</p>'}</div><button class="outline groupOpen" data-act="myList">Vai alla mia wishlist</button>`)
}
async function toggleShare(id,add){
 const g=state.mine.find(item=>item.id===id)
 const groups=new Set(g.groupIds||[])
 if(add)groups.add(groupId);else groups.delete(groupId)
 state=await api('save',{...g,groupIds:[...groups]})
 close();memberId=0;render();notify(add?'Regalo condiviso':'Regalo rimosso solo dal gruppo')
}
function sharingFields(g){
 if(!state.groups?.length)return ''
 return `<fieldset class="shareFields"><legend>Condividi anche con</legend>
 ${state.groups.map(group=>`<label><input type="checkbox" name="groupIds" value="${group.id}" ${g.groupIds?.includes(group.id)?'checked':''}>${h(group.name)}</label>${selectCustom(group.categories,group.id,g.categoryMap?.[group.id],'Categoria in '+group.name)}`).join('')}
 <p>${state.partner?'Il partner vede sempre la tua wishlist. ':''}I gruppi vedono solo i regali che selezioni.</p></fieldset>`
}

let identityLib
function googleLibrary(){
 if(window.google?.accounts?.id)return Promise.resolve(window.google.accounts.id)
 if(!identityLib)identityLib=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='https://accounts.google.com/gsi/client?hl=it'
  script.async=true
  script.referrerPolicy='strict-origin-when-cross-origin'
  const fail=()=>{clearTimeout(timer);identityLib=undefined;script.remove();reject(Error('Google non disponibile. Riprova in Safari, Edge o Chrome.'))}
  const timer=setTimeout(fail,15000)
  script.onerror=fail
  script.onload=()=>{clearTimeout(timer);if(window.google?.accounts?.id)resolve(window.google.accounts.id);else fail()}
  document.head.append(script)
 })
 return identityLib
}
async function googleButton(box,mode,done){
 const link=mode==='link'
 let active=()=>box.isConnected&&modal.open
 const fail=err=>{
  if(!active())return
  box.innerHTML=`<small>${h(err.message||'Accesso non disponibile.')}</small><button type="button" class="outline">Riprova con Google</button>`
  box.querySelector('button').onclick=()=>googleButton(box,mode,done)
 }
 const session=async()=>link?(await client.auth.getSession()).data.session:null
 box.innerHTML='<small>Caricamento di Google…</small>'
 try{
  const current=await session()
  if(link&&!current)throw Error('Accedi nuovamente per collegare Google.')
  const [gis,start]=await Promise.all([googleLibrary(),requestFunction('fiocco-google',{action:'start',mode},current)])
  if(!active())return
  let busy=false
  const callback=async response=>{
   if(!active()||busy||!response.credential)return
   busy=true
   try{
    const authForm=$('#auth')
    if(authForm?.querySelector('button')?.disabled)return
    if(authForm)authForm.querySelector('button').disabled=true
    box.innerHTML='<small>Verifica con Google…</small>'
    const result=await requestFunction('fiocco-google',{action:'finish',mode,credential:response.credential},await session())
    if(!active())return
    if(link){
      if(!result.linked)throw Error('Collegamento non riuscito.')
      close();notify('Google collegato alla tua wishlist')
      return
    }
    const {error:e}=await client.auth.setSession({access_token:result.access_token,refresh_token:result.refresh_token})
    if(e)throw Error('Accesso non riuscito. Riprova.')
    state=await api('state')
    const email=authForm?.querySelector('[name=welcome]')?.value?.trim()
    if(result.created&&email&&authForm.querySelector('[name=welcome]').validity.valid){
      requestFunction('fiocco-welcome',{action:'request',email,optIn:true},result).catch(()=>notify('Profilo creato. Email di benvenuto non disponibile.'))
    }
    close();render()
    if(done)done()
    else notify(result.created?'Account creato con Google':'Accesso effettuato')
   }catch(e){if(active()&&$('#auth button'))$('#auth button').disabled=false;fail(e)}
  }
  gis.initialize({client_id:start.clientId,nonce:start.nonce,callback,ux_mode:'popup',auto_select:false,button_auto_select:false,use_fedcm_for_button:true})
  box.replaceChildren()
  gis.renderButton(box,{type:'standard',theme:'outline',size:'large',text:'continue_with',locale:'it',shape:'pill',width:Math.min(390,Math.floor(box.getBoundingClientRect().width)-2)})
 }catch(err){fail(err)}
}
async function account(){
 show('Il tuo account',`<h3>${h(state.user.name)}</h3><div id="linked" class="linked"><small>Verifica dei metodi di accesso…</small></div><button class="outline" data-act="pairing">${icon('couple')}In coppia</button><button data-act="logout">Esci</button>`)
 const box=$('#linked')
 try{
  const {data:{session}}=await client.auth.getSession()
  const status=await requestFunction('fiocco-google',{action:'status'},session)
  if(!box.isConnected)return
  box.innerHTML=status.linked?`<b>${icon('check')} Google collegato</b><p>Puoi accedere con Google${session?.user.app_metadata.fiocco_passkey?' o con la passkey':''}.</p>`:
   '<p>Accedi anche con Google e conserva la tua wishlist, la coppia e i gruppi.</p><button class="primary" data-act="linkGoogle">Collega Google</button>'
 }catch{box.innerHTML='<button data-act="account">Riprova a verificare Google</button>'}
}
function linkGoogle(){
 show('Collega Google',`<p>Usa un tuo account Google per accedere anche al profilo di ${h(state.user.name)}. La passkey rimarrà attiva.</p><div class="googleBox" id="linkG"></div><button class="switch" data-act="account">Annulla</button>`)
 googleButton($('#linkG'),'link')
}

function auth(register,after){
 pending=after
 show(register?'Crea il tuo account':'Accedi a Fiocco',`${after?'<p>Il regalo resta qui mentre accedi.</p>':''}
 <div id="googleAuth" class="googleBox"></div>
 <small class="authNote">Hai già una wishlist con passkey? Accedi prima con la passkey, poi scegli “Collega Google” nel tuo profilo.</small>
 <div class="divider">oppure</div>
 <form id="auth">${register?'<label>Nome per la passkey<input name="name" required maxlength="40" autocomplete="given-name"></label>':''}
 <button class="primary">${register?'Registrati con passkey':'Accedi con passkey'}</button></form>
 <button class="switch" data-act="switch">${register?'Hai già un account? Accedi':'Prima volta qui? Registrati'}</button>
 <small class="authNote">Con Google usiamo il tuo nome e un identificativo per ritrovare la lista. <a href="./privacy.html" target="_blank" rel="noopener">Privacy</a></small>`)
 googleButton($('#googleAuth'),'login',after)
 const authForm=$('#auth')
 if(register)requestFunction('fiocco-welcome',{action:'status'}).then(({ready})=>{
    if(!ready||!authForm.isConnected||authForm.querySelector('button').disabled)return
    authForm.querySelector('button').insertAdjacentHTML('beforebegin','<label>Email di benvenuto (facoltativa)<input type="email" name="welcome" autocomplete="email" maxlength="254" placeholder="La tua email"><small>Compila questo campo se vuoi ricevere un solo messaggio di benvenuto. Non serve per accedere.</small></label>')
 }).catch(()=>{})
 authForm.onsubmit=async e=>{
  e.preventDefault();const form=e.target,btn=form.querySelector('button');btn.disabled=true
  try{
   if(!window.PublicKeyCredential||!window.isSecureContext)throw Error('Apri il sito in un browser aggiornato, come Chrome, Edge o Safari.')
   const name=String(new FormData(form).get('name')||'').trim()
   const welcome=register?String(new FormData(form).get('welcome')||'').trim():''
   if(register&&!name)throw Error('Inserisci il tuo nome.')
   const action=register?'register':'login'
   const {challengeId,options}=await requestFunction('fiocco-passkey',{action:action+'-options',name})
   if(!form.isConnected||!modal.open)return
   const webauthn=window.SimpleWebAuthnBrowser
   const credential=await (register?webauthn.startRegistration({optionsJSON:options}):webauthn.startAuthentication({optionsJSON:options}))
   const tokens=await requestFunction('fiocco-passkey',{action:action+'-verify',challengeId,credential})
   const {error:sessionError}=await client.auth.setSession({access_token:tokens.access_token,refresh_token:tokens.refresh_token})
   if(sessionError)throw Error('Riprova l’accesso con la passkey salvata.')
   state=await api('state')
   close();render();if(after)after()
   else notify(register?'Account creato':'Accesso effettuato')
   if(welcome)requestFunction('fiocco-welcome',{action:'request',email:welcome,optIn:true},tokens)
    .catch(()=>notify('Profilo creato. Email di benvenuto non disponibile.'))
  }catch(err){
   if(err.name==='NotAllowedError'||err.name==='AbortError'||err.name==='WebAuthnError')error(Error('Accesso annullato o passkey non disponibile. Riprova dal browser del dispositivo.'))
   else error(err)
  }finally{btn.disabled=false}
 }
}
function options(values,value){return values.map(v=>`<option ${v===value?'selected':''}>${h(v)}</option>`).join('')}
// Read a selection only when the user explicitly pastes into this field.
// The clipboard markup stays in an inert template. Only the editable text
// and the chosen public image URL can reach a saved gift.
function mediaId(value){
 try{
   const u=new URL(value)
   if(u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&/^(www\.)?mediaworld\.it$/.test(u.hostname))
     return u.pathname.match(/^\/it\/product\/[^/]*-(\d{5,12})\.html$/i)?.[1]
 }catch{}
}

// Runs only in the open store tab or on an inert selection pasted by the user.
function mediaFields(root,url){
 const text=sel=>root.querySelector(sel)?.textContent.replace(/\s+/g,' ').trim()||''
 const meta=key=>root.querySelector('meta[property="'+key+'"]')?.getAttribute('content')||''
 const title=text('h1')||meta('og:title')
 const description=text('[data-test="pdp-description-content"] p')||meta('og:description')||text('[data-test="pdp-description-content"]')
 const image=root.querySelector('img[data-sctrack="pdp-gallery-image"],[data-test="mms-pdp-gallery"] img,img.pdp-gallery-image')?.getAttribute('src')||meta('og:image')
 const whole=text('[data-test="branded-price-whole-value"]').replace(/\D/g,'')
 const fraction=text('[data-test="branded-price-decimal-value"]').replace(/\D/g,'')
 const amount=whole?whole+'.'+fraction:text('[data-test="mms-product-price"]').match(/[\d.]+,\d\d\s*€/)?.[0].replace(/\./g,'').replace(',','.').replace(/[€\s]/g,'')
 return {url,title:title.slice(0,170),description:description.slice(0,600),price:Number(amount)||null,image:/^https:\/\/assets\.mmsrg\.com\//i.test(image)?image.slice(0,3000):''}
}

function mediaGift(data){
 if(!mediaId(data?.url)||typeof data.title!=='string'||!data.title.trim())return
 const url=new URL(data.url)
 const title=data.title.trim().slice(0,170)
 let image=''
 try{
   const u=new URL(data.image)
   if(u.origin==='https://assets.mmsrg.com'&&!u.username&&!u.password&&u.href.length<=3000)image=u.href
 }catch{}
 return {url:url.origin+url.pathname,title,image,description:typeof data.description==='string'?data.description.slice(0,600):'',
   price:Number.isFinite(data.price)&&data.price>0&&data.price<10000000?Math.round(data.price*100)/100:null,currency:'EUR',
   category:/lego|puzzle|gioco|videogioco/i.test(title)?'Hobby':/caffett|lavatrice|frigo|aspirapolver|forno|cucina/i.test(title)?'Casa':/phon\b|rasoio|asciugacapelli/i.test(title)?'Beauty':'Tecnologia'}
}

function sendMedia(read,valid){
 const url=location.origin+location.pathname
 if(!valid(url))return alert('Apri prima un prodotto su MediaWorld Italia.')
 const gift=read(document,url)
 if(!gift.title)return alert('Attendi che il prodotto sia visibile e riprova.')
 location.assign('https://ny4p0.github.io/fiocco/#mw='+encodeURIComponent(JSON.stringify(gift)))
}

function mediaHelp(){
 show('Da MediaWorld a Fiocco','<p>Trascina il pulsante nella barra dei preferiti del computer. Poi apri un prodotto su MediaWorld Italia e scegli il preferito.</p><a id="mediaMark" draggable="true" class="outline">Aggiungi a Fiocco</a><p>Dal telefono puoi anche copiare la scheda del prodotto. Incolla il link in Fiocco, poi incolla la selezione in “Dettagli copiati dal negozio”.</p><p>Il preferito legge solo i dettagli del prodotto. Controllali prima di salvare.</p>')
 const mark=$('#mediaMark')
 mark.href='javascript:'+encodeURIComponent('void ('+sendMedia.toString()+')('+mediaFields.toString()+','+mediaId.toString()+')')
 mark.onclick=e=>{e.preventDefault();notify('Trascina il pulsante nella barra dei preferiti.')}
}

function mediaRoute(){
 if(location.hash==='#mediaworld'){mediaHelp();return}
 if(!location.hash.startsWith('#mw='))return
 const value=location.hash.slice(4)
 history.replaceState(null,'',location.pathname+location.search)
 let gift
 try{if(value.length<22000)gift=mediaGift(JSON.parse(decodeURIComponent(value)))}catch{}
 if(!gift){notify('Scheda MediaWorld non valida');return}
 const open=()=>edit(gift,'Da MediaWorld. Controlla i dettagli prima di salvare.')
 if(state.user)open()
 else auth(false,open)
}

async function readProductPage(form,html){
 const field=key=>form.elements.namedItem(key)
 const feedback=form.querySelector('#pasteFeedback')
 try{
   if(html.length>8000000)throw Error()
   const {parse}=await import('./product.js')
   const product=parse(html,field('url').value)
   if(!product.image&&!product.price&&!product.description)throw Error()
   if(!form.isConnected)return
   for(const key of ['title','image','description','price','category']){
     const el=field(key)
     if(!product[key]||el.value&&el.value!==el.defaultValue&&!(key==='category'&&el.value==='Altro'))continue
     if(key==='price'){
       const currency=field('currency')
       if(!Array.from(currency.options).some(o=>o.value===product.currency))currency.add(new Option(product.currency,product.currency))
       currency.value=product.currency
     }
     el.value=product[key]
   }
   field('image').dispatchEvent(new Event('change'))
   feedback.textContent='Dati letti sul dispositivo. Verifica che corrispondano al prodotto.'
 }catch{feedback.textContent='Nessuna scheda leggibile. Prova a copiare il titolo e il prezzo dal negozio.'}
}

function pasteProduct(event,form){
 const clipboard=event.clipboardData
 if(!clipboard)return
 event.preventDefault()
 const text=clipboard.getData('text/plain').slice(0,8000)
 const html=clipboard.getData('text/html')
 if(html.length<=8000000&&/<script[^>]*application\/ld\+json/i.test(html)){
   readProductPage(form,html)
   return
 }
 const template=document.createElement('template')
 if(html.length<(mediaId(form.elements.namedItem("url").value)?3500000:350000))template.innerHTML=html
 const fragment=template.content
 const field=name=>form.elements.namedItem(name)
 if(mediaId(field('url').value)&&fragment.querySelector('h1')&&fragment.querySelector('[data-test="mms-product-price"],.pdp-gallery-image')){
   const gift=mediaGift(mediaFields(fragment,field('url').value))
   if(gift){
     for(const key of ['title','image','description','price','category']){
       const el=field(key)
       if(gift[key]&&(!el.value||el.value===el.defaultValue||key==='category'&&el.value==='Altro'))el.value=gift[key]
     }
     field('image').dispatchEvent(new Event('change'))
     form.querySelector('#pasteFeedback').textContent='Scheda MediaWorld importata. Controlla prima di salvare.'
     return
   }
 }
 if(html.length<=8000000&&/<h1\b/i.test(html)&&/<img\b/i.test(html)&&/product|gallery|itemprop/i.test(html)){
   readProductPage(form,html)
   return
 }
 const getText=selector=>fragment.querySelector(selector)?.textContent.trim().replace(/\s+/g,' ')||''
 const amount=/(?:€|£|\$|\bEUR\b|\bUSD\b|\bGBP\b)\s*\d[\d.,]*|\d[\d.,]*\s*(?:€|£|\$|\bEUR\b|\bUSD\b|\bGBP\b)/i
 const lines=text.split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!/https?:\/\//i.test(s))
 const found=(getText('[itemprop="price"], .price, .amount')||text).match(amount)?.[0]
 const name=getText('h1, [itemprop="name"], .product-title, .product_title')||lines[0]?.replace(amount,'').replace(/[\s|·–-]+$/,'').trim()
 const desc=getText('[itemprop="description"], .product-description, .product__description')
 let changed=false
 if(name&&name.length<=170 && (!field('title').value||field('title').value===field('title').defaultValue)){
   field('title').value=name
   changed=true
 }
 if(found&&!field('price').value){
   const value=Number(found.replace(/[^\d.,]/g,'').replace(/[.,](?=\d{3}(?:[.,]|$))/g,'').replace(',','.'))
   if(value>0&&value<=9999999){
     field('price').value=String(Math.round(value*100)/100)
     field('currency').value=/£|GBP/i.test(found)?'GBP':/\$|USD/i.test(found)?'USD':'EUR'
     changed=true
   }
 }
 if(desc&&!field('description').value){field('description').value=desc.slice(0,600);changed=true}
 if(!field('image').value){
   for(const img of Array.from(fragment.querySelectorAll('img')).slice(0,10)){
     const src=img.getAttribute('data-src')||img.getAttribute('src')
     if(!src||/logo|favicon|placeholder|avatar|pixel|spacer/i.test(src))continue
     try{
       const u=new URL(src,field('url').value)
       if(u.protocol!=='https:'||u.port||u.username||u.password||u.href.length>3000||
          !/^[\w.-]+\.[a-z]{2,}$/i.test(u.hostname)||/\.(?:local|localhost|internal|home|lan|arpa)$/i.test(u.hostname))continue
       field('image').value=u.href
       field('image').dispatchEvent(new Event('change'))
       changed=true
       break
     }catch{}
   }
 }
 const feedback=form.querySelector('#pasteFeedback')
 feedback.textContent=changed?'Dati inseriti. Controlla la scheda prima di salvarla.':'Copia nome e prezzo dalla pagina del prodotto e riprova.'
}

function photoChoice(form,images){
 const preview=form.querySelector('#preview'), button=form.querySelector('#nextPhoto')
 const field=form.elements.namedItem('image')
 let index=0
 const failed=new Set()
 function choose(i){
   index=i
   field.value=images[i]
   preview.innerHTML=photo({image:field.value})
   button.querySelector('span').textContent='Cambia · '+(index+1)+'/'+images.length
 }
 if(button){
   button.onclick=()=>choose((index+1)%images.length)
   preview.addEventListener('error',event=>{
     if(event.target.getAttribute('src')!==images[index]||field.value!==images[index])return
     failed.add(index)
     const next=images.findIndex((src,i)=>!failed.has(i))
     if(next>=0)choose(next)
     else{field.value='';button.replaceWith(preview)}
   },true)
 }
 field.onchange=()=>{
   const value=field.value.trim()
   if(!value||/^https:\/\//i.test(value))preview.innerHTML=photo({image:value})
 }
}

function edit(g={},notice=''){
 const images=Array.isArray(g.images)?g.images.filter(v=>typeof v==='string'&&v.startsWith('https://')).slice(0,6):[]
 const canPaste=g.partial||(!g.id&&g.url&&!g.image&&!g.cached)
 if(g.partial)notice=g.title?'Anteprima non disponibile. Controlla il nome ricavato dal link.':'Anteprima non disponibile. Puoi completare la scheda qui.'
 const local=false
 const currencies=[...new Set(['EUR','USD','GBP','CHF',g.currency].filter(Boolean))]
 show(g.id?'Modifica regalo':'Aggiungi regalo',`${notice?`<p class="notice">${h(notice)}</p>`:''}
 <form id="editor">
 ${canPaste&&mediaId(g.url)?'<a href="#mediaworld" class="outline" target="_blank" rel="noopener">Importa con il preferito MediaWorld</a>':''}
 ${canPaste?'<label>Dettagli copiati dal negozio<input type="text" id="pasteProduct" autocomplete="off" placeholder="Incolla qui nome e prezzo…"><small id="pasteFeedback" role="status">Seleziona anche la foto per includerla, quando disponibile.</small></label><details><summary>Leggi una pagina salvata</summary><p>Salva la pagina del prodotto in formato HTML dal browser. Fiocco legge il file sul dispositivo. Controlla i dati prima di salvarli.</p><input id="savedProduct" type="file" accept=".htm,.html,text/html" aria-label="Pagina prodotto HTML"></details>':''}
 <div class="summary">${images.length>1?'<button type="button" class="photoChoice" id="nextPhoto" aria-label="Cambia foto del regalo">':''}<div id="preview">${photo(g)}</div>${images.length>1?'<span aria-live="polite">Cambia · 1/'+images.length+'</span></button>':''}<label>Nome del regalo<input required maxlength="170" name="title" value="${h(g.title)}" placeholder="Il tuo desiderio"></label></div>
 <div class="fields"><label>Occasione<select name="occasion">${options(state.lists,g.occasion||(occasion==='Tutti'?'Natale':occasion))}</select></label>
 <label>Categoria<select name="category">${options(state.cats,g.category||'Altro')}</select></label></div>
 ${selectCustom(state.partner?.categories,0,g.categoryMap?.[0],'Categoria di coppia')}
 ${sharingFields(g)}
 <label>Descrizione<textarea rows="3" name="description" maxlength="600" placeholder="Colore, taglia o dettagli…">${h(g.description)}</textarea></label>
 <div class="fields"><label>Prezzo<input type="number" step=".01" min="0" max="9999999" inputmode="decimal" name="price" placeholder="Facoltativo" value="${h(g.price)}"></label><label>Valuta<select name="currency">${options(currencies,g.currency)}</select></label></div>
 <label>Link del prodotto<input type="url" name="url" maxlength="3000" placeholder="https://…" value="${h(g.url)}"></label>
 <label>Link della foto<input type="url" name="image" maxlength="3000" placeholder="${local?'Foto del negozio · incolla per sostituirla':'https://…'}" value="${local?'':h(g.image)}"></label>
 <button class="primary">${icon('heart')}${g.id?'Salva modifiche':'Salva nella wishlist'}</button>
 </form>`,true)
 const form=$('#editor')
 form.url.addEventListener('change',()=>{if(form.url.value.startsWith('http:'))form.url.value=form.url.value.replace(/^http:/,'https:')})
 form.querySelector('#savedProduct')?.addEventListener('change',async event=>{
   const file=event.target.files[0]
   if(!file)return
   try{
     if(file.size>8000000)throw Error()
     await readProductPage(form,await file.text())
   }catch{form.querySelector('#pasteFeedback').textContent='Scegli una pagina HTML leggibile fino a 8 MB.'}
 })
 photoChoice(form,images)
 form.querySelector('#pasteProduct')?.addEventListener('paste',event=>pasteProduct(event,form))
 form.onsubmit=e=>{
   e.preventDefault()
   const data=Object.fromEntries(new FormData(form))
   if(local&&!data.image)data.image=g.image
   data.id=g.id
   data.groupIds=new FormData(form).getAll('groupIds').map(Number)
   data.categoryMap={}
   for(const select of form.querySelectorAll('select[data-scope]')){
     const id=Number(select.dataset.scope)
     if(!id||data.groupIds.includes(id))data.categoryMap[id]=Number(select.value)
   }
   if(!state.user)auth(true,()=>edit(data,'Ora puoi confermare il salvataggio.'))
   else save(data)
 }
}
async function save(g){
 try{
   const btn=$('#editor button.primary');if(btn)btn.disabled=true
   state=await api('save',g);input.value='';close();go('wishlist');notify(g.id?'Modifiche salvate':'Aggiunto alla tua wishlist')
 }catch(e){error(e)}finally{const btn=$('#editor button.primary');if(btn)btn.disabled=false}
}
function remove(g){
 show('Rimuovere il regalo?',`<p>${h(g.title)} verrà rimosso dalla tua wishlist.</p><button class="primary" id="remove">Rimuovi</button><button data-act="close">Annulla</button>`)
 $('#remove').onclick=async()=>{try{state=await api('remove',{id:g.id});close();render();notify('Regalo rimosso')}catch(e){error(e)}}
}
function like(g){
 const mine=tab==='wishlist'?g:saved(g)
 if(mine)remove(mine)
 else edit(g)
}
function detail(g){
 const mine=tab==='wishlist',explore=tab==='esplora'
 show('Dettagli regalo',`<div class="detail">${photo(g)}<span class="source">${h(merchant(g))} · ${h(categoryOf(g))} · ${h(g.occasion)}</span>
 <h3>${h(g.title)}</h3><b>${price(g)}</b><p>${h(g.description)}</p>
 ${assignForm(g)}
 ${g.url?`<a class="outline" href="${h(g.url)}" target="_blank" rel="noopener noreferrer">Vai al negozio ${icon('arrow',18)}</a>`:''}
 ${mine||explore?`<button class="primary" id="choose">${mine?'Modifica regalo':saved(g)?'Rimuovi dalla wishlist':'Aggiungi alla wishlist'}</button>`:''}</div>`)
 wireAssignment(g)
 if(tab==='gruppi'&&g.self)$('#modal .detail').insertAdjacentHTML('beforeend',`<button class="outline" data-act="unshare" data-id="${g.id}">Rimuovi solo dal gruppo</button>`)
 if($('#choose'))$('#choose').onclick=()=>mine?edit(g):like(g)
}
function filters(){
 show('Filtri',`<form id="filters"><label>Categoria<select name="cat"><option value="">Tutte le categorie</option>${options([...state.cats,...customCats().map(c=>c.name)],category)}</select></label>
 <label>Prezzo massimo (€)<input name="max" type="number" inputmode="decimal" min="0" step=".01" value="${h(limit)}" placeholder="Nessun limite"></label>
 <label>Ordina per<select name="order"><option value="">Ordine predefinito</option><option value="up">Prezzo crescente</option><option value="down">Prezzo decrescente</option><option value="az">Nome dalla A alla Z</option><option value="category">Categoria dalla A alla Z</option></select></label>
 <button class="primary">Applica filtri</button></form><button class="switch" data-act="reset">Azzera filtri e ricerca</button>`)
 $('#filters').order.value=byCategory?'category':sort
 $('#filters').onsubmit=e=>{e.preventDefault();category=e.target.cat.value;limit=e.target.max.value;sort=e.target.order.value;byCategory=sort==='category';if(byCategory)occasion='Tutti';close();render()}
}
function productLink(text){
 let value=text.match(/https?:\/\/[^\s<>"“”]+/i)?.[0]||'https://'+text
 value=value.replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/[.,;!…»]+$/,'')
 while(value.endsWith(')')&&value.split(')').length>value.split('(').length)value=value.slice(0,-1)
 const u=new URL(value)
 if(!/^https?:$/.test(u.protocol)||!u.hostname.includes('.')||u.username||u.password||u.port)throw Error()
 u.protocol='https:'
 // Remove campaign parameters but preserve variant IDs, sizes and colors.
 const parts=u.search.slice(1).split('&')
 const keep=parts.filter(s=>!/^(?:utm_[a-z0-9_]+|fbclid|gclid|msclkid|srsltid|igsh|mc_eid|_ga|_gl)=/i.test(s))
 if(keep.length!==parts.length)u.search=keep.join('&')
 if(u.href.length>3000)throw Error()
 return u.href
}
async function importGift(){
 if(!state?.user){auth(false,importGift);return}
 const value=input.value.trim()
 if(!value){edit();return}
 let url
 try{url=productLink(value)}catch{notify('Incolla un link valido');input.focus();return}
 const id=++job
 input.blur()
 show('Cerco il regalo…','<p>Sto leggendo i dettagli dal negozio.</p><div class="loading"></div><button class="switch" id="manual">Inserisci i dati a mano</button>')
 $('#manual').onclick=()=>{job++;edit({url})}
 try{const g=await api('import',{url});if(id===job)edit(g,g.cached?'Dati dall’ultima lettura. Controlla il prezzo.':'')}
 catch(e){if(id===job)edit({url},e.message)}
}
$('#import').onsubmit=e=>{e.preventDefault();importGift()}
input.onpaste=()=>setTimeout(()=>{if(!modal.open&&input.value.match(/https?:\/\/\S+\.\S+/i))importGift()},20)
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 try{
 if(d.cat!=null){category=d.cat;render();return}
 if(d.member!=null){memberId=Number(d.member);drawGroups();return}
 if(d.occ){occasion=d.occ;if(tab==='gruppi'){drawGroups();return}document.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x===b));grid();return}
 if(d.detail!=null){detail(visible[d.detail]);return}
 if(d.like!=null){like(visible[d.like]);return}
 switch(d.act){
 case 'close':close();break
 case 'register':case 'login':auth(d.act==='register');break
 case 'switch':auth(!$('#auth input[name=name]'),pending);break
 case 'account':await account();break
 case 'linkGoogle':linkGoogle();break
 case 'logout':state=await api('logout',{});pending=null;input.value='';close();go('home');notify('Hai effettuato la disconnessione');break
 case 'pairing':go('coppia');break
 case 'newGroup':invitation('group');break
 case 'newCouple':invitation('couple');break
 case 'code':groupCode(Number(d.id));break
 case 'openGroup':go('gruppi/'+d.id);break
 case 'myList':go('wishlist');break
 case 'refreshCode':{
   const id=Number(d.id)
   state=await api(id?'group/invite':'invite',{id})
   render()
   if(id)groupCode(id);else invitation('couple')
   break}
 case 'copyCode':{
   const code=Number(d.id)?state.groups.find(g=>g.id===Number(d.id)).invite:state.user.invite
   await navigator.clipboard.writeText(code)
   b.textContent='Codice copiato';break}
 case 'joinGroup':
   show('Usa un codice','<p>Inserisci il codice ricevuto per entrare nel gruppo o collegare il partner.</p>'+joinForm())
   wireJoin();break
 case 'share':chooseGift();break
 case 'shareOne':await toggleShare(Number(d.id),true);break
 case 'unshare':await toggleShare(Number(d.id),false);break
 case 'exitGroup':{
   const g=currentGroup()
   show(g.admin?'Eliminare il gruppo?':'Uscire dal gruppo?',`<p>${g.admin?'Il gruppo sparirà per tutti. Le wishlist personali rimarranno intatte.':'Non vedrai più i regali del gruppo e gli altri non vedranno più i tuoi regali qui.'}</p><button class="primary" data-act="confirmExit">${g.admin?'Elimina gruppo':'Esci dal gruppo'}</button><button data-act="close">Annulla</button>`)
   break}
 case 'confirmExit':
   state=await api(currentGroup().admin?'group/delete':'group/leave',{id:groupId});close();go('gruppi');break
 case 'leave':show('Scollegare gli account?','<p>Il partner perderà l’accesso alla tua lista. Le condivisioni nei gruppi resteranno attive.</p><button class="primary" data-act="disconnect">Scollega</button><button data-act="close">Annulla</button>');break
 case 'disconnect':state=await api('leave',{});close();render();break
 case 'filter':filters();break
 case 'peopleView':case 'occasionView':
   reset();memberId=0;byOccasion=d.act==='occasionView';render();break
 case 'toggleCategories':{
   const next=tab==='gruppi'||!byCategory
   reset();memberId=0;byCategory=next;render();break}
 case 'createCategory':newCategory();break
 case 'browse':go('esplora');break
 case 'reset':close();reset();render();break
 case 'search':{
   const box=$('#searchBox');box.hidden=!box.hidden
   if(box.hidden){query='';box.querySelector('input').value='';grid()}else box.querySelector('input').focus()
   break}
 }
 }catch(err){error(err)}
})
async function refresh(){
 if(modal.open||!state||document.hidden||$('#pair input')?.value)return
 try{
  const fresh=await api('state')
  if(!modal.open&&!$('#pair input')?.value&&JSON.stringify(fresh)!==JSON.stringify(state)){
    if(fresh.user?.email!==state.user?.email)input.value=''
    state=fresh;render()
  }
 }catch{}
}
window.addEventListener('focus',refresh)
setInterval(()=>{if(state?.user&&(tab==='coppia'||tab==='gruppi'))refresh()},30000)
api('state').then(data=>{state=data;route()}).catch(()=>{content.textContent='Server non raggiungibile. Ricarica la pagina.'})
