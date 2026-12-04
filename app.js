/* Aprender a Ler — lições da Cartilha Maternal, voz em português de Portugal e três jogos por lição.
   Nada sai do aparelho: o progresso fica guardado no browser. */
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ler = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const baralhar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function avisar(t) { const a = $("#aviso"); a.textContent = t; a.hidden = false; clearTimeout(avisar.t); avisar.t = setTimeout(() => (a.hidden = true), 2200); }

// ---------- Ajustes ----------
const AJ = Object.assign({ letra: "manuscrita", cores: true, voz: 0.8, escala: 1 }, ler("ler:ajustes", {}));
function aplicarAjustes() {
  const r = document.documentElement.style;
  r.setProperty("--f-leitura", AJ.letra === "imprensa" ? "var(--f-imprensa)" : "var(--f-manuscrita)");
  r.setProperty("--escala", AJ.escala);
  document.body.classList.toggle("sem-cores", !AJ.cores);
}

// ---------- Voz ----------
let VOZ = null;
function escolherVoz() {
  const vs = speechSynthesis.getVoices();
  VOZ = vs.find((v) => v.lang === "pt-PT") || vs.find((v) => /pt[-_]PT/i.test(v.lang)) || vs.find((v) => v.lang.startsWith("pt")) || null;
}
function falar(txt, el) {
  if (!("speechSynthesis" in window)) { avisar("Este aparelho não lê em voz alta."); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(txt); u.lang = "pt-PT"; u.rate = AJ.voz; if (VOZ) u.voice = VOZ;
  if (el) { el.classList.add("a-falar"); u.onend = u.onerror = () => el.classList.remove("a-falar"); }
  speechSynthesis.speak(u);
}

// ---------- Palavras ----------
const limpa = (p) => p.replace(/·/g, "");
const silabas = (p) => p.split("·");
const desenhar = (p) => silabas(p).map((s, i) => `<span class="s${i % 2}">${esc(s)}</span>`).join("");
const jogaveis = (l) => (l.texto || l.alfabeto ? [] : [...new Set(l.palavras)]);

// ---------- Progresso ----------
const PROG = ler("ler:progresso", {});
const estrelas = (n) => "★".repeat(n) + "☆".repeat(3 - n);
function registar(lic, jogo, n) {
  const k = `${lic}`; PROG[k] = PROG[k] || {}; PROG[k][jogo] = Math.max(PROG[k][jogo] || 0, n); guardar("ler:progresso", PROG);
}
const melhor = (lic) => Math.max(0, ...Object.values(PROG[lic] || {}));

// ---------- Rotas ----------
function rota() {
  pararSons();
  const h = location.hash.slice(1);
  let m;
  if ((m = h.match(/^aula-(\d+)$/))) return vAula(+m[1]);
  if ((m = h.match(/^licao-(\d+)$/))) return vLicao(+m[1]);
  if ((m = h.match(/^(ouvir|montar|ler)-(\d+)$/))) return vJogo(m[1], +m[2]);
  return vInicio();
}

function vInicio() {
  $("#vista").innerHTML = `<section class="capa">
      <h1>Vamos aprender a ler</h1>
      <p>Pela <b>Cartilha Maternal</b> de João de Deus, uma lição de cada vez.</p>
      <button class="seta seta-capa pronta" id="b-comecar" aria-label="Começar a 1.ª lição">${SVG_SETA}</button>
      <p>Toca numa palavra para a ouvir.</p>
    </section>
    <nav class="licoes" aria-label="Lições">${LICOES.map((l) => `<a class="cartao-licao" href="#licao-${l.n}">
      <span class="num">${l.n}.ª lição</span>
      <span class="letra">${esc(l.letra || "✎")}</span>
      <span class="tit">${esc(l.titulo)}</span>
      <span class="estrelas" aria-label="${melhor(l.n)} de 3 estrelas">${melhor(l.n) ? estrelas(melhor(l.n)) : ""}</span></a>`).join("")}</nav>
    <p class="rodape">O progresso fica guardado só neste aparelho.</p>`;
  $("#b-comecar").onclick = async () => {
    desbloquearAudio();
    if (await narrar(["01"])) location.hash = "aula-1";
  };
}

function vLicao(n) {
  const l = LICOES.find((x) => x.n === n); if (!l) return vInicio();
  const ant = LICOES.find((x) => x.n === n - 1), seg = LICOES.find((x) => x.n === n + 1);
  const temJogos = jogaveis(l).length >= 4;
  const letraHtml = l.letra && !l.texto && l.letra.length <= 2 && /\p{L}/u.test(l.letra)
    ? `<div class="letras" aria-hidden="true"><span class="grande">${esc(l.letra)} ${esc(l.letra.toUpperCase())}</span><span class="imprensa">${esc(l.letra)} ${esc(l.letra.toUpperCase())}</span></div>` : "";
  let corpo;
  if (l.texto) corpo = `<div class="texto-licao">${l.palavras.map((f) => `<button class="frase" data-f="${esc(f)}">${esc(f)}</button>`).join("")}</div>`;
  else if (l.alfabeto) corpo = `<div class="palavras">${l.palavras.map((c) => `<button class="palavra" data-f="${c}">${c} ${c.toUpperCase()}</button>`).join("")}</div>`;
  else corpo = `<div class="palavras">${l.palavras.map((p) => `<button class="palavra" data-f="${esc(limpa(p))}" aria-label="${esc(limpa(p))}">${desenhar(p)}</button>`).join("")}</div>`;
  $("#vista").innerHTML = `<div class="licao-cab"><a class="voltar" href="#inicio">← Todas as lições</a>
      <span>${ant ? `<a class="voltar" href="#licao-${ant.n}">‹ ${ant.n}.ª</a>` : ""} ${seg ? `&nbsp; <a class="voltar" href="#licao-${seg.n}">${seg.n}.ª ›</a>` : ""}</span></div>
    <h1>${l.n}.ª lição · ${esc(l.titulo)}</h1>
    <p class="nota">${esc(l.nota)}</p>
    ${letraHtml}
    ${n === 1 ? `<div class="barra"><button class="btn principal grande-aula" id="b-aula">▶ Começar a aula (com voz gravada e jogos)</button></div>` : ""}
    <div class="barra">
      <button class="btn" id="b-tudo">🔊 Ouvir tudo</button>
      ${temJogos ? `<a class="btn principal" href="#ouvir-${n}">👂 Ouve e escolhe</a><a class="btn principal" href="#montar-${n}">🧩 Monta a palavra</a><a class="btn principal" href="#ler-${n}">📖 Lê sozinho</a>` : ""}
    </div>
    ${corpo}`;
  $("#vista").onclick = (e) => { const b = e.target.closest("[data-f]"); if (b) falar(b.dataset.f, b); };
  if ($("#b-aula")) $("#b-aula").onclick = () => { desbloquearAudio(); location.hash = "aula-1"; };
  $("#b-tudo").onclick = () => {
    const itens = $$("[data-f]"); let i = 0;
    const prox = () => { if (i >= itens.length || !location.hash.endsWith(`licao-${n}`)) return; const el = itens[i++]; el.scrollIntoView({ block: "nearest" });
      const u = new SpeechSynthesisUtterance(el.dataset.f); u.lang = "pt-PT"; u.rate = AJ.voz; if (VOZ) u.voice = VOZ; el.classList.add("a-falar");
      u.onend = u.onerror = () => { el.classList.remove("a-falar"); setTimeout(prox, 350); }; speechSynthesis.speak(u); };
    speechSynthesis.cancel(); prox();
  };
}

// ---------- Jogos ----------
const RONDAS = 8;
function vJogo(tipo, n) {
  const l = LICOES.find((x) => x.n === n); if (!l) return vInicio();
  let ps = jogaveis(l); if (tipo === "montar") ps = ps.filter((p) => silabas(p).length >= 2);
  if (ps.length < 3) { location.hash = `licao-${n}`; return; }
  const alvo = baralhar(ps).slice(0, Math.min(RONDAS, ps.length));
  const res = [];
  const titulo = { ouvir: "👂 Ouve e escolhe a palavra", montar: "🧩 Monta a palavra com as sílabas", ler: "📖 Lê a palavra sozinho" }[tipo];
  const cab = () => `<div class="licao-cab"><a class="voltar" href="#licao-${n}">← ${n}.ª lição · ${esc(l.titulo)}</a></div>
    <section class="atividade"><h2>${titulo}</h2><div class="progresso">${alvo.map((_, i) => `<span class="${res[i] === true ? "feito" : res[i] === false ? "falhou" : ""}"></span>`).join("")}</div>`;
  const fim = () => {
    const certas = res.filter(Boolean).length, est = certas === alvo.length ? 3 : certas >= alvo.length * 0.6 ? 2 : certas ? 1 : 0;
    registar(n, tipo, est);
    $("#vista").innerHTML = cab() + `<div class="resultado">${certas} de ${alvo.length} certas<span class="estrelas">${estrelas(est)}</span>${est === 3 ? "Muito bem!" : "Vamos treinar mais um bocadinho?"}</div>
      <div class="barra"><a class="btn principal" href="#${tipo}-${n}" id="b-outra">↻ Outra vez</a><a class="btn" href="#licao-${n}">Voltar à lição</a></div></section>`;
    $("#b-outra").onclick = (e) => { e.preventDefault(); vJogo(tipo, n); };
    if (est === 3) falar("Muito bem!");
  };
  const ronda = (i) => {
    if (i >= alvo.length) return fim();
    const p = alvo[i], palavra = limpa(p);
    if (tipo === "ouvir") {
      const opts = baralhar([p, ...baralhar(ps.filter((x) => x !== p)).slice(0, 2)]);
      $("#vista").innerHTML = cab() + `<button class="ouvir-grande" id="b-ouvir" aria-label="Ouvir outra vez">🔊</button>
        <div class="opcoes">${opts.map((o) => `<button class="opcao" data-o="${esc(o)}">${desenhar(o)}</button>`).join("")}</div></section>`;
      const ouvir = () => falar(palavra); $("#b-ouvir").onclick = ouvir; setTimeout(ouvir, 300);
      let tentou = false;
      $(".opcoes").onclick = (e) => {
        const b = e.target.closest(".opcao"); if (!b) return;
        if (b.dataset.o === p) { b.classList.add("certa"); if (res[i] === undefined) res[i] = !tentou; falar(palavra); setTimeout(() => ronda(i + 1), 1100); }
        else { b.classList.add("errada"); tentou = true; falar(limpa(b.dataset.o)); }
      };
    } else if (tipo === "montar") {
      const sil = silabas(p); let pecas = baralhar(sil.map((s, k) => ({ s, k })));
      if (pecas.every((x, k) => x.k === k) && sil.length > 1) pecas = pecas.reverse();
      let feitas = 0, erros = 0;
      $("#vista").innerHTML = cab() + `<button class="ouvir-grande" id="b-ouvir" aria-label="Ouvir a palavra">🔊</button>
        <div class="montagem" id="mont" aria-live="polite"></div>
        <div class="pecas">${pecas.map((x, j) => `<button class="peca" data-j="${j}">${esc(x.s)}</button>`).join("")}</div></section>`;
      const ouvir = () => falar(palavra); $("#b-ouvir").onclick = ouvir; setTimeout(ouvir, 300);
      $(".pecas").onclick = (e) => {
        const b = e.target.closest(".peca"); if (!b || b.disabled) return;
        const x = pecas[+b.dataset.j];
        if (x.s === sil[feitas]) {
          b.disabled = true; $("#mont").insertAdjacentHTML("beforeend", `<span class="s${feitas % 2}" style="color:var(${feitas % 2 && AJ.cores ? "--giz-silaba" : "--giz"})">${esc(x.s)}</span>`); falar(x.s); feitas++;
          if (feitas === sil.length) { res[i] = erros === 0; setTimeout(() => { falar(palavra); setTimeout(() => ronda(i + 1), 1200); }, 500); }
        } else { erros++; b.animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 250 }); }
      };
    } else {
      $("#vista").innerHTML = cab() + `<div class="palavra-lida">${desenhar(p)}</div>
        <p class="nota" style="margin-inline:auto">O aluno lê em voz alta. Depois, o adulto toca para confirmar.</p>
        <div class="barra"><button class="btn" id="b-conf">🔊 Ouvir como se lê</button></div>
        <div class="barra"><button class="btn certo" id="b-sim">✓ Leu bem</button><button class="btn errado" id="b-nao">✗ Ainda não</button></div></section>`;
      $("#b-conf").onclick = () => falar(palavra);
      $("#b-sim").onclick = () => { res[i] = true; ronda(i + 1); };
      $("#b-nao").onclick = () => { res[i] = false; falar(palavra); setTimeout(() => ronda(i + 1), 1400); };
    }
  };
  ronda(0);
}

