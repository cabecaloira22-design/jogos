// Contas do manual. As funções puras são testadas em scripts/testar.mjs.
(function (global) {
  const KG_SACA = 60, KG_ARROBA = 15, KG_BU_SOJA = 27.2155, KG_BU_MILHO = 25.4012, KG_UA = 450;

  const custo = ({ area, prod, preco, coe, cot, ct }) => {
    const receita = prod * preco;
    const nivel = (c) => ({ margem: receita - c, margemTotal: (receita - c) * area, prodEq: c / preco, precoEq: c / prod });
    return { receita, coe: nivel(coe), cot: nivel(cot), ct: nivel(ct) };
  };
  const precoGrao = (kgBu) => ({ chicago, premio, cambio, frete, outros }) => {
    const buPorSaca = KG_SACA / kgBu;
    const porto = (chicago + premio) * buPorSaca * cambio;
    const freteSaca = (frete * KG_SACA) / 1000;
    return { buPorSaca, porto, freteSaca, fazenda: porto - freteSaca - outros };
  };
  const precoSoja = precoGrao(KG_BU_SOJA), precoMilho = precoGrao(KG_BU_MILHO);
  const hedge = ({ producao, quebra, protegido, futuro, base, custo, putK, putP, callK, callP }) => {
    const colhido = producao * (1 - quebra / 100);
    return [-20, -10, 0, 10, 20].map((pct) => {
      const F = futuro * (1 + pct / 100);
      const fisico = colhido * (F + base);
      const put = Math.max(0, putK - F) - putP;
      return {
        pct, F,
        sem: fisico - custo,
        futuro: fisico + (futuro - F) * protegido - custo,
        put: fisico + put * protegido - custo,
        fence: fisico + (put + callP - Math.max(0, F - callK)) * protegido - custo,
        caixa: Math.max(0, F - futuro) * protegido,
      };
    });
  };
  const boi = ({ pesoVivo, rend, preco, dias, juro, funrural, pesoEntrada, rendEntrada, custoArroba, compra }) => {
    const carcaca = (pesoVivo * rend) / 100;
    const arrobas = carcaca / KG_ARROBA;
    const bruto = arrobas * preco;
    const retido = (bruto * funrural) / 100;
    const liquido = bruto - retido;
    const hoje = liquido / Math.pow(1 + juro / 100, dias / 30);
    const arrobasEntrada = (pesoEntrada * rendEntrada) / 100 / KG_ARROBA;
    const produzidas = arrobas - arrobasEntrada;
    return { carcaca, arrobas, bruto, retido, liquido, hoje, custoPrazo: liquido - hoje, porPonto: ((pesoVivo * 0.01) / KG_ARROBA) * preco, porKgVivo: bruto / pesoVivo, produzidas, custoProducao: produzidas * custoArroba, resultado: hoje - compra - produzidas * custoArroba };
  };
  const classificacao = ({ peso, umidade, impureza, avariados, esverdeados, quebrados, limU, limI, limA, limE, limQ, fator, preco }) => {
    const excesso = (v, l) => Math.max(0, v - l);
    const descImp = (peso * excesso(impureza, limI)) / 100;
    const semImp = peso - descImp;
    const fisica = umidade > limU ? (semImp * (umidade - limU)) / (100 - limU) : 0;
    const tabela = (semImp * excesso(umidade, limU) * fator) / 100;
    const base = (du) => {
      const d = semImp - du;
      const def = (d * (excesso(avariados, limA) + excesso(esverdeados, limE) + excesso(quebrados, limQ))) / 100;
      return { defeitos: def, liquido: d - def };
    };
    const f = base(fisica), t = base(tabela);
    return { descImp, umidFisica: fisica, umidTabela: tabela, fisico: f, contrato: t, difKg: f.liquido - t.liquido, difSacas: (f.liquido - t.liquido) / KG_SACA, difReais: ((f.liquido - t.liquido) / KG_SACA) * preco };
  };
  const lotacao = ({ forragem, eficiencia, consumo, peso, cabecas }) => {
    const aproveitada = (forragem * eficiencia) / 100;
    const porUA = (KG_UA * consumo / 100) * 365;
    const uaHa = aproveitada / porUA;
    const cabHa = (uaHa * KG_UA) / peso;
    return { aproveitada, porUA, uaHa, cabHa, area: cabecas / cabHa };
  };
  const barter = ({ avista, prazo, dias, precoSaca, precoEntrega, juroAlt }) => {
    const razao = prazo / avista;
    const sacas = prazo / precoSaca;
    const pagoEntrega = sacas * precoEntrega;
    const alt = avista * Math.pow(1 + juroAlt / 100, dias / 365);
    return {
      periodo: razao - 1, am: Math.pow(razao, 30 / dias) - 1, aa: Math.pow(razao, 365 / dias) - 1,
      sacas, sacasAvista: avista / precoSaca, pagoEntrega,
      periodoReal: pagoEntrega / avista - 1, aaReal: Math.pow(pagoEntrega / avista, 365 / dias) - 1,
      alt, difAlt: prazo - alt, precoEq: alt / sacas,
    };
  };
  const efetiva = ({ valor, taxa, meses, tarifas, seguro, iof }) => {
    const liquido = valor * (1 - (tarifas + seguro + iof) / 100);
    const pago = valor * Math.pow(1 + taxa / 100, meses / 12);
    return { liquido, pago, descontos: valor - liquido, custo: pago - liquido, juros: pago - valor, efetiva: Math.pow(pago / liquido, 12 / meses) - 1 };
  };
  const financiamento = (v) => {
    const r = efetiva(v);
    const area = v.area, prod = v.prod;
    return Object.assign(r, { nominal: v.taxa / 100, extra: r.efetiva - v.taxa / 100, custoHa: r.custo / area, custoSaca: r.custo / (area * prod), prazos: [6, 12, 24, 36].map((m) => ({ meses: m, efetiva: efetiva(Object.assign({}, v, { meses: m })).efetiva })) });
  };
  const IRPJ = (base) => 0.15 * base + 0.10 * Math.max(0, base - 240000);
  const tributoPJ = ({ receita, despesas, irpf, fpf, fpj, pis, presIR, presCS, div }) => {
    const lucro = Math.max(0, receita - despesas);
    const pfReal = { ir: (lucro * irpf) / 100, fun: (receita * fpf) / 100 };
    const pf20 = { ir: (receita * 0.2 * irpf) / 100, fun: (receita * fpf) / 100 };
    const pjPres = { irpj: IRPJ((receita * presIR) / 100), csll: 0.09 * ((receita * presCS) / 100), pis: (receita * pis) / 100, fun: (receita * fpj) / 100 };
    const pjReal = { irpj: IRPJ(lucro), csll: 0.09 * lucro, pis: (receita * pis) / 100, fun: (receita * fpj) / 100 };
    const soma = (o) => Object.values(o).reduce((a, b) => a + b, 0);
    const itens = [["pfReal", pfReal], ["pf20", pf20], ["pjPres", pjPres], ["pjReal", pjReal]];
    const out = { lucro, divIR: div > 50000 ? 0.1 * div * 12 : 0 };
    itens.forEach(([k, o]) => { o.total = soma(o); o.pct = receita > 0 ? o.total / receita : NaN; out[k] = o; });
    return out;
  };
  const cbs2027 = ({ vendas, compras, ref, ibs, redV, redC, cpCbs, cpIbs }) => {
    const cbs = ref - 0.1;
    const aV = ((cbs + ibs) * (1 - redV / 100)) / 100, aC = ((cbs + ibs) * (1 - redC / 100)) / 100;
    const debito = vendas * aV, credito = compras * aC, saldo = debito - credito;
    const cp = (vendas * (cpCbs + cpIbs)) / 100;
    const dif = debito - cp, embutido = credito;
    return { cbs, aV, aC, cbsV: (cbs * (1 - redV / 100)) / 100, ibsV: (ibs * (1 - redV / 100)) / 100, debito, credito, saldo, cp, dif, embutido, fora: embutido + dif };
  };
  const vpFluxo = (fl, r) => fl.reduce((s, c, t) => s + c / Math.pow(1 + r, t), 0);
  const tirFluxo = (fl) => {
    let a = -0.99, b = 10, fa = vpFluxo(fl, a);
    if (!(fa * vpFluxo(fl, b) < 0)) return NaN;
    for (let i = 0; i < 200; i++) { const m = (a + b) / 2, fm = vpFluxo(fl, m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } }
    return (a + b) / 2;
  };
  const comprarArrendar = ({ preco, arrend, saca, custoCompra, manut, cresc, valoriz, taxa, anos, ir, corretagem }) => {
    const N = Math.max(1, Math.round(anos)), c = custoCompra / 100, g = cresc / 100, r = taxa / 100;
    const um = (P, A, vz, rr) => {
      const fl = [-P * (1 + c)];
      for (let t = 1; t <= N; t++) fl.push((A * saca - manut) * Math.pow(1 + g, t - 1));
      const venda = P * Math.pow(1 + vz, N) * (1 - corretagem / 100);
      const imposto = (ir / 100) * Math.max(0, venda - P * (1 + c));
      fl[N] += venda - imposto;
      return { fl, venda, imposto, vpl: vpFluxo(fl, rr) };
    };
    const base = um(preco, arrend, valoriz / 100, r);
    const bis = (f, lo, hi) => { if (f(lo) > 0) return -Infinity; if (f(hi) < 0) return NaN; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(m) >= 0) hi = m; else lo = m; } return hi; };
    const valorizEq = bis((x) => um(preco, arrend, x, r).vpl, -0.5, 1);
    const precoMax = (() => { let lo = 1, hi = preco * 10 + 1e6; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (um(m, arrend, valoriz / 100, r).vpl > 0) lo = m; else hi = m; } return lo; })();
    const v0 = um(preco, 0, valoriz / 100, r).vpl, v1 = um(preco, 1, valoriz / 100, r).vpl;
    const grade = [0, 3, 6, 9, 12].map((vz) => ({ vz, vpl: [-6, -3, 0, 3].map((d) => um(preco, arrend, vz / 100, (taxa + d) / 100).vpl) }));
    return {
      N, fl: base.fl, vpl: base.vpl, tir: tirFluxo(base.fl), venda: base.venda, imposto: base.imposto,
      rendaBruta: (arrend * saca) / preco, rendaLiq: (arrend * saca - manut) / (preco * (1 + c)), anosRenda: preco / (arrend * saca),
      valorizEq, precoMax, precoMaxSc: precoMax / saca, arrendEq: -v0 / (v1 - v0), grade, taxas: [-6, -3, 0, 3].map((d) => taxa + d),
    };
  };
  const investimento = ({ invest, entrada, cresc, anos, residual, taxa }) => {
    const N = Math.max(1, Math.round(anos)), r = taxa / 100, g = cresc / 100;
    const mk = (e, rr) => { const fl = [-invest]; for (let t = 1; t <= N; t++) fl.push(e * Math.pow(1 + g, t - 1)); fl[N] += residual; return { fl, vpl: vpFluxo(fl, rr) }; };
    const base = mk(entrada, r);
    const volta = (descontado) => { let cum = 0; for (let t = 0; t <= N; t++) { const x = descontado ? base.fl[t] / Math.pow(1 + r, t) : base.fl[t], prev = cum; cum += x; if (t > 0 && cum >= 0) return t - 1 + -prev / x; } return NaN; };
    const frc = r === 0 ? 1 / N : (r * Math.pow(1 + r, N)) / (Math.pow(1 + r, N) - 1);
    const grade = [-20, -10, 0, 10].map((p) => ({ p, vpl: [-4, -2, 0, 2].map((d) => mk(entrada * (1 + p / 100), (taxa + d) / 100).vpl) }));
    return { N, fl: base.fl, vpl: base.vpl, tir: tirFluxo(base.fl), payback: volta(false), paybackD: volta(true), vaue: base.vpl * frc, bc: (base.vpl + invest) / invest, grade, taxas: [-4, -2, 0, 2].map((d) => taxa + d) };
  };
  const confinamento = ({ cabecas, pesoEntrada, rendEntrada, magro, dias, arrobas, dieta, operacional, preco, funrural, juro, perdas }) => {
    const arrEntrada = (pesoEntrada * rendEntrada) / 100 / KG_ARROBA, arrFinal = arrEntrada + arrobas;
    const um = (pv, dv) => {
      const alim = dv * dias, custeio = alim + operacional * dias;
      const receita = arrFinal * pv, retido = (receita * funrural) / 100, perda = ((receita - retido) * perdas) / 100;
      const juros = (magro + custeio / 2) * (juro / 100) * (dias / 30);
      return { alim, custeio, receita, retido, perda, juros, resultado: receita - retido - perda - magro - custeio - juros };
    };
    const r = um(preco, dieta);
    const custoArroba = r.custeio / arrobas, magroArroba = magro / arrEntrada;
    const precoEq = (magro + r.custeio + r.juros) / (arrFinal * (1 - funrural / 100) * (1 - perdas / 100));
    const grade = [-10, -5, 0, 5].map((p) => ({ p, res: [-15, 0, 15].map((d) => um(preco * (1 + p / 100), dieta * (1 + d / 100)).resultado) }));
    return Object.assign(r, { arrEntrada, arrFinal, custoArroba, magroArroba, lucroProduzida: (preco - custoArroba) * arrobas, ganhoEntrada: (preco - magroArroba) * arrEntrada, precoEq, gmdCarcaca: (arrobas * KG_ARROBA) / dias, capital: (magro + r.custeio) * cabecas, resultadoLote: r.resultado * cabecas, grade });
  };
  const leite = ({ preco, vacas, litros, conc, kgConc, volumoso, recria, outros, maoObra, deprec, capital, taxa, extras, milho }) => {
    const um = (p, l) => {
      const litrosDia = vacas * l, litrosMes = litrosDia * 30.4, receita = litrosMes * p;
      const alimVaca = conc * kgConc + volumoso, alimMes = alimVaca * vacas * 30.4 + recria;
      const coe = alimMes + outros * litrosMes + maoObra, cot = coe + deprec, ct = cot + (capital * taxa) / 100 / 12;
      const total = receita + extras;
      return { litrosDia, litrosMes, receita, alimVaca, alimMes, coe, cot, ct, bruta: total - coe, liquida: total - cot, lucro: total - ct };
    };
    const r = um(preco, litros);
    const eq = (c) => (c - extras) / r.litrosMes;
    const grade = [-10, -5, 0, 5, 10].map((p) => ({ p, res: [-15, 0, 15].map((d) => um(preco * (1 + p / 100), litros * (1 + d / 100)).liquida * 12) }));
    return Object.assign(r, { rmcaVaca: preco * litros - r.alimVaca, rmcaMes: r.receita - r.alimMes, pesoAlim: r.alimMes / r.receita, eqCoe: eq(r.coe), eqCot: eq(r.cot), eqCt: eq(r.ct), litrosSaca: milho / preco, grade });
  };
  const calagem = ({ ca, mg, k, hal, v2, prnt, area, preco, frete, prntB, precoB }) => {
    const sb = ca + mg + k, ctc = sb + hal, v1 = (sb / ctc) * 100;
    const nc100 = Math.max(0, ((v2 - v1) * ctc) / 100);
    const dose = (pr) => (nc100 * 100) / pr;
    const op = (pr, pc) => { const posto = pc + frete, nc = dose(pr), total = nc * area; return { nc, total, custo: total * posto, custoHa: nc * posto, porEfetivo: (posto * 100) / pr }; };
    return { sb, ctc, v1, camg: ca + mg, nc100, a: op(prnt, preco), b: op(prntB, precoB) };
  };
  const atividades = (v) => ["a", "b", "c"].map((x) => {
    const capital = v[x + "Capital"], meses = v[x + "Meses"], receita = v[x + "Receita"], custo = v[x + "Custo"], horas = v[x + "Horas"], queda = v[x + "Queda"];
    const margem = receita - custo, stress = receita * (1 - queda / 100) - custo;
    return { margem, retorno: margem / capital, payback: margem > 0 ? capital / margem : NaN, porHora: horas > 0 ? margem / (horas * 52) : NaN, stress, folego: (custo * meses) / 12, quedaEq: receita > 0 ? margem / receita : NaN };
  });
  const MASSA = { "quilograma": 1, "tonelada": 1000, "saca de 60 kg": 60, "arroba (15 kg)": 15, "bushel de soja": KG_BU_SOJA, "bushel de milho": 25.4012, "tonelada curta (EUA)": 907.185, "libra": 0.453592, "caixa de laranja (40,8 kg)": 40.8 };
  const AREA = { "hectare": 10000, "metro quadrado": 1, "acre": 4046.856, "alqueire paulista": 24200, "alqueire mineiro ou goiano": 48400, "alqueire do norte": 27225, "alqueire baiano": 96800 };
  const converter = (v, de, para, tab) => (v * tab[de]) / tab[para];

  const api = { custo, precoSoja, precoMilho, hedge, boi, classificacao, lotacao, barter, financiamento, tributoPJ, cbs2027, comprarArrendar, investimento, confinamento, leite, calagem, atividades, converter, MASSA, AREA };
  if (typeof module !== "undefined") { module.exports = api; return; }

  const n = (v, d = 2) => (isFinite(v) ? v.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d }) : "sem resultado");
  const rs = (v, d = 2) => (isFinite(v) ? (v < 0 ? "−R$ " : "R$ ") + n(Math.abs(v), d) : "sem resultado");
  const linha = (a, b) => `<div class="ficha-num"><span>${a}</span><b>${b}</b></div>`;

  const TELAS = {
    custo(v) {
      const r = custo(v);
      let h = linha("Receita por hectare", rs(r.receita));
      for (const [k, nome] of [["coe", "COE (saída de caixa)"], ["cot", "COT (com depreciação e dono)"], ["ct", "CT (com capital e terra)"]]) {
        h += `<h3>${nome}</h3>` + linha("Margem por hectare", rs(r[k].margem)) + linha("Margem na área toda", rs(r[k].margemTotal, 0)) + linha("Produtividade de equilíbrio", n(r[k].prodEq) + " sc/ha") + linha("Preço de equilíbrio", rs(r[k].precoEq) + "/sc");
      }
      const precos = [-20, -10, 0, 10].map((p) => v.preco * (1 + p / 100)), prods = [-15, -7.5, 0, 7.5].map((p) => v.prod * (1 + p / 100));
      h += `<h3>Sensibilidade: margem sobre o CT, em R$ por hectare</h3><div class="rolagem" tabindex="0"><table><thead><tr><th>Preço \\ sc/ha</th>${prods.map((p) => `<th>${n(p, 1)}</th>`).join("")}</tr></thead><tbody>${precos.map((p) => `<tr><td>${rs(p)}</td>${prods.map((q) => `<td class="num">${n(p * q - v.ct, 0)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      return h;
    },
    "preco-soja"(v) {
      const r = precoSoja(v);
      return linha("Bushels em uma saca", n(r.buPorSaca, 4)) + linha("Valor no porto, antes de custos", rs(r.porto) + "/sc") + linha("Frete", rs(r.freteSaca) + "/sc") + linha("Preço calculado na origem", rs(r.fazenda) + "/sc") + linha("Cada R$ 0,10 no dólar muda", rs((v.chicago + v.premio) * r.buPorSaca * 0.1) + "/sc") + linha("Cada US$ 0,10 em Chicago muda", rs(0.1 * r.buPorSaca * v.cambio) + "/sc");
    },
    "preco-milho"(v) {
      const r = precoMilho(v);
      return linha("Bushels em uma saca", n(r.buPorSaca, 4)) + linha("Valor no porto, antes de custos", rs(r.porto) + "/sc") + linha("Frete", rs(r.freteSaca) + "/sc") + linha("Preço calculado na origem", rs(r.fazenda) + "/sc") + linha("Cada R$ 0,10 no dólar muda", rs((v.chicago + v.premio) * r.buPorSaca * 0.1) + "/sc") + linha("Cada US$ 0,10 em Chicago muda", rs(0.1 * r.buPorSaca * v.cambio) + "/sc");
    },
    hedge(v) {
      const r = hedge(v);
      const tab = `<div class="rolagem" tabindex="0"><table><thead><tr><th>Preço no vencimento</th><th>Sem proteção</th><th>Futuro</th><th>Opção de venda</th><th>Fence</th></tr></thead><tbody>${r.map((c) => `<tr><td>${c.pct > 0 ? "+" : ""}${c.pct}% (${rs(c.F)})</td><td class="num">${n(c.sem, 0)}</td><td class="num">${n(c.futuro, 0)}</td><td class="num">${n(c.put, 0)}</td><td class="num">${n(c.fence, 0)}</td></tr>`).join("")}</tbody></table></div>`;
      const pior = (k) => Math.min(...r.map((c) => c[k]));
      let h = "<h3>Resultado em reais (receita menos custo)</h3>" + tab;
      h += linha("Pior caso sem proteção", rs(pior("sem"), 0)) + linha("Pior caso com futuro", rs(pior("futuro"), 0)) + linha("Pior caso com opção de venda", rs(pior("put"), 0)) + linha("Pior caso com fence", rs(pior("fence"), 0));
      h += linha("Caixa para ajustes do futuro se o preço subir 20%", rs(r[4].caixa, 0));
      h += linha("Parte protegida da colheita", n((v.protegido / (v.producao * (1 - v.quebra / 100))) * 100, 0) + "%");
      if (v.protegido > v.producao * (1 - v.quebra / 100)) h += "<p><strong>Atenção: o volume travado é maior que a colheita. O excedente é especulação.</strong></p>";
      return h;
    },
    boi(v) {
      const r = boi(v);
      return linha("Carcaça", n(r.carcaca, 1) + " kg = " + n(r.arrobas) + " @") + linha("Valor bruto", rs(r.bruto)) + linha("Funrural retido", rs(r.retido)) + linha("A receber", rs(r.liquido)) + linha("Quanto isso vale hoje", rs(r.hoje)) + linha("Custo de esperar o prazo", rs(r.custoPrazo)) + linha("Equivale por kg de peso vivo", rs(r.porKgVivo)) + linha("Cada ponto de rendimento vale", rs(r.porPonto) + "/cabeça") + linha("Arrobas produzidas", n(r.produzidas) + " @") + linha("Custo das arrobas produzidas", rs(r.custoProducao)) + linha("Resultado por cabeça", rs(r.resultado));
    },
    classificacao(v) {
      const r = classificacao(v);
      return linha("Desconto de impureza", n(r.descImp, 0) + " kg") + linha("Umidade: perda física de água", n(r.umidFisica, 0) + " kg") + linha("Umidade: pela tabela do comprador", n(r.umidTabela, 0) + " kg") + linha("Peso líquido pela perda física", n(r.fisico.liquido, 0) + " kg") + linha("Peso líquido pela tabela", n(r.contrato.liquido, 0) + " kg") + linha("Diferença na carga", n(r.difKg, 0) + " kg = " + n(r.difSacas) + " sc") + linha("Diferença em dinheiro", rs(r.difReais));
    },
    barter(v) {
      const r = barter(v);
      const pc = (x) => n(x * 100, 2) + "%";
      let h = "<h3>O juro que o contrato não escreve</h3>";
      h += linha("Acréscimo do preço a prazo sobre o à vista", pc(r.periodo) + " no período");
      h += linha("Taxa implícita ao mês", pc(r.am));
      h += linha("Taxa implícita ao ano", pc(r.aa));
      h += "<h3>Em sacas</h3>";
      h += linha("Sacas devidas no barter", n(r.sacas) + " sc");
      h += linha("Sacas que o mesmo pacote custaria à vista, ao preço fixado", n(r.sacasAvista) + " sc");
      h += linha("Valor das sacas ao preço de mercado na entrega", rs(r.pagoEntrega));
      h += linha("Taxa ao ano pelo preço de mercado na entrega", pc(r.aaReal));
      h += "<h3>Contra o dinheiro que o produtor teria no banco</h3>";
      h += linha("Preço à vista corrigido pelo juro alternativo até a entrega", rs(r.alt));
      h += linha("Sobrepreço do barter em reais, ao preço fixado", rs(r.difAlt));
      h += linha("Preço da saca na entrega a partir do qual o barter sai mais caro que o juro alternativo", rs(r.precoEq) + "/sc");
      return h;
    },
    financiamento(v) {
      const r = financiamento(v);
      const pc = (x) => n(x * 100, 2) + "%";
      let h = linha("Recebido na liberação (valor menos encargos cobrados na hora)", rs(r.liquido, 0));
      h += linha("Encargos descontados na liberação", rs(r.descontos, 0));
      h += linha("Pago no vencimento", rs(r.pago, 0));
      h += linha("Juros do contrato", rs(r.juros, 0));
      h += linha("Custo total (pago menos recebido)", rs(r.custo, 0));
      h += "<h3>Taxa</h3>" + linha("Taxa nominal do contrato", pc(r.nominal) + " ao ano") + linha("Taxa efetiva ao ano", pc(r.efetiva));
      h += linha("Diferença entre efetiva e nominal", n(r.extra * 100, 2) + " pontos percentuais");
      h += "<h3>Por unidade</h3>" + linha("Custo por hectare", rs(r.custoHa)) + linha("Custo por saca colhida", rs(r.custoSaca));
      h += `<h3>Os mesmos encargos em prazos diferentes</h3><div class="rolagem" tabindex="0"><table><thead><tr><th>Prazo</th><th>Taxa efetiva ao ano</th></tr></thead><tbody>${r.prazos.map((p) => `<tr><td>${p.meses} meses</td><td>${pc(p.efetiva)}</td></tr>`).join("")}</tbody></table></div>`;
      return h;
    },
    "tributo-pj"(v) {
      const r = tributoPJ(v);
      const pc = (x) => n(x * 100, 2) + "%";
      const lin = (nome, o, extra) => `<tr><td>${nome}</td><td class="num">${n(o.total, 0)}</td><td class="num">${pc(o.pct)}</td><td>${extra}</td></tr>`;
      let h = linha("Resultado da atividade (receita menos despesas)", rs(r.lucro, 0));
      h += `<h3>Imposto e Funrural por ano, regime de 2026</h3><div class="rolagem" tabindex="0"><table><thead><tr><th>Forma</th><th>Total (R$)</th><th>% da receita</th><th>Composição</th></tr></thead><tbody>`;
      h += lin("Pessoa física, resultado real", r.pfReal, `IR ${n(r.pfReal.ir, 0)} + Funrural ${n(r.pfReal.fun, 0)}`);
      h += lin("Pessoa física, 20% da receita", r.pf20, `IR ${n(r.pf20.ir, 0)} + Funrural ${n(r.pf20.fun, 0)}`);
      h += lin("Empresa, lucro presumido", r.pjPres, `IRPJ ${n(r.pjPres.irpj, 0)} + CSLL ${n(r.pjPres.csll, 0)} + PIS e Cofins ${n(r.pjPres.pis, 0)} + Funrural ${n(r.pjPres.fun, 0)}`);
      h += lin("Empresa, lucro real", r.pjReal, `IRPJ ${n(r.pjReal.irpj, 0)} + CSLL ${n(r.pjReal.csll, 0)} + PIS e Cofins ${n(r.pjReal.pis, 0)} + Funrural ${n(r.pjReal.fun, 0)}`);
      h += "</tbody></table></div>";
      h += linha("Imposto retido sobre dividendos, se a empresa pagar ao sócio o valor informado", rs(r.divIR, 0) + " por ano");
      h += "<p>A pessoa física usa a alíquota efetiva informada, que no máximo é 27,5%: o resultado é um teto, não o imposto exato da tabela. A conta não abate o Funrural das despesas, não usa prejuízo de anos anteriores nem depreciação integral e não inclui o imposto mínimo de altas rendas.</p>";
      return h;
    },
    "cbs-2027"(v) {
      const r = cbs2027(v);
      const pc = (x, d = 3) => n(x * 100, d) + "%";
      let h = "<h3>Alíquota efetiva em 2027</h3>";
      h += linha("CBS de 2027 (referência menos 0,1 ponto)", n(r.cbs, 2) + "%");
      h += linha("CBS efetiva na venda", pc(r.cbsV)) + linha("IBS efetivo na venda", pc(r.ibsV)) + linha("Soma na venda", pc(r.aV)) + linha("Soma nas compras", pc(r.aC));
      h += "<h3>Se o produtor for contribuinte</h3>";
      h += linha("CBS e IBS destacados nas vendas", rs(r.debito, 0)) + linha("Crédito sobre as compras", rs(r.credito, 0)) + linha("A recolher (negativo é crédito acumulado)", rs(r.saldo, 0));
      h += "<h3>Se o produtor não for contribuinte</h3>";
      h += linha("Recolhe à Receita e ao Comitê Gestor", rs(0, 0)) + linha("Imposto embutido nas compras, sem crédito", rs(r.embutido, 0));
      h += linha("Crédito presumido do comprador (aproximado)", rs(r.cp, 0)) + linha("Crédito que o comprador perde em relação a uma nota de contribuinte", rs(r.dif, 0));
      h += linha("Custo máximo de ficar fora, se o comprador repassar toda a diferença", rs(r.fora, 0));
      h += linha("Custo de ser contribuinte (valor a recolher)", rs(r.saldo, 0));
      h += "<p>Não entram na conta: o custo de CNPJ, contabilidade e apuração mensal, o diferimento nas compras de insumos, as máquinas com alíquota zero para quem não é contribuinte e o repasse real do comprador, que é negociado.</p>";
      return h;
    },
    "comprar-arrendar"(v) {
      const r = comprarArrendar(v);
      const pc = (x, d = 2) => (isFinite(x) ? n(x * 100, d) + "% ao ano" : "sem resultado");
      let h = "<h3>Resultado por hectare, em valores de hoje</h3>";
      h += linha("Valor presente líquido de comprar em vez de arrendar", rs(r.vpl, 0));
      h += linha(r.vpl >= 0 ? "Leitura: comprar vence arrendar e aplicar o dinheiro à taxa informada" : "Leitura: arrendar e aplicar o dinheiro à taxa informada vence comprar", r.vpl >= 0 ? "compra" : "arrendamento");
      h += linha("Taxa interna de retorno da compra, nominal", pc(r.tir));
      h += "<h3>O que a compra precisa para empatar</h3>";
      h += linha("Valorização anual da terra que zera o VPL", isFinite(r.valorizEq) ? pc(r.valorizEq) : r.valorizEq === -Infinity ? "menor que −50% ao ano" : "acima de 100% ao ano");
      h += linha("Preço máximo da terra para empatar", rs(r.precoMax, 0) + " por ha, ou " + n(r.precoMaxSc, 0) + " sacas por ha");
      h += linha("Arrendamento que empata com o preço informado", n(r.arrendEq, 1) + " sacas por ha ao ano");
      h += "<h3>A renda da terra</h3>";
      h += linha("Arrendamento ÷ preço da terra", pc(r.rendaBruta));
      h += linha("Arrendamento menos custos de posse ÷ preço com custos de compra", pc(r.rendaLiq));
      h += linha("Anos de arrendamento para pagar o preço, sem valorização nem juro", n(r.anosRenda, 1) + " anos");
      h += "<h3>Venda no fim do horizonte (ano " + r.N + ")</h3>";
      h += linha("Venda líquida da corretagem", rs(r.venda, 0)) + linha("Imposto sobre o ganho", rs(r.imposto, 0));
      h += `<h3>VPL por hectare: valorização da terra e taxa de desconto</h3><div class="rolagem" tabindex="0"><table><thead><tr><th>Valorização ao ano \\ taxa</th>${r.taxas.map((t) => `<th>${n(t, 2)}%</th>`).join("")}</tr></thead><tbody>${r.grade.map((g) => `<tr><td>${g.vz}%</td>${g.vpl.map((x) => `<td class="num">${n(x, 0)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      h += "<p>Convenções: pagamentos no fim de cada ano; o arrendamento em sacas e os custos de posse crescem à taxa informada; o imposto incide sobre a venda líquida menos o preço pago com os custos de compra; não entram financiamento da compra, imposto sobre o rendimento da aplicação alternativa, ITR além do informado, benfeitorias nem o valor de a terra servir de garantia.</p>";
      return h;
    },
    investimento(v) {
      const r = investimento(v);
      const pc = (x, d = 2) => (isFinite(x) ? n(x * 100, d) + "% ao ano" : "sem resultado");
      const anos = (x) => (isFinite(x) ? n(x, 1) + " anos" : "não se paga no horizonte");
      let h = "<h3>Indicadores</h3>";
      h += linha("Valor presente líquido (VPL)", rs(r.vpl, 0));
      h += linha("Taxa interna de retorno (TIR)", pc(r.tir));
      h += linha("Taxa mínima de atratividade informada", pc(v.taxa / 100));
      h += linha("Payback simples", anos(r.payback)) + linha("Payback descontado", anos(r.paybackD));
      h += linha("Valor anual uniforme equivalente (VAUE)", rs(r.vaue, 0) + " por ano");
      h += linha("Valor presente das entradas ÷ investimento", n(r.bc, 2));
      h += linha("Decisão pelo VPL", r.vpl > 0 ? "VPL positivo: remunera acima da taxa" : "VPL negativo: remunera abaixo da taxa");
      h += `<h3>VPL: entrada anual e taxa de desconto</h3><div class="rolagem" tabindex="0"><table><thead><tr><th>Entrada anual \\ taxa</th>${r.taxas.map((t) => `<th>${n(t, 2)}%</th>`).join("")}</tr></thead><tbody>${r.grade.map((g) => `<tr><td>${g.p > 0 ? "+" : ""}${g.p}%</td>${g.vpl.map((x) => `<td class="num">${n(x, 0)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      h += "<p>Convenções: o investimento sai no ano 0; as entradas líquidas (receita menos desembolsos) chegam no fim de cada ano; o valor residual entra no último ano. A conta não inclui imposto, financiamento nem o custo da terra, salvo se você os pôs nas entradas.</p>";
      return h;
    },
    confinamento(v) {
      const r = confinamento(v);
      let h = "<h3>Por cabeça</h3>";
      h += linha("Arrobas na entrada e na saída", n(r.arrEntrada) + " @ → " + n(r.arrFinal) + " @ de carcaça");
      h += linha("Ganho de carcaça por dia", n(r.gmdCarcaca, 3) + " kg");
      h += linha("Alimentação no período", rs(r.alim)) + linha("Custeio (alimentação mais operação)", rs(r.custeio));
      h += linha("Custo da arroba produzida", rs(r.custoArroba));
      h += linha("Lucro só das arrobas produzidas (como nos índices de mercado)", rs(r.lucroProduzida));
      h += linha("Ganho ou perda nas arrobas de entrada (ágio do boi magro)", rs(r.ganhoEntrada));
      h += linha("Boi magro, por arroba de entrada", rs(r.magroArroba));
      h += linha("Receita bruta", rs(r.receita)) + linha("Funrural", rs(r.retido)) + linha("Perdas esperadas", rs(r.perda)) + linha("Juros", rs(r.juros));
      h += linha("Resultado real por cabeça", rs(r.resultado));
      h += "<h3>O lote</h3>" + linha("Capital para comprar e tratar", rs(r.capital, 0)) + linha("Resultado do lote", rs(r.resultadoLote, 0));
      h += linha("Preço de venda que empata", rs(r.precoEq) + "/@") + linha("Folga sobre o preço informado", n(((v.preco - r.precoEq) / v.preco) * 100, 1) + "%");
      h += r.resultado > 0 ? "<p><strong>Com estes números o lote fecha no positivo.</strong> Compare o preço que empata com o contrato futuro já descontada a base: se forem próximos, sem proteção é aposta.</p>" : "<p><strong>Com estes números o lote perde dinheiro.</strong> Não feche sem mudar o preço do boi magro, a dieta, o ganho ou a venda travada.</p>";
      h += `<h3>Resultado por cabeça: preço da arroba e custo da dieta</h3><div class="rolagem" tabindex="0"><table><thead><tr><th>Preço \\ dieta</th><th>−15%</th><th>informada</th><th>+15%</th></tr></thead><tbody>${r.grade.map((g) => `<tr><td>${g.p > 0 ? "+" : ""}${g.p}%</td>${g.res.map((x) => `<td class="num">${n(x, 0)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      return h;
    },
    "margem-leite"(v) {
      const r = leite(v);
      let h = "<h3>Volume e alimentação</h3>";
      h += linha("Leite por dia e por mês", n(r.litrosDia, 0) + " L; " + n(r.litrosMes, 0) + " L");
      h += linha("Receita do leite no mês", rs(r.receita, 0));
      h += linha("Alimentação por vaca em lactação, por dia", rs(r.alimVaca));
      h += linha("Receita menos alimentação, por vaca em lactação por dia", rs(r.rmcaVaca));
      h += linha("Alimentação (rebanho todo) sobre a receita do leite", n(r.pesoAlim * 100, 1) + "%");
      h += linha("Litros para comprar uma saca de milho", n(r.litrosSaca, 1) + " L");
      h += "<h3>Margens no mês</h3>";
      h += linha("Margem bruta (receita menos COE)", rs(r.bruta, 0)) + linha("Margem líquida (menos COT)", rs(r.liquida, 0)) + linha("Lucro econômico (menos CT)", rs(r.lucro, 0));
      h += "<h3>Preço do litro que empata</h3>";
      h += linha("Para pagar o desembolso (COE)", rs(r.eqCoe, 3)) + linha("Para pagar também depreciação e família (COT)", rs(r.eqCot, 3)) + linha("Para pagar também o capital (CT)", rs(r.eqCt, 3));
      h += `<h3>Margem líquida no ano: preço do leite e litros por vaca</h3><div class="rolagem" tabindex="0"><table><thead><tr><th>Preço \\ litros por vaca</th><th>−15%</th><th>informado</th><th>+15%</th></tr></thead><tbody>${r.grade.map((g) => `<tr><td>${g.p > 0 ? "+" : ""}${g.p}%</td>${g.res.map((x) => `<td class="num">${n(x, 0)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      h += "<p>A tabela mantém o trato por vaca igual quando os litros mudam. Na fazenda, produzir mais costuma exigir mais comida.</p>";
      return h;
    },
    calagem(v) {
      const r = calagem(v);
      let h = "<h3>Leitura do laudo</h3>";
      h += linha("Soma de bases (SB)", n(r.sb) + " cmolc/dm³") + linha("CTC a pH 7", n(r.ctc) + " cmolc/dm³") + linha("Saturação por bases atual (V1)", n(r.v1, 1) + "%") + linha("Cálcio mais magnésio", n(r.camg) + " cmolc/dm³");
      if (r.nc100 === 0) return h + "<p><strong>O V% atual já atinge o alvo: por este método não há calagem a fazer.</strong> Confira alumínio, cálcio e magnésio com o agrônomo.</p>";
      const bloco = (nome, o) => `<h3>${nome}</h3>` + linha("Dose", n(o.nc) + " t/ha") + linha("Total na área", n(o.total, 1) + " t") + linha("Custo posto e sem aplicação", rs(o.custo, 0) + " (" + rs(o.custoHa, 0) + " por ha)") + linha("Preço por tonelada de PRNT efetivo", rs(o.porEfetivo, 0));
      h += linha("Dose com PRNT 100%", n(r.nc100) + " t/ha");
      h += bloco("Calcário A", r.a) + bloco("Calcário B", r.b);
      h += `<p><strong>Mais barato por efeito entregue: calcário ${r.a.porEfetivo <= r.b.porEfetivo ? "A" : "B"}.</strong> Confira também o teor de magnésio, a granulometria e o prazo de reação.</p>`;
      return h;
    },
    atividades(v) {
      const r = atividades(v);
      const linhas = [["Margem anual (receita menos desembolso)", (x) => rs(x.margem, 0)], ["Retorno sobre o capital, ao ano", (x) => n(x.retorno * 100, 1) + "%"], ["Anos para recuperar o capital", (x) => (isFinite(x.payback) ? n(x.payback, 1) : "não recupera")], ["Margem por hora de trabalho", (x) => (isFinite(x.porHora) ? rs(x.porHora) : "sem horas")], ["Caixa para atravessar até a primeira receita", (x) => rs(x.folego, 0)], ["Margem com a queda de receita informada", (x) => rs(x.stress, 0)], ["Queda de receita que zera a margem", (x) => n(x.quedaEq * 100, 1) + "%"]];
      return `<div class="rolagem" tabindex="0"><table><thead><tr><th>Medida</th><th>A</th><th>B</th><th>C</th></tr></thead><tbody>${linhas.map(([t, f]) => `<tr><td>${t}</td>${r.map((x) => `<td class="num">${f(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p>A margem não desconta imposto, depreciação nem o que o dinheiro renderia aplicado. Uma atividade com retorno menor que a aplicação só se justifica por outro motivo, que você deve saber dizer.</p>`;
    },
    lotacao(v) {
      const r = lotacao(v);
      return linha("Forragem aproveitada", n(r.aproveitada, 0) + " kg de matéria seca/ha/ano") + linha("Consumo de uma UA no ano", n(r.porUA, 0) + " kg") + linha("Lotação média no ano", n(r.uaHa) + " UA/ha") + linha("Cabeças por hectare", n(r.cabHa)) + linha("Área para o seu lote", n(r.area, 1) + " ha");
    },
  };

  function conversor(el) {
    for (const [pref, tab] of [["m", MASSA], ["a", AREA]]) {
      const q = el.querySelector(`#${pref}-v`), de = el.querySelector(`#${pref}-de`), para = el.querySelector(`#${pref}-para`), out = el.querySelector(`#${pref}-s`);
      const calc = () => (out.innerHTML = linha(`${q.value || 0} ${de.value}`, n(converter(parseFloat(q.value), de.value, para.value, tab), 4) + " " + para.value));
      [q, de, para].forEach((c) => c.addEventListener("input", calc));
      calc();
    }
  }

  function comparador(el) {
    const dados = JSON.parse(el.dataset.ufs);
    const por = Object.fromEntries(dados.map((d) => [d.uf, d]));
    const a = el.querySelector("#cmp-a"), b = el.querySelector("#cmp-b"), out = el.querySelector(".saida");
    const bi = (x) => "R$ " + n(x / 1e6, 2) + " bi";
    const linhas = [
      ["Região do país", (d) => d.regiao],
      ["Valor das lavouras em 2025", (d) => bi(d.lav)],
      ["Valor da soja em 2025", (d) => bi(d.soja)],
      ["Soja no valor das lavouras", (d) => n((d.soja / d.lav) * 100, 1) + "%"],
      ["Rebanho bovino em 2025", (d) => n(d.boi / 1e6, 2) + " milhões de cabeças"],
      ["Mediana de terra nua do Incra", (d) => (d.incra == null ? "dado não localizado" : "R$ " + n(d.incra, 0) + " por ha")],
      ["Maior cultura em valor", (d) => d.top[0].nome + ", " + n((d.top[0].v / d.lav) * 100, 1) + "% do valor"],
      ["Segunda cultura", (d) => (d.top[1] ? d.top[1].nome + ", " + n((d.top[1].v / d.lav) * 100, 1) + "%" : "")],
      ["Terceira cultura", (d) => (d.top[2] ? d.top[2].nome + ", " + n((d.top[2].v / d.lav) * 100, 1) + "%" : "")],
    ];
    const calc = () => {
      const x = por[a.value], y = por[b.value];
      let h = "<table><thead><tr><th>Medida</th><th>" + x.nome + "</th><th>" + y.nome + "</th></tr></thead><tbody>";
      linhas.forEach(([t, f]) => { h += "<tr><td>" + t + "</td><td>" + f(x) + "</td><td>" + f(y) + "</td></tr>"; });
      h += "<tr><td>Lavouras: razão A/B</td><td colspan=\"2\">" + n(x.lav / y.lav, 2) + " vez(es)</td></tr>";
      out.innerHTML = h + "</tbody></table>";
    };
    [a, b].forEach((c) => c.addEventListener("input", calc));
    calc();
  }

  global.Calculadoras = Object.assign(api, {
    iniciar(art) {
      art.querySelectorAll(".calc").forEach((el) => {
        if (el.dataset.calc === "conversor") return conversor(el);
        if (el.dataset.calc === "comparador") return comparador(el);
        const out = el.querySelector(".saida");
        const calc = () => {
          const v = {};
          let falta = false;
          el.querySelectorAll("input").forEach((i) => { v[i.name] = parseFloat(i.value); if (isNaN(v[i.name])) falta = true; });
          out.innerHTML = falta ? "<p>Preencha todos os campos para calcular.</p>" : TELAS[el.dataset.calc](v);
        };
        el.addEventListener("input", calc);
        el.querySelector("form").addEventListener("submit", (e) => e.preventDefault());
        calc();
      });
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
