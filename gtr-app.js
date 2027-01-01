/* Capa de vista nueva: arma la tienda como app (picker de paquetes + carriles) leyendo las tarjetas reales de #grid.
   Los clics se reenvian al boton .add original, asi carrito, ofertas, ruleta y moneda siguen igual. */
(function(){
  var $=function(i){return document.getElementById(i)},busy=false,sel=null;
  var main=document.querySelector('main.wrap'),grid=$('grid');
  if(!main||!grid)return;
  document.documentElement.classList.add('nx');

  /* cabecera de bienvenida */
  var top=document.createElement('section');top.id='nxTop';
  top.innerHTML='<div class="nx-hero"><div class="nx-ht"><svg class="nx-ffl" viewBox="0 0 10 1" aria-hidden="true"></svg><small>FREE FIRE</small><h2>RECARGA TUS <span>DIAMANTES</span></h2><i class="nx-sl">Rápido · Seguro · Sin esperas</i></div><div class="nx-hart"></div><div class="nx-hside"><img src="/gtr-logo-store.webp?v=2" alt="GTROWEN STORE" loading="lazy"><img src="/gtr-slogan.webp" alt="Somos más que UDC, somos LATAM" loading="lazy" class="nx-slg"></div></div><div class="nx-chips"><span>🔥 +1,500 ventas este mes</span><span>⚡ Entrega 24/7</span><span>🔒 Pago seguro</span></div>';
  main.insertBefore(top,main.firstChild);

  var view=document.createElement('section');view.id='nxView';
  grid.parentNode.insertBefore(view,grid.nextSibling);
  var bar=document.createElement('div');bar.id='nxBar';bar.hidden=true;
  bar.innerHTML='<div class="nx-bi"><small>Seleccionado</small><b id="nxBn"></b></div><button type="button" id="nxAdd"><span id="nxBp"></span><i>Agregar al carrito</i></button>';
  document.body.appendChild(bar);

  function txt(e){return e?e.textContent.replace(/\s+/g,' ').trim():''}
  function parse(a){
    var amt=a.querySelector('.fx-amt'),h3=a.querySelector('h3'),svg=a.querySelector('svg[aria-label]'),img=a.querySelector('.fx-art img,img');
    var name=amt?txt(amt.querySelector('b'))+' '+txt(amt.querySelector('span')):h3?txt(h3):svg?svg.getAttribute('aria-label'):(img&&img.alt)||'Producto';
    var sub=txt(a.querySelector('.fx-sub'))||txt(a.querySelector('.sub'))||'';
    var btn=a.querySelector('button.add');
    var kind=a.querySelector('.fx-kind'),usd='';try{var pi=btn&&btn.getAttribute('data-i'),cd=pi!=null&&P[+pi]&&P[+pi][8],pu=cd&&PRECIOS_USD[cd];if(pu&&pu[0])usd='$'+(+pu[0]).toFixed(2).replace(/\.00$/,'')}catch(e){}
    return {usd:usd,name:name,sub:sub,price:txt(a.querySelector('.price')),old:txt(a.querySelector('.old')),save:txt(a.querySelector('.save')),
      img:img&&img.getAttribute('src'),svg:(!img&&a.querySelector('.zart'))?a.querySelector('.zart').innerHTML:'',
      icon:(a.querySelector('.ico i')||{}).className||'',btn:btn,sold:!btn||btn.disabled||a.classList.contains('sold')||/Agotado/i.test(txt(a.querySelector('.stock,.stk,.fx-stk'))),
      pick:a.classList.contains('ff2'),hot:a.classList.contains('hot'),kind:txt(kind),lim:/LIMITADO/i.test(txt(kind))&&!/ILIM/i.test(txt(kind)),
      stk:txt(a.querySelector('.fx-stk'))||txt(a.querySelector('.stock'))||txt(a.querySelector('.stk')),stc:(a.querySelector('.stock,.stk,.fx-stk')||{className:''}).className}
  }
  function pill(d){var t=d.sold?'Agotado':(d.stk||'');if(!t)return'';var c=d.sold||/out/.test(d.stc)?'out':/low/.test(d.stc)?'low':'ok';return'<em class="nx-st '+c+'">'+t+'</em>'}
  function art(d){return d.img?'<img src="'+d.img+'" alt="" loading="lazy">':d.svg?'<span class="nx-svg">'+d.svg+'</span>':'<i class="'+(d.icon||'fa-solid fa-gem')+'"></i>'}
  function row(d,k){
    return '<button type="button" class="nx-row'+(d.sold?' sold':'')+(d.lim?' lim':'')+'" data-k="'+k+'"'+(d.sold?' disabled':'')+'>'
      +'<span class="nx-ico">'+art(d)+'</span>'
      +'<span class="nx-t"><b>'+d.name+(d.hot&&!d.sold?' <em>🔥 Popular</em>':'')+(d.lim?' <em class="o">Limitado</em>':'')+'</b><small>'+(d.sub||'')+'</small>'+pill(d)+'</span>'
      +'<span class="nx-p">'+(d.old&&!d.sold?'<s>'+d.old+'</s>':'')+'<strong>'+d.price+'</strong>'+(d.save&&!d.sold?'<u>'+d.save+'</u>':'')+'</span>'
      +'<span class="nx-r"></span></button>'
  }
  var DMI=['/gtr-dm-1.webp?v=2','/gtr-dm-2.webp?v=2','/gtr-dm-3.webp?v=2','/gtr-dm-4.webp?v=2','/gtr-dm-5.webp?v=2'];
  function dcard(d,k){var di=d.dmi!=null?d.dmi:-1;if(di>=0)d.img=DMI[Math.min(di,4)];
    return '<div class="nx-dc'+(d.sold?' sold':'')+'" data-k="'+k+'"><div class="nx-da">'+(d.img?'<img src="'+d.img+'" alt="" loading="lazy">':'<i class="fa-solid fa-gem"></i>')+(d.hot&&!d.sold?'<em>🔥 Popular</em>':'')+'</div><b>'+d.name+'</b>'+(d.evo&&d.sub?'<small class="nx-sb">'+d.sub+'</small>':'')
      +'<div class="nx-dp"><strong>'+d.price+'</strong>'+(d.usd?'<span class="nx-us">'+d.usd+'</span>':'')+'</div>'+((d.old||d.save)&&!d.sold?'<div class="nx-do">'+(d.old?'<s>'+d.old+'</s>':'')+(d.save?'<u>'+d.save+'</u>':'')+'</div>':'')+pill(d)
      +'<button type="button" class="nx-buy" data-k="'+k+'"'+(d.sold?' disabled':'')+'>'+(d.sold?'Agotado':'🛒 Comprar')+'</button></div>'
  }
  function tile(d,k){
    return '<button type="button" class="nx-tile'+(d.sold?' sold':'')+'" data-k="'+k+'"'+(d.sold?' disabled':'')+'><span class="nx-ico">'+art(d)+'</span><b>'+d.name+'</b><small>'+(d.sub||'')+'</small>'+pill(d)+'<span class="nx-tp"><strong>'+d.price+'</strong>'+(d.save&&!d.sold?'<u>'+d.save+'</u>':'')+'</span><span class="nx-plus">+</span></button>'
  }
  function promo(){
    return '<div class="nx-promo"><img src="/angelicales.webp" alt="" loading="lazy"><div><small>Free Fire · Evento activo</small><b>Pantalones Angelicales Azules</b><span>¡Ahora disponibles! Recarga y completa tu estilo.</span></div><a href="#ffHero" class="nx-pg">Recargar</a></div>'
  }
  var items=[];
  function build(){
    if(busy)return;busy=true;
    var out='',kids=[].slice.call(grid.children),groups=[],cur={t:'',cards:[]};
    kids.forEach(function(e){
      if(e.classList.contains('grp')){if(cur.cards.length)groups.push(cur);cur={t:txt(e),cards:[]}}
      else if(e.tagName==='ARTICLE')cur.cards.push(e)
    });
    if(cur.cards.length)groups.push(cur);
    items=[];var isFF=typeof cat==='string'&&cat.indexOf('ff')===0,first=true,pk=null;
    groups.forEach(function(g,gi){
      var ds=g.cards.map(parse),allPick=ds.length&&ds.every(function(d){return d.pick});
      var isEv=/Subir evolutivas/i.test(g.t);
      if(allPick||isEv){
        out+='<div class="nx-sec"><h3 class="nx-h3"><span>'+(isEv?'🚀 Subir evolutivas':'💎 '+(isFF&&/diamante/i.test(g.t)?'Diamantes de Free Fire':(g.t||'Paquetes')))+'</span></h3><div class="nx-dg">';
        ds.forEach(function(d,j){if(isEv){d.img='/gtr-evo.webp';d.evo=1;d.old='';d.save=''}if(/diamantes/i.test(d.name)&&!d.lim&&isFF)d.dmi=j;items.push(d);out+=dcard(d,items.length-1)});
        out+='</div></div>';
        first=false;
      }else if(g.t){
        out+='<div class="nx-sec"><h3>'+g.t+'</h3><div class="nx-rail">';
        ds.forEach(function(d){items.push(d);out+=tile(d,items.length-1)});
        out+='</div></div>';
      }else{
        out+='<div class="nx-sec"><div class="nx-list">';
        ds.forEach(function(d){items.push(d);out+=row(d,items.length-1)});
        out+='</div></div>';
      }
    });
    if(!groups.length&&kids.length)out='<div class="nx-empty">'+txt(grid)+'</div>';
    view.innerHTML=out;
    /* preseleccion: segundo paquete (el mas vendido) del primer picker */
    var rows=view.querySelectorAll('.nx-list .nx-row:not(.sold)'),want=null;if(!rows.length){setSel(null);busy=false;return}
    if(sel!==null&&view.querySelector('[data-k="'+sel+'"]'))want=sel;
    if(want===null&&rows.length&&view.querySelector('.nx-list .nx-row')){want=rows[Math.min(1,rows.length-1)].getAttribute('data-k')}
    setSel(want);
    busy=false;
  }
  function setSel(k){
    sel=k;[].forEach.call(view.querySelectorAll('.nx-row.sel'),function(e){e.classList.remove('sel')});
    if(k===null||!items[k]){bar.hidden=true;return}
    var r=view.querySelector('.nx-row[data-k="'+k+'"]');
    if(!r){bar.hidden=true;return}
    r.classList.add('sel');
    $('nxBn').textContent=items[k].name;$('nxBp').textContent=items[k].price;bar.hidden=false
  }
  view.addEventListener('click',function(e){
    var bb=e.target.closest('.nx-buy');if(bb){var dd=items[+bb.getAttribute('data-k')];if(dd&&dd.btn&&!bb.disabled){dd.btn.click();bb.classList.add('pop');setTimeout(function(){bb.classList.remove('pop')},350)}return}var r=e.target.closest('.nx-row,.nx-tile');if(!r||r.disabled)return;
    var k=+r.getAttribute('data-k'),d=items[k];if(!d||!d.btn)return;
    if(r.classList.contains('nx-tile')){d.btn.click();r.classList.add('pop');setTimeout(function(){r.classList.remove('pop')},350);return}
    setSel(String(k))
  });
  $('nxAdd').addEventListener('click',function(){
    var d=items[sel];if(!d||!d.btn)return;d.btn.click();bar.classList.add('pop');setTimeout(function(){bar.classList.remove('pop')},350)
  });
  new MutationObserver(function(){clearTimeout(build.t);build.t=setTimeout(build,30)}).observe(grid,{childList:true});
  build();
  /* barra de compra solo cuando hay lista visible y no hay modales abiertos */
  setInterval(function(){var o=document.querySelector('.drawer.open,.sheet-ov.open,.cp-modal.open,.wl.open,.au.open');bar.classList.toggle('away',!!o)},400);
})();

