// Cole no nav_js da aba aberta em /videos/upload?d=ud, trocando __V__ por "v82" etc.
// Envia o vídeo, preenche título/descrição, marca "não é para crianças",
// avança 3 telas e abre o seletor de data. Devolve {fn,title,data,hora}.
(async () => {
  const V = "__V__";
  const sl = ms => new Promise(r => setTimeout(r, ms));
  const deepFind = (root, sel) => {
    const q = [root];
    while (q.length) {
      const n = q.shift();
      const f = n.querySelector && n.querySelector(sel);
      if (f) return f;
      for (const e of (n.querySelectorAll ? n.querySelectorAll("*") : [])) if (e.shadowRoot) q.push(e.shadowRoot);
    }
    return null;
  };
  const posts = await (await fetch("http://127.0.0.1:8766/posts.json")).json();
  const p = posts[V];
  if (!p) return "sem post para " + V;

  let inp = null;
  for (let i = 0; i < 30 && !inp; i++) {
    await sl(1000);
    if (document.querySelector("ytcp-uploads-file-picker")) inp = deepFind(document, "input[type=file]");
  }
  if (!inp) return "sem input (tente /videos/upload?d=ud de novo)";

  const resp = await fetch("http://127.0.0.1:8766/" + V + ".mp4");
  if (!resp.ok) return "servidor não achou " + V;
  const fn = resp.headers.get("X-Filename") || V + ".mp4";
  const blob = await resp.blob();
  const dt = new DataTransfer();
  dt.items.add(new File([blob], fn, { type: "video/mp4" }));
  inp.files = dt.files;
  inp.dispatchEvent(new Event("change", { bubbles: true }));

  let d = null;
  for (let i = 0; i < 60 && !d; i++) { await sl(1000); d = document.querySelector("#description-textarea #textbox"); }
  if (!d) return "sem descricao";
  await sl(2500); // senão o padrão do canal sobrescreve

  const t = document.querySelector("#title-textarea #textbox");
  t.textContent = p.title;
  t.dispatchEvent(new InputEvent("input", { bubbles: true }));
  d.textContent = [
    p.hook, "",
    "📖 Passagem: " + p.passage,
    "🎧 Narração: Bíblia Ouvida — histórias da Bíblia em áudio, numa linguagem que você entende: https://bibliaouvida.com",
    "Texto-base: Bíblia Livre (BLIVRE), © 2018 Diego Santos, Mario Sérgio e Marco Teles — CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Narração adaptada a partir do texto.",
    "",
    "Comunidade no Discord: https://discord.gg/hT8EpC5mUN",
    "📨 Contato: diegofornalha@gmail.com",
    "",
    "#Shorts #Bíblia #HistóriasDaBíblia " + p.tags,
  ].join("\n");
  d.dispatchEvent(new InputEvent("input", { bubbles: true }));

  await sl(800);
  const nk = document.querySelector("tp-yt-paper-radio-button[name=VIDEO_MADE_FOR_KIDS_NOT_MFK]");
  if (nk && !nk.hasAttribute("checked")) nk.click();
  for (let i = 0; i < 3; i++) { await sl(1200); document.querySelector("ytcp-uploads-dialog #next-button").click(); }
  await sl(1500);
  document.querySelector("ytcp-uploads-dialog #second-container-expand-button").click();
  await sl(1200);
  document.querySelector("ytcp-uploads-dialog #datepicker-trigger")?.click();
  return JSON.stringify({ fn, title: t.textContent, data: p.data, hora: p.hora });
})()
