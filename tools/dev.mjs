import {createServer} from 'node:http'
import {make} from './build.mjs'
let port=Number(process.env.PORT||4180)
createServer(async(req,res)=>{
  if(req.url.startsWith('/favicon')) return res.writeHead(204).end()
  try {const html=await make(true); res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-cache'});res.end(html)}
  catch(e){console.error(e.message);res.writeHead(500).end(e.message)}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
