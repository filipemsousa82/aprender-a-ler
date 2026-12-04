/* Aula guiada da 1.ª lição, como no jogo «Vamos aprender a ler» do Filipe (Mestrado em Educação Especial, FMH, 2015):
   narração gravada, as vogais com a mão do Alfabeto Manual, o jogo das vogais, as primeiras palavras e o jogo das palavras.
   Os sons estão em sons/NN.m4a (numeração da pasta «Sons» do material). As mãos (maos/x.png) só aparecem se existirem. */
"use strict";

// ---------- Narração gravada ----------
const NARRA = {
  "01": "Vamos aprender a ler. Clica na seta para começar.",
  "03": "Clica na seta verde para escolheres outra lição, ou na porta para sair.",
  "04": "Até à próxima!",
  "05": "Primeira lição: vogais e primeiras palavras. Clica na seta para começar.",
  "06": "Clica na seta para continuares.",
  "07": "Jogo das vogais.",
  "08": "Clica no botão encarnado para iniciares o jogo.",
  "09": "Clica no desenho para ouvir o som da vogal e depois clica na vogal que acabaste de ouvir.",
  "10": "Clica no desenho para ouvir outra vogal e depois clica na vogal que acabaste de ouvir.",
  "16": "Boa!", "17": "Muito bem!", "18": "Está certo!", "19": "Correto!", "20": "Acertaste!", "21": "Tenta outra vez.",
  "22": "Muito bem, já conheces todas as vogais.",
  "23": "Jogo das primeiras palavras.",
  "24": "Clica no desenho para ouvires a palavra e depois clica na palavra que acabaste de ouvir.",
  "29": "Ganhaste uma estrela.", "30": "Ganhaste outra estrela.", "31": "Ganhaste mais uma estrela.", "32": "Conseguiste cinco estrelas.",
  "33": "O que vemos? Desenhos, cada um com a sua forma. Estes desenhos são figuras e têm cada uma o seu nome.",
  "34": "A letra é um desenho, uma figura à qual se combinou dar um nome. Cada letra tem um nome, como cada pessoa tem um nome.",
  "35": "Esta é a letra…", "36": "O som desta letra é…",
  "42": "a, e, i, o, u.",
  "43": "Já conheces cinco letras. Com elas podemos fazer combinações de letras com sentido, que se chamam palavras.",
  "44": "Para ler, diz o nome da primeira letra e liga à próxima. Prolongamos um pouco o primeiro «a» para ter tempo de pensar na letra que vem a seguir.",
  "45": "Agora, ouve as palavras.",
};
const VOGAL = { a: "11", e: "12", i: "13", o: "14", u: "15" };
const VOGAL_LONGA = { i: "37", u: "38", o: "39", a: "40", e: "41" };
const PALAVRA = { ai: "25", ui: "26", eu: "27", ia: "28" };
const ELOGIOS = ["16", "17", "18", "19", "20"];
const COR = { a: "#f3dc8a", e: "#efc19c", i: "#ee9da3", o: "#b5d9a3", u: "#7fa8e0" };

// um só elemento de áudio: no iPhone/iPad fica desbloqueado depois do primeiro toque
const SOM_EL = new Audio();
let fila = 0, somFim = null;
function desbloquearAudio() {
  try { SOM_EL.muted = true; SOM_EL.src = "sons/16.m4a?v=1"; SOM_EL.play().then(() => { SOM_EL.pause(); SOM_EL.muted = false; }).catch(() => { SOM_EL.muted = false; }); } catch (e) {}
}
function pararSons() {
  fila++;
  SOM_EL.pause();
  if (somFim) { somFim(); somFim = null; }
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  const l = document.getElementById("legenda"); if (l) l.textContent = "";
}
function tocarUm(id) {
  return new Promise((res) => {
    let feito = false;
    const acabar = () => { if (!feito) { feito = true; somFim = null; res(); } };
    somFim = acabar;
    SOM_EL.muted = false;
    SOM_EL.onended = SOM_EL.onerror = acabar;
    SOM_EL.src = `sons/${id}.m4a?v=1`;
    SOM_EL.play().catch(acabar);
  });
}
// toca uma sequência de sons (ou pausas em ms); devolve false se foi interrompida
async function narrar(lista, aoTocar) {
  pararSons();
  const meu = fila;
  for (const x of lista) {
    if (meu !== fila) return false;
    if (typeof x === "number") { await new Promise((r) => setTimeout(r, x)); continue; }
    const l = document.getElementById("legenda");
    if (l && NARRA[x]) l.textContent = NARRA[x];
    if (aoTocar) aoTocar(x);
    await tocarUm(x);
  }
  return meu === fila;
}