/* ===== Sorteo 16-20 dic ===== */
window.GTR_RAFFLE_ON=false; /* cambiar a true cuando Owen avise */
(function(){if(!window.GTR_RAFFLE_ON)return;
  var HOSTS=['https://gtr-recargas-america.anonimoustugfa.workers.dev','https://gtr-worker.anonimoustugfa.workers.dev'],top=document.getElementById('nxTop');if(!top)return;
  function api(path,opt){var i=0;function go(){return fetch(HOSTS[i]+path,opt).then(function(r){return r.json().catch(function(){return null})}).then(function(j){if(j&&(j.ok===true||j.ok===false)||i>=HOSTS.length-1)return j;i++;return go()},function(e){if(i>=HOSTS.length-1)throw e;i++;return go()})}return go()}
var DIAL={'1':['🇺🇸','Estados Unidos / Canadá'],'31':['🇳🇱','Países Bajos'],'33':['🇫🇷','Francia'],'34':['🇪🇸','España'],'39':['🇮🇹','Italia'],'44':['🇬🇧','Reino Unido'],'49':['🇩🇪','Alemania'],'51':['🇵🇪','Perú'],'52':['🇲🇽','México'],'53':['🇨🇺','Cuba'],'54':['🇦🇷','Argentina'],'55':['🇧🇷','Brasil'],'56':['🇨🇱','Chile'],'57':['🇨🇴','Colombia'],'58':['🇻🇪','Venezuela'],'351':['🇵🇹','Portugal'],'501':['🇧🇿','Belice'],'502':['🇬🇹','Guatemala'],'503':['🇸🇻','El Salvador'],'504':['🇭🇳','Honduras'],'505':['🇳🇮','Nicaragua'],'506':['🇨🇷','Costa Rica'],'507':['🇵🇦','Panamá'],'591':['🇧🇴','Bolivia'],'593':['🇪🇨','Ecuador'],'595':['🇵🇾','Paraguay'],'598':['🇺🇾','Uruguay'],'809':['🇩🇴','República Dominicana'],'829':['🇩🇴','República Dominicana'],'849':['🇩🇴','República Dominicana'],'787':['🇵🇷','Puerto Rico'],'939':['🇵🇷','Puerto Rico']};
  function dial(v){var d=String(v||'').replace(/\D/g,'');if(d.length<2)return null;if(d[0]==='1'&&d.length>=4&&DIAL[d.slice(1,4)])return {c:'1'+d.slice(1,4),n:DIAL[d.slice(1,4)]};for(var k=3;k>=1;k--){var p=d.slice(0,k);if(DIAL[p]&&!(p==='1'&&d.length>=4&&false))return {c:p,n:DIAL[p]}}return null}
  var card=document.createElement('div');card.id='nxRf';
  card.innerHTML='<div class="rf-h"><span class="rf-gift">🎁</span><div><small>SORTEO · 16 al 20 de diciembre</small><b>1,166 diamantes gratis</b></div></div>'
   +'<div class="rf-cd" id="rfCd"><div><b id="rfD">--</b><i>días</i></div><div><b id="rfH">--</b><i>horas</i></div><div><b id="rfM">--</b><i>min</i></div><div><b id="rfS">--</b><i>seg</i></div></div>'
   +'<button type="button" id="rfBtn">Inscribirme al sorteo</button><p class="rf-n" id="rfN"></p><div class="rf-l" id="rfL"></div>';
  top.appendChild(card);
  var m=document.createElement('div');m.id='rfM2';m.hidden=true;
  m.innerHTML='<div class="rf-box"><button type="button" class="rf-x" id="rfX">×</button><h3>Inscribirme al sorteo</h3><p>Necesitas tu usuario de la tienda. Un solo registro por persona.</p>'
   +'<input id="rfName" placeholder="Nombre" maxlength="30" autocomplete="name"><input id="rfPh" placeholder="WhatsApp con código de país (ej. +506 7025 3356)" inputmode="tel" maxlength="20"><div class="rf-hint" id="rfPhI">Incluye el código de tu país, por ejemplo +506 (Costa Rica) o +57 (Colombia).</div><input id="rfFf" placeholder="ID de Free Fire" inputmode="numeric" maxlength="15"><div class="rf-hint" id="rfFfI"></div><div id="rfMsg"></div><button type="button" id="rfGo">Inscribirme</button></div>';
  document.body.appendChild(m);
  var $=function(i){return document.getElementById(i)},END=Date.UTC(2026,11,21,6,0,0),START=Date.UTC(2026,11,16,6,0,0),off=0,joined=false;
  function user(){try{return window.GTR_USER||''}catch(e){return''}}
  function tick(){var n=Date.now()+off,t=n<START?START-n:END-n,lbl=n<START?'Empieza en':'';if(n>END){$('rfCd').innerHTML='<div class="rf-end">Sorteo cerrado · ¡pronto anunciamos al ganador!</div>';$('rfBtn').style.display='none';return}
    t=Math.max(0,t);var d=Math.floor(t/864e5),h=Math.floor(t%864e5/36e5),mi=Math.floor(t%36e5/6e4),s=Math.floor(t%6e4/1e3);
    $('rfD').textContent=d;$('rfH').textContent=String(h).padStart(2,'0');$('rfM').textContent=String(mi).padStart(2,'0');$('rfS').textContent=String(s).padStart(2,'0')}
  function load(){api('/api/raffle?u='+encodeURIComponent(user())+'&t='+Date.now()).then(function(j){if(!j||!j.ok)return;if(j.now)off=j.now-Date.now();joined=!!j.joined;
    $('rfN').textContent=j.count?(j.count+' inscrito'+(j.count==1?'':'s')+' hasta ahora'):'Sé el primero en inscribirte';
    var L=$('rfL');L.innerHTML='';(j.names||[]).forEach(function(n){var s=document.createElement('span');s.textContent=n;L.appendChild(s)});
    if(joined){$('rfBtn').textContent='✓ Ya estás inscrito';$('rfBtn').classList.add('done')}}).catch(function(){})}
  $('rfBtn').addEventListener('click',function(){if(joined)return;if(!user()){alert('Primero crea tu usuario en la tienda (arriba, en "Completa recargas…" / Crear usuario) y luego inscríbete.');var l=document.getElementById('loyBar');if(l){l.scrollIntoView({behavior:'smooth',block:'center'})}return}$('rfMsg').textContent='';m.hidden=false});
  $('rfX').addEventListener('click',function(){m.hidden=true});

  var ffOk=false,ffName='',ffT=null,ffSeq=0,FFV='https://shrill-king-f8d3.anonimoustugfa.workers.dev';
  function hint(id,t,c){var e=$(id);e.textContent=t;e.className='rf-hint '+(c||'')}
  function phCheck(){var v=$('rfPh').value,d=v.replace(/\D/g,'');if(!d){hint('rfPhI','Incluye el código de tu país, por ejemplo +506 (Costa Rica) o +57 (Colombia).','');return false}
    var pl=/^\s*(\+|00)/.test(v);var c=pl?dial(d.replace(/^00/,'')):null;if(!pl||!c){hint('rfPhI','⚠️ Empieza con + y el código de tu país (ej. +506, +57, +52).','bad');return false}
    d=d.replace(/^00/,'');var rest=d.length-c.c.length;if(rest<7){hint('rfPhI',c.n[0]+' '+c.n[1]+' (+'+c.c+') · faltan dígitos','low');return false}
    hint('rfPhI',c.n[0]+' '+c.n[1]+' (+'+c.c+')','ok');return true}
  $('rfPh').addEventListener('input',phCheck);
  $('rfFf').addEventListener('input',function(){var id=this.value.replace(/\D/g,'');ffOk=false;ffName='';clearTimeout(ffT);if(id.length<6){hint('rfFfI','','');return}
    hint('rfFfI','Verificando tu ID…','low');var my=++ffSeq;ffT=setTimeout(function(){
      var bases=[FFV,'https://gtr-recargas-america.anonimoustugfa.workers.dev','https://gtr-worker.anonimoustugfa.workers.dev'],i=0,last=null;
      function one(){if(i>=bases.length)return fin(last);fetch(bases[i]+'/api/ff/dom?id='+encodeURIComponent(id),{headers:{Accept:'application/json'}}).then(function(r){return r.json().catch(function(){return null})}).then(function(t){if(my!==ffSeq)return;var d=t&&t.result&&t.result.data,n=d&&d.username?String(d.username):'';if(t&&t.ok===true&&n){ffOk=true;ffName=n;hint('rfFfI','✓ '+n+(d.region?' · '+d.region:''),'ok');return}last=t;i++;one()}).catch(function(){i++;one()})}
      function fin(t){if(my!==ffSeq)return;if(t&&(t.error==='NOT_FOUND'||t.error==='BAD_ID'))hint('rfFfI','No pudimos mostrar el nombre de la cuenta, pero puedes inscribirte igual con tu ID.','low');else hint('rfFfI','No se pudo verificar el nombre ahora, pero puedes inscribirte igual.','low')}
      one()},600)});
  $('rfGo').addEventListener('click',function(){if(!phCheck()){$('rfMsg').textContent='Escribe tu WhatsApp con código de país.';return}if($('rfFf').value.replace(/\D/g,'').length<6){$('rfMsg').textContent='Escribe tu ID de Free Fire.';return}var b=$('rfGo');b.disabled=true;$('rfMsg').textContent='Enviando…';
    api('/api/raffle/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({u:user(),name:$('rfName').value,phone:$('rfPh').value,ff:$('rfFf').value,ffn:ffName})}).then(function(j){b.disabled=false;
      if(j&&j.ok){$('rfMsg').textContent='';m.hidden=true;joined=true;load();if(window.toast)toast('🎁 ¡Inscrito al sorteo!')}else $('rfMsg').textContent=(j&&j.message)||'El servidor aún se está actualizando. Intenta de nuevo en 2 minutos.'}).catch(function(){b.disabled=false;$('rfMsg').textContent='Sin conexión. Intenta de nuevo.'})});
  tick();setInterval(tick,1000);load();setInterval(load,60000);
})();

