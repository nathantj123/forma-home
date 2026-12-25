import http from 'node:http'
import fs from 'node:fs'
http.createServer((req,res)=>{
 const file=req.url.split('?')[0].slice(1)||'index.html'
 if(file==='model.json'&&!fs.existsSync(file))return res.writeHead(204).end()
 if(!/^(index.html|app.js|style.css|assets\/[\w.-]+|model.json)$/.test(file)||!fs.existsSync(file))return res.writeHead(404).end()
 res.setHeader('Content-Type',({js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',jpg:'image/jpeg'})[file.split('.').pop()]||'application/octet-stream')
 fs.createReadStream(file).pipe(res)
}).listen(4173,'127.0.0.1')
