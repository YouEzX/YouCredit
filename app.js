const leer=f=>{const o=Object.fromEntries(new FormData(f));for(const k of['monto','valor','desc','mora'])if(typeof o[k]==='string')o[k]=o[k].replace(/,/g,'');return o};
const $=s=>document.querySelector(s),M=$('#main');
let D={clientes:[],prestamos:[],pagos:[],gastos:[],caja:[],cfg:{negocio:'YouPrestamosRD'}},db,Q='',F='Todos',DESDE='',HASTA='';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const money=n=>'RD$'+(+n||0).toLocaleString('es-DO',{maximumFractionDigits:2});
const r2=n=>Math.round(n*100)/100, sum=(a,f)=>r2(a.reduce((t,x)=>t+(+f(x)||0),0));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const hoy=()=>iso(new Date()), fecha=s=>s.split('-').reverse().join('/');
const cli=id=>D.clientes.find(c=>c.id===id)||{nombre:'?',telefono:''};
const pres=id=>D.prestamos.find(p=>p.id===id);
function save(){db.transaction('s','readwrite').objectStore('s').put(D,'d').onerror=()=>alert('No se pudo guardar')}

const intDe=(p,pagado)=>{if(!p.its)return pagado*(p.total-p.monto)/p.total;let r=pagado,t=0;p.montos.forEach((m,i)=>{const a=Math.max(0,Math.min(m,r));r-=a;if(m)t+=p.its[i]*a/m});return t};
const intPago=x=>{const p=pres(x.pid),l=D.pagos.filter(y=>y.pid===p.id),antes=sum(l.slice(0,l.indexOf(x)),y=>y.monto);return intDe(p,antes+(+x.monto))-intDe(p,antes)};
function calc(o){const m=+o.monto||0,n=Math.max(1,parseInt(o.n)||1);
 if(o.sis==='Francés'||o.sis==='Alemán'){const i=(+o.tasa||0)/100,fija=i?r2(m*i/(1-Math.pow(1+i,-n))):r2(m/n),abono=r2(m/n),montos=[],its=[];let s=m;
  for(let k=0;k<n;k++){const it=r2(s*i),cap=k===n-1?s:Math.min(s,o.sis==='Francés'?r2(fija-it):abono);montos.push(r2(cap+it));its.push(it);s=r2(s-cap)}
  const total=r2(montos.reduce((a,b)=>a+b,0));return{m,n,total,cuota:montos[0],interes:r2(total-m),montos,its}}
 const total=o.modo==='cuota'?r2(o.valor*n):r2(m*(1+o.tasa/100));
 const cuota=Math.floor(total/n*100)/100;
 return{m,n,total,cuota,interes:r2(total-m),montos:Array.from({length:n},(_,i)=>i<n-1?cuota:r2(total-cuota*(n-1)))}}
function fechas(inicio,n,frec,excl){const out=[];let d=new Date(inicio+'T12:00'),i=0;
 while(out.length<n){i++;let x=new Date(d);
  if(frec==='Diario'){x.setDate(x.getDate()+i);if(excl.includes(x.getDay()))continue}
  else{if(frec==='Mensual'){x.setDate(1);x.setMonth(d.getMonth()+i);x.setDate(Math.min(d.getDate(),new Date(x.getFullYear(),x.getMonth()+1,0).getDate()))}
   else x.setDate(x.getDate()+i*(frec==='Semanal'?7:15));
   while(excl.includes(x.getDay()))x.setDate(x.getDate()+1)}
  out.push(iso(x))}return out}
function info(p){const pagos=D.pagos.filter(x=>x.pid===p.id),pagado=sum(pagos,x=>x.monto);let resto=pagado;
 const cuotas=p.montos.map((m,i)=>{const ab=Math.min(m,resto);resto=r2(resto-ab);const debe=r2(m-ab),f=p.fechas[i];return{i,m,debe,f,venc:debe>0&&f<hoy()}});
 const saldo=r2(p.total-pagado),venc=cuotas.filter(c=>c.venc).length;
 return{pagos,pagado,saldo,cuotas,venc,estado:p.arch?'Archivado':saldo<=0?'Pagado':venc?'Vencido':'Activo',hechas:cuotas.filter(c=>c.debe<=0).length}}

