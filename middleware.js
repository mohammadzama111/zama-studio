// Zama Core gate: bina login kuch nahi khulta. Sirf Zama Core ke login se aata token chalta hai.
// Ek hi chaabi, sab sites par: yahi value zama-core bhi use karta hai (wahan code default se aati hai).
// Secret env se aata hai: CORE_GATE_SECRET. zama-core aur studio dono me bilkul same value honi chahiye.
// Bridge: naya secret + purana (CORE_GATE_SECRET_OLD) dono maane, taaki rotation ke waqt koi lockout na ho.
const SECRETS=[process.env.CORE_GATE_SECRET,process.env.CORE_GATE_SECRET_OLD].filter(Boolean);
const SITE='zama-studio.vercel.app';
const CORE='https://zama-core.vercel.app';
const COOKIE='zc_s';
const MAXAGE=60*60*24*30;

export const config={matcher:'/((?!apk/|app/|api/|icons/|version\\.txt).*)'};

async function hmac(msg,secret){
  if(!secret)throw new Error('gate secret missing - CORE_GATE_SECRET env set karo (code me koi default nahi)');
  const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const s=await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(msg));
  return btoa(String.fromCharCode(...new Uint8Array(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function cookie(req,name){
  const raw=req.headers.get('cookie')||'';
  for(const p of raw.split(';')){const i=p.indexOf('=');if(i>0&&p.slice(0,i).trim()===name)return decodeURIComponent(p.slice(i+1).trim());}
  return '';
}
async function valid(tok){
  if(!tok)return false;
  const i=tok.indexOf('.');if(i<1)return false;
  const exp=tok.slice(0,i),sig=tok.slice(i+1);
  if(!/^\d+$/.test(exp)||Number(exp)<Date.now())return false;
  if(!SECRETS.length)throw new Error('gate secret missing - CORE_GATE_SECRET env set karo');
  for(const s of SECRETS){ if((await hmac(SITE+'|'+exp,s))===sig) return true; }
  return false;
}

/* Browser ko "401" ki line nahi dikhni chahiye - usko login page dikhna chahiye.
   Password site ke paas nahi aata: form seedha Core ke login par jata hai, token wahi banata hai,
   aur wapas aane par yahi gate cookie set karta hai (upar wala ?t= raasta). */
function wantsHtml(req){
  const a=(req.headers.get('accept')||'').toLowerCase();
  if(a.includes('text/html'))return true;
  /* Kai app/WebView har cheez wala accept header bhejte hain (star-slash-star) - unme bhi aadmi hi baitha hota hai.
     API agent Sec-Fetch header nahi bhejta, isliye wo pehle jaisa text 401 hi paata hai. */
  if(req.headers.get('sec-fetch-mode')==='navigate'||req.headers.get('sec-fetch-dest')==='document')return true;
  const method=(req.method||'GET').toUpperCase();
  const bare=a.trim()===''||a.trim()==='*/*';
  return method==='GET'&&bare;
}
function loginPage(here){
  const action=CORE+'/login?next='+encodeURIComponent(here);
  const badge="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23a5731a'/%3E%3Ctext x='16' y='22' font-family='system-ui' font-size='17' font-weight='700' fill='%23fff' text-anchor='middle'%3EZ%3C/text%3E%3C/svg%3E";
  return '<!doctype html><html lang="en"><head><meta charset="utf-8">'
  +'<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">'
  +'<meta name="theme-color" content="#faf6ee"><title>Zama Studio - login</title><style>'
  +':root{--bg:#faf6ee;--bg2:#f5ecde;--card:#fff;--line:#eadfcb;--tx:#2a1f1a;--mu:#7a6b60;--gold:#a5731a}'
  +'*{box-sizing:border-box}body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;'
  +'background:radial-gradient(1100px 420px at 50% -180px,#f0e3c8 0,var(--bg) 62%);color:var(--tx);'
  +'font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}'
  +'.box{width:100%;max-width:400px;background:var(--card);border:1px solid var(--line);border-radius:22px;'
  +'padding:26px 22px;box-shadow:0 2px 14px rgba(80,50,20,.07);text-align:center}'
  +'img{border-radius:18px;display:block;margin:0 auto 12px}h1{font-size:22px;margin:0 0 4px}h1 i{color:var(--gold);font-style:normal}'
  +'.sub{color:var(--mu);font-size:14.5px;margin:0 0 18px}'
  +'label{display:block;text-align:left;font-size:13px;color:var(--mu);margin:0 0 6px}'
  +'input{width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg2);'
  +'color:var(--tx);font:inherit;font-size:16px}input:focus{outline:2px solid var(--gold);outline-offset:1px}'
  +'button{width:100%;margin-top:14px;font:inherit;font-size:16px;font-weight:700;cursor:pointer;border-radius:12px;'
  +'border:1px solid #7d5613;background:linear-gradient(180deg,#b8862a,#8a6114);color:#fff;padding:12px 16px;min-height:46px}'
  +'.note{margin:14px 0 0;font-size:13px;color:var(--mu)}'
  +'</style></head><body><form class="box" method="post" action="'+action+'">'
  +'<img src="'+badge+'" alt="" width="72" height="72">'
  +'<h1>Zama <i>Studio</i></h1><p class="sub">Sirf admin ke liye</p>'
  +'<label for="pw">Password daalo</label>'
  +'<input id="pw" name="password" type="password" autocomplete="current-password" placeholder="Password" required autofocus>'
  +'<button type="submit">Kholo</button>'
  +'<p class="note">Wahi password jo Zama Core par chalta hai.</p>'
  +'</form></body></html>';
}

export default async function middleware(req){
  let path0=new URL(req.url).pathname;
  if(path0.endsWith('/'))path0=path0.slice(0,-1);
  /* API apna JSON khud deta hai - yahan se kabhi page/HTML nahi jayega. */
  if(path0==='/api'||path0.indexOf('/api/')===0)return;
  if(path0==='/privacy'||path0==='/privacy.html'||path0==='/terms'||path0==='/terms.html'||path0==='/contact'||path0==='/contact.html'||path0==='/ui-patterns'||path0==='/ui-patterns.html')return;
  const url=new URL(req.url);
  const t=url.searchParams.get('t');
  if(t){
    if(await valid(t)){
      url.searchParams.delete('t');
      /* Core ka token sirf 2 minute ka hota hai (URL me ghoomta hai, isliye chhota).
         Use waisa hi cookie me daal dena galat tha: 2 minute baad gate phir login maangta tha.
         Isliye yahan apna token banate hain - wahi format, wahi chaabi, par 30 din ki umar. */
      const exp=Date.now()+MAXAGE*1000;
      const own=exp+'.'+await hmac(SITE+'|'+exp,SECRETS[0]);
      // Response.redirect() ke headers immutable hote hain - Set-Cookie append karne par 500 aata tha.
      return new Response(null,{status:302,headers:{
        'location':url.toString(),
        'set-cookie':COOKIE+'='+encodeURIComponent(own)+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+MAXAGE,
        'cache-control':'no-store'
      }});
    }
  }
  if(await valid(cookie(req,COOKIE)))return;
  if(wantsHtml(req)){
    return new Response(loginPage(url.origin+url.pathname),{status:401,headers:{
      'content-type':'text/html; charset=utf-8','cache-control':'no-store'}});
  }
  return new Response('Login chahiye: '+CORE+'/login',{status:401,headers:{'content-type':'text/plain; charset=utf-8','cache-control':'no-store'}});
}
