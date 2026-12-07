{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const REG={cn:'China',jp:'Japão',kr:'Coreia do Sul',eu:'Europa',us:'Estados Unidos'};
const REGORD=['cn','jp','kr','eu','us'];
const COMB={F:'Flex',G:'Gasolina',D:'Diesel',H:'Híbrido',M:'Híbrido leve',P:'Híbrido plug-in',E:'Elétrico',R:'Elétrico c/ extensor'};
const ST={BR:'À venda no Brasil',GL:'Atual, fora do Brasil',IC:'Ícone / fora de linha'};
const REVL=['','Revenda fraca','Revenda abaixo da média','Revenda na média','Revenda boa','Revenda excelente'];
const num=v=>{if(v===''||v==null)return null;const n=parseFloat(String(v).replace(',','.'));return isNaN(n)?null:n};
const fmt=(n,d=0)=>n==null?'—':n.toLocaleString('pt-BR',{maximumFractionDigits:d});
const fmtR=k=>k==null?'—':k>=1000?'R$ '+fmt(k/1000,2)+(k>=2000?' milhões':' milhão'):'R$ '+fmt(k,1)+' mil';
let store={};try{store=JSON.parse(localStorage.getItem('carros')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('carros',JSON.stringify(store))}catch(e){}};

/* ---------- dados ---------- */
const B=DB.brands, CARS=[], BYID={};
B.forEach(b=>{BYID[b.id]=b;b.cars=[];String(b.carros||'').split('\n').map(l=>l.trim()).filter(Boolean).forEach(l=>{
  const f=l.split('|').map(x=>x.trim());
  const pbRaw=f[14]||'';const used=pbRaw.startsWith('~');
  const c={b,i:b.cars.length,n:f[0],w:f[1],t:f[2]||'',st:f[3]||'GL',anos:f[4]||'',mot:f[5]||'',cv:num(f[6]),nm:num(f[7]),cb:f[8]||'',z:num(f[9]),vm:num(f[10]),cons:f[11]||'',comb:f[12]||'',po:f[13]||'',pb:used?null:num(pbRaw),pu:used?num(pbRaw.slice(1)):null,rv:num(f[15]),seg:f[16]||'',d:f[17]||'',pros:(f[18]||'').split(';').map(s=>s.trim()).filter(Boolean),contras:(f[19]||'').split(';').map(s=>s.trim()).filter(Boolean)};
  c.id=b.id+'-'+c.i;c.full=b.n+' '+c.n;b.cars.push(c);CARS.push(c)})});
const byKey=k=>{const m=/^(.+)-(\d+)$/.exec(k||'');if(!m)return null;const b=BYID[m[1]];return b?b.cars[+m[2]]:null};
const brPrice=c=>c.pb!=null?fmtR(c.pb):c.st==='BR'?'Consulte':c.st==='IC'?(c.pu!=null?'Usado ~'+fmtR(c.pu):'Fora de linha'):'Não vendido no Brasil';

/* ---------- imagens (Wikipedia) ---------- */
const IMG=new Map(),WAIT=new Map(),PEND=new Set();let tm=null;
try{const c=JSON.parse(localStorage.getItem('carimg')||'{}');for(const k in c)IMG.set(k,c[k])}catch(e){}
function saveImg(){try{const o={};IMG.forEach((v,k)=>{if(v)o[k]=v});localStorage.setItem('carimg',JSON.stringify(o))}catch(e){}}
function getImg(t,cb){if(!t)return cb(null);if(IMG.has(t))return cb(IMG.get(t));if(!WAIT.has(t))WAIT.set(t,[]);WAIT.get(t).push(cb);PEND.add(t);clearTimeout(tm);tm=setTimeout(flush,60)}
function flush(){const ts=[...PEND].slice(0,45);ts.forEach(t=>PEND.delete(t));if(!ts.length)return;
  const u='https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&piprop=thumbnail&pithumbsize=960&redirects=1&titles='+encodeURIComponent(ts.map(t=>t.split('#')[0].replace(/_/g,' ')).join('|'));
  fetch(u).then(r=>r.json()).then(j=>{const q=j.query||{},norm={},red={},pg={};(q.normalized||[]).forEach(x=>norm[x.from]=x.to);(q.redirects||[]).forEach(x=>red[x.from]=x.to);Object.values(q.pages||{}).forEach(p=>pg[p.title]=p.thumbnail?p.thumbnail.source:null);
    ts.forEach(t=>{let k=t.split('#')[0].replace(/_/g,' ');k=norm[k]||k;k=red[k]||k;const v=pg[k]||null;IMG.set(t,v);(WAIT.get(t)||[]).forEach(f=>f(v));WAIT.delete(t)});saveImg()})
  .catch(()=>ts.forEach(t=>{(WAIT.get(t)||[]).forEach(f=>f(null));WAIT.delete(t)}));
  if(PEND.size)tm=setTimeout(flush,120)}
const SIL='<svg viewBox="0 0 200 80" aria-hidden="true"><path fill="currentColor" d="M18 56c-8 0-12-4-12-10 0-7 4-11 14-13l26-5 24-14c6-3 12-5 20-5h36c9 0 15 3 21 8l14 12 20 3c8 1 13 6 13 13v5c0 4-3 6-7 6h-8a17 17 0 0 0-34 0H64a17 17 0 0 0-34 0zm29 18a12 12 0 1 1 0-24 12 12 0 0 1 0 24zm106 0a12 12 0 1 1 0-24 12 12 0 0 1 0 24zM74 26h40V12H96c-6 0-11 2-15 5zm46 0h44l-12-10c-4-3-8-4-13-4h-19z"/></svg>';
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);fillImg(el)}),{rootMargin:'300px'});
function fillImg(el){const t=el.dataset.w;getImg(t,src=>{if(src){const im=new Image();im.alt=el.dataset.alt||'';im.loading='lazy';im.decoding='async';im.src=src;im.onerror=()=>{el.innerHTML='<div class="sil">'+SIL+'</div>'};el.prepend(im)}else el.insertAdjacentHTML('afterbegin','<div class="sil">'+SIL+'</div>')})}
function hydrate(root){root.querySelectorAll('[data-w]:not([data-h])').forEach(el=>{el.dataset.h=1;io.observe(el)})}
const ph=(w,alt,extra='')=>`<div class="ph" data-w="${esc(w)}" data-alt="${esc(alt)}">${extra}</div>`;