const card=(h,href)=>href?`<a class="card" href="#${href}">${h}</a>`:`<div class="card">${h}</div>`;
const row=(a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`;
const btn=(t,act,c='')=>`<button type="button" class="btn ${c}" data-a="${act}">${t}</button>`;
const link=(t,h,c='')=>`<a class="btn ${c}" href="#${h}">${t}</a>`;
const AYUDA={nombre:['Nombre completo','Nombre y apellido del cliente'],telefono:['10 dígitos, ej: 8095551234','Se usa para los recordatorios por WhatsApp'],cedula:['000-0000000-0','Aparece en el contrato'],ruta:['Ej: Lunes Centro, Ruta Juan','Opcional, para ordenar tus cobros'],correo:['correo@ejemplo.com'],direccion:['Calle, número, sector, ciudad'],notas:['Información adicional (opcional)'],monto:['Ej: 5000'],tasa:['Ej: 20','Interés total sobre el monto. Se usa si calculas por tasa'],valor:['Ej: 200','Solo si calculas por valor de la cuota'],n:['Ej: 30','En cuántos pagos se devuelve'],mora:['0','Deja 0 si prefieres escribirla al cobrar'],desc:['0','Lo que retienes al entregar el dinero'],concepto:['Ej: Gasolina'],negocio:['Ej: Préstamos Luis','Sale en contratos, recibos y mensajes']};
const P={editar:'M12 4H4v16h16v-8M9 15l1-4 9-9 3 3-9 9z',nombre:'M12 12a4 4 0 100-8 4 4 0 000 8M4 21c0-7 16-7 16 0',telefono:'M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c-9 2-18-7-16-16',cedula:'M3 5h18v14H3zM3 10h18M6 15h4',ruta:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',correo:'M3 5h18v14H3zM3 6l9 7 9-7',direccion:'M12 21s-7-6-7-12a7 7 0 0114 0c0 6-7 12-7 12M12 11a2 2 0 100-4 2 2 0 000 4',notas:'M6 3h9l4 4v14H6zM9 12h7M9 16h7',tasa:'M3 17l6-6 4 4 8-8M15 7h6v6',n:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',fecha:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',inicio:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',efectivo:'M3 6h18v12H3zM12 15a3 3 0 100-6 3 3 0 000 6'};
const ic=n=>P[n]?`<svg viewBox="0 0 24 24"><path d="${P[n]}"/></svg>`:'';
const seg=(l,n,opts,v)=>`<fieldset><legend>${l}</legend><div class="seg">${opts.map(o=>{const[k,t]=[].concat(o);return`<label><input type="radio" name="${n}" value="${k}" ${k===(v||[].concat(opts[0])[0])?'checked':''}><span>${t||k}</span></label>`}).join('')}</div></fieldset>`;
const acc=(t,d,h)=>`<details class="card"><summary><b>${t}</b><div class="mut">${d}</div></summary>${h}</details>`;
const av=c=>c.foto?`<img class="av" src="${c.foto}">`:`<span class="av">${esc(c.nombre[0]||'?').toUpperCase()}</span>`;
const inp=(l,n,v='',t='text',x='')=>{const[ph='',nota='']=AYUDA[n]||[];return`<label>${l}${x.includes('required')?' <span class="bad">*</span>':''}<span class="f">${ic(n)}${n==='monto'?'<em>RD$</em>':''}<input name="${n}" type="${t}" value="${esc(v)}" placeholder="${ph}" ${x}></span>${nota?`<small>${nota}</small>`:''}</label>`};
const sel=(l,n,opts,v)=>`<label>${l}<select name="${n}">${opts.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select></label>`;
const vacio=t=>`<p class="mut">${t}</p>`;
let ACT={},SUB=null;
function form(html,fn,label='Guardar'){SUB=fn;return`<form>${html}<div class="acc"><button type="button" class="btn alt" onclick="history.back()">Cancelar</button><button class="btn">${label}</button></div></form>`}

const ico=n=>`<svg viewBox="0 0 24 24"><path d="${n==='alerta'?'M12 3L2 21h20zM12 10v5M12 18v.1':n==='mas'?'M12 5v14M5 12h14':n==='menos'?'M5 12h14':document.querySelector(`nav a[href="#${n}"] path`).getAttribute('d')}"/></svg>`;
const V={
inicio(){const all=D.prestamos.filter(p=>!p.arch).map(info);
 const st=(h,ic,v,t)=>`<a class="card stat" href="#${h}">${ico(ic)}<b>${v}</b><span class="mut">${t}</span></a>`;
 const q=(h,ic,t)=>`<a href="#${h}"><i>${ico(ic)}</i>${t}</a>`;
 return`<p class="mut">${new Date().toLocaleDateString('es-DO',{weekday:'long',day:'numeric',month:'long'})}</p>
 <div class="grid">${st('prestamos','prestamos',all.filter(x=>x.saldo>0).length,'Préstamos activos')}${st('pagos','pagos',money(sum(D.pagos.filter(x=>x.fecha===hoy()&&x.tipo!=='Renovación'),x=>x.monto+x.mora)),'Cobrado hoy')}${st('reportes','reportes',money(sum(all,x=>x.saldo)),'Por cobrar')}${st('prestamos','alerta',sum(all,x=>x.venc),'Cuotas vencidas')}</div>
 <h3>Acciones rápidas</h3><div class="quick">${q('editcliente','clientes','Cliente')}${q('nuevoprestamo','mas','Préstamo')}${q('reportes','reportes','Reportes')}${q('caja','pagos','Caja')}${q('gasto','menos','Gasto')}</div>`},

clientes(){const l=D.clientes.filter(c=>(c.nombre+c.telefono+c.ruta).toLowerCase().includes(Q)).sort((a,b)=>F==='ruta'?(a.ruta||'').localeCompare(b.ruta||''):a.nombre.localeCompare(b.nombre));
 ACT.orden=()=>{F=F==='ruta'?'':'ruta';draw()};
 return`<input id="q" placeholder="Buscar cliente o ruta" value="${esc(Q)}">${link('Nuevo cliente','editcliente')}${btn(F==='ruta'?'Ordenar por nombre':'Ordenar por ruta','orden','alt')}<div id="list">${l.map(c=>card(`<div class="cuota">${av(c)}<div class="grow"><b>${esc(c.nombre)}</b><div class="mut">${esc(c.telefono)}</div><div class="mut">${esc(c.correo||c.ruta)}</div></div>›</div>`,'cliente/'+c.id)).join('')||vacio('No hay clientes. Agrega el primero.')}</div>`},
cliente(id){const c=cli(id),l=D.prestamos.filter(p=>p.cid===id),ids=l.map(p=>p.id),P2=D.pagos.filter(x=>ids.includes(x.pid)&&x.tipo!=='Renovación'),all=l.map(info),act=all.filter(x=>x.saldo>0).length;
 c.docs=c.docs||[];const desde=iso(new Date(parseInt(c.id.slice(0,-4),36)));
 const tel=(c.telefono||'').replace(/\D/g,'');
 const fila=(k,t,extra='')=>t?`<div class="dato">${ic(k)}<span class="grow">${esc(t)}</span>${extra}</div>`:'';
 const st=(v,t,cl='')=>`<div class="card stat"><b class="${cl}">${v}</b><span class="mut">${t}</span></div>`;
 ACT.borrar=()=>{if(confirm('¿Eliminar cliente?')){D.clientes=D.clientes.filter(x=>x!==c);save();go('clientes')}};
 ACT.estado=()=>share(`${D.cfg.negocio}\nEstado de cuenta de ${c.nombre}\n`+l.map(p=>{const x=info(p);return`${p.num}: prestado ${money(p.monto)}, pagado ${money(x.pagado)}, pendiente ${money(x.saldo)}`}).join('\n'));
 c.docs.forEach((_,i)=>ACT['z'+i]=()=>{if(confirm('¿Quitar foto?')){c.docs.splice(i,1);save();draw()}});
 return card(`<div class="cuota perfil">${av(c)}<span class="grow big">${esc(c.nombre)}</span><a href="#editcliente/${id}" aria-label="Editar">${ic('editar')}</a></div><hr>${fila('telefono',c.telefono,`<a href="tel:${tel}">Llamar ›</a>`)}${fila('cedula',c.cedula)}${fila('correo',c.correo)}${fila('direccion',c.direccion,`<a target="_blank" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.direccion)}">Ver en mapa ›</a>`)}${fila('ruta',c.ruta)}${fila('notas',c.notas)}<div class="dato">${ic('notas')}<span class="grow">Estado de cuenta</span><button class="link" data-a="estado">Enviar ›</button></div><div class="mut fin">Cliente desde: ${fecha(desde)}</div>`)+
 `<div class="tres">${st(act,'Préstamos activos')}${st(money(sum(l,p=>p.monto)),'Total prestado')}${st(money(sum(all,x=>x.saldo)),'Pendiente','warn')}</div><div class="grid dos">${st(money(sum(P2,x=>x.monto+x.mora)),'Cobrado','ok')}${st(money(sum(P2,x=>intPago(x)+x.mora)),'Rentabilidad','ok')}</div>
 <div class="row"><h3>Préstamos</h3><a class="btn mini" href="#nuevoprestamo/c-${id}">+ Nuevo</a></div>`+(l.map(tarjeta).join('')||vacio('Sin préstamos todavía.'))+
 (l.length?`<button class="btn del" disabled>Eliminar cliente</button><p class="mut center">No se puede eliminar un cliente con préstamos registrados</p>`:btn('Eliminar cliente','borrar','del'))+
 card(`<b>Fotos del documento</b><div class="mut">Frente y reverso de la cédula o el documento del cliente.</div>${c.docs.map((f,i)=>`<img class="ph" data-a="z${i}" src="${f}">`).join('')}<label class="sube">+ Agregar<input type="file" accept="image/*" id="doc" hidden></label>`)},
editcliente(id){const c=id?cli(id):{};
 ACT.contacto=async()=>{if(!navigator.contacts)return alert('Este navegador no permite importar contactos');const[x]=await navigator.contacts.select(['name','tel']);if(x){$('[name=nombre]').value=x.name?.[0]||'';$('[name=telefono]').value=x.tel?.[0]||''}};
 return btn('Importar desde contactos','contacto','alt')+form(inp('Nombre','nombre',c.nombre,'text','required')+inp('Teléfono','telefono',c.telefono,'tel','required')+inp('Cédula','cedula',c.cedula)+inp('Ruta','ruta',c.ruta)+inp('Correo','correo',c.correo,'email')+inp('Dirección','direccion',c.direccion)+inp('Notas','notas',c.notas)+inp('Foto','pic','','file','accept="image/*"'),async(o,f)=>{delete o.pic;const file=f.pic.files[0];if(file)o.foto=await foto(file);
  if(id)Object.assign(c,o);else D.clientes.push({id:uid(),...o});save();history.back()})},

prestamos(){const l=D.prestamos.filter(p=>{const e=info(p).estado;return cli(p.cid).nombre.toLowerCase().includes(Q)&&(F==='Todos'||!F||F==='ruta'?e!=='Archivado':F==='Activos'?e==='Activo'||e==='Vencido':F.startsWith(e))}).reverse();
 ['Todos','Activos','Pagados','Vencidos','Archivados'].forEach(f=>ACT[f]=()=>{F=f;draw()});
 return`<input id="q" placeholder="Buscar por cliente" value="${esc(Q)}"><div class="row" style="overflow-x:auto">${['Todos','Activos','Pagados','Vencidos','Archivados'].map(f=>btn(f,f,'mini '+(F===f?'':'alt'))).join('')}</div>${link('Nuevo préstamo','nuevoprestamo')}<div id="list">${l.map(tarjeta).join('')||vacio('No hay préstamos en esta lista.')}</div>`},
nuevoprestamo(a){return a?.startsWith('c-')?fp(null,null,a.slice(2)):fp(null,a)},
editprestamo(id){return fp(pres(id))},
prestamo(id){const p=pres(id);if(!p)return vacio('No existe');const x=info(p),c=cli(p.cid);
 const crono=`${D.cfg.negocio}\n${p.num} - ${c.nombre}\n`+x.cuotas.map(q=>`${q.i+1}. ${fecha(q.f)} ${money(q.m)} ${q.debe<=0?'✓':''}`).join('\n');
 ACT.compartir=()=>share(crono);
 ACT.wa=()=>{const q=x.cuotas.find(q=>q.debe>0);let t=c.telefono.replace(/\D/g,'');if(t.length===10)t='1'+t;open(`https://wa.me/${t}?text=${encodeURIComponent(`Hola ${c.nombre}, te recuerdo tu cuota de ${money(q?.debe)} con fecha ${q?fecha(q.f):''}. ${D.cfg.negocio}`)}`)};
 ACT.arch=()=>{p.arch=!p.arch;save();draw()};
 ACT.borrar=()=>{if(confirm('¿Eliminar préstamo y sus pagos?')){D.prestamos=D.prestamos.filter(y=>y!==p);D.pagos=D.pagos.filter(y=>y.pid!==id);save();go('prestamos')}};
 x.cuotas.forEach(q=>ACT['f'+q.i]=()=>{const f=prompt('Nueva fecha (AAAA-MM-DD)',q.f);if(/^\d{4}-\d\d-\d\d$/.test(f)){p.fechas[q.i]=f;save();draw()}});
 x.cuotas.forEach((q,i)=>0);p.fotos=p.fotos||[];
 p.fotos.forEach((_,i)=>ACT['x'+i]=()=>{if(confirm('¿Quitar foto?')){p.fotos.splice(i,1);save();draw()}});
 SUB=null;
 return card(`<span class="tag ${x.estado}">${x.estado}</span><div class="mut">${p.num}</div><a href="#cliente/${p.cid}">${esc(c.nombre)}</a><div class="big">${money(p.monto)}</div>${row('Total a pagar',money(p.total))}${row('Saldo pendiente',money(x.saldo))}${row('Interés total',money(p.total-p.monto))}${row('Interés cobrado',money(intDe(p,x.pagado)))}${row('Cuotas pagadas',x.hechas+' / '+p.n+' ('+p.frec+')')}${row('Inicio',fecha(p.inicio))}${p.notas?row('Notas',esc(p.notas)):''}`)+
 (x.saldo>0?link('Pagar','pago/'+id):'')+btn('Compartir cronograma','compartir','alt')+link('Contrato','contrato/'+id,'alt')+(x.saldo>0?link('Renovar crédito','nuevoprestamo/'+id,'alt'):'')+
 '<h3>Cuotas</h3>'+x.cuotas.map(q=>{const e=q.debe<=0?['Pagado','Pagada']:q.venc?['Vencido','Vencida']:['Pendiente','Pendiente'];return card(`<div class="cuota"><span class="num ${e[0]}">${q.i+1}</span><div class="grow"><b>${money(q.m)}</b><div class="mut">Vence: ${fecha(q.f)}</div>${q.debe>0&&q.debe<q.m?`<div class="mut">Debe ${money(q.debe)}</div>`:''}</div><span class="tag ${e[0]}">${e[1]}</span>${q.debe>0?`<a class="rd go" href="#pago/${id}/${q.debe}" aria-label="Cobrar">${ic('efectivo')}</a><button class="rd" data-a="f${q.i}" aria-label="Cambiar fecha">${ic('fecha')}</button>`:''}</div>`)}).join('')+
 '<h3>Pagos</h3>'+(x.pagos.map(pagoCard).join('')||vacio('Sin pagos todavía.'))+
 '<h3>Fotos de la garantía</h3>'+p.fotos.map((f,i)=>`<img class="ph" data-a="x${i}" src="${f}">`).join('')+`<input type="file" accept="image/*" id="gar">`+
 btn('Recordar por WhatsApp','wa')+link('Editar préstamo','editprestamo/'+id,'alt')+btn(p.arch?'Desarchivar':'Archivar','arch','alt')+btn('Eliminar préstamo','borrar','del')},
contrato(id){const p=pres(id),c=cli(p.cid);
 const t=`CONTRATO DE PRÉSTAMO ${p.num}\n\nEn fecha ${fecha(p.inicio)}, ${D.cfg.negocio} (prestamista) entrega a ${c.nombre}, cédula ${c.cedula||'__________'} (prestatario), la suma de ${money(p.monto)}.\n\nEl prestatario se compromete a pagar ${money(p.total)} en ${p.n} cuotas (${p.frec}) ${p.sis==='Alemán'?'que van de '+money(p.montos[0])+' a '+money(p.montos[p.n-1]):'de '+money(p.montos[0])}; primera cuota el ${fecha(p.fechas[0])} y última el ${fecha(p.fechas[p.n-1])}.\n${p.mora?`Mora por cuota vencida: ${p.mora}% de la cuota.\n`:''}\n\nPrestamista: ______________\n\nPrestatario: ______________`;
 ACT.imp=()=>print();ACT.comp=()=>share(t);
 return card(`<div class="doc">${esc(t)}</div>`)+btn('Imprimir o guardar PDF','imp')+btn('Compartir','comp','alt')},
pago(id,pre){const p=pres(id),x=info(p),q=x.cuotas.find(q=>q.debe>0),m=+pre||q?.debe||0;
 [25,50,75,100].forEach(n=>ACT['p'+n]=()=>$('[name=monto]').value=r2(m*n/100));
 const mora=r2(sum(x.cuotas.filter(c=>c.venc),c=>c.m)*(p.mora||0)/100);
 return `<div class="card sum center">Saldo de la cuota<div class="big">${money(q?.debe)}</div><b>${esc(cli(p.cid).nombre)}</b><div class="mut">${p.num}, saldo total ${money(x.saldo)}</div></div>`+form(inp('Fecha','fecha',hoy(),'date','required')+inp('Monto a pagar','monto',m,'number',`step="0.01" min="0" max="${x.saldo}" required`)+`<div class="row">${[25,50,75,100].map(n=>btn(n+'%','p'+n,'alt')).join('')}</div>`+inp('Mora cobrada','mora',mora,'number','step="0.01" min="0"')+seg('Tipo de pago','tipo',['Efectivo','Transferencia','Otro'])+inp('Notas','notas'),o=>{o.monto=+o.monto;o.mora=+o.mora||0;if(!(o.monto+o.mora>0))return;const nuevo={id:uid(),pid:id,...o};D.pagos.push(nuevo);save();location.replace('#recibo/'+nuevo.id)},'Registrar pago')},
pagos(){return rango()+D.pagos.filter(x=>en(x.fecha)).reverse().map(pagoCard).join('')||vacio('No hay pagos.')},
gasto(){return form(inp('Concepto','concepto','','text','required')+inp('Monto','monto','','number','step="0.01" min="0.01" required')+inp('Fecha','fecha',hoy(),'date','required'),o=>{D.gastos.push({id:uid(),...o,monto:+o.monto});save();history.back()},'Registrar gasto')},
caja(){const g=[...D.gastos].reverse();g.forEach(x=>ACT[x.id]=()=>{if(confirm('¿Eliminar gasto?')){D.gastos=D.gastos.filter(y=>y!==x);save();draw()}});
 return card(`Disponible<div class="big">${money(saldoCaja())}</div>`)+form(sel('Movimiento','tipo',['Aporte','Retiro'])+inp('Monto','monto','','number','step="0.01" min="0.01" required')+inp('Concepto','concepto'),o=>{D.caja.push({id:uid(),fecha:hoy(),...o,monto:+o.monto});save();draw()})+[...D.caja].reverse().map(x=>card(row(`${x.tipo} ${esc(x.concepto)}, ${fecha(x.fecha)}`,money(x.monto)))).join('')+'<h3>Gastos</h3>'+g.map(x=>card(row(`${esc(x.concepto)}, ${fecha(x.fecha)}`,money(x.monto))+btn('Eliminar',x.id,'alt mini'))).join('')},
reportes(){const P=D.pagos.filter(x=>en(x.fecha)&&x.tipo!=='Renovación'),pr=D.prestamos.filter(p=>en(p.inicio));
 const int=sum(P,intPago),mora=sum(P,x=>x.mora),gas=sum(D.gastos.filter(x=>en(x.fecha)),x=>x.monto);
 return rango()+card([['Prestado',sum(pr,p=>p.monto)],['Cobrado',sum(P,x=>x.monto+x.mora)],['Interés cobrado',int],['Mora cobrada',mora],['Gastos',gas],['Ganancia neta',r2(int+mora-gas)],['Cartera pendiente (hoy)',sum(D.prestamos,p=>info(p).saldo)]].map(([a,b])=>row(a,money(b))).join(''))+link('Ver caja','caja','alt')},
ajustes(){ACT.exp=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download=`cartera-${hoy()}.json`;a.click()};
 return form(inp('Nombre del negocio','negocio',D.cfg.negocio),o=>{Object.assign(D.cfg,o);save();go('inicio')})+btn('Descargar respaldo','exp')+'<label>Restaurar respaldo<input type="file" id="imp" accept=".json"></label>'}
};
const TIT={inicio:'',clientes:'Clientes',cliente:'Cliente',editcliente:'Datos del cliente',prestamos:'Préstamos',nuevoprestamo:'Nuevo préstamo',editprestamo:'Editar préstamo',prestamo:'Detalle',contrato:'Contrato',pago:'Registrar pago',pagos:'Pagos',gasto:'Gasto',caja:'Caja',reportes:'Reportes',ajustes:'Ajustes'};

