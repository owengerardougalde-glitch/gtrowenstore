/* Capa de vista nueva: arma la tienda como app (picker de paquetes + carriles) leyendo las tarjetas reales de #grid.
   Los clics se reenvian al boton .add original, asi carrito, ofertas, ruleta y moneda siguen igual. */
(function(){
  var $=function(i){return document.getElementById(i)},busy=false,sel=null;
  var main=document.querySelector('main.wrap'),grid=$('grid');
  if(!main||!grid)return;
  document.documentElement.classList.add('nx');

  /* cabecera de bienvenida */
  var top=document.createElement('section');top.id='nxTop';
  top.innerHTML='<div class="nx-hero"><div class="nx-ht"><svg class="nx-ffl" viewBox="0 0 10 1" aria-hidden="true"></svg><small>FREE FIRE</small><h2>RECARGA TUS <span>DIAMANTES</span></h2><i class="nx-sl">Rápido · Seguro · Sin esperas</i><a href="#catalogo" class="nx-cta">💎 Recargar ahora ›</a></div><div class="nx-hart"></div><div class="nx-hside"><img src="/gtr-logo-store.webp?v=2" alt="GTROWEN STORE" loading="lazy"><img src="/gtr-slogan.webp" alt="Somos más que UDC, somos LATAM" loading="lazy" class="nx-slg"></div></div><div class="nx-chips"><span>🔥 +1,500 ventas este mes</span><span>⚡ Entrega 24/7</span><span>🔒 Pago seguro</span></div>';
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
    return '<div class="nx-dc'+(d.sold?' sold':'')+'" data-k="'+k+'"><div class="nx-da">'+(d.img?'<img src="'+d.img+'" alt="" loading="lazy">':'<i class="fa-solid fa-gem"></i>')+(d.hot&&!d.sold?'<em>🔥 Popular</em>':'')+'</div><b>'+d.name+'</b>'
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
      if(allPick){
        out+='<div class="nx-sec"><h3 class="nx-h3"><span>💎 '+(isFF&&/diamante/i.test(g.t)?'Diamantes de Free Fire':(g.t||'Paquetes'))+'</span></h3><div class="nx-dg">';
        ds.forEach(function(d,j){if(/diamantes/i.test(d.name)&&!d.lim&&isFF)d.dmi=j;items.push(d);out+=dcard(d,items.length-1)});
        out+='</div></div>';
        if(first&&isFF){out+=promo()}first=false;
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
window.GTR_EVENT_ON=true;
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
new MutationObserver(q).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']});setTimeout(fix,800);setTimeout(fix,2500)})();
;(function(){/* PWA + modo claro/oscuro */
try{if('serviceWorker' in navigator)window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}catch(e){}
var K='gtr_mode',h=document.documentElement;
function get(){try{return localStorage.getItem(K)}catch(e){return null}}
function set(m){h.setAttribute('data-mode',m);try{localStorage.setItem(K,m)}catch(e){}var b=document.getElementById('gtrMode');if(b)b.textContent=m==='light'?'☀️':'🌙';var t=document.querySelector('meta[name=theme-color]');if(t)t.content=m==='light'?'#ffffff':'#000000'}
var m=get()||'dark';h.setAttribute('data-mode',m);
function ini(){set(h.getAttribute('data-mode'));var b=document.getElementById('gtrMode');if(b&&!b.dataset.on){b.dataset.on='1';b.addEventListener('click',function(){set(h.getAttribute('data-mode')==='light'?'dark':'light')})}}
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
var H='https://gtr-worker.anonimoustugfa.workers.dev',WA='50670253356',ADM='UDC Owen · +506 7025 3356',nsfw=null,items=[];
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function money(usd){var u='$'+Number(usd).toFixed(2)+' USD',loc='';try{if(typeof cur!=='undefined'&&cur!=='USD'&&typeof TASAS!=='undefined'&&TASAS[cur]){var v=usd*TASAS[cur];v=v>=50?Math.round(v):Math.round(v*100)/100;loc=(typeof SYM!=='undefined'?SYM[cur]:'')+v.toLocaleString()+' '+cur}}catch(e){}return{usd:u,loc:loc}}
function pr(a,big){var m=money(a.price);return'<span class="ac-pr">'+(m.loc?'<strong>'+esc(m.loc)+'</strong><small>'+esc(m.usd)+'</small>':'<strong>'+esc(m.usd)+'</strong>')+'</span>'}
function load(){fetch(H+'/w/accounts').then(function(r){return r.json()}).then(function(r){items=r.items||[];render()}).catch(function(){items=[];render()})}
function render(){var o=document.getElementById('nxAcc');if(o)o.remove();var s=document.createElement('section');s.id='nxAcc';
 s.innerHTML='<h2>🎮 Cuentas de Free Fire</h2><p class="ac-s">Compra y venta de cuentas. <b>Todo se hace solo con el admin: '+ADM+'</b></p>'+(items.length?'<div class="ac-r">'+items.map(function(a){return'<button type="button" class="ac-c" data-id="'+a.id+'"><img loading="lazy" src="'+esc(a.imgs[0])+'" alt="'+esc(a.title)+'"><b>'+esc(a.title)+'</b>'+(a.level?'<i>'+esc(a.level)+'</i>':'')+pr(a)+'</button>'}).join('')+'</div>':'<p class="ac-s">Todavía no hay cuentas a la venta.</p>')+'<button type="button" class="ac-sell" id="acSell">📸 Vender mi cuenta</button>';
 var ev=document.getElementById('nxEv'),top=document.getElementById('nxTop');(ev&&ev.parentNode?ev.parentNode.insertBefore(s,ev.nextSibling):(top&&top.parentNode?top.parentNode.insertBefore(s,top.nextSibling):document.body.appendChild(s)));
 s.addEventListener('click',function(e){if(e.target.closest('#acSell')){sell();return}var c=e.target.closest('.ac-c');if(!c)return;var a=items.filter(function(x){return String(x.id)===c.dataset.id})[0];if(a)show(a)})}
function modal(html){var m=document.createElement('div');m.id='acM';m.innerHTML='<div class="ac-b"><button type="button" class="ac-x" aria-label="Cerrar">✕</button>'+html+'</div>';m.onclick=function(e){if(e.target===m||e.target.classList.contains('ac-x'))m.remove()};document.body.appendChild(m);return m}
function show(a){var msg=encodeURIComponent('Hola Owen, me interesa la cuenta de Free Fire #'+a.id+' ('+a.title+') de $'+Number(a.price).toFixed(2)+' USD.');
 modal('<div class="ac-g">'+a.imgs.map(function(u){return'<img src="'+esc(u)+'" alt="">'}).join('')+'</div><h3>'+esc(a.title)+'</h3>'+(a.level?'<p class="ac-l">'+esc(a.level)+'</p>':'')+'<p class="ac-d">'+esc(a.descr).replace(/\n/g,'<br>')+'</p><div class="ac-p">'+pr(a)+'</div><div class="ac-adm">⚠️ Compra <b>solo con el admin</b>:<br><b>'+ADM+'</b><br>No pagues a nadie más.</div><a class="ac-w" target="_blank" rel="noopener" href="https://wa.me/'+WA+'?text='+msg+'">Comprar con el admin por WhatsApp</a><p class="ac-n">Te entregamos la cuenta con sus datos de acceso por WhatsApp después de confirmar el pago.</p>')}
function loadJs(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function getNsfw(){if(nsfw)return nsfw;nsfw=loadJs('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js').then(function(){return loadJs('https://cdn.jsdelivr.net/npm/nsfwjs@2.4.2/dist/nsfwjs.min.js')}).then(function(){return window.nsfwjs.load()}).catch(function(){return null});return nsfw}
function shrink(f){return new Promise(function(ok,no){var r=new FileReader();r.onerror=no;r.onload=function(){var i=new Image();i.onerror=no;i.onload=function(){var k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok({url:c.toDataURL('image/jpeg',.72),cv:c})};i.src=r.result};r.readAsDataURL(f)})}
function bad(preds){var m={};preds.forEach(function(p){m[p.className]=p.probability});return(m.Porn||0)>.35||(m.Hentai||0)>.5||(m.Sexy||0)>.7}
function sell(){var u='';try{u=window.GTR_USER||''}catch(e){}if(!u){alert('Primero crea tu usuario en la tienda (arriba, "Crear mi usuario") para poder vender una cuenta.');return}
 var m=modal('<h3>Vender mi cuenta</h3><p class="ac-s">Tu publicación la revisa el admin antes de salir. Fotos de pantallazos del juego: nivel, skins, personajes. <b>No pongas usuario ni contraseña.</b> Está prohibido subir fotos inapropiadas (se bloquean y pueden banearte).</p><input id="asT" maxlength="80" placeholder="Título (ej: Cuenta nivel 70 con skins)"><input id="asL" maxlength="40" placeholder="Nivel / rango"><input id="asP" type="number" min="1" step="0.01" placeholder="Precio que quieres en USD (dólares)"><textarea id="asD" rows="3" maxlength="800" placeholder="Qué trae la cuenta: skins, personajes, diamantes, vínculo…"></textarea><input id="asF" type="file" accept="image/*" multiple><div class="ac-pv" id="asV"></div><button type="button" class="ac-w" id="asB">Enviar para revisión</button><p class="ac-n" id="asM"></p>'),imgs=[],msg=m.querySelector('#asM');
 m.querySelector('#asF').onchange=function(e){imgs=[];m.querySelector('#asV').innerHTML='';var fs=[].slice.call(e.target.files).slice(0,4);msg.textContent='Revisando fotos…';
  getNsfw().then(function(model){var chain=Promise.resolve(),blocked=false;fs.forEach(function(f){chain=chain.then(function(){return shrink(f).then(function(r){if(!model)return r;return model.classify(r.cv).then(function(p){if(bad(p)){blocked=true;return null}return r})})}).then(function(r){if(r){imgs.push(r.url);var im=document.createElement('img');im.src=r.url;m.querySelector('#asV').appendChild(im)}}).catch(function(){})});return chain.then(function(){msg.textContent=blocked?'🚫 Una o más fotos fueron bloqueadas por contenido inapropiado.':(imgs.length?'✅ '+imgs.length+' foto(s) lista(s).':'No se pudo leer ninguna foto.')})})};
 m.querySelector('#asB').onclick=function(){var b=this;if(!imgs.length){msg.textContent='Sube al menos una foto válida.';return}b.disabled=true;msg.textContent='Enviando…';
  fetch(H+'/w/acc-submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({u:u,title:m.querySelector('#asT').value,level:m.querySelector('#asL').value,price:m.querySelector('#asP').value,descr:m.querySelector('#asD').value,imgs:imgs})}).then(function(r){return r.json()}).then(function(r){b.disabled=false;msg.textContent=r.ok?'✅ '+r.message:(r.message||'Error al enviar.');if(r.ok)setTimeout(function(){m.remove()},2500)}).catch(function(){b.disabled=false;msg.textContent='Sin conexión. Intenta de nuevo.'})}}
function go(){var n=0,t=setInterval(function(){n++;if(document.getElementById('nxEv')||n>12){clearInterval(t);load()}},700)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();
