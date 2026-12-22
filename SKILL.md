---
name: agendar-shorts
description: Envia e programa Shorts no YouTube Studio pelo navegador do meu-bot (sem o seletor de arquivos do sistema), 2 por dia às 12:00 e 19:00, com título, descrição e data por vídeo. Use quando pedirem para postar, programar ou agendar vídeos/Shorts no YouTube, continuar a agenda dos Shorts ou subir a próxima leva da série.
---

# Agendar Shorts no YouTube pelo meu-bot

Fluxo testado com mais de 80 Shorts da série "Histórias da Bíblia" no canal "Diego Fornalha | Grok Bot"
(`UCeY0SKw3BIsJzVZ3W08r4tA`). O navegador do meu-bot já está logado no Studio.

## O registro do que foi postado (o painel do Estúdio bíblico lê dele)

O que já foi para o canal fica em `~/Desktop/vídeos/motor/serie/postados.json`, um registro por vN com a data e o estado
(`programado`, `publicado` ou `removido`). O módulo Vídeo bíblico mostra dele, no "Andamento da série", o total postado, o
próximo a sair, até quando vai a agenda, os removidos que esperam data nova e **quanto falta programar** (três números:
postados, prontos para programar e o total que falta, mais a lista dos prontos sem data). **Não edite o arquivo à mão**; use os
comandos abaixo, sempre no Mac (onde fica `~/Desktop/vídeos`):

```sh
P="node $HOME/Desktop/vídeos/motor/video-biblia/serie.mjs"
$P postados                                    # a lista, os removidos e os próximos horários livres
$P postado v150 "2027-02-17 12:00"             # programado (o padrão); vira "publicado" sozinho quando a data passa
$P postado v150 "2027-02-17 12:00" publicado   # já saiu
$P postado v150 removido                       # saiu do canal (apagado, recusado, envio perdido); espera data nova
$P postado v150 desmarcar                      # só para engano de marcação
$P faltam                                      # quantos faltam programar e quais já estão prontos (a conta do painel)
sh $HOME/Desktop/vídeos/motor/ferramentas/andamento.sh   # publica o registro e o andamento: depois de CADA marcação
```

- **A contagem do painel só muda quando o andamento é publicado.** Por isso o `andamento.sh` roda logo depois de cada
  `postado` (programado, removido ou desmarcado), não só no fim da leva: a pessoa clica em "Atualizar" no painel, ou
  espera os 30 s dele, e já vê o número certo. Se você esquecer ou ele falhar, o maestro dos vídeos publica sozinho em
  até 3 minutos quando o registro muda; mesmo assim, publique você.

- A data vai como `AAAA-MM-DD HH:MM`, na hora local. "16 de fev. de 2027" às 12:00 vira `2027-02-16 12:00`.
- Programar de novo um vídeo removido é só marcar `postado vN "<data nova>"`: a postagem anterior fica no histórico dele.
- O `andamento.sh` recusa se houver outro arquivo em stage no motor; nesse caso, avise e não faça commit de mais nada.

## Antes de começar

0. **Bater o registro com o canal.** Rodar `$P postados` e comparar com a lista `/videos/short` (trecho 3 de
   `scripts/checks.js`). Vídeo marcado que não está mais no canal: `$P postado vN removido`. Vídeo no canal que não está
   no registro (por exemplo, na primeira vez): marcar com a data que o Studio mostra. No fim, `andamento.sh`.
1. **Saber o próximo horário livre.** `$P postados` mostra os próximos horários livres (12:00 e 19:00, fuso local GMT-3).
   Confira com a lista `/videos/short` ordenada por data. **Os removidos vão primeiro**: reprograme cada um nos próximos
   horários livres antes de subir vídeo novo (se o arquivo for o mesmo, refaça o envio pelo fluxo abaixo).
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
8. **Marcar no registro** só depois da confirmação: `$P postado vN "AAAA-MM-DD HH:MM"`, e **publicar em seguida**:
   `sh $HOME/Desktop/vídeos/motor/ferramentas/andamento.sh`. Um vídeo, uma marcação, uma publicação: é o que baixa em 1 o
   "faltam programar" do painel na hora.
   - **Não sair da página enquanto o envio não terminar.** Se a lista mostrar "Pendente / Retomar o envio", o envio
     foi cortado e é preciso refazer.