function fp(p,renId,pre){const old=renId?pres(renId):null,o=p||{cid:pre||old?.cid,tasa:20,n:30,frec:'Diario',inicio:hoy(),excl:[],modo:'tasa'},ren=old?info(old).saldo:0;
 if(!D.clientes.length)return vacio('Primero agrega un cliente.')+link('Nuevo cliente','editcliente');
 const dias=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
 return(old?card('Saldo anterior a descontar: '+money(ren)):'')+form(`<label>Cliente<select name="cid">${D.clientes.map(c=>`<option value="${c.id}" ${c.id===o.cid?'selected':''}>${esc(c.nombre)}</option>`).join('')}</select></label>`+
 inp('Monto del préstamo (RD$)','monto',o.monto,'number','min="1" step="0.01" required')+seg('Sistema de amortización','sis',[['Fijo','Interés fijo'],'Francés','Alemán'],o.sis)+'<p class="mut">En francés y alemán la tasa es por cada cuota.</p>'+seg('Calcular por','modo',[['tasa','Tasa de interés'],['cuota','Valor de la cuota']],o.modo)+'<div class="grid"><div class="t-tasa">'+
 inp('Tasa de interés (%)','tasa',o.tasa,'number','step="0.01" min="0"')+'</div><div class="t-cuota">'+inp('Valor de la cuota','valor',o.valor,'number','step="0.01" min="0"')+'</div><div>'+inp('Número de cuotas','n',o.n,'number','min="1" max="1000" required')+'</div></div>'+seg('Frecuencia de pago','frec',['Diario','Semanal','Quincenal','Mensual'],o.frec)+inp('Fecha de inicio','inicio',o.inicio,'date','required')+
 '<h3>Opciones avanzadas</h3>'+acc('Excluir días no laborales','Marca los días sin cobro',`<div class="row">${dias.map((d,i)=>`<span>${d}<br><input type="checkbox" name="x${i}" ${o.excl.includes(i)?'checked':''}></span>`).join('')}</div>`)+acc('Mora por atraso','Manual o porcentaje',
 inp('Mora (% de cada cuota vencida)','mora',o.mora||0,'number','step="0.01" min="0"'))+acc('Entrega del dinero','Forma de entrega y descuento',seg('Entrega','entrega',['Efectivo','Transferencia','Otro'],o.entrega)+inp('Descuento al entregar','desc',o.desc||0,'number','step="0.01" min="0"'))+inp('Notas','notas',o.notas)+'<div class="card sum" id="res"></div>',f=>{
  const excl=[0,1,2,3,4,5,6].filter(i=>f['x'+i]);for(let i=0;i<7;i++)delete f['x'+i];
  if(excl.length>6)return alert('Deja al menos un día laborable');
  const k=calc(f);if(k.total<k.m)return alert('El total no puede ser menor que el monto');
  if(k.m<ren)return alert('El monto debe cubrir el saldo anterior');
  const data={...f,excl,monto:k.m,n:k.n,tasa:k.its?+f.tasa:r2(k.interes/k.m*100),its:k.its||null,mora:+f.mora,desc:+f.desc,total:k.total,montos:k.montos,fechas:fechas(f.inicio,k.n,f.frec,excl)};
  let id=p?.id;
  if(p)Object.assign(p,data);else{D.cfg.seq=(D.cfg.seq||0)+1;id=uid();D.prestamos.push({id,num:`PRE-${new Date().getFullYear()}-${String(D.cfg.seq).padStart(6,'0')}`,ren,...data});
   if(old){D.pagos.push({id:uid(),pid:old.id,fecha:hoy(),monto:ren,mora:0,tipo:'Renovación'})}}
  save();location.replace('#prestamo/'+id)},p?'Guardar cambios':'Crear préstamo')}