// ---------- Diálogo de ajustes ----------
function abrirAjustes() {
  let d = $("#dlg"); if (!d) { d = document.createElement("dialog"); d.id = "dlg"; document.body.appendChild(d); }
  const grupo = (k, ops) => `<div class="escolhas" data-k="${k}">${ops.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${String(AJ[k]) === String(v)}">${t}</button>`).join("")}</div>`;
  d.innerHTML = `<h2>Ajustes</h2>
    <div class="campo"><b>Letra</b>${grupo("letra", [["manuscrita", "Manuscrita"], ["imprensa", "De imprensa"]])}</div>
    <div class="campo"><b>Sílabas em duas cores</b>${grupo("cores", [[true, "Sim"], [false, "Não"]])}</div>
    <div class="campo"><b>Velocidade da voz</b>${grupo("voz", [[0.6, "Devagar"], [0.8, "Normal"], [1, "Depressa"]])}</div>
    <div class="campo"><b>Tamanho</b>${grupo("escala", [[1, "Normal"], [1.25, "Grande"], [1.5, "Muito grande"]])}</div>
    <div class="barra"><button class="btn principal" id="b-fechar">Fechar</button></div>`;
  d.onclick = (e) => {
    const b = e.target.closest(".escolhas button"); if (b) {
      const k = b.parentElement.dataset.k, v = b.dataset.v; AJ[k] = v === "true" ? true : v === "false" ? false : isNaN(+v) ? v : +v;
      guardar("ler:ajustes", AJ); aplicarAjustes(); $$("button", b.parentElement).forEach((x) => x.setAttribute("aria-pressed", x === b));
    }
    if (e.target.id === "b-fechar") fecharAjustes(d);
  };
  // Safari antigo (iPad < iOS 15.4) não tem <dialog>.showModal: abre-se à mão
  if (typeof d.showModal === "function") { try { d.showModal(); return; } catch (e) {} }
  d.classList.add("sem-modal"); d.setAttribute("open", "");
}

function fecharAjustes(d) {
  if (typeof d.close === "function" && !d.classList.contains("sem-modal")) d.close();
  else { d.removeAttribute("open"); d.classList.remove("sem-modal"); }
  avisar("Ajustes guardados.");
}
addEventListener("keydown", (e) => { const d = $("#dlg"); if (e.key === "Escape" && d && d.classList.contains("sem-modal")) fecharAjustes(d); });

// ---------- Arranque ----------
aplicarAjustes();
if ("speechSynthesis" in window) { escolherVoz(); speechSynthesis.onvoiceschanged = escolherVoz; }
$("#b-ajustes").addEventListener("click", abrirAjustes);
addEventListener("hashchange", () => { rota(); scrollTo(0, 0); });
rota();