## Quando a pessoa ajuda na aba

A pessoa às vezes adianta passos clicando na mesma aba (escolhe a data, clica em "Programar"). O app avisa: a resposta
seguinte de uma ferramenta do Navegador traz "A pessoa mexeu na sua aba…", com o que ela clicou (nome e seletor), em
que campo digitou e para onde a página foi; se você ia clicar ou digitar, a ação volta recusada uma vez ("Não fiz esta
ação…") para você ler a página antes.

- **Não refaça o passo dela.** Leia a página e a lista de Shorts e siga do estado em que ficou.
- **Marque no registro o que ela programou:** confira na lista o vídeo e a data, e rode `$P postado vN "AAAA-MM-DD HH:MM"`
  e o `andamento.sh`. Sem isso a contagem do painel não baixa, mesmo com o vídeo já programado no canal.
- **Aprenda o caminho.** Se o clique dela resolveu um passo em que você travava (a data, o calendário, o "Programar"),
  o seletor que veio no aviso é o que funciona: use-o nos próximos vídeos e anote no Diário, com a data.
- Se o aviso disser só que "a página mudou… sem clique da pessoa registrado", ninguém ajudou: é a barra de endereço
  ou o próprio site. Só leia de novo.

## No fim

- Abrir `/videos/short` e rodar o trecho 3 de `scripts/checks.js`. Cada vídeo da leva tem de estar "Programado" na data
  certa, sem "Rascunho". "Verificando…" logo depois do envio é normal.
- Desligar o servidor: `pkill -f "agendar-shorts/scripts/serve.py"`.
- Conferir `$P postados` (o total, o próximo horário livre e, na última linha, quanto falta programar) e publicar o registro
  mais uma vez: `sh $HOME/Desktop/vídeos/motor/ferramentas/andamento.sh` ("andamento: sem mudança" é o esperado se cada vídeo já foi publicado).
- Atualizar a memória da agenda com o último vN, o último horário usado, o próximo horário livre e os pendentes.
- Ao responder "quanto já foi postado", use o total do `$P postados` (ou do painel), não a contagem de cabeça.
- Ao responder "quanto falta programar" ou "quais já posso programar", use o `$P faltam`: ele dá o total que falta, a
  lista dos prontos sem data e quantos ainda estão em produção. Vídeo que você decidiu não enviar (cena repetida no
  canal) continua nessa lista: diga isso à pessoa em vez de descontar de cabeça.

## Problemas conhecidos

| Sintoma | O que fazer |
|---|---|
| "Ops! Algo deu errado" sem link | Refazer o envio. Procurar um rascunho "- #grokbot #agentesgrok" com o mesmo arquivo e apagar só com o OK do usuário |
| O diálogo de upload não abre | Usar `/videos/upload?d=ud` em vez de `content?d=ud`, ou recarregar |
| `nav_js` ou `nav_clicar` dá timeout ou erro | O envio pode ter dado certo mesmo assim. Conferir com o trecho 2 ou na lista antes de refazer |
| A aba some no meio | Abrir aba nova e conferir na lista o que já foi salvo |
| O título ou a descrição volta ao padrão do canal | A espera de 2,5 s do upload.js existe para isso. Aumentar se acontecer |
| A data salva ficou errada | Abrir `/video/<id>/edit`, clicar em Visibilidade, digitar a data e a hora, clicar em `#save-button` e depois em `ytcp-button#save` |
| Aviso "ainda estamos verificando" ao programar | É normal: clicar em "Ok" e conferir com o trecho 2 ou na lista |
| Um vídeo some do canal ou o YouTube o remove | `$P postado vN removido`; reprogramar nos próximos horários livres e marcar a data nova |
| O app do meu-bot fechou | `open -a ~/Applications/meu-bot-staging.app` |

## Descrição

O `upload.js` monta a descrição da série, com o gancho, a passagem, o crédito à Bíblia Ouvida com o link, o crédito à
Bíblia Livre CC BY 4.0, o Discord, o contato e `#Shorts #Bíblia #HistóriasDaBíblia` mais as 2 tags. Para outro canal ou
outra série, trocar esse bloco no `upload.js`.