/* ---------- cartões ---------- */
const tagOf=c=>c.st==='BR'?'<span class="tag br">No Brasil</span>':c.st==='IC'?'<span class="tag">Ícone</span>':'<span class="tag">Fora do Brasil</span>';
const carCard=(c,showBrand)=>`<button class="ccard" data-car="${c.id}">${ph(c.w,c.full,tagOf(c))}<div class="tx"><h3>${showBrand?esc(c.b.n)+' ':''}${esc(c.n)}</h3><div class="small mut">${esc(c.t)} · ${esc(c.anos)}</div><div class="row"><span>${c.cv!=null?fmt(c.cv)+' cv':''}</span><b>${esc(brPrice(c))}</b></div></div></button>`;
document.addEventListener('click',e=>{const k=e.target.closest('[data-car]');if(k){e.preventDefault();location.hash='carro-'+k.dataset.car}});

/* ---------- MARCAS ---------- */
let regSel='';
function viewMarcas(){
  const nBR=CARS.filter(c=>c.st==='BR').length,paises=new Set(B.map(b=>b.pais)).size;
  $('#stats').innerHTML=[[B.length,'marcas'],[CARS.length,'carros'],[nBR,'à venda no Brasil'],[paises,'países']].map(([a,b])=>`<div><b>${fmt(a)}</b><span>${b}</span></div>`).join('');
  if(!$('#heroimg').dataset.done){const pool=CARS.filter(c=>c.st==='BR'&&c.cv>150);const c=pool[Math.floor(Math.random()*pool.length)]||CARS[0];
    if(c){$('#heroimg').dataset.done=1;$('#heroimg').innerHTML=`<div class="ph" style="height:100%" data-w="${esc(c.w)}" data-alt="${esc(c.full)}"></div><figcaption><a href="#carro-${c.id}">${esc(c.full)}</a></figcaption>`;hydrate($('#heroimg'))}}
  $('#regchips').innerHTML=[['','Todas'],...REGORD.map(r=>[r,REG[r]])].map(([k,l])=>`<button class="chip${regSel===k?' on':''}" data-r="${k}">${l}</button>`).join('');
  drawBrands()}
