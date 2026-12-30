/* KCA: reads the school's YouTube channel and writes new videos into new.js.
   Class: from the video's title first, then its playlist. Videos named in hide.txt stay out. Shorts come in only from a poems playlist. */
const CH='UCVsN-5kvFBBEkjvEMxGr90A',YT='https://www.youtube.com';
const H={headers:{'accept-language':'en-US,en','cookie':'SOCS=CAI; CONSENT=YES+1','user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'}};
const get=async u=>{for(let i=0;;i++){try{const r=await fetch(u,H);if(r.ok)return await r.text();throw Error(r.status+' '+u)}catch(e){if(i==2)throw e;await new Promise(r=>setTimeout(r,3000*(i+1)))}}};
const un=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');

export const feed=x=>[...x.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(m=>({id:m[1].match(/<yt:videoId>([\w-]{11})</)[1],ch:m[1].match(/<yt:channelId>(.*?)</)?.[1]||'',title:un(m[1].match(/<title>([\s\S]*?)<\/title>/)[1]),at:Date.parse(m[1].match(/<published>(.*?)</)[1])}));
export function page(t){const m=t.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/),pl={},v=new Set(),T={};if(!m)return{pl,v,T};
  const w=o=>{if(!o||typeof o!='object')return;const l=o.lockupViewModel;
    if(l){if(/PLAYLIST/.test(l.contentType))pl[l.contentId]=l.metadata?.lockupMetadataViewModel?.title?.content||'';else if(/VIDEO/.test(l.contentType)){v.add(l.contentId);T[l.contentId]=l.metadata?.lockupMetadataViewModel?.title?.content||''}}
    const sh=o.shortsLockupViewModel?.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId;if(sh)v.add(sh);
    if(o.gridPlaylistRenderer)pl[o.gridPlaylistRenderer.playlistId]=o.gridPlaylistRenderer.title?.runs?.[0]?.text||'';
    if(o.playlistVideoRenderer)v.add(o.playlistVideoRenderer.videoId);
    Object.values(o).forEach(w)};w(JSON.parse(m[1]));return{pl,v,T}}

const ORD=[['پہلی','اول'],['دوسری','دوم'],['تیسری','سوم'],['چوتھی','چہارم'],['پانچویں','پنجم'],['چھٹی','ششم'],['ساتویں','ہفتم'],['آٹھویں','ہشتم'],['نویں','نہم'],['دسویں','دہم']];
export function cls(t){let m;
  if(/play ?group|پلے گروپ/i.test(t))return['pg',''];if(/\bnursery\b(?! rhyme)|نرسری/i.test(t))return['nur',''];if(/\bprep\b|\bKG\b|پریپ/i.test(t))return['kg',''];
  if(m=t.match(/\b(?:class|grade)(?:es)?[\s:-]*(\d{1,2})(?:st|nd|rd|th)?(?:\s*(?:-|–|&|and|to|,|\/)\s*(\d{1,2})(?!\d))?/i)||t.match(/\b(\d{1,2})(?:st|nd|rd|th)(?:\s*(?:-|–|&|and|to|,|\/)\s*(\d{1,2})(?:st|nd|rd|th)?)?\s*class\b/i)||t.match(/جماعت\s*(\d{1,2})()/)){
    const a=+m[1],b=+m[2]||0;if(a>=1&&a<=10)return['c'+a,b>a&&b<=10?'c'+b:'']}
  const i=ORD.findIndex(o=>o.some(w=>new RegExp('جماعت\\s*'+w).test(t)||new RegExp('(^|\\s)'+w+'\\s+جماعت').test(t)));return i<0?null:['c'+(i+1),'']}

const ALL=/geography|جغرافیہ|زمین کو پہچانیں|کہانیاں|stories|guidance|رہنمائی|awards|تقریب|\bAI\b|مصنوعی ذہانت|کترن/i,POEM=/\bpoems?\b|rhymes?|نظمیں|نظموں/i,SKIP=/teacher training|notebook standards/i;
const SUB=[[/awards|تقریبِ? انعامات/i,'تقریبِ انعامات'],[/geography|جغرافیہ|زمین کو پہچانیں/i,'جغرافیہ'],[/کہانیاں|stories/i,'کہانیاں'],[/\bAI\b|مصنوعی ذہانت|computer|کمپیوٹر/i,'کمپیوٹر'],[/guidance|رہنمائی/i,'رہنمائی'],
  [/chemistry|کیمیا/i,'کیمیا'],[/physics|newton|طبیعیات/i,'طبیعیات'],[/biology|حیاتیات/i,'حیاتیات'],[/economics|معاشیات/i,'معاشیات'],[/islam|اسلامیات/i,'اسلامیات'],
  [/math|polynomial|formula|geometry|algebra|ریاضی/i,'ریاضی'],[/english|انگریزی/i,'انگریزی'],[/social stud|معاشرتی علوم/i,'معاشرتی علوم'],[/\bscience\b|سائنس/i,'سائنس'],[/\burdu (?:story|poem|reading|grammar|class|book)|اردو (?:قواعد|سبق|نظم)|حروفِ? تہجی/i,'اردو']];