// ---------- Desenhos (feitos para a app) ----------
const SVG_SETA = `<svg viewBox="0 0 150 120" aria-hidden="true"><rect x="66" y="40" width="10" height="78" rx="3" fill="#7a5230"/>
  <path d="M10 18h104l26 20-26 20H10z" fill="#c8945a" stroke="#6e4626" stroke-width="4" stroke-linejoin="round"/>
  <text x="68" y="45" text-anchor="middle" style="font-family: var(--f-leitura)" font-size="17" fill="#3b2614">Clica aqui!</text></svg>`;
const SVG_CORNETA = `<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M18 34h18l52-24v70L36 56H18z" fill="#f7d34a" stroke="#2b3138" stroke-width="4" stroke-linejoin="round"/>
  <rect x="8" y="34" width="12" height="22" rx="3" fill="#2b3138"/><path d="M98 30q10 15 0 30M106 22q16 23 0 46" fill="none" stroke="#f4f1ea" stroke-width="5" stroke-linecap="round"/></svg>`;
const SVG_PORTA = `<svg viewBox="0 0 90 120" aria-hidden="true"><rect x="10" y="8" width="60" height="106" fill="#3f68b0" stroke="#f4f1ea" stroke-width="4"/>
  <path d="M10 8l38 12v104L10 114z" fill="#d9622b" stroke="#f4f1ea" stroke-width="4" stroke-linejoin="round"/><circle cx="40" cy="66" r="4" fill="#f2d06b"/></svg>`;

// ---------- Cenas ----------
function mao(l, cls = "mao") {
  return `<span class="${cls}" style="--cor:${COR[l] || "#c9c9c9"}"><img src="maos/${l}.png" alt="" onerror="this.parentNode.hidden = true"><b>${l}</b></span>`;
}
const VOGAIS = ["i", "u", "o", "a", "e"]; // ordem da Cartilha

function cenasAula1() {
  const c = [];
  c.push({ som: ["05"], html: () => `<div class="aula-tit"><span class="num-licao">1.ª lição</span><span class="giz-grande">vogais e primeiras palavras</span></div>` });
  c.push({ som: ["33", 400, "34"], html: () => `<div class="letras-soltas">${["a", "i", "o", "u", "e"].map((l, k) => `<button class="letra-solta" data-som="${VOGAL[l]}" style="--r:${[-8, 6, -3, 9, -6][k]}deg">${l}</button>`).join("")}</div>` });
  for (const l of VOGAIS) c.push({
    som: ["35", 150, VOGAL[l], 600, "36", 150, VOGAL_LONGA[l]],
    html: () => `<div class="vogal-cena"><button class="vogal-grande" data-som="${VOGAL_LONGA[l]}" aria-label="Ouvir o som da letra ${l}">${l}</button>${mao(l, "mao grande")}</div>`,
    brilho: (x) => x === VOGAL_LONGA[l] || x === VOGAL[l],
  });
  c.push({ jogo: "vogais" });
  c.push({ som: ["43"], html: () => `<div class="letras-soltas">${VOGAIS.map((l) => `<button class="letra-solta" data-som="${VOGAL[l]}">${l}</button>`).join("")}</div>` });
  for (const p of ["ai", "ui", "eu", "ia"]) c.push({
    som: p === "ai" ? ["44", 300, "45", 300, PALAVRA[p]] : [PALAVRA[p]],
    html: () => `<div class="vogal-cena"><button class="vogal-grande palavra-aula" data-som="${PALAVRA[p]}" aria-label="Ouvir ${p}">${desenhar(p.split("").join("·"))}</button>
      <span class="maos-par">${p.split("").map((l) => mao(l)).join("")}</span></div>`,
    brilho: (x) => x === PALAVRA[p],
  });
  c.push({ jogo: "palavras" });
  c.push({ fim: true });
  return c;
}