function resumen(){const f=$('form');if(!f||!$('#res'))return;const k=calc(leer(f));$('#res').innerHTML='<h3>Resumen del préstamo</h3>'+row('Monto a prestar',money(k.m))+row('Interés',money(k.interes))+row('Total a pagar',money(k.total))+row('Número de cuotas',k.n)+row('Monto por cuota',money(k.cuota))}
function tarjeta(p){const x=info(p);return card(`<span class="tag ${x.estado}">${x.estado}</span><div class="mut">${p.num}</div>${row(esc(cli(p.cid).nombre),money(p.monto))}${row('Saldo',money(x.saldo))}<progress max="${p.n}" value="${x.hechas}" style="width:100%"></progress>`,'prestamo/'+p.id)}
function pagoCard(x){const p=pres(x.pid),c=cli(p.cid);
 ACT['r'+x.id]=()=>share(`${D.cfg.negocio}\nRecibo ${p.num}\n${c.nombre}\nFecha: ${fecha(x.fecha)}\nPago: ${money(x.monto)}${x.mora?'\nMora: '+money(x.mora):''}\nSaldo: ${money(info(p).saldo)}`);
 ACT['d'+x.id]=()=>{if(confirm('¿Anular este pago?')){D.pagos=D.pagos.filter(y=>y!==x);save();draw()}};
 return card(row(`${esc(c.nombre)}, ${fecha(x.fecha)}, ${x.tipo}`,money(x.monto+x.mora))+link('Recibo','recibo/'+x.id,'mini alt')+' '+(x.tipo==='Renovación'?'':btn('Anular','d'+x.id,'mini alt')))}
