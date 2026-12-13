// Trechos para nav_js durante o agendamento.

// 1) Depois de digitar data e hora: espera o link do Short e confere o que está na tela.
(async()=>{for(let i=0;i<40;i++){const D=document.querySelector("ytcp-uploads-dialog");if(/shorts\/[\w-]{11}/.test(D.innerHTML))break;await new Promise(r=>setTimeout(r,1500));}const D=document.querySelector("ytcp-uploads-dialog");const s=D.querySelector("ytcp-visibility-scheduler");return JSON.stringify({link:(D.innerHTML.match(/shorts\/[\w-]{11}/)||[])[0],data:s?.textContent.replace(/\s+/g," ").slice(0,40),hora:s?.querySelector("#time-of-day-container input")?.value})})()

// 2) Depois de clicar em Programar (nav_clicar): espera "Vídeo programado" ou o diálogo fechar.
(async()=>{for(let i=0;i<40;i++){const s=document.querySelector("ytcp-video-share-dialog");const D=document.querySelector("ytcp-uploads-dialog");if((s&&s.offsetParent&&/programado/i.test(s.textContent))||!D?.offsetParent)break;if(/Verificações concluídas/.test(D.textContent)){D.querySelector("#done-button").click();}await new Promise(r=>setTimeout(r,2000));}const s=document.querySelector("ytcp-video-share-dialog");const D=document.querySelector("ytcp-uploads-dialog");return JSON.stringify({aberto:!!D?.offsetParent,share:s&&s.offsetParent?s.textContent.replace(/\s+/g," ").slice(0,120):""})})()

// 3) Na lista /videos/short: título + status + data das últimas linhas.
(async()=>{await new Promise(r=>setTimeout(r,4000));return [...document.querySelectorAll("ytcp-video-row")].slice(0,24).map(r=>{const t=r.textContent.replace(/\s+/g," ");const ti=(r.querySelector("#video-title")?.textContent||"").trim().slice(0,45);const m=t.match(/(Programado|Rascunho|Privado|Público|Pendente)\s+(\d+ de \w+\.? de \d{4})?/);return ti+" | "+(m?m[0]:"?")}).join("\n")})()