function vAula(n) {
  if (n !== 1) { location.hash = `licao-${n}`; return; }
  const cenas = cenasAula1();
  let i = 0;
  const cab = () => `<div class="licao-cab"><a class="voltar" href="#licao-1">← 1.ª lição</a>
      <span class="passos" aria-label="Parte ${i + 1} de ${cenas.length}">${cenas.map((_, k) => `<i class="${k < i ? "feito" : k === i ? "agora" : ""}"></i>`).join("")}</span></div>`;
  const barra = (comSeta = true) => `<p id="legenda" class="legenda" aria-live="polite"></p>
    <div class="aula-barra"><button class="btn" id="b-repetir">↺ Ouvir de novo</button>${comSeta ? `<button class="seta" id="b-seta" aria-label="Continuar">${SVG_SETA}</button>` : ""}</div>`;

  const mostrar = (k) => {
    i = k; pararSons(); scrollTo(0, 0);
    const c = cenas[i];
    if (c.jogo) return jogo(c.jogo);
    if (c.fim) return fim();
    $("#vista").innerHTML = cab() + `<section class="aula">${c.html()}</section>` + barra();
    const seta = $("#b-seta");
    const tocar = async () => {
      seta.classList.remove("pronta");
      const ok = await narrar(c.som, (x) => $$("[data-som]").forEach((b) => b.classList.toggle("a-falar", !!(c.brilho && c.brilho(x)))));
      $$(".a-falar").forEach((b) => b.classList.remove("a-falar"));
      if (ok) { seta.classList.add("pronta"); narrar(["06"]); }
    };
    $("#b-repetir").onclick = tocar;
    seta.onclick = () => mostrar(i + 1);
    $(".aula").onclick = (e) => { const b = e.target.closest("[data-som]"); if (b) { b.classList.add("a-falar"); narrar([b.dataset.som]).then(() => b.classList.remove("a-falar")); } };
    tocar();
  };

  // ---------- Jogos: ouve na corneta e escolhe; as escolhas nunca desaparecem (não se acerta por exclusão) ----------
  const jogo = (tipo) => {
    const itens = tipo === "vogais" ? VOGAIS : ["ai", "ui", "eu", "ia"];
    const somDe = (x) => (tipo === "vogais" ? VOGAL[x] : PALAVRA[x]);
    const tabuleiro = tipo === "vogais" ? ["a", "e", "i", "o", "u"] : ["ai", "eu", "ui", "ia"];
    const ordem = baralhar(itens);
    let r = 0, ouviu = false, estrelasGanhas = 0;
    const desenho = (x) => (tipo === "vogais" ? esc(x) : desenhar(x.split("").join("·")));
    $("#vista").innerHTML = cab() + `<section class="aula jogo-aula">
        <h2 class="giz-grande">${tipo === "vogais" ? "Jogo das vogais" : "Jogo das palavras"}</h2>
        <div id="palco"><button class="botao-encarnado" id="b-iniciar" aria-label="Iniciar o jogo"></button></div>
      </section>` + `<p id="legenda" class="legenda" aria-live="polite"></p><div class="aula-barra"><button class="btn" id="b-repetir">↺ Ouvir de novo</button><span class="estrelas-jogo" id="est"></span></div>`;
    const intro = () => narrar([tipo === "vogais" ? "07" : "23", 300, "08"]);
    $("#b-repetir").onclick = intro;
    intro();
    $("#b-iniciar").onclick = () => {
      $("#palco").innerHTML = `<div class="escolhas-jogo">${itens.map((x) => `<button class="escolha" data-x="${x}" disabled>${desenho(x)}</button>`).join("")}</div>
        <button class="corneta" id="b-corneta" aria-label="Ouvir">${SVG_CORNETA}</button>
        <div class="tabuleiro">${tabuleiro.map((x) => `<span class="casa" data-casa="${x}" style="--cor:${COR[x[0]]}"></span>`).join("")}</div>`;
      const explicar = () => narrar([tipo === "vogais" ? (r === 0 ? "09" : "10") : "24"]);
      $("#b-repetir").onclick = explicar;
      explicar();
      $("#b-corneta").onclick = () => {
        ouviu = true; $$(".escolha").forEach((b) => (b.disabled = false));
        $("#b-corneta").classList.add("a-falar");
        narrar([somDe(ordem[r])]).then(() => $("#b-corneta") && $("#b-corneta").classList.remove("a-falar"));
      };
      $(".escolhas-jogo").onclick = async (e) => {
        const b = e.target.closest(".escolha"); if (!b || !ouviu) return;
        if (b.dataset.x === ordem[r]) {
          const casa = $(`[data-casa="${ordem[r]}"]`); casa.innerHTML = desenho(ordem[r]); casa.classList.add("cheia");
          estrelasGanhas++; $("#est").innerHTML = `<span>★</span>`.repeat(estrelasGanhas);
          ouviu = false; $$(".escolha").forEach((x) => (x.disabled = true));
          r++;
          const fimJogo = r >= ordem.length;
          const somEstrela = fimJogo && tipo === "vogais" ? "32" : ["29", "30", "31", "31", "31"][r - 1];
          const ok = await narrar([ELOGIOS[Math.floor(Math.random() * ELOGIOS.length)], 200, somEstrela]);
          if (!ok) return;
          if (fimJogo) return festa(tipo);
          explicar();
        } else {
          b.animate([{ transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "none" }], { duration: 260 });
          narrar(["21"]);
        }
      };
    };
  };

  const festa = (tipo) => {
    registar(1, tipo === "vogais" ? "jogo-vogais" : "jogo-palavras", 3);
    const cores = ["#5b8fd9", "#f3dc8a", "#c44fd8", "#efa56c", "#5a2a84", "#b5d9a3", "#8b1c1c"];
    $("#vista").innerHTML = cab() + `<section class="aula festa"><div class="estrelas-festa">${cores.map((c, k) => `<span style="color:${c};--d:${k * 90}ms">★</span>`).join("")}</div>
      <p class="giz-grande">Muito bem!</p></section>` + barra();
    const som = tipo === "vogais" ? ["42", 300, "22"] : ["17"];
    const tocar = async () => { if (await narrar(som)) { $("#b-seta").classList.add("pronta"); narrar(["06"]); } };
    $("#b-repetir").onclick = tocar;
    $("#b-seta").onclick = () => mostrar(i + 1);
    tocar();
  };

  const fim = () => {
    $("#vista").innerHTML = cab() + `<section class="aula"><div class="saidas">
        <a class="saida" href="#inicio" aria-label="Escolher outra lição">${SVG_SETA.replace("Clica aqui!", "Lições").replace("#c8945a", "#6bbf59").replace('stroke="#6e4626"', 'stroke="#2f6b2a"')}<span>Escolher lição</span></a>
        <button class="saida" id="b-sair" aria-label="Sair">${SVG_PORTA}<span>Sair</span></button></div></section>` + barra(false);
    const tocar = () => narrar(["03"]);
    $("#b-repetir").onclick = tocar;
    $("#b-sair").onclick = async () => { $("#vista").innerHTML = `<section class="aula"><p class="giz-grande">Até à próxima!</p></section><p id="legenda" class="legenda"></p>`; await narrar(["04"]); location.hash = "inicio"; };
    tocar();
  };

  mostrar(0);
}