const en=f=>(!DESDE||f>=DESDE)&&(!HASTA||f<=HASTA);
const rango=()=>`<div class="grid">${inp('Desde','desde',DESDE,'date')}${inp('Hasta','hasta',HASTA,'date')}</div>`;
function saldoCaja(){return r2(sum(D.caja,x=>x.tipo==='Retiro'?-x.monto:x.monto)+sum(D.pagos.filter(x=>x.tipo!=='Renovación'),x=>x.monto+x.mora)-sum(D.prestamos,p=>p.monto-p.desc-p.ren)-sum(D.gastos,x=>x.monto))}
function share(t){navigator.share?navigator.share({text:t}).catch(()=>{}):navigator.clipboard.writeText(t).then(()=>alert('Copiado'))}
function foto(file){return new Promise(ok=>{const i=new Image();i.onload=()=>{const k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.7))};i.src=URL.createObjectURL(file)})}
function go(h){location.hash=h}
let last='';
function draw(){const[v,a,b]=(location.hash.slice(1)||'inicio').split('/');ACT={};SUB=null;
 M.innerHTML=V[v](a,b);$('#title').textContent=TIT[v]||D.cfg.negocio;$('#back').hidden=v==='inicio';
 document.querySelectorAll('nav a').forEach(n=>n.className=n.hash==='#'+v?'on':'');resumen()}
