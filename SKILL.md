---
name: agendar-shorts
description: Envia e programa Shorts no YouTube Studio pelo navegador do meu-bot (sem o seletor de arquivos do sistema), 2 por dia às 12:00 e 19:00, com título, descrição e data por vídeo. Use quando pedirem para postar, programar ou agendar vídeos/Shorts no YouTube, continuar a agenda dos Shorts ou subir a próxima leva da série.
---

# Agendar Shorts no YouTube pelo meu-bot

Fluxo testado com mais de 80 Shorts da série "Histórias da Bíblia" no canal "Diego Fornalha | Grok Bot"
(`UCeY0SKw3BIsJzVZ3W08r4tA`). O navegador do meu-bot já está logado no Studio.

## Antes de começar

1. **Saber o próximo horário livre.** Ler a memória da agenda (agenda-youtube-shorts) ou a lista `/videos/short` ordenada
   por data. Os horários são 12:00 e 19:00, no fuso local (GMT-3).
2. **Só enviar vídeo aprovado.** Na série, o construtor grava `~/Desktop/vídeos/video/vN/*.mp4` **antes** da revisão. Se o
   revisor reprovar, o arquivo é refeito por cima. Sinais de que ainda não está pronto:
   - a pasta `revisao_NNN` do outro terminal foi mexida há pouco (NNN é o número da história, não o vN);
   - o .mp4 mudou de tamanho ou de data recentemente.

   Na dúvida, perguntar. Não armar vigia: o usuário avisa quando a leva está pronta.
3. **Evitar tema repetido.** Comparar a passagem de cada vídeo com o que já está no canal. Se repetir, usar um título
   diferente, e se a cena for a mesma, perguntar antes.
4. **Montar o `posts.json`** (um objeto por vN) numa pasta de trabalho:
   ```json
   {"v82": {"title": "Livres para Amar 🕊️ | Gálatas 5 | Histórias da Bíblia",
            "passage": "Gálatas 5:1–18",
            "hook": "Uma ou duas frases do que acontece. Em 1 minuto.",
            "tags": "#Liberdade #Gálatas5",
            "data": "19 de jan. de 2027", "hora": "19:00"}}
   ```
   - Título: `<Nome> <emoji> | <Livro Cap> | Histórias da Bíblia`.
   - O gancho e a passagem saem da narração (`~/Desktop/vídeos/audio/batepapo/NNN_*_timestamps.json`, campo
     `timestamps[].word`). Conferir até onde a narração vai para acertar a faixa de versículos.
   - A data vai no formato do seletor do Studio: "18 de jan. de 2027".
5. **Subir o servidor local:**
   `python3 ~/.claude/skills/agendar-shorts/scripts/serve.py ~/Desktop/vídeos/video <posts.json> &`
   Testar com `curl -s -r 0-10 -o /dev/null -w "%{http_code}" 127.0.0.1:8766/vN.mp4`, que deve dar 200 ou 206.

## Para cada vídeo (ferramentas `mcp__meu-bot-staging__*`)

Anunciar com `nota`. Usar **uma aba própria**, aberta com `nav_abrir nova=true`, porque o usuário costuma usar outra
aba do Studio ao mesmo tempo. Ver os donos das abas em `nav_abas`.

1. `nav_abrir aba=N url=https://studio.youtube.com/channel/<canal>/videos/upload?d=ud`.
2. Rodar `nav_js` com o conteúdo de `scripts/upload.js`, trocando `__V__` pelo vN. A volta é `{fn, title, data, hora}`.
   Conferir se o `fn` é o arquivo esperado.
3. `janela_abrir maquina=local`. **O foco é obrigatório**: sem ele, digitar e clicar falham sem dar erro.
4. Digitar a data e a hora:
   - `nav_digitar aba=N seletor="ytcp-date-picker input" texto="<data>" enter=true`
   - `nav_digitar aba=N seletor="ytcp-uploads-dialog ytcp-visibility-scheduler #time-of-day-container input" texto="<hora>" enter=true`

   **Nunca** atribuir `scheduler.model` por JS: a tela muda, mas o servidor salva a data padrão.
5. Rodar o trecho 1 de `scripts/checks.js`, que espera o link `shorts/XXXX` e mostra a data e a hora na tela.
6. `janela_abrir` e depois `nav_clicar aba=N seletor="ytcp-uploads-dialog #done-button"`. O clique só funciona assim,
   e não com `.click()` por JS.
7. Rodar o trecho 2 de `scripts/checks.js`. Se aparecer "Vídeo programado … <data> às <hora>", está certo. Se o
   diálogo fechar sem essa mensagem, conferir na lista.
   - **Não sair da página enquanto o envio não terminar.** Se a lista mostrar "Pendente / Retomar o envio", o envio
     foi cortado e é preciso refazer.

## No fim

- Abrir `/videos/short` e rodar o trecho 3 de `scripts/checks.js`. Cada vídeo da leva tem de estar "Programado" na data
  certa, sem "Rascunho". "Verificando…" logo depois do envio é normal.
- Desligar o servidor: `pkill -f "agendar-shorts/scripts/serve.py"`.
- Atualizar a memória da agenda com o último vN, o último horário usado, o próximo horário livre e os pendentes.

## Problemas conhecidos

| Sintoma | O que fazer |
|---|---|
| "Ops! Algo deu errado" sem link | Refazer o envio. Procurar um rascunho "- #grokbot #agentesgrok" com o mesmo arquivo e apagar só com o OK do usuário |
| O diálogo de upload não abre | Usar `/videos/upload?d=ud` em vez de `content?d=ud`, ou recarregar |
| `nav_js` ou `nav_clicar` dá timeout ou erro | O envio pode ter dado certo mesmo assim. Conferir com o trecho 2 ou na lista antes de refazer |
| A aba some no meio | Abrir aba nova e conferir na lista o que já foi salvo |
| O título ou a descrição volta ao padrão do canal | A espera de 2,5 s do upload.js existe para isso. Aumentar se acontecer |
| A data salva ficou errada | Abrir `/video/<id>/edit`, clicar em Visibilidade, digitar a data e a hora, clicar em `#save-button` e depois em `ytcp-button#save` |
| O app do meu-bot fechou | `open -a ~/Applications/meu-bot-staging.app` |

## Descrição

O `upload.js` monta a descrição da série, com o gancho, a passagem, o crédito à Bíblia Ouvida com o link, o crédito à
Bíblia Livre CC BY 4.0, o Discord, o contato e `#Shorts #Bíblia #HistóriasDaBíblia` mais as 2 tags. Para outro canal ou
outra série, trocar esse bloco no `upload.js`.
