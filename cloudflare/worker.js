addEventListener('fetch', e => e.respondWith(handle(e.request)))

const ok = (req, u) => {
  if (req.method === 'OPTIONS') return true
  const fullUrlPath = u.pathname.startsWith('/https://github.com')
  const hostOnlyPath = u.pathname.startsWith('/github.com')
  if (!fullUrlPath && !hostOnlyPath) return false

  let target
  try {
    target = getGitTarget(u)
  } catch {
    return false
  }
  if (target.protocol !== 'https:' || target.hostname !== 'github.com') return false

  const q = u.searchParams
  return (req.method === 'GET' && target.pathname.endsWith('/info/refs') &&
      ['git-upload-pack', 'git-receive-pack'].includes(q.get('service'))) ||
    (req.method === 'POST' && target.pathname.endsWith('git-upload-pack') &&
      req.headers.get('content-type') === 'application/x-git-upload-pack-request') ||
    (req.method === 'POST' && target.pathname.endsWith('git-receive-pack') &&
      req.headers.get('content-type') === 'application/x-git-receive-pack-request')
}

const getGitTarget = u => {
  const path = u.pathname.slice(1)
  const url = path.startsWith('https://') ? path : `https://${path}`
  return new URL(url + u.search)
}

async function handle(req){
  const src=new URL(req.url)
  if(!ok(req,src)) return new Response('Forbidden',{status:403,headers:cors(req)})

  const target = getGitTarget(src)

  if(req.method==='OPTIONS')
    return new Response(null,{status:200,headers:cors(req)})

  const resp=await fetch(target,{
    method:req.method,
    headers:strip(req.headers),
    body:req.body,
    redirect:'follow'
  })
  return new Response(resp.body,{
    status:resp.status,
    headers:merge(resp.headers,cors(req))
  })
}

const cors=req=>{
  const hdr=req.headers
  return {
    'Access-Control-Allow-Origin': hdr.get('Origin')||'*',
    'Access-Control-Allow-Methods':'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': hdr.get('Access-Control-Request-Headers')||'*',
    'Access-Control-Expose-Headers': '*',
    'Vary':'Origin'
  }
}

const strip=h=>{
  const out=new Headers(h)
  ;['host','origin','referer','content-length'].forEach(k=>out.delete(k))
  return out
}
const merge=(h,x)=>{const o=new Headers(h);for(const[k,v]of Object.entries(x))o.set(k,v);return o}