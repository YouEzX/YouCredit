function pendientes(D){const out=[];for(const p of D.prestamos){if(p.arch)continue;let r=D.pagos.filter(x=>x.pid===p.id).reduce((t,x)=>t+(+x.monto||0),0);
 p.montos.forEach((m,i)=>{const ab=Math.min(m,r);r-=ab;const debe=Math.round((m-ab)*100)/100;if(debe>0)out.push({p,i,debe,f:p.fechas[i],c:D.clientes.find(c=>c.id===p.cid)?.nombre||''})})}return out}
async function avisar(D,reg,forzar){const d=new Date(),h=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const l=pendientes(D).filter(q=>q.f<=h);if(!l.length)return 0;
 const marca=await caches.open('avisos');if(!forzar&&await marca.match(h))return l.length;
 const hoy=l.filter(q=>q.f===h).length;
 await reg.showNotification('Cuotas por cobrar',{body:`${hoy} para hoy, ${l.length-hoy} vencidas\n`+[...new Set(l.map(q=>q.c))].slice(0,5).join(', '),icon:'icon-192.png',tag:'cuotas'});
 await marca.put(h,new Response('1'));return l.length}
