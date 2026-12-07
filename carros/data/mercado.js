DB.groups=[
{n:'Toyota Motor Corporation',sede:'Japão',dono:'Capital aberto; família Toyoda e grupo Toyota',nota:'Maior fabricante do mundo em volume. Também tem participações na Subaru (cerca de 20%), Mazda (5%) e Suzuki (cerca de 5%).',marcas:['Toyota','Lexus','Daihatsu','Hino']},
{n:'Grupo Volkswagen',sede:'Alemanha',dono:'Famílias Porsche e Piëch, estado da Baixa Saxônia e Catar',nota:'Segundo maior grupo do mundo, com marcas de populares a hipercarros e caminhões.',marcas:['Volkswagen','Audi','Porsche','Lamborghini','Bentley','Škoda','Seat','Cupra','Scania','MAN']},
{n:'Hyundai Motor Group',sede:'Coreia do Sul',dono:'Família Chung',nota:'Terceiro maior grupo automotivo do mundo. Dono da Boston Dynamics.',marcas:['Hyundai','Kia','Genesis']},
{n:'Stellantis',sede:'Holanda (Amsterdã)',dono:'Exor (Agnelli), família Peugeot e estado francês',nota:'Fusão de FCA e PSA em 2021. Tem cerca de 21% da Leapmotor e distribui a marca fora da China.',marcas:['Fiat','Jeep','Ram','Peugeot','Citroën','Maserati','Alfa Romeo','Lancia','Opel','DS','Dodge','Chrysler','Abarth','Leapmotor']},
{n:'BMW Group',sede:'Alemanha',dono:'Família Quandt (cerca de 47%)',nota:'Três marcas premium, todas com produção na Europa, EUA e China.',marcas:['BMW','Mini','Rolls-Royce']},
{n:'Mercedes-Benz Group',sede:'Alemanha',dono:'Capital aberto; Geely e BAIC têm cerca de 10% cada',nota:'Caminhões ficaram com a Daimler Truck desde 2021. Tem 50% da smart com a Geely.',marcas:['Mercedes-Benz','Mercedes-AMG','Mercedes-Maybach','smart']},
{n:'Geely Holding',sede:'China (Hangzhou)',dono:'Li Shufu',nota:'Comprou a Volvo em 2010. Tem cerca de 17% da Aston Martin, 34% da Renault Korea e sociedade com a Renault no Brasil.',marcas:['Geely (inclui Zeekr e Lynk & Co)','Volvo','Polestar','Lotus','smart','Proton','LEVC']},
{n:'BYD Company',sede:'China (Shenzhen)',dono:'Wang Chuanfu e investidores',nota:'Maior fabricante de eletrificados do mundo, faz baterias, chips e motores.',marcas:['BYD','Denza','Yangwang','Fangchengbao']},
{n:'Chery Holding',sede:'China (Wuhu)',dono:'Governo de Wuhu',nota:'Maior exportadora chinesa. No Brasil, sócia da Caoa na Caoa Chery.',marcas:['Chery (Caoa Chery, Omoda, Jaecoo, Exeed)','Jetour','iCaur','Luxeed']},
{n:'Great Wall Motor',sede:'China (Baoding)',dono:'Wei Jianjun',nota:'Fábrica em Iracemápolis (SP), segunda planta prevista no Espírito Santo.',marcas:['GWM (Haval, Tank, Ora, Poer)','Wey']},
{n:'SAIC Motor',sede:'China (Xangai)',dono:'Estado chinês',nota:'Maior grupo estatal; sócia de VW e GM na China.',marcas:['MG','Roewe','IM','Maxus','Wuling (com GM)','Baojun']},
{n:'Renault Group',sede:'França',dono:'Estado francês (cerca de 15%) e capital aberto',nota:'Participação cruzada com a Nissan reduzida em 2023 e 2025.',marcas:['Renault','Dacia','Alpine']},
{n:'Aliança Nissan e Mitsubishi',sede:'Japão',dono:'Capital aberto',nota:'A Nissan tem 34% da Mitsubishi Motors.',marcas:['Nissan','Infiniti','Mitsubishi']},
{n:'General Motors',sede:'EUA (Detroit)',dono:'Capital aberto',nota:'Faz Chevrolet no Brasil desde 1925.',marcas:['Chevrolet','GMC','Cadillac','Buick']},
{n:'Ford Motor Company',sede:'EUA (Dearborn)',dono:'Capital aberto; família Ford controla votos',nota:'Fechou fábricas no Brasil em 2021, hoje só importa.',marcas:['Ford','Lincoln']},
{n:'JLR (Tata Motors)',sede:'Reino Unido / Índia',dono:'Tata Group',nota:'Comprou Jaguar e Land Rover da Ford em 2008.',marcas:['Land Rover','Jaguar','Range Rover','Defender']},
{n:'Changan Automobile',sede:'China (Chongqing)',dono:'Estado chinês',nota:'No Brasil em parceria com a Caoa, produzindo em Anápolis.',marcas:['Changan (inclui Deepal e Avatr)','Kaicene']},
{n:'GAC Group',sede:'China (Guangzhou)',dono:'Governo de Guangzhou',nota:'Sócia de Toyota e Honda na China.',marcas:['GAC (Aion, Hyptec, Trumpchi)']},
{n:'BAIC Group',sede:'China (Pequim)',dono:'Governo de Pequim',nota:'Uma das maiores acionistas da Mercedes-Benz Group.',marcas:['BAIC (Beijing, Arcfox)','Stelato']},
{n:'Independentes de luxo',sede:'Vários',dono:'Diversos',nota:'Ferrari (Exor, família Agnelli, cerca de 24%); McLaren (CYVN, Abu Dhabi); Aston Martin (consórcio Lawrence Stroll e Geely).',marcas:['Ferrari','McLaren','Aston Martin']},
{n:'Suzuki Motor',sede:'Japão (Hamamatsu)',dono:'Família Suzuki; Toyota tem cerca de 5%',nota:'Controla a Maruti Suzuki, líder da Índia.',marcas:['Suzuki','Maruti Suzuki']},
{n:'Honda Motor',sede:'Japão (Tóquio)',dono:'Capital aberto',nota:'Maior fabricante de motos do mundo.',marcas:['Honda','Acura']},
{n:'JAC Group',sede:'China (Hefei)',dono:'Estado; VW tem 50% da holding',nota:'Faz elétricos também para NIO e VW.',marcas:['JAC','Yiwei']}
];

