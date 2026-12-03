from pathlib import Path
import json
root=Path(__file__).parent
files={('/' if p.name=='index.html' else '/'+p.name):[p.read_text(),{'html':'text/html','css':'text/css','js':'application/javascript'}[p.suffix[1:]]] for p in (root/'web').iterdir()}
target=root/'dist/server/index.js';target.parent.mkdir(exist_ok=True,parents=True)
target.write_text('const files='+json.dumps(files,ensure_ascii=False)+';\n'+(root/'worker/api.mjs').read_text()+"""
export default {async fetch(req,env){const path=new URL(req.url).pathname;if(path.startsWith('/api/'))try{return await api(req,env,path.slice(4))}catch{return json({error:'Не удалось обработать запрос'},503)}
const file=files[path];return file?new Response(file[0],{headers:{'Content-Type':file[1]+'; charset=utf-8','Referrer-Policy':'no-referrer'}}):new Response('Страница не найдена',{status:404})}}
""")
