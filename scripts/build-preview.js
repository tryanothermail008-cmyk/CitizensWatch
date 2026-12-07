'use strict';
// Static, fictional-data Vercel preview. Access must be protected by Vercel SSO;
// the local server's in-memory invitation gate cannot run on static hosting.
const fs=require('node:fs');const path=require('node:path');
const out=path.join(__dirname,'..','dist');fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(path.join(out,'api'),{recursive:true});
for(const name of ['index.html','style.css','app.js']) {
 let content=fs.readFileSync(path.join(__dirname,'..','public',name),'utf8');
 if(name==='index.html') content=content.replace('<form class="logout-form" action="/logout" method="post"><button type="submit">Sign out</button></form> <span>·</span> ', '');
 if(name==='app.js') content=content.replace("fetch('/api/sample-workflow')", "fetch('/api/sample-workflow.json')");
 fs.writeFileSync(path.join(out,name),content);
}
fs.writeFileSync(path.join(out,'api','sample-workflow.json'),JSON.stringify(require('../lib/sample').sampleWorkflow()));
