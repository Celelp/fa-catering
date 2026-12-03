(function(){
  const WA = '5493875792424';
  const waLink = t => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
  document.querySelectorAll('[data-wa]').forEach(a => a.href = waLink(a.dataset.wa));

  /* ---------- pernil ---------- */
  const TAM = [{kg:5,panes:50,ac:3},{kg:6,panes:70,ac:3},{kg:7,panes:90,ac:3},{kg:8,panes:110,ac:4},{kg:10,panes:140,ac:5},{kg:12,panes:170,ac:5}];
  const PANES_POR_PERSONA = 3; // confirmado por Cele
  const GUARN = ['Cebolla caramelizada en vino tinto','Criolla','Aceituna en rodaja','Cebolla morada encurtida'];
  const SALSAS = ['Apio','Aceituna','Ajo','Choclo','Morrón','Ají'];
  let tam = TAM[2]; const gSel = new Set(), sSel = new Set();
  const tbody = document.getElementById('tamanos');
  tbody.innerHTML = TAM.map((t,i)=>`<tr data-i="${i}"><td>${t.kg} kg</td><td>${t.panes} panes</td><td>${t.ac} a elección</td><td><button type="button" class="elegir" data-i="${i}">Elegir</button></td></tr>`).join('');
  function pintarPernil(){
    tbody.querySelectorAll('tr').forEach(tr => {
      const on = TAM[+tr.dataset.i]===tam; tr.classList.toggle('activo', on);
      tr.querySelector('.elegir').textContent = on ? 'Elegido' : 'Elegir';
      tr.querySelector('.elegir').setAttribute('aria-pressed', on);
    });
    while(gSel.size > tam.ac){ gSel.delete([...gSel].pop()); }
    document.getElementById('cupo').textContent = `elegí hasta ${tam.ac} (${gSel.size}/${tam.ac})`;
    document.querySelectorAll('#guarniciones .chip').forEach(b => b.setAttribute('aria-pressed', gSel.has(b.dataset.v)));
    let msg = `Hola Agustín, quiero consultar por un pernil de ${tam.kg} kg (${tam.panes} panes).`;
    if(gSel.size) msg += `\nGuarniciones: ${[...gSel].join(', ')}.`;
    if(sSel.size) msg += `\nSalsas: ${[...sSel].join(', ')}.`;
    msg += `\n¿Tenés disponibilidad para la fecha que te paso?`;
    document.getElementById('waPernil').href = waLink(msg);
  }
  tbody.addEventListener('click', e => { const b = e.target.closest('.elegir'); if(!b) return; tam = TAM[+b.dataset.i]; pintarPernil(); });
  const chips = (id, arr, set, max) => { const el = document.getElementById(id);
    el.innerHTML = arr.map(v=>`<button type="button" class="chip" data-v="${v}" aria-pressed="false">${v}</button>`).join('');
    el.addEventListener('click', e => { const b = e.target.closest('.chip'); if(!b) return; const v = b.dataset.v;
      if(set.has(v)) set.delete(v); else { if(max && set.size >= max()) return; set.add(v); }
      b.setAttribute('aria-pressed', set.has(v)); pintarPernil(); }); };
  chips('guarniciones', GUARN, gSel, () => tam.ac);
  chips('salsas', SALSAS, sSel, null);
  const inv = document.getElementById('invitados'), sug = document.getElementById('sugerencia');
  function sugerir(){
    const n = Math.max(1, parseInt(inv.value,10) || 0);
    const panes = n * PANES_POR_PERSONA;
    const t = TAM.find(t => t.panes >= panes);
    if(t){ tam = t; sug.innerHTML = `Para <b>${n} invitados</b> te recomiendo el <b>pernil de ${t.kg} kg</b>: ${t.panes} panes, unos ${PANES_POR_PERSONA} por persona.`; }
    else { tam = TAM[TAM.length-1]; sug.innerHTML = `Para <b>${n} invitados</b> conviene combinar dos perniles o sumar copetín. Escribime y lo armamos juntos.`; }
    pintarPernil();
  }
  inv.addEventListener('input', sugerir); sugerir();

  /* ---------- armador de mesa ---------- */
  const PRODS = {
    'Copetín':['Empanadas','Chips de pollo','Pizzetas','Sándwiches de miga','Minipanchos','Salchichas envueltas'],
    'Cenas y eventos':['Pernil','Arrollado relleno','Panes brioche'],
    'Dulces':['Cheesecake de frutos rojos','Cheesecake de durazno']
  };
  const COPETIN = new Set(PRODS['Copetín']);
  const elegidos = new Set();
  const lista = document.getElementById('listaProd');
  lista.innerHTML = Object.entries(PRODS).map(([g,ps]) => `<span class="grupo">${g}</span>` + ps.map(p=>`<button class="marcar" type="button" data-prod="${p}" aria-pressed="false"><span class="caja"></span>${p}</button>`).join('')).join('');
  let momento = '';
  const segM = document.getElementById('segMomento');
  const $ = id => document.getElementById(id);
  const hoy = new Date(); hoy.setHours(0,0,0,0);
  const iso = d => d.toISOString().slice(0,10);
  $('fFecha').min = iso(hoy);
  
  const fmt = d => d.toLocaleDateString('es-AR',{weekday:'long', day:'numeric', month:'long'});
  const ICO_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const ICO_AL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.5"/></svg>';
  function sincronizarMarcas(){
    document.querySelectorAll('.marcar[data-prod]').forEach(b => b.setAttribute('aria-pressed', elegidos.has(b.dataset.prod)));
  }
  function armar(){
    const n = parseInt($('fInvitados').value,10);
    const f = $('fFecha').value ? new Date($('fFecha').value + 'T00:00:00') : null;
    const nombre = $('fNombre').value.trim(), zona = $('fZona').value.trim(), nota = $('fNota').value.trim();
    let m = `Hola Agustín${nombre ? ', soy ' + nombre : ''}. Quiero hacer un pedido`;
    if(momento) m += ` para un${momento==='Reunión'?'a':''} ${momento.toLowerCase()}`;
    m += '.';
    if(n) m += `\nInvitados: ${n}.`;
    if(f) m += `\nFecha: ${fmt(f)}.`;
    if(elegidos.size) m += `\nMe interesa: ${[...elegidos].join(', ')}.`;
    if(zona) m += `\nEntrega en: ${zona}.`;
    if(nota) m += `\n${nota}`;
    m += `\n¿Me pasás precio y disponibilidad?`;
    $('msgPreview').textContent = m;
    $('waArmado').href = waLink(m);
    // anticipación
    const est = $('estado');
    const tieneCopetin = [...elegidos].some(p => COPETIN.has(p));
    const dias = tieneCopetin ? 7 : 2;
    if(!f){ est.className = 'estado ok'; est.innerHTML = ICO_OK + `<span>Elegí la fecha y te aviso si llego con la anticipación.</span>`; return; }
    const dif = Math.round((f - hoy)/86400000);
    if(dif >= dias){ est.className='estado ok'; est.innerHTML = ICO_OK + `<span>Llegás bien con la anticipación (${tieneCopetin ? '1 semana para copetín' : '2 días para cenas y dulces'}).</span>`; }
    else { est.className='estado alerta'; est.innerHTML = ICO_AL + `<span>${tieneCopetin ? 'El copetín se pide con 1 semana de anticipación' : 'Las cenas y los dulces se piden con 2 días de anticipación'}. Para esa fecha puede que no llegue, pero escribime igual y vemos qué se puede hacer.</span>`; }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.marcar[data-prod]'); if(!b) return;
    const p = b.dataset.prod; elegidos.has(p) ? elegidos.delete(p) : elegidos.add(p);
    sincronizarMarcas(); armar();
  });
  segM.addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return;
    momento = momento === b.dataset.v ? '' : b.dataset.v;
    segM.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v===momento)); armar(); });
  ['fInvitados','fFecha','fNombre','fZona','fNota'].forEach(id => $(id).addEventListener('input', armar));
  $('formPedido').addEventListener('submit', e => e.preventDefault());
  const PRESET = {
    'Cumpleaños':['Minipanchos','Pizzetas','Sándwiches de miga','Cheesecake de frutos rojos'],
    'Reunión':['Pernil','Cheesecake de durazno'],
    'Evento':['Empanadas','Sándwiches de miga','Pernil','Arrollado relleno','Cheesecake de frutos rojos']
  };
  document.querySelectorAll('[data-momento]').forEach(a => a.addEventListener('click', () => {
    momento = a.dataset.momento; elegidos.clear(); PRESET[momento].forEach(p => elegidos.add(p));
    segM.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v===momento));
    sincronizarMarcas(); armar();
  }));
  sincronizarMarcas(); armar();

  /* ---------- copiar ---------- */
  function copiar(btn, texto, ok){
    const prev = btn.textContent;
    const listo = () => { btn.textContent = ok; setTimeout(() => btn.textContent = prev, 1800); };
    try { navigator.clipboard.writeText(texto).then(listo, () => { seleccionar(); }); } catch(e){ seleccionar(); }
    function seleccionar(){ const el = btn.id==='copiarNum' ? $('numero') : $('msgPreview'); const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = 'Seleccionado, copialo'; setTimeout(() => btn.textContent = prev, 2200); }
  }
  $('copiarMsg').addEventListener('click', e => copiar(e.currentTarget, $('msgPreview').textContent, 'Copiado'));
  $('copiarNum').addEventListener('click', e => copiar(e.currentTarget, '3875792424', 'Número copiado'));

  /* ---------- visor de certificados ---------- */
  const visor = $('visor'), vImg = $('visorImg'); let volver = null;
  document.querySelectorAll('.cert').forEach(b => b.addEventListener('click', () => { volver = b; vImg.src = b.dataset.img; vImg.alt = b.dataset.alt; visor.hidden = false; $('cerrarVisor').focus(); }));
  const cerrar = () => { visor.hidden = true; if(volver) volver.focus(); };
  $('cerrarVisor').addEventListener('click', cerrar);
  visor.addEventListener('click', e => { if(e.target === visor) cerrar(); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && !visor.hidden) cerrar(); });

  /* ---------- sello que gira con el scroll ---------- */
  const sello = $('selloTexto');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduce){ let raf=0; addEventListener('scroll', () => { if(raf) return; raf = requestAnimationFrame(() => { sello.style.transform = `rotate(${scrollY*0.25}deg)`; raf = 0; }); }, {passive:true}); }

  /* ---------- fotos que "se encienden" al entrar ---------- */
  if('IntersectionObserver' in window && !reduce){
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(en => { if(en.isIntersecting){ en.target.classList.add('aparece'); en.target.classList.remove('pre'); io.unobserve(en.target); } }), {rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('.plato, .pernil .foto, .otro, .dulce, .momento, .retrato, .paso').forEach(el => {
      const r = el.getBoundingClientRect();
      if(r.top > innerHeight){ el.classList.add('pre'); io.observe(el); }
    });
  }
})();
