import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
const types={html:"text/html",js:"text/javascript",mjs:"text/javascript",css:"text/css",txt:"text/plain"};
createServer(async(req,res)=>{
  let file=new URL(req.url,"http://127.0.0.1").pathname.slice(1)||"index.html";
  const type=types[file.split(".").pop()];
  try{
    if(!/^[a-zA-Z0-9._-]+$/.test(file)||!type) throw Error();
    const buf=await readFile("docs/"+file);
    res.writeHead(200,{"Content-Type":type+"; charset=utf-8","Cache-Control":"no-store"});res.end(buf);
  }catch{res.writeHead(404);res.end()}
}).listen(4187,"127.0.0.1",()=>console.log("http://127.0.0.1:4187"));
