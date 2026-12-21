// Navegação, busca, glossário, favoritos, progresso, notas e tabelas.
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const ler = (k, padrao) => { try { const v = localStorage.getItem("ma:" + k); return v === null ? padrao : JSON.parse(v); } catch (e) { return padrao; } };
  const gravar = (k, v) => { try { localStorage.setItem("ma:" + k, JSON.stringify(v)); } catch (e) {} };
  const semAcento = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const pagina = () => document.body.dataset.pagina;
  const raiz = () => document.body.dataset.raiz;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const root = document.documentElement;
  $("#tema").addEventListener("click", () => {
    const escuro = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = escuro ? "light" : "dark";
    try { localStorage.setItem("ma:tema", root.dataset.theme); } catch (e) {}
  });

  const menu = $("#menu"), botaoMenu = $("#abrir-menu");
  const fecharMenu = () => { menu.classList.remove("aberto"); botaoMenu.setAttribute("aria-expanded", "false"); };
  botaoMenu.addEventListener("click", () => botaoMenu.setAttribute("aria-expanded", menu.classList.toggle("aberto")));

  // Busca: ignora acentos e tolera erro de digitação
  let mini;
  const dlg = $("#busca"), q = $("#q"), lista = $("#resultados");
  function indice() {
    if (mini) return mini;
    mini = new MiniSearch({ fields: ["p", "s", "x"], storeFields: ["u", "p", "s", "x"], processTerm: (t) => semAcento(t), searchOptions: { boost: { p: 4, s: 3 }, prefix: true, fuzzy: (t) => (t.length > 3 ? 0.25 : false), combineWith: "AND" } });
    mini.addAll(window.INDICE || []);
    return mini;
  }
  $("#abrir-busca").addEventListener("click", () => { fecharMenu(); dlg.showModal(); q.focus(); });
  q.addEventListener("input", () => {
    const termo = q.value.trim();
    if (termo.length < 2) { lista.innerHTML = ""; return; }
    const achados = indice().search(termo).slice(0, 12);
    lista.innerHTML = achados.length
      ? achados.map((r) => {
          const i = Math.max(0, semAcento(r.x).indexOf(semAcento(termo.split(" ")[0])) - 40);
          return `<li><a href="${raiz()}${r.u}">${esc(r.p)}${r.s ? ": " + esc(r.s) : ""}</a><p>${i ? "…" : ""}${esc(r.x.slice(i, i + 130))}…</p></li>`;
        }).join("")
      : "<li>Nada encontrado. Tente uma palavra só, como “frete” ou “carência”.</li>";
  });
  lista.addEventListener("click", (e) => { if (e.target.closest("a")) dlg.close(); });

  // Glossário
  const def = $("#definicao");
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".termo");
    if (t) {
      const g = (window.GLOSSARIO || {})[t.dataset.g];
      if (g) { $("#def-titulo").textContent = g.t; $("#def-texto").textContent = g.d; def.hidden = false; }
    } else if (!e.target.closest("#definicao") || e.target.id === "def-fechar") def.hidden = true;
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { def.hidden = true; fecharMenu(); } });

  // Dica dos gráficos
  const dica = $("#dica");
  const mostrar = (e) => {
    const a = e.target.closest && e.target.closest("[data-tip]");
    if (!a) { dica.hidden = true; return; }
    const r = a.getBoundingClientRect();
    dica.textContent = a.dataset.tip; dica.hidden = false;
    const x = Math.min(Math.max(8, r.left + r.width / 2 - dica.offsetWidth / 2), innerWidth - dica.offsetWidth - 8);
    dica.style.left = x + scrollX + "px";
    dica.style.top = r.top + scrollY - dica.offsetHeight - 4 + "px";
  };
  ["pointerover", "focusin", "click"].forEach((ev) => document.addEventListener(ev, mostrar));

  // Link ou busca que aponta para seção oculta: mostra tudo (sem mudar a preferência salva).
  function revelar(el) {
    if (!el || root.dataset.nivel !== "essencial" || !el.closest(".aprofundado")) return;
    root.dataset.nivel = "aprofundado";
    $$("article [data-nivel]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.nivel === "aprofundado"));
    el.scrollIntoView();
  }
  addEventListener("hashchange", () => revelar(document.getElementById(location.hash.slice(1))));

  // Mapa por estado: troca de camada, rótulos e ficha do estado escolhido.
  function iniciarMapa(el) {
    const dados = JSON.parse(el.dataset.mapa);
    const formas = $$("path[data-uf]", el), sel = $("select", el), ficha = $(".ficha-mapa", el);
    const nomes = { lav: "Valor das lavouras", boi: "Rebanho bovino", soja: "Peso da soja", terra: "Preço da terra", cultura: "Cultura líder" };
    let camada = "lav", escolhido = "";
    const siglas = $(".siglas", el);
    formas.forEach((f) => {
      const b = f.getBBox();
      if (b.width < 34 || b.height < 24) return;
      const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("x", b.x + b.width / 2); t.setAttribute("y", b.y + b.height / 2 + 5);
      t.textContent = f.dataset.uf.toUpperCase();
      siglas.appendChild(t);
    });
    const pintar = () => {
      formas.forEach((f) => {
        const k = dados[f.dataset.uf].v[camada].k;
        f.setAttribute("class", (k === null ? "m-nd" : `${camada === "cultura" ? "m-cat" : "m-seq"} m-${k}`) + (f.dataset.uf === escolhido ? " sel" : ""));
      });
      $$("[data-camada]", el).forEach((b) => b.setAttribute("aria-pressed", b.dataset.camada === camada));
      $$("[data-legenda]", el).forEach((l) => (l.hidden = l.dataset.legenda !== camada));
      const e = dados[escolhido];
      ficha.innerHTML = e
        ? `<p><strong>${esc(e.nome)}</strong></p><dl>${Object.entries(e.v).map(([id, x]) => `<div${id === camada ? ' class="ativa"' : ""}><dt>${nomes[id]}</dt><dd>${x.t === null ? "dado não localizado" : esc(x.t)}</dd></div>`).join("")}</dl><p><a href="${e.slug}.html">Abrir a ficha de ${esc(e.nome)}</a></p>`
        : "";
    };
    const escolher = (uf) => { escolhido = uf; sel.value = uf; pintar(); };
    $$("[data-camada]", el).forEach((b) => b.addEventListener("click", () => { camada = b.dataset.camada; pintar(); }));
    formas.forEach((f) => f.addEventListener("click", () => escolher(f.dataset.uf)));
    sel.addEventListener("change", () => escolher(sel.value));
    pintar();
  }

  function iniciarPagina() {
    const art = $("article"), id = pagina();
    const nivel = () => root.dataset.nivel || "aprofundado";
    const marcarNivel = () => $$("[data-nivel]", art).forEach((b) => b.setAttribute("aria-pressed", b.dataset.nivel === nivel()));
    $$("button[data-nivel]", art).forEach((b) => b.addEventListener("click", () => {
      root.dataset.nivel = b.dataset.nivel;
      try { localStorage.setItem("ma:nivel", b.dataset.nivel); } catch (e) {}
      marcarNivel();
    }));
    marcarNivel();

    // Sem seção aprofundada, o botão não teria efeito: some. Com seção, marca o sumário e avisa.
    const ocultas = $$(".aprofundado h2", art).length || $$(".aprofundado", art).length;
    const campo = $("fieldset.nivel", art);
    if (campo && !ocultas) campo.hidden = true;
    if (campo && ocultas) {
      $$(".sumario a", art).forEach((a) => {
        const alvo = document.getElementById(a.getAttribute("href").slice(1));
        if (alvo && alvo.closest(".aprofundado")) a.parentElement.classList.add("aprofundado");
      });
      const aviso = document.createElement("p");
      aviso.className = "aviso-nivel";
      aviso.textContent = `Leitura essencial: ${ocultas} ${ocultas > 1 ? "seções ocultas" : "seção oculta"}. `;
      const tudo = document.createElement("button");
      tudo.type = "button"; tudo.textContent = "Mostrar tudo";
      tudo.addEventListener("click", () => $('button[data-nivel="aprofundado"]', art).click());
      aviso.appendChild(tudo);
      $(".acoes", art).after(aviso);
    }
    if (location.hash) revelar(document.getElementById(location.hash.slice(1)));

    const botao = (sel, chave, ligado, desligado) => {
      const b = $(sel, art);
      if (!b) return;
      const pintar = () => { const tem = ler(chave, {})[id] !== undefined; b.setAttribute("aria-pressed", tem); b.textContent = tem ? ligado : desligado; };
      b.addEventListener("click", () => {
        const m = ler(chave, {});
        if (m[id] !== undefined) delete m[id]; else m[id] = art.dataset.titulo;
        gravar(chave, m); pintar(); menuPessoal();
      });
      pintar();
    };
    botao("#favoritar", "favoritos", "Salvo nos favoritos", "Salvar nos favoritos");
    botao("#lido", "lidos", "Lido", "Marcar como lido");

    const nota = $("#nota", art);
    if (nota) {
      nota.value = ler("notas", {})[id] || "";
      nota.addEventListener("input", () => { const n = ler("notas", {}); if (nota.value) n[id] = nota.value; else delete n[id]; gravar("notas", n); });
      $("#copiar-notas", art).addEventListener("click", () => {
        const texto = Object.entries(ler("notas", {})).map(([p, t]) => `${p}\n${t}`).join("\n\n");
        const aviso = $("#aviso-copia", art);
        if (!texto) { aviso.textContent = " Ainda não há anotações."; return; }
        navigator.clipboard.writeText(texto).then(() => (aviso.textContent = " Anotações copiadas."), () => (aviso.textContent = " O navegador bloqueou a cópia. Selecione o texto e copie."));
      });
    }

    $$("table.ordenavel", art).forEach((tab) => {
      const corpo = tab.tBodies[0];
      if (!corpo || !tab.tHead) return;
      $$("th", tab).forEach((th, i) => {
        th.tabIndex = 0;
        const ordenar = () => {
          const asc = th.getAttribute("aria-sort") !== "ascending";
          $$("th", tab).forEach((o) => o.removeAttribute("aria-sort"));
          th.setAttribute("aria-sort", asc ? "ascending" : "descending");
          const val = (tr) => { const t = tr.cells[i].textContent.trim(); const n = parseFloat(t.replace(/^R\$\s*/, "").replace(/\./g, "").replace(",", ".")); return isNaN(n) ? t : n; };
          [...corpo.rows].sort((a, b) => { const x = val(a), y = val(b); const r = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "pt-BR"); return asc ? r : -r; }).forEach((tr) => corpo.appendChild(tr));
        };
        th.addEventListener("click", ordenar);
        th.addEventListener("keydown", (e) => { if (e.key === "Enter") ordenar(); });
      });
      if (corpo.rows.length > 8 && !tab.closest("details")) {
        const f = document.createElement("input");
        f.type = "search"; f.className = "filtro"; f.placeholder = "Filtrar linhas"; f.setAttribute("aria-label", "Filtrar linhas da tabela");
        tab.parentElement.before(f);
        f.addEventListener("input", () => [...corpo.rows].forEach((tr) => (tr.hidden = !semAcento(tr.textContent).includes(semAcento(f.value)))));
      }
    });

    const hoje = new Date().toISOString().slice(0, 10);
    $$("td[data-revisar]", art).forEach((td) => { if (td.dataset.revisar < hoje) { td.dataset.vencido = "1"; td.textContent += " (vencido)"; } });

    if (window.Calculadoras) window.Calculadoras.iniciar(art);
    $$(".mapa", art).forEach(iniciarMapa);
  }

  function menuPessoal() {
    const fav = Object.entries(ler("favoritos", {})), lidos = ler("lidos", {});
    $("#meus-favoritos").innerHTML = fav.length
      ? `<p class="menu-parte">Favoritos</p><ul>${fav.map(([u, t]) => `<li><a href="${raiz()}${esc(u)}">${esc(t)}</a></li>`).join("")}</ul>`
      : "";
    $$("#menu a[data-u]").forEach((a) => a.classList.toggle("lido-marca", lidos[a.dataset.u] !== undefined));
  }

  // Dentro de uma moldura (prévia publicada), troca o miolo sem recarregar a janela.
  if (window.self !== window.top) {
    let base = new URL(raiz() || "./", location.href);
    const abrir = async (destino, gravarHash) => {
      const [caminho, ancora] = destino.split("#");
      try {
        const resp = await fetch(new URL(caminho, base));
        if (!resp.ok) throw new Error(resp.status);
        const doc = new DOMParser().parseFromString(await resp.text(), "text/html");
        $("#conteudo").innerHTML = doc.querySelector("#conteudo").innerHTML;
        $("#menu").innerHTML = doc.querySelector("#menu").innerHTML;
        document.title = doc.title;
        document.body.dataset.pagina = doc.body.dataset.pagina;
        document.body.dataset.raiz = doc.body.dataset.raiz;
        // links relativos do novo miolo passam a partir da pasta da página carregada
        let tag = $("base") || document.head.appendChild(document.createElement("base"));
        tag.href = new URL(caminho, base).href;
        iniciarPagina(); menuPessoal(); fecharMenu();
        const alvo = ancora && document.getElementById(ancora);
        if (alvo) { revelar(alvo); alvo.scrollIntoView(); } else scrollTo(0, 0);
        if (gravarHash) history.replaceState(null, "", location.pathname + location.search + "#" + caminho.replace(/\.html$/, "").replace(/\//g, "--"));
      } catch (e) {
        location.href = new URL(destino, base).href;
      }
    };
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a) return;
      const href = a.getAttribute("href");
      if (href.startsWith("#")) { e.preventDefault(); const el = document.getElementById(href.slice(1)); if (el) { revelar(el); el.scrollIntoView(); } return; }
      const url = new URL(href, document.baseURI);
      if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname) || !url.pathname.endsWith(".html")) return;
      e.preventDefault();
      if (dlg.open) dlg.close();
      abrir(url.pathname.slice(base.pathname.length) + url.hash, true);
    });
    const inicial = location.hash.slice(1);
    if (/^[a-z0-9-]+$/i.test(inicial) && inicial.includes("--")) abrir(inicial.replace(/--/g, "/") + ".html", false);
  }

  iniciarPagina();
  menuPessoal();
})();
