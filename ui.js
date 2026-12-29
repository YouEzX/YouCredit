Object.assign(P,{compartir:'M18 8a3 3 0 100-6 3 3 0 000 6M6 15a3 3 0 100-6 3 3 0 000 6M18 22a3 3 0 100-6 3 3 0 000 6M9 11l6-4M9 13l6 5',renovar:'M20 11a8 8 0 10-2 7M20 4v7h-7',wa:'M4 20l1-4a9 9 0 113 3zM9 8c0 4 3 7 7 7',basura:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',camara:'M3 7h4l2-3h6l2 3h4v13H3zM12 17a4 4 0 100-8 4 4 0 000 8',doc:'M6 3h9l4 4v14H6zM9 12h7M9 16h7',billetera:'M3 7h18v13H3zM3 7l13-4v4M16 14h1',alerta:'M12 3L2 21h20zM12 10v5M12 18v.1',orden:'M8 4v16M4 16l4 4 4-4M16 20V4M12 8l4-4 4 4'});
const conIc=(h,k)=>h.replace(/(<(?:a|button)[^>]*class="btn[^>]*>)/,'$1'+ic(k)+' ');
let TAB='cuotas',COB='prox';
const waCuota=q=>{const c=cli(q.p.cid);let t=(c.telefono||'').replace(/\D/g,'');if(t.length===10)t='1'+t;open(`https://wa.me/${t}?text=${encodeURIComponent(`Hola ${c.nombre} 👋, te recuerdo tu cuota #${q.i+1} de *${money(q.debe)}* con fecha *${fecha(q.f)}*.\n${D.cfg.negocio}`)}`)};

V.inicio=()=>{const act=D.prestamos.filter(p=>!p.arch),all=act.map(info),saldo=sum(all,x=>x.saldo),cap=sum(act,p=>{const g=info(p).pagado;return p.monto-(g-intDe(p,g))});
 const st=(h,k,color,v,t,extra='')=>`<a class="card stat" href="#${h}"><span class="${color}">${ic(k)}</span><b>${v}</b><span class="mut">${t}</span>${extra}</a>`;
 const qa=(h,k,color,t)=>`<a href="#${h}"><i class="c-${color}">${ic(k)}</i>${t}</a>`;
 const d=new Date();d.setDate(d.getDate()+7);const lim=iso(d),pend=pendientes(D).sort((a,b)=>a.f.localeCompare(b.f));
 const G={hoy:['Hoy',pend.filter(q=>q.f===hoy())],venc:['Vencidas',pend.filter(q=>q.f<hoy())],prox:['Próximas',pend.filter(q=>q.f>hoy()&&q.f<=lim)]};
 Object.keys(G).forEach(k=>ACT['c'+k]=()=>{COB=k;draw()});
 const l=G[COB][1].slice(0,30);l.forEach((q,n)=>ACT['w'+n]=()=>waCuota(q));
 return`<div class="grid">${st('prestamos','doc','azul',all.filter(x=>x.saldo>0).length,'Préstamos activos')}${st('pagos','efectivo','verde',money(sum(D.pagos.filter(x=>x.fecha===hoy()&&x.tipo!=='Renovación'),x=>x.monto+x.mora)),'Cobrado hoy')}${st('reportes','billetera','azul',money(saldo),'Por cobrar',`<div class="mut">${money(cap)} de capital</div>`)}${st('prestamos','alerta','rojo',sum(all,x=>x.venc),'Cuotas vencidas')}</div>
 <h3>Acciones rápidas</h3><div class="quick">${qa('editcliente','nombre','azul','Nuevo cliente')}${qa('nuevoprestamo','doc','verde','Nuevo préstamo')}${qa('reportes','orden','azul','Reportes')}${qa('caja','efectivo','verde','Caja')}${qa('gasto','billetera','rojo','Gasto')}</div>
 <h3>Cobros</h3><div class="pills">${Object.entries(G).map(([k,[t,a]])=>`<button class="${k===COB?'on':''}" data-a="c${k}">${t} (${a.length})</button>`).join('')}</div>
 ${l.map((q,n)=>card(`<div class="cuota"><span class="av">${ic('fecha')}</span><a class="grow" href="#prestamo/${q.p.id}"><b>${esc(q.c)}</b><div class="mut">Cuota #${q.i+1} – ${money(q.debe)}</div><small>Vence: ${fecha(q.f)}</small></a><button class="rd suave" data-a="w${n}" aria-label="WhatsApp">${ic('wa')}</button></div>`)).join('')||vacio('No hay cobros en esta lista.')}`};

tarjeta=p=>{const x=info(p);return card(`<span class="tag s ${x.estado}">${x.estado}</span><div class="mut">${p.num}</div><div>${esc(cli(p.cid).nombre)}</div><div class="big">${money(p.monto)}</div><hr>${row('Fecha inicio:',fecha(p.inicio))}${row('Cuota:',money(p.montos[0])+' / '+p.frec)}${row('Saldo pendiente:',`<span class="azul">${money(x.saldo)}</span>`)}<hr>${row('<span class="mut">Progreso</span>',x.hechas+' / '+p.n+' cuotas')}<progress max="${p.n}" value="${x.hechas}"></progress>`,'prestamo/'+p.id)};

const lp=V.prestamos;V.prestamos=()=>{const h=lp(),t=document.createElement('div');t.innerHTML=h;
 const n=t.querySelectorAll('#list>a').length;
 return`<input id="q" placeholder="🔍 Buscar por nombre de cliente" value="${esc(Q)}"><div class="pills">${['Todos','Activos','Pagados','Vencidos','Archivados'].map(f=>`<button class="${(F||'Todos')===f?'on':''}" data-a="${f}">${f}</button>`).join('')}</div><p class="mut">${n} préstamo${n===1?'':'s'}</p><div id="list">${t.querySelector('#list').innerHTML}</div><a class="fab" href="#nuevoprestamo" aria-label="Nuevo préstamo">+</a>`};

const lc=V.clientes;V.clientes=()=>{lc();const l=D.clientes.filter(c=>(c.nombre+c.telefono+c.ruta).toLowerCase().includes(Q)).sort((a,b)=>F==='ruta'?(a.ruta||'').localeCompare(b.ruta||''):a.nombre.localeCompare(b.nombre));
 return`<div class="row"><input id="q" placeholder="🔍 Buscar cliente..." value="${esc(Q)}"><a class="mas" href="#editcliente" aria-label="Nuevo cliente">+</a></div><div class="row"><b class="mut">${l.length} de ${D.clientes.length} clientes</b><button class="btn alt mini" data-a="orden">${ic('orden')} ${F==='ruta'?'Por ruta':'Ordenar lista'}</button></div><div id="list">${l.map(c=>card(`<div class="cuota">${av(c)}<div class="grow"><b>${esc(c.nombre)}</b><div class="mut">${ic('telefono')} ${esc(c.telefono)}</div>${c.correo?`<div class="mut">${ic('correo')} ${esc(c.correo)}</div>`:''}</div>›</div>`,'cliente/'+c.id)).join('')||vacio('No hay clientes. Agrega el primero.')}</div>`};

const bp=V.prestamo;V.prestamo=id=>{const p=pres(id);if(!p)return bp(id);bp(id);const x=info(p),int=p.total-p.monto;
 ACT.tc=()=>{TAB='cuotas';draw()};ACT.tp=()=>{TAB='pagos';draw()};
 const dato=(t,v,c='')=>`<div><span class="mut">${t}</span><b class="${c}">${v}</b></div>`;
 let acum=0;const P2=x.pagos.map(y=>[y,acum=r2(acum+y.monto)]);let meta=0;
 const cuotas=x.cuotas.map(q=>{meta=r2(meta+q.m);const e=q.debe<=0?['Pagado','Pagada']:q.venc?['Vencido','Vencida']:['Pendiente','Pendiente'],rec=P2.find(a=>a[1]>=meta)?.[0];
  return card(`<div class="cuota"><span class="num ${e[0]}">${q.i+1}</span><div class="grow"><b>${money(q.m)}</b><div class="mut">Vence: ${fecha(q.f)}</div>${q.debe>0&&q.debe<q.m?`<div class="mut">Debe ${money(q.debe)}</div>`:''}</div><span class="tag s ${e[0]}">${e[1]}</span>${q.debe>0?`<a class="rd go" href="#pago/${id}/${q.debe}" aria-label="Cobrar">${ic('efectivo')}</a><button class="rd" data-a="f${q.i}" aria-label="Cambiar fecha">${ic('fecha')}</button>`:rec?`<a class="rd suave" href="#recibo/${rec.id}" aria-label="Recibo">${ic('compartir')}</a>`:''}</div>`)}).join('');
 return card(`<span class="tag s ${x.estado}">${x.estado}</span><div class="mut">${p.num}</div><a href="#cliente/${p.cid}">${esc(cli(p.cid).nombre)}</a><div class="big">${money(p.monto)}</div><div class="datos">${dato('Tasa',p.tasa.toFixed(2)+'%')}${dato('Cuotas',p.n)}${dato('Frecuencia',p.frec)}${dato('Cuota',money(p.montos[0]))}</div><hr><div class="datos">${dato('Total a pagar',money(p.total))}${dato('Saldo pendiente',money(x.saldo),'naranja')}</div><hr><div class="datos">${dato('Interés total',money(int),'verde')}${dato('Interés cobrado',money(intDe(p,x.pagado)),'verde')}</div>${row('<span class="mut">Progreso</span>',`${x.hechas} / ${p.n} cuotas (${Math.round(x.hechas/p.n*100)}%)`)}<progress max="${p.n}" value="${x.hechas}"></progress><div class="mut fin">Iniciado: ${fecha(p.inicio)}</div>`)+
 conIc(btn('Compartir cronograma','compartir','alt'),'compartir')+conIc(link('Contrato','contrato/'+id,'alt'),'doc')+(x.saldo>0?conIc(link('Renovar crédito','nuevoprestamo/'+id,'alt'),'renovar'):'')+
 `<div class="tabs"><button class="${TAB==='cuotas'?'on':''}" data-a="tc">Cuotas (${p.n})</button><button class="${TAB==='pagos'?'on':''}" data-a="tp">Pagos (${x.pagos.length})</button></div>`+(TAB==='cuotas'?cuotas:x.pagos.map(pagoCard).join('')||vacio('Sin pagos todavía.'))+
 conIc(btn('Recordar por WhatsApp','wa','wa'),'wa')+conIc(link('Editar préstamo','editprestamo/'+id,'alt'),'editar')+btn(p.arch?'Desarchivar':'Archivar','arch','alt')+conIc(btn('Eliminar préstamo','borrar','del'),'basura')+
 card(`<b>Fotos de la garantía</b><div class="mut">Lo que el cliente deja como respaldo: la moto, el electrodoméstico, la factura.</div>${p.fotos.map((f,i)=>`<img class="ph" data-a="x${i}" src="${f}">`).join('')}<label class="sube">${ic('camara')}Agregar<input type="file" accept="image/*" id="gar" hidden></label>`)+(x.saldo>0?`<a class="pagar" href="#pago/${id}">${ic('efectivo')} Pagar</a>`:'')};

const be=V.editcliente;V.editcliente=id=>{const c=id?cli(id):{},imp=btn('Importar desde contactos','contacto','alt');
 const foto=`<label class="avatar">${c.foto?`<img src="${c.foto}">`:'?'}<i>${ic('camara')}</i><input name="pic" type="file" accept="image/*" hidden></label>`;
 return be(id).replace(/<label>Foto[\s\S]*?<\/label>/,'').replace(imp,'').replace('<form>','<form>'+foto+`<button type="button" class="btn banner" data-a="contacto">${ic('clientes')||''} Importar desde contactos ›</button>`)};
M.addEventListener('change',e=>{if(e.target.name==='pic'&&e.target.files[0]){const a=e.target.closest('.avatar');a.querySelector('img')?.remove();a.firstChild.nodeType===3&&a.firstChild.remove();const i=new Image();i.src=URL.createObjectURL(e.target.files[0]);a.prepend(i)}});

const bg=V.pago;V.pago=(id,m)=>{const h=bg(id,m),p=pres(id),q=info(p).cuotas.find(q=>q.debe>0);
 return q?h.replace(', saldo total',`, cuota #${q.i+1} de ${p.n}, vence ${fecha(q.f)}, saldo total`):h};

const d0=draw;draw=function(){d0();const v=location.hash.slice(1).split('/')[0]||'inicio';document.body.dataset.v=v;
 if(['clientes','prestamos','pagos','reportes'].includes(v))$('#back').hidden=true;
 if(v==='inicio')$('#title').innerHTML=`${esc(D.cfg.negocio)}<small>Bienvenido · ${new Date().toLocaleDateString('es-DO',{weekday:'long',day:'numeric',month:'long'})}</small>`};
$('#campana').onclick=async()=>{if(!('Notification'in window))return alert('Este navegador no permite notificaciones. En iPhone instala primero la app.');
 if(await Notification.requestPermission()!=='granted')return alert('Permiso denegado. Actívalo en los ajustes del navegador, en Notificaciones.');revisar(true)};
let oferta=null,cerrado=false;
const instalada=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function avisoInstalar(){if(instalada()||cerrado||$('#inst'))return;const d=document.createElement('div');d.id='inst';d.setAttribute('role','dialog');
 d.innerHTML=`<div><img src="icon-192.png" alt=""><h3>Descarga YouPrestamosRD</h3><p>Instálala en tu teléfono para abrirla como una app, también sin internet.</p><p class="mut" hidden></p><button class="btn">⬇ Descargar app</button><button class="btn alt">Ahora no</button></div>`;
 document.body.append(d);const[si,no]=d.querySelectorAll('button');
 no.onclick=()=>{cerrado=true;d.remove()};
 si.onclick=async()=>{if(oferta){oferta.prompt();const r=await oferta.userChoice;oferta=null;if(r.outcome==='accepted'){cerrado=true;d.remove()}return}
  const p=d.querySelector('.mut');p.hidden=false;p.textContent=/iPhone|iPad|iPod/.test(navigator.userAgent)?'En Safari toca Compartir y luego "Agregar a inicio".':'Abre el menú ⋮ del navegador y toca "Instalar app" o "Agregar a pantalla principal".'}}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();oferta=e;avisoInstalar()});
addEventListener('appinstalled',()=>{cerrado=true;$('#inst')?.remove()});
setTimeout(avisoInstalar,1200);
TIT.tabla='Tabla de amortización';
const filas=p=>{const int=p.total-p.monto;let acum=0,ia=0,cap=p.monto;return p.montos.map((m,i)=>{acum=r2(acum+m);const n=r2(acum*int/p.total),it=p.its?p.its[i]:r2(n-ia);ia=n;return{n:i+1,f:p.fechas[i],m,cap:r2(m-it),it,saldo:p.its?(cap=r2(cap-(m-it))):r2(p.total-acum)}})};
V.tabla=id=>{const p=pres(id);if(!p)return vacio('Ese préstamo ya no existe.');const c=cli(p.cid),F2=filas(p),hechas=info(p).hechas,num=n=>n.toLocaleString('es-DO',{maximumFractionDigits:2});
 const msg=`📊 *${D.cfg.negocio}*\n_Tabla de amortización ${p.num}_\nCliente: *${c.nombre}*\nPrestado: *${money(p.monto)}* | Total: *${money(p.total)}*\n\n`+F2.map(q=>`${q.n<=hechas?'✅':'▫️'} ${q.n}. ${fecha(q.f)}: *${money(q.m)}* (capital ${num(q.cap)}, interés ${num(q.it)}), saldo ${num(q.saldo)}`).join('\n');
 ACT.imp=()=>print();ACT.env=()=>{let t=(c.telefono||'').replace(/\D/g,'');if(t.length===10)t='1'+t;open(`https://wa.me/${t}?text=${encodeURIComponent(msg)}`)};
 return card(`<b>${esc(c.nombre)}</b><div class="mut">${p.num}, ${p.frec}, sistema ${p.sis&&p.sis!=='Fijo'?p.sis.toLowerCase():'de interés fijo'}, montos en RD$</div>${row('Capital prestado',money(p.monto))}${row('Interés total',money(p.total-p.monto))}${row('Total a pagar',money(p.total))}`)+
 `<div class="card tabla"><table><tr><th>#</th><th>Fecha</th><th>Cuota</th><th>Capital</th><th>Interés</th><th>${p.its?'Saldo capital':'Saldo'}</th></tr>${F2.map(q=>`<tr class="${q.n<=hechas?'ok':''}"><td>${q.n}${q.n<=hechas?' ✓':''}</td><td>${fecha(q.f).slice(0,5)}</td><td>${num(q.m)}</td><td>${num(q.cap)}</td><td>${num(q.it)}</td><td>${num(q.saldo)}</td></tr>`).join('')}</table></div>`+
 btn('Enviar por WhatsApp','env','wa')+btn('Imprimir o guardar PDF','imp','alt')};
const bp2=V.prestamo;V.prestamo=id=>{const h=bp2(id);return pres(id)?h.replace(/(href="#contrato\/[\s\S]*?<\/a>)/,`$1<a class="btn alt" href="#tabla/${id}">${ic('tabla')} Tabla de amortización</a>`):h};
P.tabla='M4 4h16v16H4zM4 10h16M4 15h16M10 4v16';
TIT.abono='Abono a capital';
const capPend=p=>{const k=info(p).hechas;return r2(p.monto-sum(p.montos.slice(0,k),m=>m)+sum(p.its.slice(0,k),i=>i))};
V.abono=id=>{const p=pres(id);if(!p?.its)return vacio('Solo aplica a préstamos francés o alemán.');const x=info(p),k=x.hechas,cap=capPend(p);
 if(x.cuotas.some(q=>q.debe>0&&q.f<=hoy())||Math.abs(x.pagado-sum(p.montos.slice(0,k),m=>m))>0.01)return vacio('Primero cobra las cuotas vencidas, las de hoy y las que estén a medias.')+link('Ver préstamo','prestamo/'+id);
 ACT.todo=()=>$('[name=monto]').value=cap;
 return card(`Capital que se debe<div class="big azul">${money(cap)}</div><div class="mut">El abono va directo al capital y las cuotas que faltan bajan.</div>`)+form(inp('Monto del abono','monto','','number',`step="0.01" min="0.01" max="${cap}" required`)+btn('Saldar todo el capital','todo','alt')+seg('Tipo de pago','tipo',['Efectivo','Transferencia','Otro']),o=>{
  const a=r2(+o.monto);if(!(a>0&&a<=cap))return;const resto=p.n-k,queda=r2(cap-a);
  if(queda>0&&!resto)return;
  const antes={montos:[...p.montos],its:[...p.its],fechas:[...p.fechas],n:p.n,total:p.total};
  const c=queda>0?calc({monto:queda,n:resto,tasa:p.tasa,sis:p.sis}):{montos:[],its:[]};
  p.montos=[...p.montos.slice(0,k),a,...c.montos];p.its=[...p.its.slice(0,k),0,...c.its];
  p.fechas=[...p.fechas.slice(0,k),hoy(),...(queda>0?p.fechas.slice(k):[])];p.n=p.montos.length;p.total=sum(p.montos,m=>m);
  const pg={id:uid(),pid:id,fecha:hoy(),monto:a,mora:0,tipo:o.tipo,notas:'Abono a capital',antes};D.pagos.push(pg);save();location.replace('#recibo/'+pg.id)},'Registrar abono')};
const pc=pagoCard;pagoCard=x=>{const h=pc(x),anular=ACT['d'+x.id];
 ACT['d'+x.id]=()=>{const l=D.pagos.filter(y=>y.pid===x.pid),despues=l.slice(l.indexOf(x)+1);
  if(despues.some(y=>y.antes)||(x.antes&&despues.length))return alert('Primero anula los pagos hechos después de este.');
  if(!x.antes)return anular();
  if(confirm('¿Anular este abono y volver a las cuotas de antes?')){Object.assign(pres(x.pid),x.antes);D.pagos=D.pagos.filter(y=>y!==x);save();draw()}};return h};
const ed=V.editprestamo;V.editprestamo=id=>D.pagos.some(y=>y.pid===id&&y.antes)?vacio('Este préstamo tiene abonos a capital. Anula esos pagos antes de editarlo.'):ed(id);
const bp3=V.prestamo;V.prestamo=id=>{const h=bp3(id),p=pres(id);return p?.its&&info(p).saldo>0?h.replace('<div class="tabs">',`<a class="btn" href="#abono/${id}">${ic('efectivo')} Abono a capital</a><div class="tabs">`):h};
const conComas=v=>{const s=String(v).replace(/[^\d.]/g,'');if(!s)return'';const[e,...d]=s.split('.');return e.replace(/^0+(?=\d)/,'').replace(/\B(?=(\d{3})+(?!\d))/g,',')+(d.length?'.'+d.join('').slice(0,2):'')};
function prepararMontos(){M.querySelectorAll('input').forEach(i=>{const esDinero=['monto','valor','desc'].includes(i.name)||(i.name==='mora'&&location.hash.startsWith('#pago'));
 if(!esDinero||i.dataset.dinero)return;i.dataset.dinero=1;if(i.max)i.dataset.max=i.max;i.removeAttribute('max');i.removeAttribute('min');i.removeAttribute('step');i.type='text';i.inputMode='decimal';i.value=conComas(i.value)})}
new MutationObserver(prepararMontos).observe(M,{childList:true,subtree:true});prepararMontos();
M.addEventListener('input',e=>{const i=e.target;if(!i.dataset.dinero)return;
 const antes=i.value.slice(0,i.selectionStart).replace(/[^\d.]/g,'').length;i.value=conComas(i.value);
 let p=0,n=0;while(p<i.value.length&&n<antes)if(/[\d.]/.test(i.value[p++]))n++;i.setSelectionRange(p,p)},true);
M.addEventListener('click',()=>M.querySelectorAll('[data-dinero]').forEach(i=>i.value=conComas(i.value)));
M.addEventListener('submit',e=>{for(const i of e.target.querySelectorAll('[data-dinero]')){const v=+i.value.replace(/,/g,'');
 const error=i.required&&!(v>0)?'Escribe un monto mayor que cero.':i.dataset.max&&v>+i.dataset.max?'El monto máximo es '+money(i.dataset.max):'';
 if(error){e.preventDefault();e.stopImmediatePropagation();alert(error);i.focus();return}}},true);