const BIO=/biolog|biotech|\bDNA\b|\bgenes?\b|bacteria|digest|respirat|photosynth|\bheart\b|\bblood\b|\beye\b|\bear\b|kidney|dental|\bcells?\b|حیاتیات|گردے|سانس کا نظام|خون کی گردش/i;
export function sort(title,pls){ /* → {cls,cls2,subject} or null to leave out */
  if(pls.length&&pls.every(p=>SKIP.test(p)))return null;
  const p=pls.join(' ¦ '),sub=t=>SUB.find(([r])=>r.test(t))?.[1];
  let c=cls(title);if(!c)for(const x of pls)if(c=cls(x))break;
  const poem=pls.some(x=>POEM.test(x));
  if(!c&&poem)c=['pg','kg'];if(!c)c=!p||ALL.test(p)?['','']:/pre\s*-?\s*primary/i.test(p)?['pg','c2']:/secondary|polynomial|formula|chemistry|physics|newton/i.test(p)?(/social/i.test(p)&&!/science|math/i.test(p)?['c6','c10']:['c9','c10']):['',''];
  return{cls:c[0],cls2:c[1],subject:poem?'نظمیں':/معاشرتی علوم/.test(title)?'معاشرتی علوم':/science|biolog/i.test(p)&&!/social/i.test(p)&&BIO.test(title)?'حیاتیات':sub(p)||sub(title)||'نئی ویڈیو'}}
export function clean(t){const s=t.replace(/#\S+/g,'').split('|').map(x=>x.trim()).filter(x=>x&&!/khan children|خان چلڈرن|^KCA\b|^class \d+\b/i.test(x));return s.slice(0,3).join(' | ')||t.trim()}

async function main(){
  const fs=await import('node:fs');
  const read=(f,k)=>{const w={KCA:{lessons:{},quizzes:{}}};if(fs.existsSync(f))new Function('window',fs.readFileSync(f,'utf8'))(w);return w};
  const vid=u=>String(u).match(/(?:v=|youtu\.be\/|shorts\/|live\/)([\w-]{11})/)?.[1];
  const base=new Set(Object.values(read('content.js').KCA.lessons).map(x=>vid(x.url))),old=read('new.js').KCA_NEW||{};
  const hide=new Set((fs.existsSync('hide.txt')?fs.readFileSync('hide.txt','utf8'):'').split(/\r?\n/).map(l=>l.trim()).filter(l=>l&&l[0]!='*').map(l=>vid(l)||l));
  let vids=[];try{vids=feed(await get(`${YT}/feeds/videos.xml?playlist_id=UULF${CH.slice(2)}`))}catch(e){console.log('::warning::Feed not available, reading the channel page:',e.message)}
  if(!vids.length){const now=Date.now();vids=Object.entries(page(await get(`${YT}/channel/${CH}/videos`)).T).filter(x=>x[1]).slice(0,15).map(([id,title],i)=>({id,title,at:old['n_'+id]?.at||now-i*1000}))}
  if(!vids.length)throw Error('the channel feed came back empty');
  const cur={};for(const[k,x]of Object.entries(old))cur[vid(x.url)]={id:vid(x.url),title:x.full||x.title,at:x.at,short:x.short};
  for(const v of vids)cur[v.id]=v;
  const inP={};let plOK=true;
  try{const{pl}=page(await get(`${YT}/channel/${CH}/playlists`));if(!Object.keys(pl).length)throw Error('no playlists on the page');
    for(const[id,t]of Object.entries(pl)){let v=page(await get(`${YT}/playlist?list=${id}`)).v,f=[];const poem=POEM.test(t);
      if(poem||!v.size)f=await get(`${YT}/feeds/videos.xml?playlist_id=${id}`).then(feed,()=>[]);
      for(const x of f){v.add(x.id);if(poem&&!cur[x.id]&&(!x.ch||CH.endsWith(x.ch)))cur[x.id]={...x,short:1}}
      for(const x of v)(inP[x]??=[]).push(t)}
    console.log(Object.keys(pl).length,'playlists read')}catch(e){plOK=false;console.log('::warning::Playlists could not be read, using titles only:',e.message)}
  const list=Object.values(cur).filter(v=>!base.has(v.id)&&!hide.has(v.id)&&!(v.short&&plOK&&!(inP[v.id]||[]).some(t=>POEM.test(t))));
  /* a video taken off YouTube leaves the app too, but only on a clear "not found" */
  const live=[];for(const v of list){const r=vids.some(x=>x.id==v.id)?200:await fetch(`${YT}/oembed?format=json&url=${YT}/watch?v=${v.id}`,H).then(r=>r.status,()=>0);if(r!=404)live.push(v);else console.log('gone from YouTube:',v.title)}
  const out={};for(const v of live.sort((a,b)=>b.at-a.at)){const k='n_'+v.id,o=old[k];
    const s=!plOK&&o?{cls:o.cls,cls2:o.cls2,subject:o.subject}:sort(v.title,inP[v.id]||[]);if(!s)continue;
    out[k]={title:clean(v.title),full:v.title,...s,url:`${YT}/watch?v=${v.id}`,note:'',at:v.at,...(v.short?{short:1}:{})};if(!o)console.log('new:',v.title,'→',s.cls||'all',s.cls2,s.subject)}
  const txt='/* written by update.mjs, do not edit */\nwindow.KCA_NEW='+JSON.stringify(out,null,1).replace(/</g,'\\u003c')+';\nif(window.KCA)Object.assign(window.KCA.lessons,window.KCA_NEW);\n';
  if(!fs.existsSync('new.js')||fs.readFileSync('new.js','utf8')!=txt)fs.writeFileSync('new.js',txt);
  console.log(Object.keys(out).length,'videos added by itself in total')}
if(typeof process!='undefined'&&process.argv?.[1]?.endsWith('update.mjs'))await main();
