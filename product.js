// Same parser on Node and on the Supabase edge. Treat the storefront as
// untrusted input. Never run its scripts or fetch the URLs in its metadata.
export function webURL(raw, base) {
  if(raw instanceof URL)raw=raw.href
  if(typeof raw!=='string' || !raw || raw.length>3000 || /[\u0000-\u001f\\]/.test(raw))throw Error('URL')
  const u=new URL(raw,base)
  const host=u.hostname
  if(u.protocol!=='https:' || u.port || u.username || u.password ||
     host.length>253 || !host.includes('.') ||
     !host.split('.').every(part=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part)) ||
     !/\.[a-z][a-z0-9-]{1,62}$/.test(host) ||
     /\.(?:local|localdomain|internal|localhost|test|invalid|lan|home|arpa|onion|intranet|corp|private|alt)$/.test(host) ||
     u.href.length>3000)throw Error('URL')
  u.hash=''
  return u
}

const entities={
  amp:'&',lt:'<',gt:'>',nbsp:' ',quot:'"',apos:"'",euro:'€',reg:'®',trade:'™',copy:'©',
  ndash:'–',mdash:'—',rsquo:'’',lsquo:'‘',ldquo:'“',rdquo:'”',hellip:'…',times:'×',
  agrave:'à',egrave:'è',eacute:'é',igrave:'ì',ograve:'ò',ugrave:'ù',ouml:'ö',auml:'ä',uuml:'ü'
}
function decode(s) {
  return s.replace(/&(#x[a-f0-9]+|#\d+|\w+);/gi,(m,k)=>{
    if(!k.startsWith('#'))return Object.hasOwn(entities,k)?entities[k]:m
    const code=Number('0'+k.slice(1))
    return code>0&&code<=0x10ffff?String.fromCodePoint(code):''
  })
}
function clean(v) {
  if(typeof v!=='string' && typeof v!=='number')return ''
  return decode(String(v).slice(0,20000).replace(/<[^<>]*>/g,' ')).replace(/\s+/g,' ').trim()
}
const array=v=>v==null?[]:Array.isArray(v)?v:[v]
const obj=v=>v && typeof v==='object' && !Array.isArray(v)?v:{}
const label=v=>{const x=array(v)[0];return clean(x?.['@value']??x?.name??x)}
const usable=v=>v!==null && v!==undefined && v!==''
function money(value) {
  const match=clean(value).replace(/[\s'’]/g,'').match(/\d[\d.,]*/)?.[0]
  if(!match)return null
  const n=Number(match.replace(/[,.](?=\d{3}(?:[.,]|$))/g,'').replace(',','.'))
  return n>0 && n<=9999999 ? Math.round(n*100)/100 : null
}

const categories=[
  ['Animali',/\bcrocchett|pet food|mangime|lettiera|per (?:gatti|cani)|\b(?:gatto|cane|zooplus|arcaplanet)\b/i],
  ['Casa',/macchina (?:automatica )?(?:da |per )?(?:il )?caff|bollitor|padell|pentol|tostapane|spremiagrumi|frullator|espresso machine|cookware/i],
  ['Alimentari',/cioccolat|chocolate|tavolett|spaghetti|pasta di|caff[eè] (?:in grani|macinato)|capsul[ea] (?:di |vaniglia|caff)|nespresso|lavazza|venchi|eataly|lindt/i],
  ['Hobby',/\b(?:libro|libri|isbn|fumetti|romanzo|videogame|videogioco|puzzle|steam|ibs|libraccio|giunti|feltrinellieditore)\b|steampowered|mondadoristore/i],
  ['Beauty',/\blush\b|unghi|nail|smalt|gel (?:doccia|detergente)|bagnoschiuma|bomba da bagno|bath bomb|detergente (?:viso|solido)|body (?:cream|lotion|spray|wash|butter)|sapone|soap|skincare|lookfantastic|larocheposay|rituals|the ordinary|cosmet|profum|parfum|perfume|beauty|make.up|crema (?:viso|corpo|mani)|shampoo|cactusforyou|capelli|rossetto|mascara|balsamo/i],
  ['Tecnologia',/\bdji\b|\bdron[ei]\b|tech|elettronic|cuffi|audio|tablet|instax|foto(?:camera|graf)|bluetooth|wireless|computer|smart|phone|auricol|console|playstation|nintendo|speaker|kindle|mouse|monitor|laptop|notebook pc|earbuds|headphones/i],
  ['Gioielli',/gioiell|charm|collana|orecchin|braccial|anello|pendente|jewell?ery|necklace|earring|bracelet/i],
  ['Moda',/bors[ae]|scarp[ae]|sandali|birkenstock|calzin|collant|pigiama|leggings|jeans|boots|sneaker|felpa|\bmoda\b|abbigliamento|magli|jacket|jeans|zaino|dress|shoes|t-shirt|handbag|clothing|sciarpa|cappotto|pelletteria/i],
  ['Hobby',/libro|libri|book|\blego\b|gioc|sport|puzzle|hobby|musica|taccuin|cartoleria|quaderno|penna\b|pennarell|videogame|vinile|fumett/i],
  ['Casa',/\bcasa\b|\bhome\b|arredo|candela|cucina|borracc|stanley|ikea|tazz|peluche|caffettier|\bmoka\b|kitchen|bedding|tumbler|lampada|forchett|bicchier/i],
  ['Beauty',/\bgel\b/i]
]
function infer(text){return categories.find(([,re])=>re.test(text))?.[0]}
export function category(text){return infer(text)||'Altro'}

function attributes(tag) {
  const attrs=Object.create(null)
  for(const a of tag.matchAll(/\s([:\w.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)){
    attrs[a[1].toLowerCase()] ??= a[2]??a[3]??a[4]
  }
  return attrs
}
function photoURL(raw,url) {
  if(typeof raw!=='string' || raw.length>3000)return ''
  const s=decode(raw.trim()).replaceAll('\\/','/').replace(/^http:/i,'https:')
  if(!s || /^(?:#|\?|data:|blob:)/i.test(s) ||
    /(?:^|\/)(?:logo|favicon|social|og[-_]image|placeholder|spacer|pixel|blank|no[-_]image|transparent)(?:[-_.]|$)/i.test(s))return ''
  try{return webURL(s,url).href}catch{return ''}
}

// Read inert metadata, selected HTML fields and product-specific gallery images.
// Bound work on malformed/oversized documents and ignore scripts unless JSON.
function scan(html) {
  const meta=Object.create(null), micro=Object.create(null), graphs=[], states=[], images=[]
  const tags=/<(!--|[a-z][\w:-]*)/ig, end=/<\/(script|style)\s*>/ig
  let h1='',pageTitle='',description='',visiblePrice='',budget=3500000,match,n=0
  while((match=tags.exec(html)) && ++n<80000) {
    const name=match[1].toLowerCase()
    if(name==='!--'){
      const close=html.indexOf('-->',tags.lastIndex)
      if(close<0)break
      tags.lastIndex=close+3
      continue
    }
    const pos=html.indexOf('>',tags.lastIndex)
    if(pos<0)break
    const tag=html.slice(match.index,Math.min(pos+1,match.index+16384))
    tags.lastIndex=pos+1
    if(name==='style' || name==='script'){
      end.lastIndex=pos+1
      let close=end.exec(html)
      while(close && close[1].toLowerCase()!==name)close=end.exec(html)
      if(!close)break
      tags.lastIndex=end.lastIndex
      const length=close.index-pos-1
      if(name==='style'||length>2000000||length>budget||!/(?:ld\+json|application\/json|__NEXT_DATA__|product-json)/i.test(tag))continue
      budget-=length
      const raw=html.slice(pos+1,close.index).trim().replace(/^<!--|-->$|;\s*$/g,'')
      const target=/ld\+json/i.test(tag)?graphs:states
      if(target.length>=80 || (!raw.startsWith('{')&&!raw.startsWith('[')))continue
      try {target.push(JSON.parse(raw))}catch{
        if(raw.includes('&quot;'))try{target.push(JSON.parse(decode(raw)))}catch{/* other sources */}
      }
      continue
    }
    if(!['meta','link','title','h1','img'].includes(name) &&
       !/itemprop|product[-_ ]?(?:name|title|description|price)|price[-_ ]?(?:current|regular|sale)|class=["'](?:price|amount)\b/i.test(tag))continue
    const a=attributes(tag),prop=a.itemprop?.toLowerCase()
    if(name==='meta'){
      const key=(a.property||a.name||prop||'').trim().toLowerCase()
      if(key && a.content)meta[key] ||= clean(a.content)
      continue
    }
    if(name==='link'){
      if(a.rel==='image_src')meta.image_src ||= a.href
      if(prop==='image')micro.image ||= a.href
      continue
    }
    if(name==='img'){
      const marker=[prop,a.id,a.class,a['data-testid'],a['data-zoom-image']?'zoom':''].join(' ')
      if(images.length>=45||!/product|gallery|featured|main.?image|landingImage|zoom|primary.?image|^image\b|wp-post-image|pdp/i.test(marker)
        ||/related|suggest|recommend|logo|thumbnail|swatch|avatar|payment|banner/i.test(marker))continue
      const set=(a['data-srcset']||a.srcset||'').split(',').pop()?.trim().split(/\s+/)[0]
      const priority=a.id==='landingImage'?4:prop==='image'?3:/main|primary|featured|wp-post-image/i.test(marker)?2:1
      images.push({priority,urls:[a['data-old-hires'],a['data-zoom-image'],a['data-large_image'],a['data-src'],a['data-original'],set,a.src]})
      continue
    }
    const content=()=> {
      const part=html.slice(pos+1,pos+1+(prop==='description'||/description/i.test(tag)?3500:640))
      const stop=part.toLowerCase().indexOf('</'+name)
      return clean(a.content||a.value|| (stop<0?part.split('<',1)[0]:part.slice(0,stop)))
    }
    if(name==='h1')h1 ||= content()
    else if(name==='title')pageTitle ||= content()
    if(prop && ['name','price','pricecurrency','lowprice','description','category'].includes(prop))micro[prop] ||= content()
    if(!description && /product[-_ ]?description/i.test(tag))description=content()
    if(!visiblePrice && !/old|strike|regular-price|original|shipping|delivery|crossed/i.test(tag) && /price|amount/i.test(tag)){
      const text=content()
      if(text.length<70 && /(?:€|\$|£|\bEUR\b|\bUSD\b|\bGBP\b)/i.test(text) && /\d/.test(text))visiblePrice=text
    }
  }
  images.sort((a,b)=>b.priority-a.priority)
  return {meta,micro,graphs,states,h1,pageTitle,description,visiblePrice,images:images.flatMap(i=>i.urls)}
}

function structured(data,url) {
  const refs=new Map(), products=[], crumbs=[]
  const variant=['variant','sku','variant_id','variation_id','pid'].map(k=>url.searchParams.get(k)).find(Boolean)
  const target=url.pathname.replace(/\/$/,'')
  function affinity(value) {
    if(typeof value!=='string'||value.length>3000||value.startsWith('#'))return 0
    try {
      const u=new URL(value,url)
      if(u.hostname!==url.hostname||u.pathname.replace(/\/$/,'')!==target)return -12
      if(variant && [...u.searchParams.values()].includes(variant))return 80
      return u.search && u.search===url.search?45:12
    }catch{return 0}
  }
  let remaining=24000
  function visit(o,key='',depth=0,parent=null) {
    if(!o || typeof o!=='object' || depth>12 || --remaining<0)return
    if(Array.isArray(o)){
      for(const child of o.slice(0,250))visit(child,key,depth+1,parent)
      return
    }
    const types=array(o['@type']).slice(0,5).map(t=>clean(t).split(/[\/#]/).pop().toLowerCase())
    if(typeof o['@id']==='string' && Object.keys(o).length>1)refs.set(o['@id'],o)
    if(types.includes('breadcrumblist')){
      crumbs.push(...array(o.itemListElement).slice(0,12).map(x=>label(x?.name||x?.item?.name)))
      return
    }
    if(types.some(t=>['product','productgroup','individualproduct','productmodel'].includes(t)) && products.length<250) {
      products.push({o,parent,key,depth})
    }
    for(const k of Object.keys(o)){
      if(remaining<0)break
      if(/^(?:isRelatedTo|isSimilarTo|review|itemListElement|isVariantOf|potentialAction|hasMerchantReturnPolicy)$/i.test(k))continue
      if(typeof o[k]==='object')visit(o[k],k,depth+1,k==='hasVariant'?o:null)
    }
  }
  for(const graph of data.graphs)visit(graph)
  const resolve=o=>refs.get(typeof o==='string'?o:o?.['@id']) || o
  const offers=o=>array(o?.offers).slice(0,150).map(resolve).filter(v=>v && typeof v==='object')
  const offeredURL=o=>affinity(o.url||o['@id'])
  const matches=o=>variant && [o.sku,o.id,o.productID,o.mpn].some(v=>String(v)===variant)
  function rank({o,parent,key,depth}) {
    const offer=offers(o)[0], direct=affinity(o.url||o['@id']||offer?.url)
    return (matches(o)?90:direct)+(key==='mainEntity'?35:0)+(o.name?5:0)+(o.image?3:0)+
      (offer?4:0)+(o.description?2:0)+(parent?-7:0)-depth
  }
  let best=-Infinity, picked
  for(const entry of products){
    const score=rank(entry)
    if(score>best){picked=entry;best=score}
  }
  let main={...obj(picked?.parent),...obj(picked?.o)}
  let list=offers(main)
  if(!list.length && main.hasVariant){
    const variants=array(main.hasVariant).slice(0,180).map(resolve).filter(v=>v && typeof v==='object')
    const child=variants.find(v=>matches(v)||affinity(v.url||v['@id'])>=45)
    if(child)main={...main,...child}
    list=offers(child||variants[0])
    if(!main.image && variants[0])main.image=variants[0].image
  }
  const offer=list.find(v=>matches(v)||offeredURL(v)>=45) || list.find(v=>offeredURL(v)>0) || list[0] || {}
  const spec=array(offer.priceSpecification).map(resolve).find(s=>s && !/strikethrough|listprice/i.test(s.priceType))||{}
  const photos=array(main.image||main.photo).slice(0,12).map(resolve)
  const exact=!!picked && (matches(picked.o)||affinity(picked.o.url||picked.o['@id'])>=45||offeredURL(offer)>=45)
  return {main,offer,spec,photos,exact,crumbs:crumbs.slice(0,15).join(' ')}
}

// Many JS shops send a data block with the initial page. Inspect only the
// product branches, never evaluate scripts and never choose a recommendation.
function embedded(states,url) {
  const vid=url.searchParams.get('variant')
  let left=5500
  function pick(v,key,depth) {
    if(!v||typeof v!=='object'||--left<0||depth>9)return
    if(!Array.isArray(v) && (v.title||v.name) &&
      (v.images||v.image||v.featured_image||v.price||v.priceRange||v.featuredImage) &&
      (/^(?:product|currentProduct|productData|productDetails|productDetail|selectedProduct|productInfo|pdp|item)$/i.test(key) ||
       v.__typename==='Product'||v.handle&&v.variants))return v
    for(const k of Object.keys(v).slice(0,250)){
      if(left<0)break
      if(typeof v[k]!=='object' || /related|recommend|cart|popular|suggest|collection|upsell|similar|recent|otherProducts/i.test(k))continue
      const result=pick(v[k],k,depth+1)
      if(result)return result
    }
  }
  for(const state of states){
    const p=pick(state,'',0)
    if(!p)continue
    const variant=vid?array(p.variants?.nodes||p.variants).find(v=>String(v?.id).split('/').pop()===vid):null
    const price=variant?.price??p.price?.current??p.price?.finalPrice??p.price??p.priceRange?.minVariantPrice
    const cents=p.handle&&Array.isArray(p.variants)&&typeof price==='number' && ('price_min' in p || 'compare_at_price' in p)
    return {name:p.title||p.name,description:p.description||p.shortDescription||p.descriptionHtml,
      images:[variant?.featured_image,variant?.image,p.featured_image,p.featuredImage,p.image,...array(p.images?.nodes||p.images).slice(0,10)],
      price:cents?price/100:price?.amount??price?.value??price,currency:price?.currencyCode||price?.currency||p.currency,
      category:p.productType||p.category||p.type}
  }
  return {images:[]}
}

function imageValue(im) {
  return typeof im==='string'?im:im?.contentUrl||im?.url||im?.src||im?.originalSrc||im?.image?.url||im?.['@id']
}

export function parse(html,rawURL) {
  const url=webURL(rawURL), data=scan(html), {meta,micro}=data
  const {main:p,offer,spec,photos,exact,crumbs}=structured(data,url)
  const extra=embedded(data.states,url)
  const amazon=/^(?:www\.)?amazon\./i.test(url.hostname)
  const match=re=>clean(html.match(re)?.[1])
  const variant=url.searchParams.get('variant')||''
  const selected=/^\d{1,20}$/.test(variant)
  const block=selected?html.match(new RegExp('"variantId":'+variant+',"productId":.{1,1200}?}'))?.[0]:''
  const variantPrice=block?.match(/"price":"([\d.]+)"/)?.[1]
  const shopVariant=selected?html.match(new RegExp('"id":'+variant+',"price":\\d+,"name":"([^"]{1,300})"'))?.[1]:''
  const variantName=clean(shopVariant||block?.match(/"name":"([^"]+)"/)?.[1])
  const variantImage=selected?html.match(new RegExp('"id":"'+variant+'","image":{"src":"([^"]{1,3000})"'))?.[1]:''
  const ogTitle=(meta['og:title']||meta['twitter:title']||'').split(' | ')[0].trim()
  const name=label(p.name)
  const preferOG=ogTitle.length>name.length && (!name||ogTitle.toLowerCase().includes(name.toLowerCase()))
  const title=(variantName || (amazon&&match(/id="productTitle"[^>]*>([\s\S]{1,1800}?)<\/span>/i)) ||
    (exact&&name) || (preferOG&&ogTitle) || name || ogTitle || label(extra.name) ||
    data.h1 || micro.name || meta.name || data.pageTitle).slice(0,170)
  const blocked=/captcha|robot check|access denied|just a moment|attention required|verifica di sicurezza|are you (?:a )?(?:human|robot)|request blocked|accesso negato|enable javascript|pagina non trovata|page not found|^403\b|^404\b|^amazon\.\w+$/i
  if(!title || blocked.test(title) || blocked.test(data.pageTitle)&&!name&&!ogTitle)throw Error('No product')

  const amz=amazon?html.match(/<img[^<>]*id="landingImage"[^<>]*>/i)?.[0]:''
  const primary=attributes(amz||'')
  const host=url.hostname.replace(/^www\./,'')
  const cover=host==='feltrinellieditore.it'?match(/<figure[^>]*bookpage-top-img[^>]*>\s*<img[^>]*\ssrc="([^"]+)"/i):''
  const coffee=host==='nespresso.com'?match(/"desktop":"(https:\/\/www\.nespresso\.com\/[^"]{0,180}sku-main-info-product\/[^"]+)"/):''
  const hero=html.match(/<img\b[^<>]*fetchpriority=["']high["'][^<>]*>/i)?.[0]
  const primaryPhoto=hero?attributes(hero).src:''
  const candidates=[
    cover,coffee,...(['swatch.com','delonghi.com'].includes(host)?[primaryPhoto]:[]),
    ...(host==='breil.com'?data.images.filter(s=>s&&s.endsWith('.webp')):[]),
    variantImage,primary['data-old-hires'],amazon&&match(/"hiRes":"(https:[^"]+)"/),primary.src,
    ...photos,meta['og:image:secure_url'],meta['og:image'],meta['og:image:url'],
    meta['twitter:image'],meta['twitter:image:src'],micro.image,meta.image,meta.image_src,
    ...extra.images,...data.images
  ]
  const images=[]
  for(const item of candidates) {
    const src=photoURL(imageValue(item),url)
    if(src && !images.includes(src))images.push(src)
    if(images.length===6)break
  }

  const bullets=amazon?html.split('id="feature-bullets"',2)[1]?.split('</ul>',1)[0]?.match(/<li[^>]*>([\s\S]*?)<\/li>/)?.[1]:''
  const detail=host==='store.steampowered.com'?match(/class="game_description_snippet"[^>]*>([\s\S]{1,2500}?)<\/div>/i):
    host==='lego.com'?match(/"shortDescription"\s*:\s*"([^"]{12,600})"/):''
  const description=(detail||clean(bullets)||label(p.description)||label(extra.description)||micro.description||
    meta['og:description']||meta.description||meta['twitter:description']||data.description||'').slice(0,600)
  const schemaPrice=offer.price??offer.lowPrice??spec.price??spec.minPrice??p.price
  const metaPrice=meta['product:price:amount']||meta['og:price:amount']||meta['og:price']||meta['product:price']
  const amzPrice=amazon&&match(/class="a-price[^"]*"[^>]*>\s*<span class="a-offscreen">([^<]+)/i)
  let amount=''
  if(host==='vinted.it')amount=match(/data-testid="item-price"[^>]*>\s*<p[^>]*>([^<]{1,70})/i)
  if(host==='feltrinellieditore.it')amount=match(/bookpage-meta-label">Prezzo:\s*<\/span>\s*([\d.,]+)\s*€/i)
  if(host==='nespresso.com'){
    for(const m of html.matchAll(/"type":"capsule","headline":[^{}]{0,300}?"price":([\d.]+),"url":"([^"]+)"/g)){
      if(m[2]===url.pathname){amount=m[1];break}
    }
  }
  if(host==='samsung.com' && /\/it\/.*\/buy\/?$/.test(url.pathname)){
    const models=[...html.matchAll(/"displayName":"([^"]{1,100})"[^{}]{0,400}?"price":"([\d.]+)","promotionPrice":"([\d.]*)","stockLevelStatus":"inStock"/g)]
    const model=models.find(m=>title.split('|')[0].trim().toLowerCase()===m[1].toLowerCase())
    if(model)amount=model[3]||model[2]
  }
  const raw=[variantPrice,amount,exact?schemaPrice:null,metaPrice,schemaPrice,amzPrice,micro.price,meta.price,
    micro.lowprice,meta.lowprice,extra.price,data.visiblePrice].find(x=>usable(x)&&money(x)!=null)
  const currencyCode=clean(offer.priceCurrency||spec.priceCurrency||meta['product:price:currency']||
    meta['og:price:currency']||micro.pricecurrency||meta.pricecurrency||extra.currency).toUpperCase()
  const currency=/^[A-Z]{3}$/.test(currencyCode)?currencyCode:/\$|USD/.test(raw)?'USD':/£|GBP/.test(raw)?'GBP':'EUR'
  const merchant=({'ibs.it':'Hobby','feltrinellieditore.it':'Hobby','giunti.it':'Hobby','store.steampowered.com':'Hobby','lookfantastic.it':'Beauty','rituals.com':'Beauty','larocheposay.it':'Beauty','birkenstock.com':'Moda'})[url.hostname.replace(/^www\./,'')]
  const type=merchant||infer(title+' '+label(p.category||meta['product:category']||micro.category||extra.category))||
    infer(url.hostname+' '+url.pathname.replace(/[-_]/g,' '))||infer(crumbs)||category(description)
  if(!description&&!images.length&&!money(raw)&&!p.name)throw Error('No product')
  return {url:url.href,title,description,image:images[0]||'',images,price:money(raw),currency,category:type}
}

// Offer an explicitly labelled suggestion when a shop won't serve its HTML.
// No invented price, description or photo. Never use query strings as names.
export function suggestion(rawURL) {
  const url=webURL(rawURL)
  const parts=url.pathname.split('/').filter(Boolean)
  const dp=parts.findIndex(p=>p==='dp')
  let slug=parts[dp>0?dp-1:parts.length-1]||''
  try{slug=decodeURIComponent(slug)}catch{slug=''}
  slug=slug.replace(/\.(?:html?|aspx?|php)$/i,'').replace(/[-_]\d{6,}$/,'')
    .replace(/[-_+]+/g,' ').replace(/\s+/g,' ').trim()
  const useful=slug.length>=4 && slug.length<=170 && /\p{L}{3}/u.test(slug) &&
    !/[\\/@<>=?#]/.test(slug) && !/^[a-z0-9]{0,3}\d{2,}[a-z0-9]*$/i.test(slug) &&
    !/^(?:index|product|detail|item|products|articolo|shop|login|search|prodotto|default|home)$/i.test(slug) &&
    (slug.includes(' ')||(/^\p{L}{4,35}$/u.test(slug)&&parts.length>1))
  const title=useful?slug.charAt(0).toUpperCase()+slug.slice(1):''
  return {url:url.href,partial:true,title,category:category(title+' '+url.hostname+' '+url.pathname.replace(/[-_]/g,' '))}
}
