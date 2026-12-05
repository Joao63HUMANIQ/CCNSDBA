/* Site de análise · Banco Alimentar / Mercearia Social · CCPNSD Caxias
   Os valores abaixo resumem BA_dashboard.html (dados a 03/12/2026).
   Ao atualizar o dashboard, rever estes números e os textos do index.html. */
(function () {
  "use strict";

  const COR = {
    azul: "#1B75BB", azulClaro: "#00AEDB", verde: "#8DC63F", laranja: "#FAAF40",
    vermelho: "#F15A2B", rosa: "#CC3366", cinza: "#C9CDD1", texto: "#4A4D50", texto3: "#878787", linha: "#E6E8EA"
  };

  const RESUMO = {
    meses: ["dez 25", "jan 26", "fev 26", "mar 26", "abr 26", "mai 26", "jun 26", "jul 26", "ago 26", "set 26", "out 26", "nov 26", "dez 26"],
    cabAtivos:   [0, 0, 0, 81, 73, 87, 87, 88, 86, 82, 0, 56, 0],
    cabInativos: [0, 0, 0, 6, 1, 0, 0, 0, 0, 0, 0, 0, 0],
    faltAtivos:  [0, 0, 0, 11, 19, 1, 0, 0, 0, 0, 0, 0, 0],
    faltInativos:[12, 14, 18, 47, 42, 36, 32, 32, 32, 32, 0, 0, 0],
    pessoas:     [0, 0, 0, 182, 153, 177, 179, 179, 177, 170, 0, 101, 0],
    dimensao: [["1 pessoa", 42], ["2 pessoas", 30], ["3 pessoas", 7], ["4 pessoas", 5], ["5 pessoas", 7], ["6 pessoas", 2]],
    idade: [["30-44", 5], ["45-54", 11], ["55-64", 23], ["65-74", 19], ["75-84", 9], ["85+", 5], ["Sem informação", 21]],
    trabalho: [["Reformado/a ou pensionista", 23], ["Empregado/a", 16], ["Desempregado/a", 9], ["Desempregado/a e reformado/a", 4], ["Sem informação", 41]],
    qualidade: [["Idade do titular", 72], ["Sexo do titular (deduzido)", 68], ["Estado civil", 68], ["Localidade", 62], ["Situação de trabalho", 52], ["Justificação do apoio", 10]],
    saidas: [["Sem nota", 32], ["Falta de atualização de documentos", 10], ["Transferência ou mudança de morada", 7], ["PTDQI", 4], ["Falecimento", 2], ["Emergência", 1], ["Atualizou processo", 1], ["Outra nota", 1]],
    assid: [["≥ 80% · bom", 85, COR.verde], ["60-80% · atenção", 5, COR.laranja], ["< 60% · crítico", 3, COR.rosa]]
  };
  const ATIVOS = 93;

  const fmt = n => n.toLocaleString("pt-PT");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const txt = (x, y, s, o = {}) =>
    `<text x="${x}" y="${y}" font-size="${o.size || 12}" fill="${o.fill || COR.texto}" text-anchor="${o.anchor || "start"}" font-weight="${o.weight || 400}" font-family="Roboto,Segoe UI,Arial,sans-serif">${esc(s)}</text>`;
  const tipAttr = h => `data-tip="${esc(h)}"`;

  /* Barras empilhadas por mês */
  function graficoMensal(el) {
    const W = 1000, H = 330, pl = 44, pr = 10, pt = 18, pb = 42;
    const n = RESUMO.meses.length, pw = W - pl - pr, ph = H - pt - pb, bw = pw / n;
    const series = [
      ["Cabazes · ativos", RESUMO.cabAtivos, COR.azul],
      ["Cabazes · inativos", RESUMO.cabInativos, COR.azulClaro],
      ["Faltas · ativos", RESUMO.faltAtivos, COR.laranja],
      ["Faltas · inativos", RESUMO.faltInativos, COR.rosa]
    ];
    const tot = RESUMO.meses.map((_, i) => series.reduce((s, x) => s + x[1][i], 0));
    const max = 150, Y = v => pt + ph - (v / max) * ph;
    let s = "";
    for (let v = 0; v <= max; v += 50) s += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="${COR.linha}"/>` + txt(pl - 8, Y(v) + 4, v, { anchor: "end", size: 11, fill: COR.texto3 });
    RESUMO.meses.forEach((m, i) => {
      const x = pl + i * bw + bw * 0.18, w = bw * 0.64;
      let acc = 0;
      if (tot[i] === 0) {
        s += `<rect x="${x}" y="${pt}" width="${w}" height="${ph}" fill="url(#tracado)" rx="3" ${tipAttr(`<b>${m}</b><br>Sem nenhum registo na folha`)}/>`;
        s += txt(x + w / 2, Y(0) - 8, i === n - 1 ? "por registar" : "sem registo", { anchor: "middle", size: 10.5, fill: COR.texto3 });
      }
      series.forEach(([lab, arr, c]) => {
        const v = arr[i]; if (!v) return;
        const y = Y(acc + v), h = Y(acc) - y;
        s += `<rect x="${x}" y="${y}" width="${w}" height="${Math.max(0, h - 1)}" fill="${c}" rx="2" ${tipAttr(`<b>${m}</b> · ${lab}: <b>${v}</b>`)}/>`;
        acc += v;
      });
      const cab = RESUMO.cabAtivos[i] + RESUMO.cabInativos[i];
      if (cab) s += txt(x + w / 2, Y(tot[i]) - 6, cab + " cab.", { anchor: "middle", size: 11, weight: 500 });
      s += txt(x + w / 2, H - pb + 18, m, { anchor: "middle", size: 11.5, fill: COR.texto3 });
      if (RESUMO.pessoas[i]) s += txt(x + w / 2, H - pb + 33, RESUMO.pessoas[i] + " pess.", { anchor: "middle", size: 10, fill: COR.texto3 });
    });
    s += `<line x1="${pl}" x2="${W - pr}" y1="${Y(0)}" y2="${Y(0)}" stroke="#9AA0A6"/>`;
    const defs = `<defs><pattern id="tracado" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#FAFBFC"/><line x1="0" y1="0" x2="0" y2="8" stroke="#E3E6E9" stroke-width="3"/></pattern></defs>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Cabazes e faltas por mês">${defs}${s}</svg><div class="nota">Registos por mês e estado. Por baixo de cada mês: pessoas abrangidas pelos cabazes entregues.</div>`;
    document.getElementById("l-mensal").innerHTML = series.map(([l, , c]) => `<span><i style="background:${c}"></i>${l}</span>`).join("") + `<span><i style="background:#E3E6E9"></i>Mês sem registo</span>`;
  }

  /* Barras horizontais genéricas */
  function barrasH(el, dados, o = {}) {
    const W = 520, lw = o.lw || 150, rh = o.rh || 26, pt = o.titulo ? 26 : 4, H = pt + dados.length * rh + 6;
    const max = o.max || Math.max(...dados.map(d => d[1]));
    const bwMax = W - lw - 70;
    let s = o.titulo ? txt(0, 14, o.titulo, { weight: 500, size: 13 }) : "";
    dados.forEach(([lab, v, c], i) => {
      const y = pt + i * rh, w = Math.max(2, (v / max) * bwMax);
      const cor = c || (lab === "Sem informação" || lab === "Sem nota" ? COR.cinza : (o.cor || COR.azul));
      const rot = o.pct ? `${v} (${Math.round(v / o.pct * 100)}%)` : fmt(v);
      s += txt(lw - 8, y + rh / 2 + 4, lab, { anchor: "end", size: 12 });
      s += `<rect x="${lw}" y="${y + 4}" width="${w}" height="${rh - 9}" rx="3" fill="${cor}" ${tipAttr(`<b>${lab}</b>: ${rot}`)}/>`;
      s += txt(lw + w + 6, y + rh / 2 + 4, rot, { size: 12, fill: COR.texto3 });
    });
    el.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.titulo || "gráfico de barras")}">${s}</svg>`);
  }

  /* Comparação de taxas e origem das faltas */
  function graficoFaltas(el) {
    const W = 520, H = 196, lw = 150, bw = W - lw - 60;
    const linha = (y, lab, pct, cor, nota) =>
      txt(lw - 8, y + 15, lab, { anchor: "end", size: 12.5, weight: 500 }) +
      `<rect x="${lw}" y="${y}" width="${bw}" height="22" rx="4" fill="#F0F2F4"/>` +
      `<rect x="${lw}" y="${y}" width="${bw * pct / 100}" height="22" rx="4" fill="${cor}" ${tipAttr(`<b>${lab}</b>: ${pct.toLocaleString("pt-PT")}%<br>${nota}`)}/>` +
      txt(lw + bw * pct / 100 + 6, y + 15, pct.toLocaleString("pt-PT") + "%", { size: 13, weight: 500 }) +
      txt(lw, y + 36, nota, { size: 11, fill: COR.texto3 });
    let s = txt(0, 14, "Taxa de comparência", { weight: 500, size: 13 });
    s += linha(26, "Global", 66.4, COR.laranja, "647 cabazes ÷ 975 registos com estado");
    s += linha(72, "Só ativos", 95.4, COR.verde, "640 cabazes ÷ 671 registos");
    s += txt(0, 136, "De quem são as 328 faltas", { weight: 500, size: 13 });
    const fi = 297, fa = 31, tw = W, wi = tw * fi / (fi + fa);
    s += `<rect x="0" y="146" width="${wi - 2}" height="26" rx="4" fill="${COR.rosa}" ${tipAttr(`<b>Inativos</b>: ${fi} faltas (91%)`)}/>`;
    s += `<rect x="${wi}" y="146" width="${tw - wi}" height="26" rx="4" fill="${COR.laranja}" ${tipAttr(`<b>Ativos</b>: ${fa} faltas (9%)`)}/>`;
    s += txt(10, 164, "Agregados inativos · 297 (91%)", { size: 12, fill: "#fff", weight: 500 });
    s += txt(tw - 4, 188, "ativos · 31", { size: 11, anchor: "end", fill: COR.texto3 });
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Taxa de comparência global e dos ativos">${s}</svg>`;
  }

  /* Barra 100% da assiduidade */
  function graficoAssid(el) {
    const W = 520, H = 96, tot = RESUMO.assid.reduce((s, x) => s + x[1], 0);
    let x = 0, s = txt(0, 14, "Agregados ativos por taxa de comparência individual", { weight: 500, size: 13 });
    RESUMO.assid.forEach(([lab, v, c]) => {
      const w = W * v / tot;
      s += `<rect x="${x}" y="26" width="${Math.max(2, w - 2)}" height="30" rx="4" fill="${c}" ${tipAttr(`<b>${lab}</b>: ${v} agregados`)}/>`;
      if (w > 60) s += txt(x + 10, 46, `${v} agregados`, { size: 12.5, fill: "#fff", weight: 500 });
      x += w;
    });
    s += txt(0, 80, "85 bons", { size: 11.5, fill: COR.texto3 }) + txt(W, 80, "5 em atenção · 3 críticos", { size: 11.5, fill: COR.texto3, anchor: "end" });
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Assiduidade dos agregados ativos">${s}</svg>`;
    const leg = document.createElement("div");
    leg.className = "legenda";
    leg.innerHTML = RESUMO.assid.map(([l, , c]) => `<span><i style="background:${c}"></i>${l}</span>`).join("");
    el.appendChild(leg);
  }

  /* Dica (tooltip) partilhada */
  function dicas() {
    const tip = document.getElementById("tip");
    document.addEventListener("mousemove", e => {
      const t = e.target.closest && e.target.closest("[data-tip]");
      if (!t) { tip.style.opacity = 0; return; }
      tip.innerHTML = t.getAttribute("data-tip");
      tip.style.opacity = 1;
      const x = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8);
      tip.style.left = x + "px"; tip.style.top = (e.clientY + 14) + "px";
    });
  }

  /* Navegação */
  function navegacao() {
    const btn = document.querySelector(".menu-btn"), menu = document.querySelector(".menu");
    btn.addEventListener("click", () => { const a = menu.classList.toggle("aberto"); btn.setAttribute("aria-expanded", a); });
    menu.addEventListener("click", e => { if (e.target.tagName === "A") menu.classList.remove("aberto"); });
    const links = [...menu.querySelectorAll("a")];
    const obs = new IntersectionObserver(ents => ents.forEach(en => {
      if (en.isIntersecting) links.forEach(l => l.classList.toggle("ativo", l.getAttribute("href") === "#" + en.target.id));
    }), { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("main section[id]").forEach(s => obs.observe(s));
    const topo = document.querySelector(".topo-btn");
    addEventListener("scroll", () => topo.classList.toggle("ver", scrollY > 700), { passive: true });
    topo.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
    const ecra = document.getElementById("btn-ecra"), mold = document.getElementById("moldura");
    if (!mold.requestFullscreen) ecra.hidden = true;
    else ecra.addEventListener("click", () => mold.requestFullscreen());
  }

  graficoMensal(document.getElementById("g-mensal"));
  graficoFaltas(document.getElementById("g-faltas"));
  graficoAssid(document.getElementById("g-assid"));
  barrasH(document.getElementById("g-dimensao"), RESUMO.dimensao, { titulo: "Agregados ativos por dimensão", lw: 90, pct: ATIVOS });
  barrasH(document.getElementById("g-idade"), RESUMO.idade, { titulo: "Agregados ativos por idade do titular", lw: 110, cor: COR.azulClaro, pct: ATIVOS });
  barrasH(document.getElementById("g-trabalho"), RESUMO.trabalho, { titulo: "Agregados ativos por situação de trabalho do titular", lw: 190, pct: ATIVOS });
  barrasH(document.getElementById("g-qualidade"), RESUMO.qualidade.map(([l, v]) => [l, v, v / ATIVOS < 0.5 ? COR.rosa : v / ATIVOS < 0.75 ? COR.laranja : COR.verde]),
    { titulo: "Campos preenchidos nos 93 agregados ativos", lw: 180, max: ATIVOS, pct: ATIVOS });
  barrasH(document.getElementById("g-saidas"), RESUMO.saidas, { titulo: "Agregados inativos por motivo de saída (nota)", lw: 220, cor: COR.rosa, pct: 58 });
  dicas();
  navegacao();
})();
