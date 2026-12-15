/* Capa de vista nueva: arma la tienda como app (picker de paquetes + carriles) leyendo las tarjetas reales de #grid.
   Los clics se reenvian al boton .add original, asi carrito, ofertas, ruleta y moneda siguen igual. */
(function(){
  var $=function(i){return document.getElementById(i)},busy=false,sel=null;
  var main=document.querySelector('main.wrap'),grid=$('grid');
  if(!main||!grid)return;
  document.documentElement.classList.add('nx');

  /* cabecera de bienvenida */
  var top=document.createElement('section');top.id='nxTop';
  top.innerHTML='<div class="nx-hi"><small>Tu tienda de recargas</small><h1>GTR <span>STORE</span></h1></div><div class="nx-chips"><span>🔥 +1,500 ventas este mes</span><span>⚡ Entrega 24/7</span><span>🔒 Pago seguro</span></div>';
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
    var kind=a.querySelector('.fx-kind');
    return {name:name,sub:sub,price:txt(a.querySelector('.price')),old:txt(a.querySelector('.old')),save:txt(a.querySelector('.save')),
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
  function tile(d,k){
    return '<button type="button" class="nx-tile'+(d.sold?' sold':'')+'" data-k="'+k+'"'+(d.sold?' disabled':'')+'><span class="nx-ico">'+art(d)+'</span><b>'+d.name+'</b><small>'+(d.sub||'')+'</small>'+pill(d)+'<span class="nx-tp"><strong>'+d.price+'</strong>'+(d.save&&!d.sold?'<u>'+d.save+'</u>':'')+'</span><span class="nx-plus">+</span></button>'
  }
  function promo(){
    return '<div class="nx-promo"><img src="/angelicales.jpg" alt="" loading="lazy"><div><small>Free Fire · Evento activo</small><b>Pantalones Angelicales Azules</b><span>¡Ahora disponibles! Recarga y completa tu estilo.</span></div><a href="#ffHero" class="nx-pg">Recargar</a></div>'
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
        out+='<div class="nx-sec"><h3>'+(g.t||'Paquetes')+'</h3><div class="nx-list">';
        ds.forEach(function(d,j){items.push(d);out+=row(d,items.length-1)});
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
    var rows=view.querySelectorAll('.nx-list .nx-row:not(.sold)'),want=null;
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
    var r=e.target.closest('.nx-row,.nx-tile');if(!r||r.disabled)return;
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