$('#back').onclick=()=>history.back();
onhashchange=()=>{Q='';F='';draw();scrollTo(0,0)};
M.onclick=e=>{const a=e.target.closest('[data-a]');if(a)ACT[a.dataset.a]?.()};
M.onsubmit=e=>{e.preventDefault();SUB?.(leer(e.target),e.target)};
M.oninput=e=>{if(e.target.id==='q'){Q=e.target.value.toLowerCase();const t=document.createElement('div');t.innerHTML=V[location.hash.slice(1)]();$('#list').innerHTML=t.querySelector('#list').innerHTML}else resumen()};
M.onchange=async e=>{const t=e.target;
 if(t.name==='desde'){DESDE=t.value;draw()}else if(t.name==='hasta'){HASTA=t.value;draw()}
 else if(t.id==='gar'&&t.files[0]){pres(location.hash.split('/')[1]).fotos.push(await foto(t.files[0]));save();draw()}
 else if(t.id==='doc'&&t.files[0]){const c=cli(location.hash.split('/')[1]);c.docs.push(await foto(t.files[0]));save();draw()}
 else if(t.id==='imp'&&t.files[0]){try{const n=JSON.parse(await t.files[0].text());if(!n.clientes||!n.prestamos)throw 0;if(confirm('Esto reemplaza todos los datos actuales')){D=n;save();go('inicio')}}catch{alert('Archivo no válido')}}};
