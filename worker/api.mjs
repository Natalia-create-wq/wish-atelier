const json=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
const guid=/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
async function api(req,env,path){
 const [, ,listId,action,itemId]=path.split('/'),bucket=env.BUCKET;
 if(req.method!=='GET'&&req.headers.get('Origin')&&req.headers.get('Origin')!==new URL(req.url).origin)return json({},403);
 const body=async()=>{const raw=await req.text();if(raw.length>12000)throw Error();return JSON.parse(raw)};
 if(!listId&&req.method==='POST'){const {title}=await body();if(typeof title!=='string'||!title.trim()||title.length>100)return json({},400);
 const id=crypto.randomUUID(),owner=crypto.randomUUID();await bucket.put(id+'/meta',JSON.stringify({title,owner}));return json({id,owner})}
 if(!guid.test(listId))return json({},404);
 const metaObj=await bucket.get(listId+'/meta');if(!metaObj)return json({},404);
 const {title,owner}=await metaObj.json(),prefix=listId+'/items/';
 if(req.method==='GET'){let cursor,keys=[];do{const part=await bucket.list({prefix,cursor});keys.push(...part.objects);cursor=part.truncated?part.cursor:null}while(cursor);
 const items=(await Promise.all(keys.map(async k=>(await bucket.get(k.key))?.json()))).filter(Boolean).sort((a,b)=>b.time-a.time);return json({title,items})}
 if(action==='items'&&!itemId&&req.method==='POST'){const b=await body();
 if(![b.title,b.author].every(v=>typeof v==='string'&&v.trim()&&v.length<=100)||typeof b.note!=='string'||b.note.length>1500||typeof b.url!=='string'||b.url.length>2048||(b.url&&!/^https?:\/\//i.test(b.url)))return json({},400);
 const id=crypto.randomUUID();await bucket.put(prefix+id,JSON.stringify({id,title:b.title,author:b.author,note:b.note,url:b.url,done:false,time:Date.now()}));return json({id})}
 if(req.headers.get('X-Owner-Key')!==owner)return json({},403);
 if(!action&&req.method==='DELETE'){await bucket.delete(listId+'/meta');let cursor;do{const part=await bucket.list({prefix,cursor});if(part.objects.length)await bucket.delete(part.objects.map(o=>o.key));cursor=part.truncated?part.cursor:null}while(cursor);return json({})}
 if(action==='items'&&guid.test(itemId)){const k=prefix+itemId;if(req.method==='DELETE'){await bucket.delete(k);return json({})}
 if(req.method==='PATCH'){const o=await bucket.get(k);if(!o)return json({},404);const v=await o.json(),b=await body();v.done=b.done===true;await bucket.put(k,JSON.stringify(v));return json({})}}
 return json({},405)
}
