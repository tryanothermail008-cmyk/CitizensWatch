'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {sampleWorkflow} = require('./lib/sample');
const {createPreviewAuth} = require('./lib/preview-auth');
const root = path.join(__dirname, 'public');
const auth = createPreviewAuth(process.env.PREVIEW_INVITE_CODES);
const cleanup = setInterval(()=>auth.cleanup(), 60_000); cleanup.unref();
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const securityHeaders = {'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', 'Content-Security-Policy':"default-src 'self'; img-src 'self' blob:; style-src 'self'; script-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'", 'Referrer-Policy':'no-referrer', 'X-Frame-Options':'DENY'};
function send(res, status, body, extra={}) {res.writeHead(status, {...securityHeaders,'Content-Type':'text/plain; charset=utf-8',...extra});res.end(body);}
function cookie(req) {const matches=(req.headers.cookie||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith('cw_session=')); return matches.length===1 ? matches[0].slice('cw_session='.length) : '';}
function createServer(){return http.createServer((req,res)=>{
 let pathname; try {pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);} catch {return send(res,400,'Bad request');}
 if (!auth.configured) return send(res,503,'Private preview is not configured. An administrator must configure invitation codes. Only INEC declares results.');
 const session=cookie(req);
 if (pathname==='/login' && req.method==='POST') {
   const ip=req.socket.remoteAddress || 'unknown';
   if (!auth.allowed(ip)) return send(res,429,'Too many attempts. Please try again later.');
   if (!/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers['content-type']||'')) return send(res,415,'Unsupported form encoding');
   let body='', size=0, rejected=false;
   req.on('data',chunk=>{size+=chunk.length;if(size>1024){rejected=true;return;}body+=chunk.toString('utf8');});
   req.on('end',()=>{if(rejected)return send(res,413,'Request too large');const params=new URLSearchParams(body);const codes=params.getAll('code');const token=auth.authenticate(ip,codes.length===1?codes[0]:'');if(!token)return send(res,401,'Invalid invitation code. Please go back and try again. Only INEC declares results.');send(res,303,'',{'Location':'/','Set-Cookie':`cw_session=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`});});
   return;
 }
 if (pathname==='/logout' && req.method==='POST') {auth.logout(session);return send(res,303,'',{'Location':'/login','Set-Cookie':'cw_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0'});}
 if (!['GET','HEAD'].includes(req.method)) return send(res,405,'Method not allowed',{'Allow':'GET, HEAD'});
 // The login page and its stylesheet contain no private information.
 const authenticated=auth.verify(session);
 if (!authenticated && pathname!=='/login' && pathname!=='/style.css') return send(res,303,'',{'Location':'/login'});
 if (pathname==='/api/sample-workflow') {res.writeHead(200,{...securityHeaders,'Content-Type':'application/json; charset=utf-8'});return res.end(req.method==='HEAD'?undefined:JSON.stringify(sampleWorkflow()));}
 const file = pathname==='/' ? 'index.html' : pathname==='/login' ? 'login.html' : pathname.slice(1);
 if (!['index.html','login.html','style.css','app.js'].includes(file)) return send(res,404,'Not found');
 res.writeHead(200, {...securityHeaders, 'Content-Type':types[path.extname(file)]});
 if (req.method==='HEAD') return res.end(); fs.createReadStream(path.join(root,file)).pipe(res);
});}
if (require.main===module) createServer().listen(process.env.PORT || 3000,'0.0.0.0',()=>console.log(auth.configured?'Private sample preview running':'Preview locked: configure PREVIEW_INVITE_CODES'));
module.exports={createServer};