/* ===== Evento: top recargador 16-25 dic ===== */
window.GTR_EVENT_ON=false;
(function(){
  if(!window.GTR_EVENT_ON)return;
  var HOSTS=['https://gtr-recargas-america.anonimoustugfa.workers.dev','https://gtr-worker.anonimoustugfa.workers.dev'],top=document.getElementById('nxTop');if(!top)return;
  var END=Date.UTC(2026,11,26,6,0,0),START=Date.UTC(2026,11,16,6,0,0),off=0;
  var c=document.createElement('div');c.id='nxEv';
  c.innerHTML='<div class="rf-h"><span class="rf-gift">🏆</span><div><small>EVENTO · 16 al 25 de diciembre</small><b>El que más recargue gana 1,166 💎</b></div></div>'
   +'<div class="rf-cd"><div><b id="evD">--</b><i>días</i></div><div><b id="evH">--</b><i>horas</i></div><div><b id="evM">--</b><i>min</i></div><div><b id="evS">--</b><i>seg</i></div></div>'
   +'<p class="rf-n">Aquí salen todos los que han recargado. Cuentan solo las recargas hechas desde el 16 de diciembre con tu usuario de la tienda. Entre más recargues, más arriba subes.</p><div class="ev-top" id="evTop"><div class="ev-e">Aún nadie ha recargado. ¡Sé el primero en el ranking!</div></div>';
  var rf=document.getElementById('nxRf');top.insertBefore(c,rf||null);
  var $=function(i){return document.getElementById(i)};
  function tick(){var n=Date.now()+off;if(n>=END){c.querySelector('.rf-cd').innerHTML='<div class="rf-end">Evento terminado · ¡pronto anunciamos al ganador!</div>';return}
    var t=Math.max(0,(n<START?START:END)-n),d=Math.floor(t/864e5),h=Math.floor(t%864e5/36e5),m=Math.floor(t%36e5/6e4),s=Math.floor(t%6e4/1e3);
    $('evD').textContent=d;$('evH').textContent=String(h).padStart(2,'0');$('evM').textContent=String(m).padStart(2,'0');$('evS').textContent=String(s).padStart(2,'0')}
  function money(v){return '$'+(Math.round(v*100)/100).toFixed(2).replace(/\.00$/,'')}
  function render(rows){var L=$('evTop');if(!rows.length)return;L.innerHTML='';var med=['🥇','🥈','🥉'];
    rows.forEach(function(r,i){var d=document.createElement('div');d.className='ev-r'+(i===0?' first':'');var a=document.createElement('span');a.className='ev-p';a.textContent=med[i]||(i+1);var b=document.createElement('span');b.className='ev-n';b.textContent=r.name;var e=document.createElement('b');e.textContent=money(r.usd);d.appendChild(a);d.appendChild(b);d.appendChild(e);L.appendChild(d)})}
  function load(i){i=i||0;fetch(HOSTS[i]+'/api/top-event?t='+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){if(j.now)off=j.now-Date.now();render(j.rows||[])}else if(i<HOSTS.length-1)load(i+1)}).catch(function(){if(i<HOSTS.length-1)load(i+1)})}
  tick();setInterval(tick,1000);load();setInterval(load,60000);
})();