const req=indexedDB.open('cartera',1);
req.onupgradeneeded=()=>req.result.createObjectStore('s');
req.onsuccess=()=>{db=req.result;const g=db.transaction('s').objectStore('s').get('d');g.onsuccess=()=>{D=g.result||D;draw()}};
req.onerror=()=>M.textContent='No se pudo abrir el almacenamiento. No uses modo incógnito.';
navigator.storage?.persist?.();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
const tema=t=>{document.documentElement.dataset.t=t;$('meta[name=theme-color]').content=t==='dark'?'#1a1c28':'#ffffff';try{localStorage.tema=t}catch{}};
let t0='light';try{t0=localStorage.tema||t0}catch{}
tema(t0);$('#tema').onclick=()=>tema(document.documentElement.dataset.t==='dark'?'light':'dark');
const PASOS=[['inicio','Bienvenido','Este recorrido te enseña a usar la app en pocos pasos. Puedes saltarlo cuando quieras.'],
['inicio','Inicio','Aquí ves préstamos activos, lo cobrado hoy, lo que falta por cobrar y las cuotas vencidas.'],
['editcliente','1. Crea un cliente','Escribe nombre y teléfono, que son obligatorios, y toca Guardar.'],
['nuevoprestamo','2. Crea un préstamo','Elige el cliente, el monto, el interés, las cuotas y la frecuencia. Revisa el resumen antes de crearlo.'],
['prestamos','3. Cobra una cuota','Toca un préstamo y luego el botón verde de la cuota. Anota el monto y toca Registrar pago.'],
['pagos','4. Recibos','Aquí están tus pagos. Puedes compartir el recibo o anular un pago equivocado.'],
['caja','5. Caja y gastos','Registra primero como aporte el dinero con el que trabajas. Los préstamos y gastos se descuentan solos.'],
['reportes','6. Reportes','Elige las fechas para ver lo prestado, lo cobrado y tu ganancia.'],
['ajustes','7. Respaldo','Descarga un respaldo con frecuencia: tus datos solo están en este teléfono.']];
const FOCO=[null,'.grid','form','form','#list','main','form','.grid','[data-a=exp]'];
function tutorial(i){let t=$('#tut');if(!t){for(const k of['velo','luz','tut']){const d=document.createElement('div');d.id=k;document.body.append(d)}t=$('#tut');t.setAttribute('role','dialog')}
 const fin=()=>{['velo','luz','tut'].forEach(k=>$('#'+k)?.remove());try{localStorage.tut=1}catch{}go('inicio')};
 if(i>=PASOS.length)return fin();
 const[v,h,x]=PASOS[i];go(v);
 t.innerHTML=`<div class="mut">Paso ${i+1} de ${PASOS.length}</div><h3>${h}</h3><p>${x}</p><div class="acc"><button class="btn alt">${i?'Atrás':'Saltar'}</button><button class="btn">${i===PASOS.length-1?'Terminar':'Siguiente'}</button></div>`;
 const[a,s]=t.querySelectorAll('button');a.onclick=()=>i?tutorial(i-1):fin();s.onclick=()=>tutorial(i+1);
 setTimeout(()=>{const l=$('#luz');if(!l)return;const el=FOCO[i]&&(M.querySelector(FOCO[i])||M);
  if(!el){l.style.cssText='top:50%;left:50%;width:0;height:0;border:0';return}
  scrollTo(0,0);scrollBy(0,el.getBoundingClientRect().top-$('header').offsetHeight-8);
  const r=el.getBoundingClientRect(),alto=Math.max(60,Math.min(r.height+8,t.getBoundingClientRect().top-r.top-8));
  l.style.cssText=`top:${r.top-4}px;left:${r.left-4}px;width:${r.width+8}px;height:${alto}px`},120)}