function drawBrands(){const q=$('#bq').value.trim().toLowerCase();
  const ok=b=>(!regSel||b.reg===regSel)&&(!q||[b.n,b.pais,b.criador,b.grupo,b.sede].join(' ').toLowerCase().includes(q));
  $('#brandlist').innerHTML=REGORD.map(r=>{const bs=B.filter(b=>b.reg===r&&ok(b)).sort((a,b)=>a.n.localeCompare(b.n));if(!bs.length)return'';
    return `<div class="reg"><h2>${REG[r]}</h2><span class="mut">${bs.length} marcas</span></div><div class="grid">${bs.map(b=>`<a class="bcard" href="#marca-${b.id}" style="--c:${esc(b.cor||'#e10600')}">${ph(b.hero||(b.cars[0]&&b.cars[0].w),b.n)}<div class="tx"><h3>${esc(b.n)}</h3><div>${esc(b.pais)} · desde ${esc(b.fund)} · ${b.cars.length} carros</div><div>${esc(b.grupo)}</div></div></a>`).join('')}</div>`}).join('')||'<p class="mut">Nenhuma marca encontrada.</p>';
  hydrate($('#brandlist'))}
$('#bq').addEventListener('input',drawBrands);
$('#regchips').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;regSel=b.dataset.r;viewMarcas()});