/* ===== Franja final: eventos / binance / ayuda ===== */
(function(){
  var after=document.querySelector('main.wrap>.after-cat'),main=document.querySelector('main.wrap');if(!main)return;
  var s=document.createElement('section');s.id='nxBan';
  s.innerHTML='<a href="#nxEv" class="nb-a"><span>👑</span><div><b>EVENTOS ESPECIALES</b><small>¡No te los pierdas!</small></div><em>Ver eventos ›</em></a>'
   +'<div class="nb-b"><span>🟡</span><div><small>RECARGA CON</small><b>BINANCE PAY</b></div></div>'
   +'<a href="https://wa.me/50670253356" target="_blank" rel="noopener" class="nb-c"><span>🎧</span><div><b>¿Necesitas ayuda?</b><small>Contáctanos ›</small></div></a>';
  main.appendChild(s);
  s.querySelector('.nb-a').addEventListener('click',function(e){e.preventDefault();var t=document.getElementById('nxEv');if(t)t.scrollIntoView({behavior:'smooth',block:'start'})});
})();
;(function(){/* B/N: texto oscuro sobre fondos blancos */
var t=0;function L(c){var m=c.match(/[\d.]+/g);if(!m||(m.length>3&&+m[3]<.5))return null;return(0.2126*m[0]+0.7152*m[1]+0.0722*m[2])/255}
function fix(){t=0;try{document.querySelectorAll('button,a,span,b,div,i,em,small').forEach(function(e){if(e.dataset.bwk||!e.offsetWidth||e.offsetWidth>600)return;var s=getComputedStyle(e),b=L(s.backgroundColor);if(b===null&&/gradient/.test(s.backgroundImage)){var gm=s.backgroundImage.match(/rgba?\([^)]*\)/);if(gm)b=L(gm[0])}if(b===null||b<.8)return;var f=L(s.webkitTextFillColor||s.color);if(f!==null&&f>.55){e.style.setProperty('color','#000','important');e.style.setProperty('-webkit-text-fill-color','#000','important');e.dataset.bwk='1'}})}catch(x){}}
function q(){if(!t)t=setTimeout(fix,300)}
setTimeout(fix,1200);setTimeout(fix,3500);setTimeout(fix,7000)})();
;(function(){/* PWA + modo claro/oscuro */
try{if('serviceWorker' in navigator)window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}catch(e){}
var K='gtr_mode2',h=document.documentElement;
function get(){try{return localStorage.getItem(K)}catch(e){return null}}
function set(m){h.setAttribute('data-mode',m);try{localStorage.setItem(K,m)}catch(e){}var b=document.getElementById('gtrMode');if(b)b.textContent=m==='clean'?'🌙':'☀️';var t=document.querySelector('meta[name=theme-color]');if(t)t.content=m==='clean'?'#f3f5fb':'#000000'}
var m=get()||'clean';h.setAttribute('data-mode',m);
function ini(){set(h.getAttribute('data-mode'));var b=document.getElementById('gtrMode');if(b&&!b.dataset.on){b.dataset.on='1';b.addEventListener('click',function(){set(h.getAttribute('data-mode')==='clean'?'dark':'clean')})}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ini);else ini();
/* animaciones al hacer scroll */
function rv(){if(!('IntersectionObserver' in window))return;var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('rv-in');o.unobserve(e.target)}})},{threshold:.08});document.querySelectorAll('.nx-dc,.nx-tile,.nx-row,#nxEv,#nxBan,.nx-sec,.nx-hero').forEach(function(e){if(!e.dataset.rv){e.dataset.rv='1';e.classList.add('rv');o.observe(e)}})}
var tm;new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(rv,150)}).observe(document.documentElement,{childList:true,subtree:true});setTimeout(rv,600)})();
;(function(){/* Chat en vivo */
var H='https://gtr-worker.anonimoustugfa.workers.dev',cid,last=0,open=false,tm,el={};
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}function sv(k,v){try{localStorage.setItem(k,v)}catch(e){}}
cid=g('gtr_cid');if(!cid){cid='';var a='abcdefghijklmnopqrstuvwxyz0123456789';for(var i=0;i<24;i++)cid+=a[Math.floor(Math.random()*36)];sv('gtr_cid',cid)}
function post(p,b){return fetch(H+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()})}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function add(m){var d=document.createElement('div');d.className='ch-m '+(m.who==='c'?'me':'ag');d.innerHTML=esc(m.txt);el.box.appendChild(d);el.box.scrollTop=el.box.scrollHeight}
function poll(){post('/w/chat/poll',{cid:cid,after:last}).then(function(r){(r.items||[]).forEach(function(m){if(m.id>last){last=m.id;add(m);if(!open&&m.who==='a')el.dot.style.display='block'}})}).catch(function(){})}
function loop(){clearTimeout(tm);tm=setTimeout(function(){if(!document.hidden)poll();loop()},open?3500:20000)}
function mk(){if(el.btn)return;var b=document.createElement('button');b.id='gtrChatBtn';b.type='button';b.setAttribute('aria-label','Chat en vivo');b.innerHTML='💬<i id="gtrChatDot"></i>';
 var w=document.createElement('div');w.id='gtrChat';w.innerHTML='<div class="ch-h"><b>Chat en vivo</b><span>Atención 24/7</span><button type="button" id="gtrChatX" aria-label="Cerrar">✕</button></div><div class="ch-b" id="gtrChatBox"><div class="ch-m ag">¡Hola! 👋 Escríbenos tu consulta y te respondemos aquí. Si no estamos conectados, también te contestamos por WhatsApp.</div></div><form class="ch-f" id="gtrChatF"><input id="gtrChatI" maxlength="500" placeholder="Escribe tu mensaje…" autocomplete="off"><button type="submit">Enviar</button></form>';
 document.body.appendChild(b);document.body.appendChild(w);el.btn=b;el.box=w.querySelector('#gtrChatBox');el.dot=b.querySelector('#gtrChatDot');
 b.onclick=function(){open=!open;w.classList.toggle('on',open);el.dot.style.display='none';if(open){poll();setTimeout(function(){w.querySelector('#gtrChatI').focus()},200)}loop()};
 w.querySelector('#gtrChatX').onclick=function(){open=false;w.classList.remove('on');loop()};
 w.querySelector('#gtrChatF').onsubmit=function(e){e.preventDefault();var i=w.querySelector('#gtrChatI'),t=i.value.trim();if(!t)return;i.value='';add({who:'c',txt:t});var nm='';try{nm=window.GTR_USER||''}catch(x){}post('/w/chat/send',{cid:cid,text:t,name:nm}).then(function(r){if(!r.ok)add({who:'a',txt:r.message||'No se pudo enviar. Escríbenos por WhatsApp.'})}).catch(function(){add({who:'a',txt:'Sin conexión. Intenta de nuevo.'})});setTimeout(poll,1200)}
 poll();loop()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mk);else mk()})();