DB.mercado=`<style>
.mk h2{margin:34px 0 10px}.mk p{max-width:74ch}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:18px 0}
.kpi{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px}
.kpi b{display:block;font:800 clamp(28px,5vw,40px)/1 "Saira Condensed",sans-serif}
.kpi span{font-size:14px;color:var(--mut)}
.hb{display:grid;grid-template-columns:minmax(0,9em) minmax(0,1fr) auto;gap:10px;align-items:center;margin:6px 0}
.hb i{display:block;height:14px;border-radius:4px;background:var(--red)}
.hb b{white-space:nowrap;font-weight:600}
table.mt{width:100%;border-collapse:collapse;background:var(--card);border-radius:12px;overflow:hidden;font-size:15px}
table.mt th,table.mt td{padding:9px 12px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
table.mt th{font-size:13px;color:var(--mut);font-weight:500}
.steps{counter-reset:s;display:grid;gap:10px;margin:12px 0}
.steps>div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px 14px 56px;position:relative}
.steps>div::before{counter-increment:s;content:counter(s);position:absolute;left:14px;top:12px;width:30px;height:30px;border-radius:50%;background:var(--red);color:#fff;font:800 18px/30px "Saira Condensed";text-align:center}
.three{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}
.src{font-size:14px}.src li{margin:4px 0}
</style>
<div class="wrap mk">
<div class="vhead"><h1>O mercado brasileiro em 2026</h1><p class="mut">Números da Fenabrave divulgados pela imprensa especializada, fábricas, a onda chinesa, impostos e como entrar no negócio. Atualizado até novembro de 2026.</p></div>
<div class="kpis">
<div class="kpi"><b>262.876</b><span>carros e comerciais leves emplacados em novembro de 2026, alta de 15,7% sobre novembro de 2025</span></div>
<div class="kpi"><b>1,36 milhão</b><span>emplacamentos no 1º semestre de 2026, alta de 20,1% sobre 2025</span></div>
<div class="kpi"><b>VW 12,5%</b><span>líder do varejo de janeiro a novembro, seguida por BYD (11,7%) e Fiat (11,3%)</span></div>
<div class="kpi"><b>Strada</b><span>veículo mais vendido do país, a caminho do 5º título seguido; o Dolphin Mini lidera o varejo</span></div>
</div>
<h2>Mais vendidos do 1º semestre de 2026</h2>
<div>
<div class="hb"><span>Fiat Strada</span><i style="width:100%"></i><b>83.032</b></div>
<div class="hb"><span>VW Polo</span><i style="width:65%"></i><b>54.091</b></div>
<div class="hb"><span>VW T-Cross</span><i style="width:58%"></i><b>48.048</b></div>
<div class="hb"><span>Fiat Argo</span><i style="width:55%"></i><b>46.029</b></div>
<div class="hb"><span>Chevrolet Onix</span><i style="width:54%"></i><b>45.109</b></div>
</div>
<p class="small mut">Fonte: Fenabrave, via Band e Gazeta SP. O BYD Song (Pro e Plus) foi o híbrido mais vendido do semestre, com 32.067 unidades, e o Dolphin Mini o elétrico mais vendido.</p>

<h2>Onde os carros são feitos no Brasil</h2>
<div class="scroll"><table class="mt stack"><thead><tr><th>Montadora</th><th>Fábrica</th><th>O que produz</th></tr></thead><tbody>
<tr><td>Fiat (Stellantis)</td><td>Betim (MG)</td><td>Strada, Argo, Mobi, Pulse, Fastback, Fiorino</td></tr>
<tr><td>Jeep, Fiat e Ram (Stellantis)</td><td>Goiana (PE)</td><td>Renegade, Compass, Commander, Toro, Rampage; futuros Leapmotor</td></tr>
<tr><td>Peugeot e Citroën (Stellantis)</td><td>Porto Real (RJ)</td><td>208, 2008, C3, C3 Aircross, Basalt</td></tr>
<tr><td>Volkswagen</td><td>Anchieta, Taubaté (SP) e São José dos Pinhais (PR)</td><td>Polo, Virtus, Saveiro, Tera, T-Cross, Nivus</td></tr>
<tr><td>Chevrolet (GM)</td><td>São Caetano, São José dos Campos (SP) e Gravataí (RS)</td><td>Onix, Onix Plus, Tracker, Montana, Spin, S10, Trailblazer</td></tr>
<tr><td>Toyota</td><td>Indaiatuba, Sorocaba e Porto Feliz (SP)</td><td>Corolla, Corolla Cross, Yaris Cross, motores</td></tr>
<tr><td>Hyundai</td><td>Piracicaba (SP)</td><td>HB20, HB20S, Creta</td></tr>
<tr><td>Honda</td><td>Itirapina (SP)</td><td>City, HR-V</td></tr>
<tr><td>Renault</td><td>São José dos Pinhais (PR)</td><td>Kwid, Kardian, Duster, Oroch, Boreal; Geely EX5 EM-i a partir de nov/2026</td></tr>
<tr><td>Nissan</td><td>Resende (RJ)</td><td>Kicks, Kait</td></tr>
<tr><td>BMW</td><td>Araquari (SC)</td><td>Série 3, X1, X3</td></tr>
<tr><td>BYD</td><td>Camaçari (BA)</td><td>Dolphin Mini, Song Pro, King (montagem desde 2025)</td></tr>
<tr><td>GWM</td><td>Iracemápolis (SP); 2ª fábrica prevista no ES</td><td>Haval H6</td></tr>
<tr><td>Caoa</td><td>Anápolis (GO)</td><td>Chery Tiggo, Changan Uni-T, CS55, CS75, Hyundai HR</td></tr>
<tr><td>HPE Automotores</td><td>Catalão (GO)</td><td>Mitsubishi; possível GAC Aion UT</td></tr>
<tr><td>PACE (multimarcas)</td><td>Ceará</td><td>MG4 Urban em regime SKD</td></tr>
</tbody></table></div>

<h2>A onda chinesa</h2>
<div class="three">
<div class="box"><h3>2009 a 2015: primeira onda</h3><p style="margin:6px 0 0">Chery (QQ, Face, Celer), JAC (J3) e Geely chegaram com carros baratos e muito equipados, mas qualidade e revenda fracas derrubaram a imagem das chinesas.</p></div>
<div class="box"><h3>2023 a 2025: virada elétrica</h3><p style="margin:6px 0 0">BYD e GWM chegaram com elétricos e híbridos competitivos; depois GAC, Geely, Zeekr, Leapmotor, Omoda e Jaecoo e o retorno da MG. Oito novas marcas chinesas estrearam só em 2025.</p></div>
<div class="box"><h3>2026 em diante: produção local</h3><p style="margin:6px 0 0">Jetour, Caoa Changan e BAIC estrearam em 2026; Dongfeng (DFM) e iCaur estão a caminho, e o grupo Chery anunciou mais quatro marcas para 2027 e 2028. O imposto de importação crescente empurra todas para montar carros aqui.</p></div>
</div>

<h2>Impostos e regras que mexem no preço</h2>
<div class="three">
<div class="box"><h3>Imposto de importação de eletrificados</h3><p style="margin:6px 0 0">Elétricos e híbridos voltaram a pagar imposto de importação em 2024, com alíquotas subindo em etapas semestrais até 35% em julho de 2026, o mesmo teto dos carros a combustão. Montagem local (SKD ou CKD) reduz esse custo.</p></div>
<div class="box"><h3>Programa Mover</h3><p style="margin:6px 0 0">Política industrial de 2024 que dá crédito tributário para pesquisa, eficiência energética e descarbonização e cria o "IPI verde", que varia com eficiência, reciclabilidade e segurança do carro.</p></div>
<div class="box"><h3>Tributos sobre o carro</h3><p style="margin:6px 0 0">Sobre o preço incidem IPI (federal), PIS e Cofins e ICMS (estadual). Com a reforma tributária, a partir de 2027 entram gradualmente a CBS e o IBS e o Imposto Seletivo, que pode atingir veículos poluentes.</p></div>
</div>

<h2>Como entrar no negócio automotivo no Brasil</h2>
<p>Quatro caminhos com barreiras e capital muito diferentes. Isto é um mapa geral, não consultoria jurídica ou contábil: cada caso precisa de contador e advogado.</p>
<div class="three">
<div class="box"><h3>Concessionária de marca</h3><p style="margin:6px 0 0">Regida pela Lei Ferrari (Lei 6.729/1979), que define área de atuação, cotas e regras de rescisão. Exige contrato com a montadora, imóvel no padrão da marca, oficina e capital de giro elevado. As chinesas recém-chegadas estão abrindo redes e são a porta de entrada mais acessível hoje.</p></div>
<div class="box"><h3>Importadora independente</h3><p style="margin:6px 0 0">Precisa de habilitação no Siscomex (Radar), licença ambiental de emissões (LCVM, Ibama/Proconve), código de marca e modelo na Senatran, etiquetagem do Inmetro e recolhimento de imposto de importação, IPI, PIS, Cofins e ICMS. Rentável em nichos (esportivos, clássicos), mas o câmbio pesa muito.</p></div>
<div class="box"><h3>Loja de seminovos e multimarcas</h3><p style="margin:6px 0 0">A entrada mais barata: empresa limitada, Simples Nacional ou lucro presumido, estoque próprio ou consignado, parceria com bancos para financiamento. A margem vem da compra bem feita e do giro rápido; a Tabela FIPE é a referência de preço.</p></div>
<div class="box"><h3>Serviços para elétricos</h3><p style="margin:6px 0 0">Eletropostos, instalação de wallbox, oficinas de alta tensão e recuperação de baterias crescem com a frota elétrica. A recarga pode ser cobrada livremente pelo operador, e shoppings, postos e redes de estacionamento são parceiros naturais.</p></div>
</div>
<h3 style="margin-top:22px">Passo a passo básico</h3>
<div class="steps">
<div><b>Plano e nicho.</b> Escolha o modelo (concessão, importação, seminovos ou serviços), a região e o público. Pesquise emplacamentos da Fenabrave da sua cidade para medir demanda.</div>
<div><b>Abrir a empresa.</b> Contrato social ou empresa limitada unipessoal, registro na Junta Comercial, CNPJ, inscrição estadual (venda de mercadoria paga ICMS) e municipal. CNAE típico: comércio a varejo de automóveis novos ou usados.</div>
<div><b>Regime tributário.</b> Simples Nacional até o teto de faturamento; acima disso, lucro presumido ou real. Revenda de veículos tem regras próprias de base de cálculo; um contador do setor é obrigatório.</div>
<div><b>Licenças.</b> Alvará de funcionamento, Corpo de Bombeiros e, se houver oficina, licença ambiental para óleo e resíduos. Importadoras ainda precisam de Radar Siscomex e homologações federais.</div>
<div><b>Capital e crédito.</b> Concessionárias usam floor plan (crédito de estoque) dos bancos das montadoras; lojas de seminovos usam capital próprio e linhas bancárias de capital de giro. O BNDES tem linhas para máquinas e eletropostos.</div>
<div><b>Operação.</b> Sistema de gestão (DMS), vistoria cautelar dos usados, parcerias de seguro e financiamento (a maior parte do lucro de uma revenda vem daí) e pós-venda.</div>
</div>

<h2>Fontes</h2>
<ul class="src">
<li><a href="https://www.car.blog.br/2026/12/carros-mais-vendidos-varejo-novembro.html">Carros mais vendidos no varejo em novembro de 2026 (car.blog.br)</a></li>
<li><a href="https://www.gazetasp.com.br/automotor/vendas-carros-primeiro-semestre-2026-fenabrave/">Fenabrave: vendas sobem 20,1% no 1º semestre de 2026 (Gazeta SP)</a></li>
<li><a href="https://www.band.com.br/bandmotor/strada-lidera-tera-surpreende-e-byd-sobe-entre-os-carros-mais-vendidos">Strada lidera, Tera surpreende e BYD sobe (Band)</a></li>
<li><a href="https://www.webmotors.com.br/wm1/rankings/carros-mais-vendidos-brasil-2026">Carros mais vendidos do Brasil em 2026 (Webmotors)</a></li>
<li><a href="https://autopapo.com.br/noticia/planos-marcas-chinesas-brasil-2026/">Marcas chinesas que chegaram em 2026 e planos de fábrica (AutoPapo)</a></li>
<li><a href="https://clickpetroleoegas.com.br/tres-marcas-chinesas-ja-garantiram-presenca-no-brasil-em-2026-e-prometem-esquentar-a-briga-com-suvs-tecnologia-flpc96/">Caoa Changan, Jetour e Dongfeng em 2026 (CPG)</a></li>
<li><a href="https://www.fenabrave.org.br/">Fenabrave: dados oficiais de emplacamento</a></li>
<li><a href="https://veiculos.fipe.org.br/">Tabela FIPE</a></li>
</ul>
<div style="height:40px"></div>
</div>`;