const ajustes0=V.ajustes;V.ajustes=()=>{const h=ajustes0();ACT.tut=()=>tutorial(0);return h+btn('Ver tutorial','tut','alt')};
let visto;try{visto=localStorage.tut}catch{}
if(!visto)setTimeout(()=>tutorial(0),500);
const permitido=()=>'Notification'in window&&Notification.permission==='granted';
async function revisar(forzar){if(!db||!permitido())return;const reg=await navigator.serviceWorker.ready;
 try{await reg.periodicSync?.register('cuotas',{minInterval:43200000})}catch{}
 const n=await avisar(D,reg,forzar);if(forzar&&!n)alert('Notificaciones activadas. Hoy no hay cuotas pendientes.')}
function calendario(){const l=pendientes(D).filter(q=>q.f>=hoy());if(!l.length)return alert('No hay cuotas futuras');
 const ev=l.map(q=>['BEGIN:VEVENT',`UID:${q.p.id}-${q.i}@cartera`,`DTSTAMP:${hoy().replace(/-/g,'')}T000000Z`,`DTSTART:${q.f.replace(/-/g,'')}T080000`,'DURATION:PT15M',`SUMMARY:Cobrar ${money(q.debe).replace(/,/g,'\\,')} a ${q.c.replace(/[,;\\\n]/g,' ')}`,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Cuota','TRIGGER:PT0M','END:VALARM','END:VEVENT'].join('\r\n'));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//YouPrestamosRD//ES',...ev,'END:VCALENDAR'].join('\r\n')],{type:'text/calendar'}));a.download='cuotas.ics';a.click()}
const ajustes1=V.ajustes;V.ajustes=()=>{const h=ajustes1();
 ACT.noti=async()=>{if(!('Notification'in window))return alert('Este navegador no permite notificaciones. En iPhone instala primero la app.');if(await Notification.requestPermission()!=='granted')return alert('Permiso denegado. Actívalo en los ajustes del navegador.');revisar(true)};
 ACT.cal=calendario;
 return h+'<h3>Recordatorios</h3>'+btn(permitido()?'Probar notificación':'Activar notificaciones','noti')+btn('Pasar cuotas al calendario','cal','alt')};
setTimeout(revisar,2000);setInterval(revisar,3600000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)revisar()});
const ini=req.onsuccess;req.onsuccess=()=>{ini();const g=db.transaction('s').objectStore('s').get('d');g.addEventListener('success',()=>{if(D.cfg.negocio==='Mi '+'Cartera'){D.cfg.negocio='YouPrestamosRD';save();draw()}})};
TIT.recibo='Recibo de pago';
V.recibo=id=>{const x=D.pagos.find(y=>y.id===id);if(!x)return vacio('Ese pago ya no existe.');
 const p=pres(x.pid),c=cli(p.cid),hasta=D.pagos.filter(y=>y.pid===p.id),pagado=sum(hasta.slice(0,hasta.indexOf(x)+1),y=>y.monto),falta=r2(p.total-pagado);
 let r=pagado,hechas=0;for(const m of p.montos){if(r+0.001<m)break;r=r2(r-m);hechas++}
 const prox=falta>0?p.fechas[hechas]:null,num=x.id.slice(-6).toUpperCase();
 const datos=[['Cliente',c.nombre],['Préstamo',p.num],['Fecha del pago',fecha(x.fecha)],['Forma de pago',x.tipo]];
 const cuentas=[['Pagaste',money(x.monto+x.mora)],...(x.mora?[['Incluye mora',money(x.mora)]]:[]),['Total del préstamo',money(p.total)],['Pagado hasta hoy',money(pagado)],['Te falta',money(falta)],['Cuotas pagadas',hechas+' de '+p.n],['Cuotas restantes',p.n-hechas],...(prox?[['Próxima cuota',fecha(prox)]]:[])];
 const linea='━━━━━━━━━━━━━━',txt=([a,b])=>`▪️ ${a}: *${b}*`;
 const msg=[`🧾 *${D.cfg.negocio}*`,`_Recibo de pago N.º ${num}_`,linea,...datos.map(txt),linea,...cuentas.map(txt),linea,falta>0?'🙏 ¡Gracias por tu pago!':'🎉 *¡Préstamo saldado! Gracias.*'].join('\n');
 ACT.enviar=()=>{let t=(c.telefono||'').replace(/\D/g,'');if(t.length===10)t='1'+t;open(`https://wa.me/${t}?text=${encodeURIComponent(msg)}`)};
 ACT.otro=()=>share(msg);
 return card(`<div class="center"><b>${esc(D.cfg.negocio)}</b><div class="mut">Recibo N.º ${num}</div><div class="big">${money(x.monto+x.mora)}</div></div><hr>${datos.map(([a,b])=>row(a,esc(b))).join('')}<hr>${cuentas.map(([a,b])=>row(a,b)).join('')}`)+btn('Enviar recibo por WhatsApp','enviar','wa')+btn('Compartir de otra forma','otro','alt')+link('Ver préstamo','prestamo/'+p.id,'alt')};
if(db)draw();