;(function(){/* Cuentas de Free Fire */
var H='https://gtr-worker.anonimoustugfa.workers.dev',WA='50670253356',ADM='UDC Owen · +506 7025 3356',nsfw=null,items=[],sort='new';
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function money(usd){var u='$'+Number(usd).toFixed(2)+' USD',loc='';try{if(typeof cur!=='undefined'&&cur!=='USD'&&typeof TASAS!=='undefined'&&TASAS[cur]){var v=usd*TASAS[cur];v=v>=50?Math.round(v):Math.round(v*100)/100;loc=(typeof SYM!=='undefined'?SYM[cur]:'')+v.toLocaleString()+' '+cur}}catch(e){}return{usd:u,loc:loc}}
function pr(a){var m=money(a.price);return'<span class="ac-pr">'+(m.loc?'<strong>'+esc(m.loc)+'</strong><small>'+esc(m.usd)+'</small>':'<strong>'+esc(m.usd)+'</strong>')+'</span>'}
function card(a){return'<button type="button" class="ac-c" data-id="'+a.id+'"><span class="ac-im"><img loading="lazy" src="'+esc(a.img)+'" alt="'+esc(a.title)+'">'+(a.n>1?'<em>📷 '+a.n+'</em>':'')+'</span><b>'+esc(a.title)+'</b>'+(a.level?'<i>'+esc(a.level)+'</i>':'')+pr(a)+'</button>'}
function load(cb){fetch(H+'/w/accounts').then(function(r){return r.json()}).then(function(r){items=r.items||[];render();cb&&cb()}).catch(function(){items=[];render()})}
function render(){['nxAcc','nxAccBtn'].forEach(function(id){var o=document.getElementById(id);if(o)o.remove()});
 var n=items.length,top=document.getElementById('nxTop');if(!top)return;
 var b=document.createElement('button');b.type='button';b.id='nxAccBtn';b.innerHTML='<span class="ab-i">🎮</span><span class="ab-t"><b>Vender mi cuenta / Comprar</b><small>Cuentas de Free Fire'+(n?' · '+n+' disponible'+(n>1?'s':''):'')+'</small></span><span class="ab-a">›</span>';b.onclick=openPage;
 var bs=document.getElementById('nxBsBtn');if(bs&&bs.parentNode)bs.parentNode.insertBefore(b,bs.nextSibling);else top.insertBefore(b,top.firstChild);
}
function modal(html,cls){var m=document.createElement('div');m.id='acM';if(cls)m.className=cls;m.innerHTML='<div class="ac-b"><button type="button" class="ac-x" aria-label="Cerrar">✕</button>'+html+'</div>';m.onclick=function(e){if(e.target===m||e.target.classList.contains('ac-x'))m.remove()};document.body.appendChild(m);return m}
function openPage(){var o=document.getElementById('acPg');if(o)o.remove();var p=document.createElement('div');p.id='acPg';
 p.innerHTML='<div class="pg-top"><button type="button" class="pg-back" aria-label="Volver al menú">‹ Volver al menú</button><b></b><button type="button" class="pg-sell">📸 Vender</button></div><div class="pg-hero"><h1>🎮 Cuentas <span>Free Fire</span></h1><p>Cuentas con skins, personajes y nivel alto. Mira todas las fotos antes de decidir.</p><div class="pg-adm">🛡️ Compra y venta <b>solo con el admin</b><br><strong>'+ADM+'</strong></div></div><div class="pg-fl"><button type="button" data-s="new" class="on">Más nuevas</button><button type="button" data-s="lo">Menor precio</button><button type="button" data-s="hi">Mayor precio</button></div><div class="pg-gr" id="pgGr"></div><button type="button" class="pg-menu">‹ Volver al menú</button><button type="button" class="pg-sell2">📸 Vender mi cuenta</button>';
 document.body.appendChild(p);document.documentElement.style.overflow='hidden';fill();
 function close(){p.remove();document.documentElement.style.overflow=''}
 p.querySelector('.pg-back').onclick=close;p.querySelector('.pg-menu').onclick=close;p.querySelector('.pg-sell').onclick=sell;p.querySelector('.pg-sell2').onclick=sell;
 p.querySelector('.pg-fl').onclick=function(e){var b=e.target.closest('button');if(!b)return;sort=b.dataset.s;[].forEach.call(p.querySelectorAll('.pg-fl button'),function(x){x.classList.toggle('on',x===b)});fill()};
 p.querySelector('#pgGr').onclick=function(e){var c=e.target.closest('.ac-c');if(c)detail(c.dataset.id)};
 function fill(){var a=items.slice();if(sort==='lo')a.sort(function(x,y){return x.price-y.price});if(sort==='hi')a.sort(function(x,y){return y.price-x.price});document.getElementById('pgGr').innerHTML=a.length?a.map(card).join(''):'<p class="pg-em">Todavía no hay cuentas disponibles.<br>¡Publica la tuya con el botón de abajo!</p>'}}
function detail(id){var m=modal('<div class="ac-ld">Cargando…</div>','ac-det');
 fetch(H+'/w/accounts?id='+encodeURIComponent(id)).then(function(r){return r.json()}).then(function(r){var a=r.item;if(!a){m.querySelector('.ac-ld').textContent='Esta cuenta ya no está disponible.';return}
  var msg=encodeURIComponent('Hola Owen, me interesa la cuenta de Free Fire #'+a.id+' ('+a.title+') de $'+Number(a.price).toFixed(2)+' USD.'),n=a.imgs.length;
  m.querySelector('.ac-b').innerHTML='<button type="button" class="ac-x" aria-label="Cerrar">✕</button><div class="gl"><div class="gl-m" id="glM">'+a.imgs.map(function(u){return'<img src="'+esc(u)+'" alt="">'}).join('')+'</div>'+(n>1?'<button type="button" class="gl-p" aria-label="Anterior">‹</button><button type="button" class="gl-n" aria-label="Siguiente">›</button><span class="gl-c" id="glC">1 / '+n+'</span>':'')+'</div>'+(n>1?'<div class="gl-t" id="glT">'+a.imgs.map(function(u,i){return'<img data-i="'+i+'" class="'+(i?'':'on')+'" src="'+esc(u)+'" alt="">'}).join('')+'</div>':'')+'<h3>'+esc(a.title)+'</h3>'+(a.level?'<p class="ac-l">'+esc(a.level)+'</p>':'')+'<p class="ac-d">'+esc(a.descr).replace(/\n/g,'<br>')+'</p><div class="ac-p">'+pr(a)+'</div><div class="ac-adm">⚠️ Compra <b>solo con el admin</b>:<br><b>'+ADM+'</b><br>No pagues a nadie más.</div><a class="ac-w" target="_blank" rel="noopener" href="https://wa.me/'+WA+'?text='+msg+'">Comprar con el admin por WhatsApp</a><p class="ac-n">Te entregamos la cuenta con sus datos de acceso por WhatsApp después de confirmar el pago.</p>';
  var g=m.querySelector('#glM'),c=m.querySelector('#glC'),t=m.querySelector('#glT');function cur0(){return Math.round(g.scrollLeft/g.clientWidth)}function go(i){i=Math.max(0,Math.min(n-1,i));g.scrollTo({left:i*g.clientWidth,behavior:'smooth'})}
  if(n>1){g.addEventListener('scroll',function(){var i=cur0();c.textContent=(i+1)+' / '+n;[].forEach.call(t.children,function(x,k){x.classList.toggle('on',k===i)})});m.querySelector('.gl-p').onclick=function(){go(cur0()-1)};m.querySelector('.gl-n').onclick=function(){go(cur0()+1)};t.onclick=function(e){var i=e.target.dataset.i;if(i!=null)go(+i)}}
  m.querySelector('.ac-x').onclick=function(){m.remove()}}).catch(function(){m.querySelector('.ac-ld').textContent='No se pudo cargar. Intenta de nuevo.'})}
function loadJs(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function getNsfw(){if(nsfw)return nsfw;nsfw=loadJs('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js').then(function(){return loadJs('https://cdn.jsdelivr.net/npm/nsfwjs@2.4.2/dist/nsfwjs.min.js')}).then(function(){return window.nsfwjs.load()}).catch(function(){return null});return nsfw}
function shrink(f){return new Promise(function(ok,no){var r=new FileReader();r.onerror=no;r.onload=function(){var i=new Image();i.onerror=no;i.onload=function(){var k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok({url:c.toDataURL('image/jpeg',.7),cv:c})};i.src=r.result};r.readAsDataURL(f)})}
function bad(preds){var m={};preds.forEach(function(p){m[p.className]=p.probability});return(m.Porn||0)>.35||(m.Hentai||0)>.5||(m.Sexy||0)>.7}
function sell(){var u='';try{u=window.GTR_USER||''}catch(e){}if(!u){alert('Primero crea tu usuario en la tienda (arriba, "Crear mi usuario") para poder vender una cuenta.');return}
 var m=modal('<h3>Vender mi cuenta</h3><p class="ac-s">Tu publicación la revisa el admin antes de salir. Sube pantallazos del juego: nivel, skins, personajes. <b>No pongas usuario ni contraseña.</b> Las fotos inapropiadas se bloquean y pueden banearte.</p><input id="asT" maxlength="80" placeholder="Título (ej: Cuenta nivel 70 con skins)"><input id="asL" maxlength="40" placeholder="Nivel / rango"><input id="asP" type="number" min="1" step="0.01" placeholder="Precio que quieres en USD (dólares)"><input id="asC" type="tel" maxlength="18" placeholder="Tu WhatsApp con código de país (ej: +50670253356) *"><p class="ac-n" style="text-align:left;margin:0">🔒 Tu número es obligatorio y <b>solo lo ve el administrador</b>. No se muestra a los compradores.</p><textarea id="asD" rows="3" maxlength="800" placeholder="Qué trae la cuenta: skins, personajes, diamantes, vínculo…"></textarea><input id="asF" type="file" accept="image/*" multiple hidden><button type="button" class="ac-add" id="asA">➕ Agregar fotos (hasta 8)</button><div class="ac-pv" id="asV"></div><button type="button" class="ac-w" id="asB">Enviar para revisión</button><p class="ac-n" id="asM"></p>','ac-sellm'),imgs=[],msg=m.querySelector('#asM'),pv=m.querySelector('#asV');
 function draw(){pv.innerHTML=imgs.map(function(x,i){return'<div><img src="'+x+'" alt=""><button type="button" data-r="'+i+'" aria-label="Quitar">✕</button></div>'}).join('')}
 pv.onclick=function(e){var r=e.target.dataset.r;if(r!=null){imgs.splice(+r,1);draw();msg.textContent=imgs.length+' foto(s)'}};
 m.querySelector('#asA').onclick=function(){m.querySelector('#asF').click()};
 m.querySelector('#asF').onchange=function(e){var fs=[].slice.call(e.target.files).slice(0,8-imgs.length);e.target.value='';if(!fs.length){msg.textContent='Ya tienes 8 fotos.';return}msg.textContent='Revisando fotos…';
  getNsfw().then(function(model){var chain=Promise.resolve(),blocked=false;fs.forEach(function(f){chain=chain.then(function(){return shrink(f).then(function(r){if(!model)return r;return model.classify(r.cv).then(function(p){if(bad(p)){blocked=true;return null}return r})})}).then(function(r){if(r&&imgs.length<8)imgs.push(r.url)}).catch(function(){})});return chain.then(function(){draw();msg.textContent=blocked?'🚫 Una o más fotos fueron bloqueadas por contenido inapropiado. ('+imgs.length+' foto(s) lista(s))':(imgs.length?'✅ '+imgs.length+' foto(s) lista(s). Puedes agregar más.':'No se pudo leer ninguna foto.')})})};
 m.querySelector('#asB').onclick=function(){var b=this;if(!/^\+\d{9,15}$/.test(m.querySelector('#asC').value.replace(/[^\d+]/g,''))){msg.textContent='Pon tu WhatsApp con código de país, ej: +50670253356.';return}if(!imgs.length){msg.textContent='Sube al menos una foto válida.';return}b.disabled=true;msg.textContent='Enviando…';
  fetch(H+'/w/acc-submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({u:u,title:m.querySelector('#asT').value,level:m.querySelector('#asL').value,price:m.querySelector('#asP').value,contact:m.querySelector('#asC').value,descr:m.querySelector('#asD').value,imgs:imgs})}).then(function(r){return r.json()}).then(function(r){b.disabled=false;msg.textContent=r.ok?'✅ '+r.message:(r.message||'Error al enviar.');if(r.ok)setTimeout(function(){m.remove()},2500)}).catch(function(){b.disabled=false;msg.textContent='Sin conexión. Intenta de nuevo.'})}}
function leave(done){var m=modal('<h3>Salir de mi equipo 🚪</h3><label>Tu número de WhatsApp (el que pusiste al inscribirte)</label><input id="blP" type="tel" maxlength="18" placeholder="+50670253356"><p class="bs-s">Si eres el líder, el liderazgo pasa a otro integrante.</p><button type="button" class="bs-go" id="blGo">Salir del equipo</button><p class="bs-msg" id="blMsg"></p>');
 m.querySelector('#blGo').onclick=function(){if(!confirm('¿Seguro que quieres salir del equipo?'))return;var msg=m.querySelector('#blMsg');msg.textContent='Procesando…';api('/w/bs/leave',{phone:m.querySelector('#blP').value}).then(function(r){msg.textContent=(r.ok?'✅ ':'')+(r.message||'Error');if(r.ok)setTimeout(function(){m.remove();load(done)},1400)}).catch(function(){msg.textContent='Sin conexión.'})}}
function go(){var n=0,t=setInterval(function(){n++;if(document.getElementById('nxTop')||n>14){clearInterval(t);load()}},600)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();
;(function(){/* Subir evolutivas */
var CODES=['EV1','EV2','EV3','EV4','EV5'];
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function idx(c){for(var i=0;i<P.length;i++)if(P[i][8]===c)return i;return -1}
function price(c){var out={loc:'',usd:''};try{var t=TIER[c].split('|')[0].split(','),k=CUR.indexOf(cur),u=PRECIOS_USD[c][0];out.usd='$'+Number(u).toFixed(2).replace(/\.00$/,'')+' USD';if(cur!=='USD'&&k>=0){out.loc=(SYM[cur]||'')+Number(t[k]).toLocaleString()+' '+cur}}catch(e){}return out}
function btn(){return;if(document.getElementById('nxEvoBtn'))return;var top=document.getElementById('nxTop');if(!top||idx('EV1')<0)return;var b=document.createElement('button');b.type='button';b.id='nxEvoBtn';b.innerHTML='<span class="ab-i">🚀</span><span class="ab-t"><b>Sube tus evolutivas al 7</b><small>Por ID · Seguro · Sin pedir cuenta · desde $9 USD</small></span><span class="ab-a">›</span>';b.onclick=open;
 var a=document.getElementById('nxAccBtn'),ch=top.querySelector('.nx-chips');if(a&&a.parentNode)a.parentNode.insertBefore(b,a.nextSibling);else if(ch&&ch.parentNode)ch.parentNode.insertBefore(b,ch.nextSibling);else top.appendChild(b)}
function open(){var o=document.getElementById('evPg');if(o)o.remove();var p=document.createElement('div');p.id='evPg';
 p.innerHTML='<div class="ev-top"><button type="button" class="ev-back">‹ Volver al menú</button></div><img class="ev-ban" src="/gtr-evo-banner.webp" alt="Sube tus evolutivas al 7 · GTROWEN STORE"><div class="ev-hd"><h1>🚀 Subir <span>evolutivas</span></h1><p>Elige tu paquete. Lo hacemos <b>por ID</b>, de forma segura y sin pedirte la cuenta. Precio en tu moneda.</p></div><div class="ev-gr" id="evGr"></div><p class="ev-n">*Aplica para armas de 7 niveles (1,450 tokens). Para armas de 8 niveles consulta el precio por WhatsApp.</p><button type="button" class="ev-back ev-back2">‹ Volver al menú</button>';
 document.body.appendChild(p);document.documentElement.style.overflow='hidden';
 function fill(){document.getElementById('evGr').innerHTML=CODES.map(function(c,n){var i=idx(c);if(i<0)return'';var e=P[i],pr=price(c);return'<article class="ev-c'+(n===0?' top':'')+'">'+(n===0?'<em>⭐ Más completo</em>':'')+'<img loading="lazy" src="/gtr-evo.webp" alt=""><h3>'+esc(e[2])+'</h3><p>'+esc(e[3])+'</p><div class="ev-p"><strong>'+esc(pr.loc||pr.usd)+'</strong>'+(pr.loc?'<small>'+esc(pr.usd)+'</small>':'')+'</div><button type="button" class="ev-buy" data-c="'+c+'">🛒 Comprar</button></article>'}).join('')}
 fill();
 function close(){p.remove();document.documentElement.style.overflow=''}
 [].forEach.call(p.querySelectorAll('.ev-back'),function(b){b.onclick=close});
 p.querySelector('#evGr').onclick=function(e){var b=e.target.closest('.ev-buy');if(!b)return;var i=idx(b.dataset.c);if(i<0)return;cart.push(i);renderCart();toast('Agregado al carrito ⚡ · '+P[i][2]);b.textContent='✅ Agregado';setTimeout(function(){b.textContent='🛒 Comprar'},1600)}}
function go(){var n=0,t=setInterval(function(){n++;btn();if(document.getElementById('nxEvoBtn')||n>20)clearInterval(t)},700)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();
;(function(){/* Evento Brawl Stars 3vs3 */
var OPEN=window.GTR_BS_OPEN===true,H='https://gtr-worker.anonimoustugfa.workers.dev',teams=[],filt='all';
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function api(p,b){return fetch(H+p,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{}).then(function(r){return r.json()})}
function load(cb){api('/w/bs/teams').then(function(r){teams=r.teams||[];cb&&cb();upd()}).catch(function(){cb&&cb()})}
function upd(){var b=document.getElementById('nxBsBtn');if(b){var s=b.querySelector('small');if(s&&OPEN)s.textContent=teams.length?teams.length+' equipo'+(teams.length>1?'s':'')+' inscrito'+(teams.length>1?'s':'')+' · Únete o crea el tuyo':'Sé el primero: crea tu equipo'}}
function banner(){if(window.GTR_BS_ON===false)return;if(document.getElementById('nxBsBtn'))return;var top=document.getElementById('nxTop');if(!top)return;var b=document.createElement('button');b.type='button';b.id='nxBsBtn';b.innerHTML='<span class="bs-i">⚔️</span><span class="bs-t"><em>EVENTO · BRAWL STARS</em><b>Torneo de equipos 3 vs 3</b><small>'+(OPEN?'Únete o crea el tuyo':'Inscripciones cerradas · edita tu equipo')+'</small></span><span class="bs-a">'+(OPEN?'Participo ›':'Ver ›')+'</span>';b.onclick=openPg;top.insertBefore(b,top.firstChild);var ac=document.getElementById('nxAccBtn');if(ac)top.insertBefore(ac,b.nextSibling);load()}
function card(t){var mem=t.members.map(function(m){return'<li>'+(m.o?'👑 ':'🎮 ')+esc(m.n)+'</li>'}).join('');return'<article class="bs-c'+(t.full?' full':'')+'"><div class="bs-h"><b>'+esc(t.name)+'</b><span class="bs-b '+(t.full?'ok':'op')+'">'+(t.full?'Completo 3/3':'Faltan '+(3-t.count)+' · '+t.count+'/3')+'</span></div><ul>'+mem+'</ul>'+(t.full||!OPEN?'':'<button type="button" class="bs-join" data-id="'+t.id+'" data-n="'+esc(t.name)+'">➕ Unirme a este equipo</button>')+'</article>'}
function openPg(){var o=document.getElementById('bsPg');if(o)o.remove();var p=document.createElement('div');p.id='bsPg';
 p.innerHTML='<div class="bs-top"><button type="button" class="bs-back">‹ Volver al menú</button></div><div class="bs-hero"><div class="bs-big">⚔️</div><h1>Torneo <span>3 vs 3</span></h1><p>Brawl Stars · Equipos de <b>3 jugadores</b>: el creador y 2 más. Crea tu equipo o únete a uno que esté incompleto.</p>'+(OPEN?'<button type="button" class="bs-new">🔥 Participo · Crear mi equipo</button>':'<p><b style="color:#ffd23f">🔒 Inscripciones cerradas</b></p>')+'<button type="button" class="bs-edit bs-new" style="margin-top:10px">✏️ Editar mi equipo / añadir integrante</button><br><button type="button" class="bs-leave" style="margin-top:10px">🚪 Salir de mi equipo</button></div><div class="bs-fl"><button type="button" data-f="all" class="on">Todos</button><button type="button" data-f="open">Incompletos (buscan jugadores)</button><button type="button" data-f="full">Completos</button></div><div class="bs-gr" id="bsGr"></div><button type="button" class="bs-back bs-back2">‹ Volver al menú</button>';
 document.body.appendChild(p);document.documentElement.style.overflow='hidden';
 function fill(){var a=teams.filter(function(t){return filt==='all'||(filt==='open'?!t.full:t.full)});document.getElementById('bsGr').innerHTML=a.length?a.map(card).join(''):'<p class="bs-em">Todavía no hay equipos aquí.<br>¡Crea el primero!</p>'}
 fill();load(fill);
 function close(){p.remove();document.documentElement.style.overflow=''}
 [].forEach.call(p.querySelectorAll('.bs-back'),function(b){b.onclick=close});
 var nb=p.querySelector('.bs-new');if(nb&&OPEN&&!nb.classList.contains('bs-edit'))nb.onclick=function(){create(fill)};p.querySelector('.bs-edit').onclick=function(){edit(fill)};p.querySelector('.bs-leave').onclick=function(){leave(fill)};
 p.querySelector('.bs-fl').onclick=function(e){var b=e.target.closest('button');if(!b)return;filt=b.dataset.f;[].forEach.call(p.querySelectorAll('.bs-fl button'),function(x){x.classList.toggle('on',x===b)});fill()};
 p.querySelector('#bsGr').onclick=function(e){var b=e.target.closest('.bs-join');if(b)join(b.dataset.id,b.dataset.n,fill)}}
function modal(html){var m=document.createElement('div');m.id='bsM';m.innerHTML='<div class="bs-b"><button type="button" class="bs-x" aria-label="Cerrar">✕</button>'+html+'</div>';m.onclick=function(e){if(e.target===m||e.target.classList.contains('bs-x'))m.remove()};document.body.appendChild(m);return m}
function create(done){var m=modal('<h3>Participo ⚔️</h3><label>Nombre de mi equipo</label><input id="bsT" maxlength="24" placeholder="Ej: Los Cabras"><label>Mi nombre (en Brawl Stars)</label><input id="bsN" maxlength="24" placeholder="Tu nombre de jugador"><label>Soy: mi número de WhatsApp</label><input id="bsP" type="tel" maxlength="18" placeholder="+50670253356 (con código de país)"><p class="bs-s">🔒 Tu número solo lo ve el organizador.</p><label>¿Equipo completo o incompleto?</label><div class="bs-rd"><button type="button" data-v="no" class="on">Incompleto (busco jugadores)</button><button type="button" data-v="si">Completo (somos 3)</button></div><div id="bsMem" class="hide"><label>Integrante 2</label><input id="bsM1" maxlength="24" placeholder="Nombre"><input id="bsP1" type="tel" maxlength="18" placeholder="Su WhatsApp con código de país (obligatorio)" style="margin-top:6px"><label>Integrante 3</label><input id="bsM2" maxlength="24" placeholder="Nombre"><input id="bsP2" type="tel" maxlength="18" placeholder="Su WhatsApp con código de país (obligatorio)" style="margin-top:6px"></div><button type="button" class="bs-go" id="bsGo">Inscribir equipo</button><p class="bs-msg" id="bsMsg"></p>'),comp=false;
 m.querySelector('.bs-rd').onclick=function(e){var b=e.target.closest('button');if(!b)return;comp=b.dataset.v==='si';[].forEach.call(m.querySelectorAll('.bs-rd button'),function(x){x.classList.toggle('on',x===b)});m.querySelector('#bsMem').classList.toggle('hide',!comp)};
 m.querySelector('#bsGo').onclick=function(){var b=this,msg=m.querySelector('#bsMsg');b.disabled=true;msg.textContent='Enviando…';api('/w/bs/create',{team:m.querySelector('#bsT').value,name:m.querySelector('#bsN').value,phone:m.querySelector('#bsP').value,complete:comp,members:[{name:m.querySelector('#bsM1').value,phone:m.querySelector('#bsP1').value},{name:m.querySelector('#bsM2').value,phone:m.querySelector('#bsP2').value}]}).then(function(r){b.disabled=false;msg.textContent=(r.ok?'✅ ':'')+(r.message||'Error');if(r.ok)setTimeout(function(){m.remove();load(done)},1500)}).catch(function(){b.disabled=false;msg.textContent='Sin conexión. Intenta de nuevo.'})}}
function join(id,name,done){var m=modal('<h3>Unirme a «'+esc(name)+'»</h3><label>Mi nombre (en Brawl Stars)</label><input id="bjN" maxlength="24" placeholder="Tu nombre de jugador"><label>Soy: mi número de WhatsApp</label><input id="bjP" type="tel" maxlength="18" placeholder="+50670253356 (con código de país)"><p class="bs-s">🔒 Tu número solo lo ve el organizador.</p><button type="button" class="bs-go" id="bjGo">Unirme</button><p class="bs-msg" id="bjMsg"></p>');
 m.querySelector('#bjGo').onclick=function(){var b=this,msg=m.querySelector('#bjMsg');b.disabled=true;msg.textContent='Enviando…';api('/w/bs/join',{team:+id,name:m.querySelector('#bjN').value,phone:m.querySelector('#bjP').value}).then(function(r){b.disabled=false;msg.textContent=(r.ok?'✅ ':'')+(r.message||'Error');if(r.ok)setTimeout(function(){m.remove();load(done)},1500);else load(done)}).catch(function(){b.disabled=false;msg.textContent='Sin conexión. Intenta de nuevo.'})}}
function edit(done){var m=modal('<h3>Editar mi equipo ✏️</h3><label>Número de WhatsApp del creador del equipo</label><input id="beP" type="tel" maxlength="18" placeholder="+50670253356"><button type="button" class="bs-go" id="beGo">Entrar</button><p class="bs-msg" id="beMsg"></p>'),ph='';
 function show(tm){var mem=tm.members.map(function(x){return'<label>'+(x.o?'👑 Creador':'🎮 Integrante')+'</label><div class="bs-row"><input data-id="'+x.id+'" class="bem" maxlength="24" value="'+esc(x.n)+'">'+(x.o?'':'<button type="button" class="bs-rm" data-rm="'+x.id+'">Expulsar</button>')+'</div>'}).join('');
  var add=tm.members.length<3?'<label>➕ Añadir integrante (falta '+(3-tm.members.length)+')</label><input id="beAN" maxlength="24" placeholder="Nombre del nuevo integrante"><input id="beAP" type="tel" maxlength="18" placeholder="Su WhatsApp con código de país (obligatorio)" style="margin-top:6px">':'<p class="bs-s">Tu equipo está completo (3/3).</p>';
  m.querySelector('.bs-b').innerHTML='<button type="button" class="bs-x">✕</button><h3>Editar mi equipo ✏️</h3><label>Nombre del equipo</label><input id="beT" maxlength="24" value="'+esc(tm.name)+'">'+mem+add+'<button type="button" class="bs-go" id="beSv">Guardar cambios</button><p class="bs-msg" id="beMsg"></p>';
  m.querySelector('.bs-x').onclick=function(){m.remove()};
  function send(extra){var msg=m.querySelector('#beMsg');msg.textContent='Guardando…';var body={phone:ph,name:m.querySelector('#beT').value,members:[].map.call(m.querySelectorAll('.bem'),function(i){return{id:+i.dataset.id,name:i.value}})};for(var k in extra)body[k]=extra[k];
   api('/w/bs/edit',body).then(function(r){if(r.ok&&r.team){show(r.team);m.querySelector('#beMsg').textContent=r.message;load(done)}else msg.textContent=r.message||'Error'}).catch(function(){msg.textContent='Sin conexión.'})}
  m.querySelector('#beSv').onclick=function(){var n=m.querySelector('#beAN'),x={};if(n&&n.value.trim())x.add={name:n.value,phone:m.querySelector('#beAP').value};send(x)};
  [].forEach.call(m.querySelectorAll('.bs-rm'),function(b){b.onclick=function(){if(confirm('¿Expulsar a este integrante del equipo?'))send({remove:+b.dataset.rm})}})}
 m.querySelector('#beGo').onclick=function(){ph=m.querySelector('#beP').value;var msg=m.querySelector('#beMsg');msg.textContent='Buscando…';api('/w/bs/mine',{phone:ph}).then(function(r){if(r.ok)show(r.team);else msg.textContent=r.message||'Error'}).catch(function(){msg.textContent='Sin conexión.'})}}
function go(){if(window.GTR_BS_ON===false)return;var n=0,t=setInterval(function(){n++;banner();if(document.getElementById('nxBsBtn')||n>20)clearInterval(t)},600)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();
;(function(){/* +3% comisión Yape / Banrural */
var SUR=['YAPE','BANRURAL'];
function on(){var m=document.getElementById('pMethod');return m&&SUR.indexOf(m.value)>-1}
function patch(){
 if(typeof renderCart!=='function'||renderCart._s)return;
 var rc=renderCart;window.renderCart=renderCart=function(){rc.apply(this,arguments);try{if(!on())return;var a=idx(),t=cart.reduce(function(s,i){return s+P[i].price[a]},0)*1.03;t=typeof redondear==='function'?redondear(t,cur):t;document.getElementById('cTotal').textContent=fmtRaw(t)}catch(e){}};
 renderCart._s=1;
 var up=updatePay;window.updatePay=updatePay=function(){up.apply(this,arguments);try{var b=document.getElementById('payBox');if(on()&&b){b.insertAdjacentHTML('beforeend','<div class="sur" style="margin-top:10px;padding:8px 10px;border-radius:10px;background:rgba(255,200,40,.12);font-size:12.5px">ℹ️ Este método incluye <b>3% de comisión</b>; ya está sumado al total.</div>')}renderCart()}catch(e){}};
 updatePay._s=1}
function go(){patch();var m=document.getElementById('pMethod');if(m&&!m._sur){m._sur=1;m.addEventListener('change',function(){try{renderCart()}catch(e){}})}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(go,300)});else setTimeout(go,300)})();

;(function(){/* Hero NOVA */
function mk(){var top=document.getElementById('nxTop');if(!top||document.getElementById('nvHero'))return;
 var s=document.createElement('section');s.id='nvHero';
 s.innerHTML='<img class="nv-goat" src="/gtr-goat-full.webp" alt="" loading="eager"><span class="nv-pill"><i></i> Entrega automática · 24/7</span><h1>Recarga <em>diamantes</em> en segundos</h1><p>Free Fire, streaming y más. Paga en tu moneda.</p><div class="nv-cta"><a class="nv-a" href="#nxView">💎 Ver diamantes</a><a href="#platRail">🎮 Más juegos</a></div><div class="nv-st"><div><b>+1,500</b><small>ventas al mes</small></div><div><b>24/7</b><small>soporte real</small></div><div><b>11</b><small>monedas</small></div></div>';
 top.appendChild(s)}
var n=0,t=setInterval(function(){mk();if(document.getElementById('nvHero')||++n>30)clearInterval(t)},300)})();
;(function(){/* Layout POWER: menú lateral con juegos y secciones */
var SUB=['Diamantes · Entrega rápida','Netflix, Disney+, Max y más','Oro y pases','CP · Créditos','Diamantes','UC','Robux · Gift cards','Crystals','Puntos y pases','Pases y gemas'],cur=0,prs=[];
function $(i){return document.getElementById(i)}
function nav(k){var b=document.querySelector('#topnav [data-nav="'+k+'"]');if(b)b.click()}
function openM(){$('pwOv').classList.add('on');$('pwPn').classList.add('on');document.documentElement.style.overflow='hidden'}
function closeM(){$('pwOv').classList.remove('on');$('pwPn').classList.remove('on');document.documentElement.style.overflow=''}
function title(i){var b=prs[i];if(!b)return;var im=b.querySelector('img');$('pwTi').innerHTML=(im?'<img src="'+im.getAttribute('src')+'" alt="">':'🎮');$('pwTn').textContent=b.querySelector('b').textContent.replace(/\b\w/g,function(c){return c.toUpperCase()}).replace(/(\w)(\w*)/g,function(m,a,r){return a+r.toLowerCase()}).replace(/^Ff$/,'FF');$('pwTs').textContent=SUB[i]||''}
function sel(i,after){cur=i;var b=prs[i];if(!b)return;b.click();title(i);[].forEach.call(document.querySelectorAll('#pwPn .pw-g'),function(x,j){x.classList.toggle('on',j===i)});closeM();setTimeout(function(){var t=$('pwTitle');if(t){var y=t.getBoundingClientRect().top+window.pageYOffset-84;window.scrollTo({top:y,behavior:'smooth'})}if(after)setTimeout(after,500)},120)}
function build(){
 prs=[].slice.call(document.querySelectorAll('#platRail .pr-i'));if(!prs.length||$('pwPn'))return false;
 var hd=document.querySelector('header .nav');if(!hd)return false;
 var br=document.querySelector('header .logo-t');if(br)br.innerHTML='GTR <b>Open Store</b>';
 var mb=document.createElement('button');mb.id='pwBtn';mb.type='button';mb.setAttribute('aria-label','Menú');mb.innerHTML='<span></span><span></span><span></span>';mb.onclick=openM;hd.appendChild(mb);
 var t=document.createElement('div');t.id='pwTitle';t.innerHTML='<div class="pw-ic" id="pwTi"></div><div class="pw-tx"><h1 id="pwTn">Free Fire</h1><p id="pwTs"></p></div><button type="button" id="pwSw">Juegos ☰</button>';
 var v=$('nxView');(v&&v.parentNode?v.parentNode.insertBefore(t,v):document.querySelector('main').prepend(t));$('pwSw').onclick=openM;
 var ov=document.createElement('div');ov.id='pwOv';ov.onclick=closeM;document.body.appendChild(ov);
 var p=document.createElement('aside');p.id='pwPn';
 var h='<div class="pw-h"><b>Elegir juego</b><button type="button" id="pwX" aria-label="Cerrar">✕</button></div><div class="pw-l">';
 prs.forEach(function(b,i){var im=b.querySelector('img');h+='<button type="button" class="pw-g'+(i===0?' on':'')+'" data-i="'+i+'">'+(im?'<img src="'+im.getAttribute('src')+'" alt="">':'<em>🎮</em>')+'<span>'+b.querySelector('b').textContent+'</span></button>'});
 h+='</div><div class="pw-s">Más</div><div class="pw-l pw-m">'
  +'<button type="button" data-a="evo"><em>🚀</em><span>Subir evolutivas</span></button>'
  +'<button type="button" data-a="bs"><em>⚔️</em><span>Torneo Brawl 3 vs 3</span></button>'
  +'<button type="button" data-a="acc"><em>🎮</em><span>Vender mi cuenta / Comprar</span></button>'
  +'<button type="button" data-a="top"><em>🏆</em><span>Top clientes</span></button>'
  +'<button type="button" data-a="community"><em>👥</em><span>Comunidad</span></button>'
  +'<button type="button" data-a="support"><em>💬</em><span>Soporte</span></button>'
  +'<button type="button" data-a="mode"><em>🌓</em><span>Cambiar tema</span></button></div><div class="pw-f">GTR Open Store · Entrega 24/7</div>';
 p.innerHTML=h;document.body.appendChild(p);$('pwX').onclick=closeM;
 p.addEventListener('click',function(e){var g=e.target.closest('.pw-g');if(g)return sel(+g.dataset.i);var a=e.target.closest('[data-a]');if(!a)return;var k=a.dataset.a;
  if(k==='evo')return sel(0,function(){var s=document.querySelectorAll('#nxView .nx-sec');var l=s[s.length-1];if(l)window.scrollTo({top:l.getBoundingClientRect().top+window.pageYOffset-90,behavior:'smooth'})});
  closeM();if(k==='bs'){var x=$('nxBsBtn');x&&x.click()}else if(k==='acc'){var y=$('nxAccBtn');y&&y.click()}else if(k==='mode'){var m=$('gtrMode');m&&m.click()}else nav(k)});
 title(0);return true}
var n=0,ti=setInterval(function(){if(build()||++n>40)clearInterval(ti)},400)})();

;(function(){/* FELIZ AÑO NUEVO en cada visita */
var NY={CRC:['MAE','🇨🇷'],MXN:['WEY','🇲🇽'],COP:['PARCE','🇨🇴'],ARS:['CHE','🇦🇷'],PEN:['CAUSA','🇵🇪'],DOP:['MI HERMANO','🇩🇴'],BOB:['HERMANO','🇧🇴'],GTQ:['VOS','🇬🇹'],NIO:['BRÓDER','🇳🇮'],VES:['PANA','🇻🇪'],USD:['AMIGO','🌎']};
function txt(){var c=(typeof cur!=='undefined'&&cur)||'USD',n=NY[c]||NY.USD,e=document.getElementById('nyP');if(e)e.textContent='¡FELIZ AÑO NUEVO '+n[0]+'! TE DESEAMOS LO MEJOR ESTE AÑO '+n[1]}
var g0=window.gtrGreet;window.gtrGreet=function(){var r=g0&&g0.apply(this,arguments);setTimeout(txt,50);return r};
function show(){if(document.getElementById('nyM'))return;var m=document.createElement('div');m.id='nyM';
 m.innerHTML='<div class="ny-c"><canvas id="nyCv"></canvas><button type="button" class="ny-x" aria-label="Cerrar">✕</button><img src="/gtr-ny-cat.png" alt=""><div class="ny-t">🎆 FELIZ 🎆</div><h2>AÑO NUEVO</h2><p id="nyP"></p><button type="button" class="ny-go">¡A recargar! 🚀</button></div>';
 document.body.appendChild(m);txt();[['h2','color','#fff'],['h2','-webkit-text-fill-color','#fff'],['h2','text-shadow','0 4px 24px rgba(120,100,255,.8)'],['h2','background','none'],['p','color','#fff'],['p','-webkit-text-fill-color','#fff'],['p','text-shadow','0 2px 10px #000'],['.ny-t','color','#ffd866'],['.ny-t','-webkit-text-fill-color','#ffd866'],['.ny-go','color','#2a1a8a'],['.ny-go','-webkit-text-fill-color','#2a1a8a'],['.ny-go','background','#fff'],['.ny-c','background','transparent'],['.ny-c','box-shadow','none'],['.ny-c','border','0']].forEach(function(r){var e=m.querySelector(r[0]);if(e)e.style.setProperty(r[1],r[2],'important')});var cl=function(){m.classList.add('out');setTimeout(function(){m.remove()},350)};
 m.querySelector('.ny-x').onclick=cl;m.querySelector('.ny-go').onclick=cl;m.onclick=function(e){if(e.target===m)cl()};setTimeout(function(){m.classList.add('in')},30);
 var cv=document.getElementById('nyCv'),c=cv.getContext('2d'),W=cv.width=cv.offsetWidth||320,H=cv.height=cv.offsetHeight||420,cs=['#6a5cff','#00b7ff','#ff4f87','#ffc83d','#37ff9b','#ff8a3d'],ps=[];
 for(var i=0;i<70;i++)ps.push({x:Math.random()*W,y:-Math.random()*H,r:3+Math.random()*4,v:1+Math.random()*2.2,s:Math.random()*2-1,c:cs[i%cs.length]});
 (function f(){if(!document.getElementById('nyCv'))return;c.clearRect(0,0,W,H);ps.forEach(function(p){p.y+=p.v;p.x+=Math.sin(p.y/25)*.8+p.s*.3;if(p.y>H){p.y=-8;p.x=Math.random()*W}c.fillStyle=p.c;c.fillRect(p.x,p.y,p.r,p.r*1.6)});requestAnimationFrame(f)})()}
function go(){var t=setInterval(function(){var s=document.getElementById('nxView')||document.getElementById('pwTitle');if(s){clearInterval(t);setTimeout(show,500)}},400);setTimeout(function(){clearInterval(t)},15000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();

/* mover selector de moneda al hero de Free Fire */
(function(){var home=null;function t(){var h=document.getElementById("ffHero"),st=document.querySelector(".sec-tools");if(!st)return;if(!home)home=st.parentElement;var vis=h&&h.offsetParent!==null;if(vis&&st.parentElement!==h)h.appendChild(st);else if(!vis&&st.parentElement!==home&&home)home.appendChild(st)}setInterval(t,500);t()})();