/* ---------- MARCA ---------- */
let mf='';
function viewMarca(id){const b=BYID[id];const v=$('#v-marca');if(!b){v.innerHTML='<div class="wrap"><p>Marca não encontrada.</p></div>';return}
  const st=s=>b.cars.filter(c=>!s||c.st===s).length;
  v.innerHTML=`<section class="bhero">${ph(b.hero||(b.cars[0]&&b.cars[0].w),b.n)}<div class="cap"><div class="wrap"><a class="back" href="#marcas">‹ Todas as marcas</a><h1 style="border-left:8px solid ${esc(b.cor||'#e10600')};padding-left:14px;margin-top:8px">${esc(b.n)}</h1><p style="margin:6px 0 0;color:#d4d7dc">${esc(b.lema||'')}</p></div></div></section>
  <div class="wrap">
  <div class="facts">${[['País',b.pais],['Fundação',b.fund],['Criador(es)',b.criador],['Sede',b.sede],['Grupo / dono',b.grupo],['Carros nesta página',b.cars.length]].map(([k,x])=>`<div><b>${k}</b>${esc(x)}</div>`).join('')}</div>
  <div class="cols"><div><h2 style="margin-bottom:12px">História</h2>${(b.hist||[]).map(p=>`<p>${esc(p)}</p>`).join('')}</div>
  <div style="display:grid;gap:12px;align-content:start"><div class="box"><h3>Onde é forte</h3><p style="margin:6px 0 0">${esc(b.forte)}</p></div><div class="box"><h3>No Brasil</h3><p style="margin:6px 0 0">${esc(b.br)}</p></div>${b.curio&&b.curio.length?`<div class="box"><h3>Curiosidades</h3><ul>${b.curio.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}</div></div>
  <h2 style="margin:30px 0 4px">Os carros</h2>
  <div class="bar" id="mchips">${[['','Todos'],['BR','À venda no Brasil'],['GL','Fora do Brasil'],['IC','Ícones']].map(([k,l])=>`<button class="chip${mf===k?' on':''}" data-m="${k}">${l} (${st(k)})</button>`).join('')}</div>
  <div class="grid" id="mcars"></div><div style="height:40px"></div></div>`;
  const draw=()=>{$('#mcars').innerHTML=b.cars.filter(c=>!mf||c.st===mf).map(c=>carCard(c)).join('')||'<p class="mut">Nenhum carro nesta categoria.</p>';hydrate(v)};
  v.querySelector('#mchips').addEventListener('click',e=>{const k=e.target.closest('[data-m]');if(!k)return;mf=k.dataset.m;v.querySelectorAll('#mchips .chip').forEach(x=>x.classList.toggle('on',x===k));draw()});
  draw();hydrate(v);window.scrollTo(0,0)}

/* ---------- FICHA ---------- */
const dlg=$('#car');
function openCar(c){const kw=c.nm!=null?c.nm:null;
  const spec=[['Carroceria',c.t],['Produção',c.anos],['Motor',c.mot],['Combustível',COMB[c.comb]||c.comb],['Potência',c.cv!=null?fmt(c.cv)+' cv ('+fmt(c.cv*0.7355)+' kW)':'—'],['Torque',kw!=null?fmt(kw)+' Nm ('+fmt(kw/9.80665,1)+' kgfm)':'—'],['Câmbio',c.cb],['0 a 100 km/h',c.z!=null?fmt(c.z,1)+' s':'—'],['Velocidade máx.',c.vm!=null?fmt(c.vm)+' km/h':'—'],['Consumo / autonomia',c.cons||'—'],['Segurança',c.seg||'—'],['Potência por preço',c.cv&&c.pb?fmt(c.cv/c.pb,2)+' cv por R$ mil':'—']];
  const r=c.rv||0;const q=encodeURIComponent(c.full);
  $('#carbody').innerHTML=`<div class="mh">${ph(c.w,c.full)}<button class="x" id="xcar" aria-label="Fechar">×</button></div>
  <div class="mb"><div class="small mut"><a href="#marca-${c.b.id}">${esc(c.b.n)}</a> · ${esc(c.b.pais)}</div><h1>${esc(c.n)}</h1>
  <div class="badges"><span class="${c.st==='BR'?'br':''}">${ST[c.st]||''}</span><span>${esc(c.t)}</span><span>${esc(COMB[c.comb]||'')}</span></div>
  <p style="max-width:72ch">${esc(c.d)}</p>
  <div class="spec">${spec.map(([k,x])=>`<div><b>${k}</b><span>${esc(x||'—')}</span></div>`).join('')}</div>
  <div class="price"><div class="box"><span class="small mut">Preço onde é produzido / principal mercado</span><b>${esc(c.po||'—')}</b></div>
  <div class="box"><span class="small mut">Preço no Brasil (2026, referência)</span><b>${esc(brPrice(c))}</b>${c.st==='BR'?'<a class="small" href="https://veiculos.fipe.org.br/">Conferir na Tabela FIPE</a>':''}</div>
  <div class="box"><span class="small mut">Revenda</span><b style="font-size:22px">${REVL[r]||'Sem dado'}</b><div class="meter">${[1,2,3,4,5].map(i=>`<i class="${i<=r?'on':''}"></i>`).join('')}</div></div></div>
  <div class="pc"><div class="box p"><h3>Vantagens</h3><ul>${c.pros.map(x=>`<li>${esc(x)}</li>`).join('')||'<li>—</li>'}</ul></div><div class="box c"><h3>Desvantagens</h3><ul>${c.contras.map(x=>`<li>${esc(x)}</li>`).join('')||'<li>—</li>'}</ul></div></div>
  <div class="acts"><button class="btn" id="addcmp">Adicionar ao comparador</button><a class="btn g" href="https://en.wikipedia.org/wiki/${encodeURIComponent(c.w.split('#')[0])}">Wikipedia</a><a class="btn g" href="https://www.google.com/search?tbm=isch&q=${q}">Mais fotos</a><a class="btn g" href="https://www.youtube.com/results?search_query=${q}+avalia%C3%A7%C3%A3o">Vídeos</a></div>
  <p class="small mut" style="margin-top:14px">Ficha da versão de referência. Foto da Wikipedia (pode ser de outra geração ou mercado).</p></div>`;
  hydrate($('#carbody'));
  $('#xcar').onclick=()=>dlg.close();
  $('#addcmp').onclick=()=>{const s=store.cmp||[null,null,null];if(s.includes(c.id)){location.hash='comparar';return}const i=s.indexOf(null);s[i<0?2:i]=c.id;store.cmp=s;save();location.hash='comparar'};
  if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}
  dlg.scrollTop=0}
dlg.addEventListener('close',()=>{if(location.hash.startsWith('#carro-'))location.hash=lastView||'marcas'});
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});

/* ---------- CARROS ---------- */
let page=1;
function fillSel(id,opts){$(id).innerHTML='<option value="">Todas</option>'+opts.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('')}
fillSel('#f-reg',REGORD.map(r=>[r,REG[r]]));
fillSel('#f-brand',[...B].sort((a,b)=>a.n.localeCompare(b.n)).map(b=>[b.id,b.n]));
fillSel('#f-tipo',[...new Set(CARS.map(c=>c.t))].sort().map(t=>[t,t]));
fillSel('#f-comb',Object.entries(COMB));
function filtered(){const q=$('#cq').value.trim().toLowerCase(),rg=$('#f-reg').value,br=$('#f-brand').value,tp=$('#f-tipo').value,cb=$('#f-comb').value,st=$('#f-st').value,pm=num($('#f-preco').value),cm=num($('#f-cv').value),o=$('#f-ord').value;
  let l=CARS.filter(c=>(!q||[c.full,c.mot,c.t,c.b.pais].join(' ').toLowerCase().includes(q))&&(!rg||c.b.reg===rg)&&(!br||c.b.id===br)&&(!tp||c.t===tp)&&(!cb||c.comb===cb)&&(!st||c.st===st)&&(!pm||(c.pb!=null&&c.pb<=pm))&&(!cm||(c.cv||0)>=cm));
  const nz=(v,d)=>v==null?d:v;
  const S={cv:(a,b)=>nz(b.cv,-1)-nz(a.cv,-1),pb:(a,b)=>nz(a.pb,1e9)-nz(b.pb,1e9),pc:(a,b)=>nz(b.pb,-1)-nz(a.pb,-1),z:(a,b)=>nz(a.z,99)-nz(b.z,99),rv:(a,b)=>nz(b.rv,0)-nz(a.rv,0),n:(a,b)=>a.full.localeCompare(b.full)};
  return l.sort(S[o]||S.cv)}
function viewCarros(){const l=filtered();$('#ccount').textContent=fmt(l.length)+' carros encontrados de '+fmt(CARS.length);
  $('#clist').innerHTML=l.slice(0,page*48).map(c=>carCard(c,true)).join('')||'<p class="mut">Nada com esses filtros.</p>';$('#cmore').hidden=l.length<=page*48;hydrate($('#clist'))}
['#cq','#f-reg','#f-brand','#f-tipo','#f-comb','#f-st','#f-preco','#f-cv','#f-ord'].forEach(s=>$(s).addEventListener(s==='#cq'?'input':'change',()=>{page=1;viewCarros()}));
$('#cmore').onclick=()=>{page++;viewCarros()};

/* ---------- COMPARAR ---------- */
$('#allcars').innerHTML=CARS.map(c=>`<option value="${esc(c.full+' ('+c.anos+')')}"></option>`).join('');
const LBL=new Map(CARS.map(c=>[c.full+' ('+c.anos+')',c]));
function viewComparar(){const s=store.cmp||[null,null,null];const cs=s.map(byKey);
  $('#slots').innerHTML=cs.map((c,i)=>`<div class="slot">${c?ph(c.w,c.full):'<div class="ph"><div class="sil">'+SIL+'</div></div>'}<div class="in"><input list="allcars" data-s="${i}" placeholder="Digite um carro ${i+1}" value="${c?esc(c.full+' ('+c.anos+')'):''}" aria-label="Carro ${i+1}">${c?`<h3>${esc(c.full)}</h3><button class="chip" data-clr="${i}" style="margin-top:6px">Remover</button>`:''}</div></div>`).join('');
  hydrate($('#slots'));
  const on=cs.filter(Boolean);if(on.length<2){$('#cmpt').innerHTML='<p class="mut">Escolha pelo menos dois carros. Dica: abra qualquer ficha e toque em "Adicionar ao comparador".</p>';return}
  const rows=[['Marca',c=>c.b.n+' ('+c.b.pais+')'],['Situação',c=>ST[c.st]],['Carroceria',c=>c.t],['Motor',c=>c.mot],['Combustível',c=>COMB[c.comb]||c.comb],['Potência',c=>c.cv,'cv',1],['Torque',c=>c.nm,'Nm',1],['0 a 100 km/h',c=>c.z,'s',-1],['Velocidade máx.',c=>c.vm,'km/h',1],['Consumo / autonomia',c=>c.cons],['Câmbio',c=>c.cb],['Preço no Brasil',c=>c.pb,'R$',-1],['Preço de origem',c=>c.po],['Revenda',c=>c.rv,'/5',1],['Segurança',c=>c.seg],['Vantagens',c=>c.pros.join(' · ')],['Desvantagens',c=>c.contras.join(' · ')]];
  $('#cmpt').innerHTML=`<table class="cmp"><tbody>${rows.map(([k,f,u,dir])=>{const vals=cs.map(c=>c?f(c):null);let best=null,mx=0;
    if(dir){const nums=vals.filter(v=>v!=null);if(nums.length>1){best=dir>0?Math.max(...nums):Math.min(...nums)}mx=Math.max(...nums,0)}
    return `<tr><th>${k}</th>${vals.map((v,i)=>!cs[i]?'':`<td class="${dir&&v!=null&&v===best?'w':''}">${dir?(v==null?'—':u==='R$'?fmtR(v):fmt(v,1)+(u==='/5'?'/5':' '+u)):esc(v||'—')}${dir&&v!=null&&mx?`<div class="mbar"><i style="width:${Math.round(v/mx*100)}%"></i></div>`:''}</td>`).join('')}</tr>`}).join('')}</tbody></table>`}
$('#slots').addEventListener('change',e=>{const i=e.target.dataset.s;if(i==null)return;const c=LBL.get(e.target.value);if(!c)return;const s=store.cmp||[null,null,null];s[+i]=c.id;store.cmp=s;save();viewComparar()});
$('#slots').addEventListener('click',e=>{const k=e.target.closest('[data-clr]');if(!k)return;const s=store.cmp||[null,null,null];s[+k.dataset.clr]=null;store.cmp=s;save();viewComparar()});

/* ---------- RANKINGS ---------- */
let rkBR=false;
function viewRankings(){$('#rkchips').innerHTML=`<button class="chip${!rkBR?' on':''}" data-k="0">Todos os carros</button><button class="chip${rkBR?' on':''}" data-k="1">Só à venda no Brasil</button>`;
  const base=CARS.filter(c=>!rkBR||c.st==='BR'),br=CARS.filter(c=>c.st==='BR');
  const L=[['Mais potentes',base.filter(c=>c.cv),c=>c.cv,1,v=>fmt(v)+' cv'],['Maior torque',base.filter(c=>c.nm),c=>c.nm,1,v=>fmt(v)+' Nm'],['Mais rápidos de 0 a 100',base.filter(c=>c.z),c=>c.z,-1,v=>fmt(v,1)+' s'],['Maior velocidade máxima',base.filter(c=>c.vm),c=>c.vm,1,v=>fmt(v)+' km/h'],['Mais baratos no Brasil (0 km)',br.filter(c=>c.pb),c=>c.pb,-1,fmtR],['Mais caros no Brasil (0 km)',br.filter(c=>c.pb),c=>c.pb,1,fmtR],['Mais cavalos por real (Brasil)',br.filter(c=>c.pb&&c.cv),c=>c.cv/c.pb,1,v=>fmt(v,2)+' cv/R$ mil'],['Elétricos mais potentes',base.filter(c=>c.comb==='E'&&c.cv),c=>c.cv,1,v=>fmt(v)+' cv'],['Híbridos mais potentes',base.filter(c=>'HPMR'.includes(c.comb)&&c.comb&&c.cv),c=>c.cv,1,v=>fmt(v)+' cv'],['Picapes mais fortes',base.filter(c=>/Picape/i.test(c.t)&&c.nm),c=>c.nm,1,v=>fmt(v)+' Nm'],['SUVs mais baratos no Brasil',br.filter(c=>/SUV/i.test(c.t)&&c.pb),c=>c.pb,-1,fmtR],['Melhor revenda no Brasil',br.filter(c=>c.rv),c=>c.rv*1000-(c.pb||0)/1000,1,(v,c)=>c.rv+'/5']];
  $('#rklist').innerHTML=L.map(([t,l,f,d,show])=>{const s=l.slice().sort((a,b)=>d*(f(b)-f(a))).slice(0,10);if(!s.length)return'';const mx=Math.max(...s.map(f));
    return `<div class="box"><h3 style="margin-bottom:6px">${t}</h3>${s.map((c,i)=>`<button class="rrow" data-car="${c.id}"><span class="n">${i+1}</span><span>${esc(c.full)}</span><span class="v">${esc(show(f(c),c))}</span><div class="mbar"><i style="width:${d>0?Math.max(4,Math.round(f(c)/mx*100)):Math.max(4,Math.round(Math.min(...s.map(f))/f(c)*100))}%"></i></div></button>`).join('')}</div>`}).join('')}
$('#rkchips').addEventListener('click',e=>{const k=e.target.closest('[data-k]');if(!k)return;rkBR=k.dataset.k==='1';viewRankings()});

/* ---------- GRUPOS ---------- */
function viewGrupos(){const name=new Map(B.map(b=>[b.n.toLowerCase(),b]));
  $('#glist').innerHTML=DB.groups.map(g=>`<div class="gcard"><h3>${esc(g.n)}</h3><div class="small mut">${esc(g.sede)} · ${esc(g.dono)}</div><p style="margin:8px 0 0">${esc(g.nota)}</p><div class="bl">${g.marcas.map(m=>{const b=name.get(m.toLowerCase());return b?`<a href="#marca-${b.id}">${esc(m)}</a>`:`<span>${esc(m)}</span>`}).join('')}</div></div>`).join('');
  $('#tline').innerHTML=[...B].sort((a,b)=>parseInt(a.fund)-parseInt(b.fund)).map(b=>`<div><a href="#marca-${b.id}" style="text-decoration:none"><b>${esc(String(b.fund).slice(0,4))}</b>${esc(b.n)}</a><div class="small mut">${esc(b.pais)}</div></div>`).join('')}

/* ---------- MERCADO ---------- */
function viewMercado(){const v=$('#v-mercado');if(!v.dataset.done){v.dataset.done=1;v.innerHTML=DB.mercado||'<div class="wrap"><p>Sem dados.</p></div>'}}

/* ---------- QUIZ ---------- */
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function opts(right,pool){const o=new Set([right]);let g=0;while(o.size<4&&g++<200)o.add(rnd(pool));return shuf([...o])}
const QM={misto:'Misto',marca:'De que marca é este carro?',pais:'De que país é a marca?',criador:'Quem fundou?',foto:'Que carro é este? (foto)',grupo:'A que grupo pertence?',potencia:'Qual é o mais potente?'};
let QZ=null;
function mkQ(m){if(m==='misto')m=rnd(['marca','pais','criador','foto','grupo','potencia','marca']);
  if(m==='marca'){const c=rnd(CARS);return{q:`O ${c.n} é de qual marca?`,a:c.b.n,o:opts(c.b.n,B.map(b=>b.n)),x:`${c.full}, ${c.t.toLowerCase()} de ${c.anos}.`,car:c}}
  if(m==='pais'){const b=rnd(B);return{q:`A ${b.n} é de qual país?`,a:b.pais,o:opts(b.pais,[...new Set(B.map(x=>x.pais))]),x:`Fundada em ${b.fund}, sede em ${b.sede}.`}}
  if(m==='criador'){const b=rnd(B);return{q:`Quem fundou a ${b.n}?`,a:b.criador,o:opts(b.criador,B.map(x=>x.criador)),x:`${b.n}, fundada em ${b.fund}.`}}
  if(m==='grupo'){const b=rnd(B);return{q:`A ${b.n} pertence a qual grupo?`,a:b.grupo,o:opts(b.grupo,[...new Set(B.map(x=>x.grupo))]),x:`${b.n}: ${b.grupo}.`}}
  if(m==='potencia'){const l=shuf(CARS.filter(c=>c.cv)).slice(0,4);const w=l.reduce((a,b)=>b.cv>a.cv?b:a);if(l.some(c=>c!==w&&c.cv===w.cv))return mkQ('marca');return{q:'Qual destes tem mais potência?',a:w.full,o:l.map(c=>c.full),x:l.map(c=>c.full+': '+fmt(c.cv)+' cv').join(' · ')}}
  const c=rnd(CARS);return{q:'Que carro é este?',a:c.full,o:opts(c.full,CARS.filter(x=>x.t===c.t).map(x=>x.full)),x:`${c.full} (${c.anos}).`,img:c.w}}
function viewQuiz(){const z=$('#quiz');
  if(!QZ||QZ.done===undefined){z.innerHTML=`<h1>Quiz automotivo</h1><p class="mut">10 perguntas geradas das fichas do site. Recorde: ${store.best||0}/10.</p><div class="qopts">${Object.entries(QM).map(([k,l])=>`<button data-qm="${k}">${l}</button>`).join('')}</div>`;return}
  if(QZ.i>=10){if(QZ.ok>(store.best||0)){store.best=QZ.ok;save()}z.innerHTML=`<h1>${QZ.ok}/10</h1><p>${QZ.ok>=9?'Nível engenheiro de pista.':QZ.ok>=6?'Bom de garagem.':'Dá para melhorar, a enciclopédia está aí.'}</p><div class="qopts"><button data-qm="${QZ.m}">Jogar de novo</button><button data-qm="">Trocar modo</button></div>`;return}
  const Q=QZ.q;z.innerHTML=`<div class="small mut">${QM[QZ.m]} · pergunta ${QZ.i+1} de 10 · ${QZ.ok} acertos</div><div class="qprog"><i style="width:${QZ.i*10}%"></i></div><h2>${esc(Q.q)}</h2>${Q.img?`<div class="qimg" data-w="${esc(Q.img)}" data-alt="Carro misterioso"></div>`:''}<div class="qopts">${Q.o.map(o=>`<button data-qa="${esc(o)}">${esc(o)}</button>`).join('')}</div><p id="qx" class="mut"></p>`;
  if(Q.img)hydrate(z)}
$('#quiz').addEventListener('click',e=>{const m=e.target.closest('[data-qm]');if(m){if(!m.dataset.qm){QZ=null}else{QZ={m:m.dataset.qm,i:0,ok:0,done:false,q:mkQ(m.dataset.qm)}}viewQuiz();return}
  const a=e.target.closest('[data-qa]');if(!a||!QZ||QZ.ans)return;QZ.ans=1;const right=a.dataset.qa===QZ.q.a;if(right)QZ.ok++;
  $('#quiz').querySelectorAll('[data-qa]').forEach(b=>{if(b.dataset.qa===QZ.q.a)b.classList.add('ok');else if(b===a)b.classList.add('no')});
  $('#qx').innerHTML=`${right?'Acertou.':'Errou. Resposta: '+esc(QZ.q.a)+'.'} ${esc(QZ.q.x)}${QZ.q.car?` <a href="#carro-${QZ.q.car.id}">Ver ficha</a>`:''}<br><button class="btn" id="qn" style="margin-top:10px">Próxima</button>`;
  $('#qn').onclick=()=>{QZ.i++;QZ.ans=0;QZ.q=mkQ(QZ.m);viewQuiz()}});

/* ---------- GLOSSÁRIO ---------- */
function viewGloss(){const q=$('#gq').value.trim().toLowerCase();$('#glos').innerHTML=DB.gloss.filter(([t,d])=>!q||(t+' '+d).toLowerCase().includes(q)).map(([t,d])=>`<div><b>${esc(t)}</b>${esc(d)}</div>`).join('')}
$('#gq').addEventListener('input',viewGloss);

/* ---------- ROTAS ---------- */
let lastView='marcas';
const VIEWS={marcas:viewMarcas,carros:viewCarros,comparar:viewComparar,rankings:viewRankings,grupos:viewGrupos,mercado:viewMercado,quiz:viewQuiz,glossario:viewGloss};
function show(v){document.querySelectorAll('.view').forEach(x=>x.hidden=x.id!=='v-'+v);document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',a.dataset.v===v||(v==='marca'&&a.dataset.v==='marcas')))}
function route(){const h=decodeURIComponent(location.hash.slice(1))||'marcas';
  if(h.startsWith('carro-')){const c=byKey(h.slice(6));if(!c)return;if(document.querySelector('.view:not([hidden])')==null||!lastView){show('marca');viewMarca(c.b.id);lastView='marca-'+c.b.id}openCar(c);return}
  if(dlg.open)dlg.close();
  if(h.startsWith('marca-')){if(lastView!==h){show('marca');viewMarca(h.slice(6))}lastView=h;return}
  const v=VIEWS[h]?h:'marcas';const same=lastView===v;show(v);VIEWS[v]();lastView=v;if(!same)window.scrollTo(0,0)}
window.addEventListener('hashchange',route);
if(!location.hash||location.hash.startsWith('#carro-')){const h=location.hash;show('marcas');viewMarcas();lastView='marcas';if(h)route()}else route();
}
