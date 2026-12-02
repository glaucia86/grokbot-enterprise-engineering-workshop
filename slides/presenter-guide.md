# Guia de palco · 11:00–12:00 BRT · 11 de dezembro de 2026

Abra a [lista de pré-voo e evidências](../docs/workshop/FACILITATOR-GUIDE.md) e os [perfis dos bots](grokbot-profiles.md) antes do evento. O deck publicado no GitHub Pages e a prévia local (`bun run slides:preview`, `http://127.0.0.1:4173/workshop/`) são a mesma edição: a tecla **S** abre este roteiro na janela de notas. Cada slide tem `data-timing`, então o cronômetro de ritmo mostra se você está adiantada ou atrasada. Compartilhe só a janela do slide, use o segundo monitor para ler e troque a janela compartilhada explicitamente a cada demo. **F** ativa tela cheia. As notas fazem parte do HTML publicado; os prompts dos bots em `grokbot-profiles.md` não.

Leia em voz alta apenas o inglês de **Say it**. A tradução serve para ensaio. Instruções de palco e planos de recuperação não fazem parte da fala. Os horários são de Brasília e os números `slide i/20` seguem a posição real no deck. A contagem de cliques inclui só as revelações dentro do slide; os botões de cronômetro são clicados com o mouse.

Marcos fixos: votação de abertura no slide 3, hipótese da turma no slide 10, limite da mudança ao vivo às **11:35**, votação do PR no slide 16 (resposta esperada: **HOLD**), perguntas de **11:55 a 11:59** e passagem para a Debbie às **12:00**.

Selos de evidência no deck: **Historical** (gravado antes, identificado pelo SHA), **Expected** (o que a checagem deve mostrar), **Live** (só depois de aparecer no terminal), **Prepared** (referência verificada, anunciada em voz alta) e **Exercise** (montado para uma votação).

<!-- slide:start -->
### 11:00–11:01 BRT · 1 min · slide 1/20 · block 0 · Open · 0 clicks

**Welcome to Northstar**

#### Hands-on · Passo a passo

**EN** Before 11:00, open the deck at `#/start` (GitHub Pages or `bun run slides:preview`), press F for full screen and S for notes. Move the notes popup to your reading screen. Share only the full-screen slide window. At 11:00, click the elapsed timer in the popup to reset it; the pacing timer follows each slide's budget.

**PT-BR** Antes das 11:00, abra o deck em `#/start` (GitHub Pages ou `bun run slides:preview`), use F para tela cheia e S para as notas. Mova as notas para a tela de leitura. Compartilhe só a janela do slide. Às 11:00, clique no cronômetro da janela de notas para zerá-lo; o ritmo segue o orçamento de cada slide.

**EN** ✅ The shared screen shows the title, the event chip and five bots. Your reading screen shows this script and the pacing timer.

**PT-BR** ✅ A tela compartilhada mostra o título, o selo do evento e os cinco bots. Na sua tela aparecem este roteiro e o cronômetro de ritmo.

**EN** ⚠️ If S opens nothing, allow pop-ups for the local page and press S again. Keep this Markdown guide open as a backup.

**PT-BR** ⚠️ Se S não abrir nada, permita pop-ups para a página local e tente de novo. Deixe este guia Markdown aberto como reserva.

#### Say it · Fale (leia em voz alta)

**Opening · Abertura**

**EN** Welcome, everyone. I’m Glaucia. In the next hour, you’ll help me review a change to a purchasing system that moves money for a fictional company. Five Grok Bots will work this incident with me, and I’ll create every one of them live. Twice I’ll ask you to decide something in the chat, and once I’ll ask you for a hypothesis. You can take part right from your seat.

**PT-BR** Boas-vindas! Eu sou a Glaucia. Na próxima hora, vocês vão me ajudar a revisar uma mudança em um sistema de compras que movimenta dinheiro de uma empresa fictícia. Cinco Grok Bots vão trabalhar neste incidente comigo, e vou criar cada um deles ao vivo. Duas vezes vou pedir uma decisão no chat e uma vez vou pedir uma hipótese. Dá para participar daí mesmo.

#### ✂️ If you are late · Se atrasar

**EN** Skip the bots sentence. Say “You’re the reviewers today” and advance.

**PT-BR** Pule a frase sobre os bots. Diga “You’re the reviewers today” e avance.

<!-- slide:follow-along -->
### 11:01–11:03 BRT · 2 min · slide 2/20 · block 0 · Open · 0 clicks

**Tell the room how to start**

#### Hands-on · Passo a passo

**EN** Stay on the deck; do not open any repository yet. Point to the three cards from left to right. Leave the slide up for about a minute so people can start the Section 4 block while you talk. Ask the organizer to answer file requests in the chat.

**PT-BR** Fique no deck; não abra nenhum repositório ainda. Aponte os três cartões da esquerda para a direita. Deixe o slide visível por cerca de um minuto para a turma começar o bloco da seção 4 enquanto você fala. Peça à organização que responda no chat a quem precisar dos arquivos.

**EN** ✅ The room knows it needs `starter.bundle` or `guided.bundle` plus the matching `manifest.json`, and that Section 4 creates `fix/ph42-my-attempt`.

**PT-BR** ✅ A turma sabe que precisa de `starter.bundle` ou `guided.bundle` mais o `manifest.json` correspondente, e que a seção 4 cria `fix/ph42-my-attempt`.

**EN** ⚠️ If several people report missing files, do not troubleshoot on stage. Repeat that they can follow your screen and that the organizer will help in the chat.

**PT-BR** ⚠️ Se várias pessoas disserem que não têm os arquivos, não resolva no palco. Repita que podem acompanhar sua tela e que a organização ajuda pelo chat.

#### Say it · Fale (leia em voz alta)

**Follow along · Acompanhe**

**EN** If you’re following along, you’ll need two files from the workshop organizer: your assigned bundle and its matching manifest. Open section 4 of the Participant Guide and follow the Bash or PowerShell steps for your machine. They’ll check your copy and create a branch for your own work. If you’re still waiting for the files, you can follow my screen for now.

**PT-BR** Se vocês estiverem acompanhando, vão precisar de dois arquivos da organização do workshop: o bundle designado e o manifesto correspondente. Abram a seção 4 do Participant Guide e sigam os passos de Bash ou PowerShell para a sua máquina. Eles conferem a cópia e criam uma branch para o trabalho de vocês. Se ainda estiverem esperando os arquivos, podem acompanhar minha tela por enquanto.

**One boundary · Um limite**

**EN** One request: please don’t clone the public GitHub repository for the exercise. It’s the authoring repository, and it contains the answers. Your bundle has everything you need.

**PT-BR** Um pedido: não clonem o repositório público do GitHub para o exercício. Ele é o repositório de autoria e contém as respostas. O bundle de vocês tem tudo o que é necessário.

#### ✂️ If you are late · Se atrasar

**EN** Read only the first paragraph and advance.

**PT-BR** Leia só o primeiro parágrafo e avance.

<!-- slide:trust -->
### 11:03–11:05 BRT · 2 min · slide 3/20 · block 0 · Open · 0 clicks

**Ask for a prediction**

#### Hands-on · Passo a passo

**EN** Point to the $10,000 center, then to A and B. Ask the question, then click **Start 30 s timer** on the slide. Read one or two answers aloud when the ring runs out.

**PT-BR** Aponte o centro de US$ 10 mil e depois A e B. Faça a pergunta e clique em **Start 30 s timer** no slide. Leia uma ou duas respostas quando o anel terminar.

**EN** ✅ People can vote zero, one or two without opening the lab. The timer turns amber at zero.

**PT-BR** ✅ A turma consegue votar zero, um ou dois sem abrir o lab. O cronômetro fica âmbar ao zerar.

**EN** ⚠️ If the chat is quiet, reason through the subtraction aloud. Keep the observed starter result for slide 9 and the PR question for slide 16.

**PT-BR** ⚠️ Se o chat ficar quieto, explique a subtração em voz alta. Guarde o resultado observado no starter para o slide 9 e a pergunta sobre o PR para o slide 16.

#### Say it · Fale (leia em voz alta)

**Vote · Votação**

**EN** Let’s start with a vote. Engineering has ten thousand dollars left. Two buyers each request seven thousand, and both approvals arrive at the same time. How many should succeed? Put your answer in the chat.

**PT-BR** Vamos começar com uma votação. A Engenharia tem dez mil dólares disponíveis. Duas pessoas pedem sete mil cada, e as duas aprovações chegam ao mesmo tempo. Quantas devem passar? Coloquem a resposta no chat.

**After the timer · Depois do cronômetro**

**EN** I’d expect one. I don’t need to predict which buyer wins. I do need to know what happens to the money and to the other request. Let’s look at the record a reviewer can actually see.

**PT-BR** Eu esperaria uma. Não preciso prever quem ganha. Preciso saber o que acontece com o dinheiro e com o outro pedido. Vamos ver o registro que uma pessoa revisora consegue consultar.

#### ✂️ If you are late · Se atrasar

**EN** Skip the timer. Take a show of hands for one approval and continue.

**PT-BR** Pule o cronômetro. Peça que levantem a mão para uma aprovação e prossiga.

<!-- slide:incident -->
### 11:05–11:06 BRT · 1 min · slide 4/20 · block 0 · Open · 0 clicks

**The turning point: the system said yes twice**

#### Hands-on · Passo a passo

**EN** Let the capture sit for five seconds before you speak. Point to the red banner, then to the two Approved badges, then to −$4,000 in the ledger.

**PT-BR** Deixe a captura na tela por cinco segundos antes de falar. Aponte o aviso vermelho, depois os dois selos Approved e por fim −US$ 4 mil no livro.

**EN** ✅ The room connects its vote to a real outcome: two approvals, $14,000 committed, Engineering $4,000 over.

**PT-BR** ✅ A turma liga o voto a um resultado real: duas aprovações, US$ 14 mil comprometidos, Engenharia US$ 4 mil acima.

**EN** ⚠️ This is a prepared capture from the starter rehearsal. Say so; the live failure comes on slide 9.

**PT-BR** ⚠️ É uma captura preparada do ensaio do starter. Diga isso; a falha ao vivo vem no slide 9.

#### Say it · Fale (leia em voz alta)

**The reveal · A revelação**

**EN** Most of you said one. Here is what the system actually did. This is a prepared capture from our rehearsal of the starter: Monday morning, Finance opens the approval workspace and finds Engineering four thousand dollars over its allocation. Both buyers were told yes. Nobody approved that four thousand dollars, and yet it was committed. The rest of this hour is about one question: what evidence would make you trust the fix?

**PT-BR** A maioria de vocês disse uma. Eis o que o sistema realmente fez. Esta é uma captura preparada do ensaio do starter: segunda de manhã, o Financeiro abre o workspace de aprovações e encontra a Engenharia quatro mil dólares acima do orçamento. As duas pessoas ouviram sim. Ninguém aprovou esses quatro mil dólares, e mesmo assim eles foram comprometidos. O resto desta hora gira em torno de uma pergunta: que evidência faria vocês confiarem na correção?

#### ✂️ If you are late · Se atrasar

**EN** Read only the last two sentences and advance.

**PT-BR** Leia apenas as duas últimas frases e avance.

<!-- slide:trust-pyramid -->
### 11:06–11:08 BRT · 2 min · slide 5/20 · block 1 · Frame · 5 clicks

**Every check was green**

#### Hands-on · Passo a passo

**EN** Press the right arrow five times. The layers build from the base up. Pause on the third (runtime), which is highlighted.

**PT-BR** Aperte a seta direita cinco vezes. As camadas sobem a partir da base. Pause na terceira (runtime), que está destacada.

**EN** ✅ All five layers are visible after the fifth press, with runtime verification in the accent color.

**PT-BR** ✅ As cinco camadas ficam visíveis depois do quinto toque, com a verificação em runtime destacada.

**EN** ⚠️ If you advance too far, return to `#/trust-pyramid/4`.

**PT-BR** ⚠️ Se avançar demais, volte para `#/trust-pyramid/4`.

#### Say it · Fale (leia em voz alta)

**Clicks 1–2 · Cliques 1–2**

**EN** How did this ship? Every check was green. The base is the codebase: types, modules, money in integer cents. Then deterministic checks: lint rules, database constraints, unit tests. A unit test can prove that ten minus seven is three. It cannot prove what happens when two people press approve at the same moment.

**PT-BR** Como isso chegou à produção? Todas as checagens estavam verdes. A base é o código: tipos, módulos, dinheiro em centavos inteiros. Depois vêm as checagens determinísticas: regras de lint, restrições no banco, testes unitários. Um teste unitário prova que dez menos sete dá três. Ele não prova o que acontece quando duas pessoas aprovam no mesmo instante.

**Clicks 3–5 · Cliques 3–5**

**EN** That is the job of runtime verification: real requests against a real database, then count what was written. Above it, a formal model explores orderings we didn’t think to test. And at the top, a human decides whether all of that covers this change. As we climb, keep one question in mind: what observation could prove our claim wrong?

**PT-BR** Esse é o papel da verificação em runtime: requisições reais contra um banco real, contando o que foi gravado. Acima dela, um modelo formal explora ordens que não pensamos em testar. E no topo, uma pessoa decide se tudo isso cobre a mudança. Enquanto subimos, guardem uma pergunta: que observação poderia mostrar que nossa afirmação está errada?

#### ✂️ If you are late · Se atrasar

**EN** Reveal all five and explain only why a unit test missed the race.

**PT-BR** Revele as cinco e explique apenas por que o teste unitário não pegou a corrida.

<!-- slide:procurement-hub -->
### 11:08–11:09 BRT · 1 min · slide 6/20 · block 1 · Frame · 0 clicks

**The rule the code broke**

#### Hands-on · Passo a passo

**EN** Point to the equation, then to the 409 loop on PENDING in the state diagram.

**PT-BR** Aponte a equação e depois o laço 409 em PENDING no diagrama de estados.

**EN** ✅ The room can name the expected outcome: one approval, one 409, the other request still pending.

**PT-BR** ✅ A turma consegue dizer o resultado esperado: uma aprovação, um 409 e o outro pedido ainda pendente.

**EN** ⚠️ Keep this slide on the contract. The mechanism of the failure belongs after the room hypothesis.

**PT-BR** ⚠️ Mantenha este slide no contrato. O mecanismo da falha fica para depois da hipótese da turma.

#### Say it · Fale (leia em voz alta)

**Lead’s brief · Missão do Lead**

**EN** In a few minutes PH Lead will receive this contract. Available is allocated minus committed, and it never goes below zero [INV-01, INV-02]. A decision can approve or reject a pending request. But a refused approval is not a rejection: when there isn’t enough budget, the API answers 409 and the request simply stays pending. That gives Engineer a precise target and Quality numbers to compare.

**PT-BR** Em poucos minutos o PH Lead vai receber este contrato. Disponível é alocado menos comprometido, e nunca fica abaixo de zero [INV-01, INV-02]. Uma decisão pode aprovar ou rejeitar um pedido pendente. Mas uma aprovação recusada não é uma rejeição: sem orçamento, a API responde 409 e o pedido continua pendente. Isso dá ao Engineer um alvo preciso e ao Quality números para comparar.

#### ✂️ If you are late · Se atrasar

**EN** Read the equation and the 409 rule, then advance.

**PT-BR** Leia a equação e a regra do 409 e avance.

<!-- slide:boundaries -->
### 11:09–11:11 BRT · 2 min · slide 7/20 · block 1 · Frame · 1 click

**Follow the write path**

#### Hands-on · Passo a passo

**EN** Trace browser → route → domain and application → database. Click once for the command, switch to the terminal in the demo checkout and run `bun run verify:architecture`. Return to the deck.

**PT-BR** Siga navegador → rota → domínio e aplicação → banco. Clique uma vez para o comando, troque para o terminal do checkout de demo e execute `bun run verify:architecture`. Volte ao deck.

**EN** ✅ The check prints `"status":"pass"` because ESLint rejects the five prohibited fixtures. Read the actual terminal result, not the slide.

**PT-BR** ✅ A checagem imprime `"status":"pass"` porque o ESLint rejeita as cinco fixtures proibidas. Leia o resultado real do terminal, não o slide.

**EN** ⚠️ If the command stalls, stop it, say the live check is BLOCKED, and continue. Do not quote a prepared result as live.

**PT-BR** ⚠️ Se o comando travar, interrompa, diga que a checagem ao vivo está BLOCKED e siga. Não cite um resultado preparado como se fosse ao vivo.

#### Say it · Fale (leia em voz alta)

**Follow the arrows · Siga as setas**

**EN** The browser sends a decision. The server resolves the user, tenant and approval limit from its session and membership records, never from the request body. The application calls a repository interface. Domain rules deal in integer cents. Only the infrastructure adapter turns this decision into database writes. That gives our engineer a small area to inspect.

**PT-BR** O navegador envia uma decisão. O servidor obtém usuário, tenant e limite pela sessão e pelo vínculo cadastrado, nunca pelo corpo da requisição. A aplicação chama a interface de repositório. As regras de domínio trabalham em centavos inteiros. Só o adaptador de infraestrutura transforma a decisão em gravações no banco. Assim delimitamos a área de investigação.

**Click 1 · Clique 1**

**EN** Watch what this command tries. It includes deliberately invalid imports. If those were accepted, the guard would have failed. Passing gives us evidence about dependency direction. It says nothing yet about two buyers acting together. That’s a job for a team, so let’s build one.

**PT-BR** Vejam o que o comando tenta. Ele inclui imports intencionalmente inválidos. Se fossem aceitos, a proteção teria falhado. Passar nos dá evidência sobre a direção das dependências. Ainda não diz nada sobre dois compradores agindo juntos. Isso é trabalho para um time, então vamos montar um.

#### ✂️ If you are late · Se atrasar

**EN** Skip the terminal. Read the command on the slide, say you’ll run it in the demo, and advance at 11:11.

**PT-BR** Pule o terminal. Leia o comando no slide, diga que ele roda na demo e avance às 11:11.

<!-- slide:live-demo -->
### 11:11–11:19 BRT · 8 min · slide 8/20 · block 2 · Live demo · 5 clicks

**Live demo starts: create the five bots**

#### Hands-on · Passo a passo

**EN** Read the runway and the evidence labels for 30 seconds. Switch the shared window to the clean Grok Bot app. For each bot in `grokbot-profiles.md` order: **+ → Create a Bot**, type the name, pick the listed shape and color, choose **Create**, paste the whole role block and send. Say its one-line role while it is created. Do not wait for each reply. After the fifth bot, return to the deck and press the right arrow once per bot while you read which ones have replied.

**PT-BR** Leia o roteiro e os selos de evidência por 30 segundos. Troque a janela compartilhada para o app limpo do Grok Bot. Para cada bot, na ordem de `grokbot-profiles.md`: **+ → Create a Bot**, digite o nome, escolha forma e cor indicadas, clique em **Create**, cole o bloco inteiro do papel e envie. Fale a linha do papel enquanto ele é criado. Não espere cada resposta. Depois do quinto bot, volte ao deck e aperte a seta direita uma vez por bot enquanto lê quais já responderam.

**EN** ✅ Five bots appear in the sidebar, each with its role message sent. The roster on the slide shows five Created badges.

**PT-BR** ✅ Cinco bots aparecem na barra lateral, cada um com a mensagem do papel enviada. A lista no slide mostra cinco selos Created.

**EN** ⚠️ If one creation stalls for more than 90 seconds, open **Hidden Bots**, choose **Show in sidebar** for that bot’s prepared backup and say so aloud. If the account is unavailable, read the roles from this slide and mark the bot steps BLOCKED. At 11:19, move on whatever the state.

**PT-BR** ⚠️ Se uma criação travar por mais de 90 segundos, abra **Hidden Bots**, escolha **Show in sidebar** no backup preparado daquele bot e diga isso em voz alta. Se a conta estiver indisponível, leia os papéis deste slide e marque as etapas dos bots como BLOCKED. Às 11:19, siga em frente em qualquer estado.

#### Say it · Fale (leia em voz alta)

**The runway · O roteiro**

**EN** This is where the live demo begins, and it runs until about eleven forty-five. First, we create the team. Then PH Lead scopes the incident and we watch the starter fail. Then you give me a hypothesis, before any code. Then we compare designs and patch, Quality and Security verify the same commit, and Platform assembles the evidence for a draft pull request. Every result carries a label. I’ll only call something live once you’ve seen it in my terminal. And if the live patch isn’t ready at eleven thirty-five, I’ll switch to our verified reference and tell you.

**PT-BR** Aqui começa a demo ao vivo, que vai até cerca de onze e quarenta e cinco. Primeiro, criamos o time. Depois o PH Lead delimita o incidente e vemos o starter falhar. Depois vocês me dão uma hipótese, antes de qualquer código. Em seguida comparamos os designs e aplicamos a mudança, Quality e Security verificam o mesmo commit e Platform monta as evidências para um rascunho de pull request. Cada resultado tem um selo. Só chamo algo de ao vivo depois de vocês verem no meu terminal. E se a mudança ao vivo não estiver pronta às onze e trinta e cinco, troco para a referência verificada e aviso vocês.

**While creating · Durante a criação**

**EN** First, PH Lead. Lead owns scope: the mission, the acceptance checks and who gets each handoff. It doesn’t write code. Next, PH Engineer, the only bot allowed to write application code. Its first job is a hypothesis, not a patch. PH Quality checks the exact candidate independently, with its own checkout and database, and compares the responses with what was stored. PH Security reviews the same commit for tenant isolation and approval limits, including a retry after someone loses their role. And PH Platform keeps the evidence honest: which commit was tested, by which run, and whether the evidence survives cleanup.

**PT-BR** Primeiro, o PH Lead. Lead cuida do escopo: a missão, as checagens de aceite e quem recebe cada repasse. Ele não escreve código. Depois, o PH Engineer, o único bot que pode escrever código da aplicação. Sua primeira tarefa é uma hipótese, não um patch. O PH Quality verifica o candidato exato de forma independente, com checkout e banco próprios, e compara as respostas com o que foi gravado. O PH Security revisa o mesmo commit quanto a isolamento de tenant e limites de aprovação, incluindo a repetição depois que alguém perde o papel. E o PH Platform mantém a evidência honesta: qual commit foi testado, em qual execução, e se a evidência sobrevive à limpeza.

**Back on the deck · De volta ao deck**

**EN** Each bot got the same scenario and the same rules: work only from what I share, never claim a pass from a command it only suggested, and leave the merge to me. Their cloud computer can’t see the database on this laptop, so I run the commands here and share sanitized results.

**PT-BR** Cada bot recebeu o mesmo cenário e as mesmas regras: trabalhar só com o que eu compartilho, nunca declarar pass de um comando apenas sugerido e deixar o merge comigo. O computador na nuvem não enxerga o banco deste notebook, então eu executo os comandos aqui e compartilho resultados sanitizados.

#### ✂️ If you are late · Se atrasar

**EN** Create the bots without the per-bot lines. Read only “The runway” and leave the readiness replies for later.

**PT-BR** Crie os bots sem as falas de cada um. Leia apenas “The runway” e deixe as respostas iniciais para depois.

<!-- slide:reproduce -->
### 11:19–11:23 BRT · 4 min · slide 9/20 · block 2 · Live demo · 0 clicks

**Kick off and watch the starter fail**

#### Hands-on · Passo a passo

**EN** In Grok Bot, open a group with the five bots and send the kickoff from `grokbot-profiles.md` to PH Lead. Switch to the terminal of the `workshop/starter` demo checkout and run `bun run ph42:reproduce`. Point to the exit code, `httpStatuses`, and the `after` budget. Refresh `http://127.0.0.1:3000` to show the red OVERSPENT state. Return to the slide and point to its Historical label.

**PT-BR** No Grok Bot, abra um grupo com os cinco bots e envie ao PH Lead o kickoff de `grokbot-profiles.md`. Troque para o terminal do checkout de demo em `workshop/starter` e execute `bun run ph42:reproduce`. Aponte o código de saída, `httpStatuses` e o orçamento em `after`. Recarregue `http://127.0.0.1:3000` para mostrar o estado OVERSPENT em vermelho. Volte ao slide e aponte o selo Historical.

**EN** ✅ Live: exit `1`, `[200, 200]`, `committedBudgetMinor: 1400000`, `availableBudgetMinor: -400000`, `violatedInvariants: ["INV-01", "INV-02"]`. The slide shows the same pattern from historical run `5377971`.

**PT-BR** ✅ Ao vivo: saída `1`, `[200, 200]`, `committedBudgetMinor: 1400000`, `availableBudgetMinor: -400000`, `violatedInvariants: ["INV-01", "INV-02"]`. O slide mostra o mesmo padrão da execução histórica `5377971`.

**EN** ⚠️ If the live run fails to start or stalls, mark it BLOCKED aloud and teach from the historical capture, naming `5377971` as its source. Never describe the capture as a fresh run.

**PT-BR** ⚠️ Se a execução ao vivo não iniciar ou travar, diga em voz alta que está BLOCKED e ensine pela captura histórica, citando `5377971` como origem. Nunca descreva a captura como uma execução nova.

#### Say it · Fale (leia em voz alta)

**Kickoff · Kickoff**

**EN** I’ve just sent PH Lead the kickoff: the acceptance contract, the starter provenance, and one rule for Engineer: hypothesis first. Now the failure itself. I’m running the reproduction against the starter on this laptop. It sends two real approvals at the same time and reads PostgreSQL before and after.

**PT-BR** Acabei de enviar o kickoff ao PH Lead: o contrato de aceite, a procedência do starter e uma regra para Engineer: hipótese primeiro. Agora, a falha. Estou executando a reprodução contra o starter neste notebook. Ela envia duas aprovações reais ao mesmo tempo e lê o PostgreSQL antes e depois.

**In the terminal · No terminal**

**EN** This one is live: exit code one, two responses of two hundred, fourteen thousand dollars committed and minus four thousand available. Both buyers were told yes. If you’re following along, your starter copy fails the same way, on either edition.

**PT-BR** Esta é ao vivo: saída um, duas respostas duzentos, catorze mil dólares comprometidos e menos quatro mil disponíveis. As duas pessoas ouviram sim. Quem estiver acompanhando verá a cópia do starter falhar do mesmo jeito, nas duas edições.

**On the slide · No slide**

**EN** What you see on the slide is a historical capture from revision 5377971, recorded in rehearsal. It shows the same overrun, and I keep it so that if a live run ever fails on stage, you know exactly which evidence I’m falling back to. Follow the money: two commitments of seven thousand against ten thousand allocated. If I had looked only at either status code, I would have missed the problem.

**PT-BR** O que vocês veem no slide é uma captura histórica da revisão 5377971, gravada no ensaio. Ela mostra o mesmo estouro, e eu a mantenho para que, se uma execução ao vivo falhar no palco, vocês saibam exatamente qual evidência estou usando. Sigam o dinheiro: dois compromissos de sete mil contra dez mil alocados. Se eu olhasse só um dos códigos de resposta, perderia o problema.

#### ✂️ If you are late · Se atrasar

**EN** Skip the browser refresh. Read exit code, response pair and available amount from the terminal, then advance at 11:23.

**PT-BR** Pule o recarregamento do navegador. Leia saída, par de respostas e disponível no terminal e avance às 11:23.

<!-- slide:hypothesis -->
### 11:23–11:26 BRT · 3 min · slide 10/20 · block 2 · Live demo · 0 clicks

**Give the room time for a hypothesis**

#### Hands-on · Passo a passo

**EN** Read the four observed facts. Click **Start 90 s timer**. While it runs, keep the deck shared, and paste the Participant Guide §14 agent prompt into PH Engineer’s chat without sharing that window. When the ring runs out, read two or three hypotheses aloud.

**PT-BR** Leia os quatro fatos observados. Clique em **Start 90 s timer**. Enquanto ele corre, mantenha o deck compartilhado e cole o prompt da seção 14 do Participant Guide no chat do PH Engineer, sem compartilhar essa janela. Quando o anel terminar, leia duas ou três hipóteses em voz alta.

**EN** ✅ The room proposes testable sentences before any code or design is shown. Engineer receives the same task: form and test its own hypothesis.

**PT-BR** ✅ A turma propõe frases testáveis antes de ver qualquer código ou design. Engineer recebe a mesma tarefa: formular e testar a própria hipótese.

**EN** ⚠️ If the chat stays quiet after the timer, offer a template without naming a fix: “If both approvals read the balance before either one writes, we’d see two commitments.” Do not show Engineer’s reply until the next slide.

**PT-BR** ⚠️ Se o chat continuar quieto depois do cronômetro, ofereça um modelo sem citar correção: “If both approvals read the balance before either one writes, we’d see two commitments.” Não mostre a resposta do Engineer antes do próximo slide.

#### Say it · Fale (leia em voz alta)

**Before the timer · Antes do cronômetro**

**EN** Before I show you a single line of code, I want your hypothesis. Here’s what we observed. Both requests are valid. They have different IDs. They charge the same cost center. And the ledger holds fourteen thousand against ten. Write one sentence in the chat: if something is true, then we would observe something specific. I’m giving PH Engineer the same instruction, step three of the agent prompt in section fourteen of your guide. You have ninety seconds.

**PT-BR** Antes de mostrar uma única linha de código, quero a hipótese de vocês. Eis o que observamos. Os dois pedidos são válidos. Têm IDs diferentes. Usam o mesmo centro de custo. E o livro registra catorze mil contra dez. Escrevam uma frase no chat: se algo for verdade, então observaríamos algo específico. Estou dando ao PH Engineer a mesma instrução, o passo três do prompt da seção catorze do guia. Vocês têm noventa segundos.

**After the timer · Depois do cronômetro**

**EN** Let me read a few. Notice which ones I can test: they predict an observation we could see in the database or the responses. Keep yours in mind. From the next slide on, I’m showing the authorized technical comparison, so you can check your hypothesis against it.

**PT-BR** Vou ler algumas. Percebam quais consigo testar: elas preveem uma observação que veríamos no banco ou nas respostas. Guardem a de vocês. A partir do próximo slide, mostro a comparação técnica autorizada, para que possam conferir a hipótese de vocês.

#### ✂️ If you are late · Se atrasar

**EN** Keep the vote but use a 45-second pause instead of the full timer. Read one hypothesis and advance.

**PT-BR** Mantenha a votação, mas faça uma pausa de 45 segundos em vez do cronômetro completo. Leia uma hipótese e avance.

<!-- slide:race -->
### 11:26–11:28 BRT · 2 min · slide 11/20 · block 2 · Live demo · 3 clicks

**Trace the starter interleaving**

#### Hands-on · Passo a passo

**EN** Press the right arrow three times: the reads, the posts, then the responses and the result box. Trace A on the left and B on the right.

**PT-BR** Aperte a seta direita três vezes: as leituras, os lançamentos e depois as respostas com o resultado. Aponte A à esquerda e B à direita.

**EN** ✅ Both transactions read $10,000, both post $7,000, both return 200, and the result box shows −$4,000.

**PT-BR** ✅ As duas transações leem US$ 10 mil, as duas lançam US$ 7 mil, as duas retornam 200 e o resultado mostra −US$ 4 mil.

**EN** ⚠️ If fragments get out of sync, open `#/race/2` and narrate from the top.

**PT-BR** ⚠️ Se os fragmentos saírem de sincronia, abra `#/race/2` e narre de cima para baixo.

#### Say it · Fale (leia em voz alta)

**Clicks 1–3 · Cliques 1–3**

**EN** From here on I’m showing the authorized technical comparison. This is the starter path. Transaction A reads the Engineering row: ten thousand. So does B, because nothing makes it wait. A posts seven thousand. B posts seven thousand on a balance that is already out of date. Both return two hundred, and the row ends four thousand over. Compare this with your hypotheses: who predicted two reads before either write?

**PT-BR** A partir daqui, mostro a comparação técnica autorizada. Este é o caminho do starter. A transação A lê a linha da Engenharia: dez mil. B também, porque nada a faz esperar. A lança sete mil. B lança sete mil sobre um saldo já desatualizado. As duas retornam duzentos, e a linha termina quatro mil acima. Comparem com as hipóteses: quem previu duas leituras antes de qualquer gravação?

#### ✂️ If you are late · Se atrasar

**EN** Reveal all three steps together and read only the result box.

**PT-BR** Revele os três passos de uma vez e leia apenas o resultado.

<!-- slide:runtime -->
### 11:28–11:30 BRT · 2 min · slide 12/20 · block 2 · Live demo · 3 clicks

**Trace the reference design**

#### Hands-on · Passo a passo

**EN** Same layout as the previous slide. Press the right arrow three times and pause on WAIT.

**PT-BR** Mesmo layout do slide anterior. Aperte a seta direita três vezes e pause em WAIT.

**EN** ✅ A locks and reads, B waits; A posts $7,000, B reads $3,000; A gets 200, B gets 409, and $3,000 stays available.

**PT-BR** ✅ A bloqueia e lê, B espera; A lança US$ 7 mil, B lê US$ 3 mil; A recebe 200, B recebe 409 e US$ 3 mil continuam disponíveis.

**EN** ⚠️ If fragments get out of sync, open `#/runtime/2` and narrate from the top.

**PT-BR** ⚠️ Se os fragmentos saírem de sincronia, abra `#/runtime/2` e narre de cima para baixo.

#### Say it · Fale (leia em voz alta)

**Clicks 1–3 · Cliques 1–3**

**EN** Here is the reference design for the same two requests. A reaches the Engineering row first and locks it while it reads. B has to wait at that same row; locking purchase A alone would leave B free to read the old balance. A posts seven thousand and its transaction ends. Only then does B read, and it sees three thousand. B gets a budget conflict and stays pending. Nobody rejected that purchase. The system refused this attempt to approve it.

**PT-BR** Este é o design de referência para os mesmos dois pedidos. A chega primeiro à linha da Engenharia e a bloqueia enquanto lê. B precisa esperar nessa mesma linha; bloquear só o pedido A deixaria B livre para ler o saldo antigo. A lança sete mil e sua transação termina. Só então B lê, e vê três mil. B recebe um conflito de orçamento e continua pendente. Ninguém rejeitou a compra. O sistema recusou esta tentativa de aprová-la.

#### ✂️ If you are late · Se atrasar

**EN** Reveal all three steps and keep only the WAIT and the 409.

**PT-BR** Revele os três passos e preserve apenas o WAIT e o 409.

<!-- slide:agent-loop -->
### 11:30–11:35 BRT · 5 min · slide 13/20 · block 2 · Live demo · 1 click

**The smallest change that holds**

#### Hands-on · Passo a passo

**EN** Switch to PH Engineer’s chat and read its hypothesis and diff aloud. In the demo terminal apply it (prompt P10 if it is late at 11:32), or at 11:35 run `git apply C:\Labs\ph42-stage\prepared\ph42-minimal.patch`. Commit with `git commit -am "Serialize approvals on the cost center row"` and read `git rev-parse --short HEAD` aloud. Click once. Run the bounded-loop commands from the runbook.

**PT-BR** Troque para o chat do PH Engineer e leia em voz alta a hipótese e o diff. No terminal da demo, aplique a mudança (prompt P10 se atrasar às 11:32) ou, às 11:35, execute `git apply C:\Labs\ph42-stage\prepared\ph42-minimal.patch`. Faça o commit com `git commit -am "Serialize approvals on the cost center row"` e leia `git rev-parse --short HEAD`. Clique uma vez. Execute os comandos do loop do runbook.

**EN** ✅ One file changed, one commit, a clean `git status`. The loop records one passing architecture iteration (about 8 s).

**PT-BR** ✅ Um arquivo alterado, um commit e `git status` limpo. O loop registra uma iteração de arquitetura que passa (cerca de 8 s).

**EN** ⚠️ If you used the prepared patch, say “I’m applying our prepared patch; it is not the bot’s output.” Never present it as a live bot result.

**PT-BR** ⚠️ Se usou o patch preparado, diga “I’m applying our prepared patch; it is not the bot’s output.” Nunca o apresente como resultado ao vivo do bot.

#### Say it · Fale (leia em voz alta)

**Engineer’s proposal · A proposta do Engineer**

**EN** Here’s what PH Engineer proposed, and the hypothesis behind it. The smallest change that holds is one line: read the cost center for update, inside the same transaction that writes the money. I’m applying it on my branch and committing it. Please read the commit with me. Every result from here belongs to that commit.

**PT-BR** Aqui está o que o PH Engineer propôs e a hipótese por trás. A menor mudança que se sustenta é uma linha: ler o centro de custo para atualização, dentro da mesma transação que grava o dinheiro. Estou aplicando na minha branch e fazendo o commit. Leiam o commit comigo. Cada resultado daqui em diante pertence a ele.

**Click 1 · Clique 1**

**EN** Now the competing approval waits for the row and then reads the three thousand the first one left. Before I believe that, I record one narrow prediction in the loop runner: this change still respects the module boundaries. The runner logs the hypothesis, the command and the result, and it refuses to repeat a failing check without a new hypothesis. Boundaries are one question. Money is another. That’s Quality’s job next.

**PT-BR** Agora a aprovação concorrente espera pela linha e depois lê os três mil que a primeira deixou. Antes de acreditar nisso, registro uma previsão delimitada no loop: esta mudança ainda respeita as fronteiras dos módulos. O runner registra hipótese, comando e resultado, e se recusa a repetir uma checagem que falhou sem uma nova hipótese. Fronteiras são uma pergunta. Dinheiro é outra. Esse é o próximo trabalho do Quality.

#### ✂️ If you are late · Se atrasar

**EN** At 11:35 say “The live change is still pending. I’m applying our prepared patch and reading its commit now.”

**PT-BR** Às 11:35, se necessário, diga “The live change is still pending. I’m applying our prepared patch and reading its commit now.”

<!-- slide:verify-live -->
### 11:35–11:42 BRT · 7 min · slide 14/20 · block 2 · Live demo · 3 clicks

**Match each response to a receipt**

#### Hands-on · Passo a passo

**EN** Read the candidate commit. Run `bun run ph42:reproduce --isolated` (about 2 s) and leave the JSON up for 30 seconds. Click 1 and 2 while you read the 200 and the 409. For click 3 run `bun --bun vitest run tests/security -t "role revocation"`. If time allows, run `bun run test:security` and read the result honestly. Paste sanitized results to PH Quality and PH Security (P11, P12).

**PT-BR** Leia o commit do candidato. Execute `bun run ph42:reproduce --isolated` (cerca de 2 s) e deixe o JSON na tela por 30 segundos. Clique 1 e 2 enquanto lê o 200 e o 409. No clique 3, execute `bun --bun vitest run tests/security -t "role revocation"`. Se houver tempo, execute `bun run test:security` e leia o resultado com honestidade. Cole os resultados sanitizados para PH Quality e PH Security (P11, P12).

**EN** ✅ Rehearsed: exit 0, `[200, 409]`, INSUFFICIENT_BUDGET, 700000 committed, 300000 available, one commitment, one approval event. Revocation test passes. The full security suite still fails one key-reuse test (INV-04).

**PT-BR** ✅ No ensaio: saída 0, `[200, 409]`, INSUFFICIENT_BUDGET, 700000 comprometidos, 300000 disponíveis, um compromisso, um evento de aprovação. O teste de revogação passa. A suíte completa de segurança ainda falha um teste de reutilização de chave (INV-04).

**EN** ⚠️ If the API or database is unavailable, mark the live check BLOCKED and open the prepared summary, naming its commit. A failing live run stays FAIL and goes back to PH Engineer.

**PT-BR** ⚠️ Se a API ou o banco estiver indisponível, marque a checagem ao vivo como BLOCKED e abra o resumo preparado, citando o commit. Uma execução que falhou continua FAIL e volta para o PH Engineer.

#### Say it · Fale (leia em voz alta)

**Before the run · Antes de executar**

**EN** Now we exercise the corrected API. The slide shows expected observations: what we should see. I’ll only announce a result after it appears in the terminal. One question for the driver: if two approvals arrive together, what survives in storage?

**PT-BR** Agora exercitamos a API corrigida. O slide mostra observações esperadas: o que devemos ver. Só anuncio um resultado depois que ele aparecer no terminal. Uma pergunta para o driver: se duas aprovações chegarem juntas, o que fica persistido?

**Click 1 · Clique 1**

**EN** Approval A: two hundred. Now the receipt. Seven hundred thousand cents committed on the cost center, and the commitment records add up to the same seven hundred thousand. One approval event. If the center moved without a commitment, Finance would have a total it could never explain.

**PT-BR** Aprovação A: duzentos. Agora o registro. Setecentos mil centavos comprometidos no centro, e os compromissos somam os mesmos setecentos mil. Um evento de aprovação. Se o centro mudasse sem um compromisso, o Financeiro teria um total que nunca conseguiria explicar.

**Click 2 · Clique 2**

**EN** Approval B: four oh nine, insufficient budget. Three hundred thousand cents remain, there is no second commitment, and B stays pending. That is exactly the contract PH Lead wrote twenty minutes ago.

**PT-BR** Aprovação B: quatro zero nove, orçamento insuficiente. Restam trezentos mil centavos, não há segundo compromisso e B continua pendente. É exatamente o contrato que o PH Lead escreveu há vinte minutos.

**Click 3 · Clique 3**

**EN** Now take the security seat. An approver decides, loses their role, and replays the same key. The server checks current membership before any replay, so the answer is four oh three, on this same commit. And here is the honest part: the full security suite still flags one idempotency case, a key reused with a different payload. That is a finding, not a footnote. It goes back to PH Engineer with this commit attached.

**PT-BR** Agora pensem como Security. Uma pessoa aprova, perde o papel e repete a mesma chave. O servidor verifica o vínculo atual antes de qualquer repetição, então a resposta é quatro zero três, neste mesmo commit. E aqui vem a parte honesta: a suíte completa de segurança ainda aponta um caso de idempotência, uma chave reutilizada com outro conteúdo. Isso é um achado, não uma nota de rodapé. Ele volta para o PH Engineer com este commit anexado.

#### ✂️ If you are late · Se atrasar

**EN** Run only the reproduction, read the three counts, and state the open INV-04 finding without running the suite. Move on at 11:42.

**PT-BR** Execute só a reprodução, leia as três contagens e cite o achado INV-04 sem rodar a suíte. Siga às 11:42.

<!-- slide:run-harness -->
### 11:42–11:45 BRT · 3 min · slide 15/20 · block 2 · Live demo · 6 clicks

**What just happened**

#### Hands-on · Passo a passo

**EN** Return to the deck. Press the right arrow six times while you name each handoff in the swimlane. Ask PH Platform for the review packet (P13) and copy `.github/pull_request_template.md` into a local draft. End on the Demo complete marker.

**PT-BR** Volte ao deck. Aperte a seta direita seis vezes enquanto nomeia cada repasse na raia. Peça ao PH Platform o pacote de revisão (P13) e copie `.github/pull_request_template.md` para um rascunho local. Termine no marcador Demo complete.

**EN** ✅ All six steps are visible, ending on Decide. The PR draft names one commit and lists the open INV-04 finding.

**PT-BR** ✅ Os seis passos ficam visíveis, terminando em Decide. O rascunho do PR cita um commit e lista o achado INV-04 em aberto.

**EN** ⚠️ Do not start `verify:all` in this block. If Platform has not replied, read the packet fields yourself.

**PT-BR** ⚠️ Não inicie `verify:all` neste bloco. Se o Platform não responder, leia você mesma os campos do pacote.

#### Say it · Fale (leia em voz alta)

**Clicks 1–6 · Cliques 1–6**

**EN** Let’s replay what just happened. PH Lead scoped the work. PH Engineer proposed a hypothesis and the smallest diff. I ran it and committed it, so there is one commit to talk about. Quality and Security verified that same commit and found one open issue. PH Platform turned it into evidence and a draft pull request that stays local until a review repository is authorized. And the last box is mine: a human decides.

**PT-BR** Vamos rever o que aconteceu. O PH Lead delimitou o trabalho. O PH Engineer propôs uma hipótese e o menor diff. Eu executei e fiz o commit, então existe um único commit em discussão. Quality e Security verificaram esse mesmo commit e encontraram um problema em aberto. O PH Platform transformou isso em evidência e num rascunho de pull request que fica local até existir um repositório de revisão autorizado. E a última caixa é minha: uma pessoa decide.

**Demo complete · Fim da demo**

**EN** That’s the end of the live demo. We went from five empty bots to one commit with receipts and one honest open finding. Now the review is yours.

**PT-BR** Aqui termina a demo ao vivo. Saímos de cinco bots vazios para um commit com registros e um achado em aberto, dito com honestidade. Agora a revisão é de vocês.

#### ✂️ If you are late · Se atrasar

**EN** Reveal all six steps at once and read only “Demo complete”.

**PT-BR** Revele os seis passos de uma vez e leia apenas “Demo complete”.

<!-- slide:review -->
### 11:45–11:48 BRT · 3 min · slide 16/20 · block 3 · Evidence · 1 click

**Ask for a merge decision**

#### Hands-on · Passo a passo

**EN** Leave the answer hidden. Read the three rows and point to the Exercise label. Click **Start 30 s timer**, read one answer, then press the right arrow once.

**PT-BR** Deixe a resposta oculta. Leia as três linhas e aponte o selo Exercise. Clique em **Start 30 s timer**, leia uma resposta e só então aperte a seta direita.

**EN** ✅ The expected answer is HOLD: the candidate and the budget run end in `…bed`, the security run in `…f4e`.

**PT-BR** ✅ A resposta esperada é HOLD: o candidato e a execução financeira terminam em `…bed`, a de segurança em `…f4e`.

**EN** ⚠️ If the chat is silent, ask people to compare the last three characters, then reveal.

**PT-BR** ⚠️ Se o chat ficar em silêncio, peça que comparem os três últimos caracteres e então revele.

#### Say it · Fale (leia em voz alta)

**Before the vote · Antes da votação**

**EN** This is a teaching exercise built from two recorded runs, and both attachments say pass. Look at the last three characters. The pull request asks you to approve “bed”. The budget run is “bed”. The security run is “f4e”. Would you merge this PR, or hold it? Type approve or hold, and tell me which evidence you’d ask for.

**PT-BR** Este é um exercício didático montado com duas execuções registradas, e os dois anexos dizem pass. Olhem os três últimos caracteres. O pull request pede aprovação para “bed”. A execução financeira é “bed”. A de segurança é “f4e”. Vocês fariam o merge deste PR ou segurariam? Digitem approve ou hold e digam qual evidência pediriam.

**Click 1 · Clique 1**

**EN** I would hold. The security check passed, but on a different commit. I’d ask Security to run it on our candidate and check independent CI for the same commit. A pass only counts for the commit it ran on, which is exactly what you just watched me do live.

**PT-BR** Eu seguraria. A checagem de segurança passou, mas em outro commit. Eu pediria a Security que rodasse no nosso candidato e conferiria o CI independente para o mesmo commit. Um pass só vale para o commit em que rodou, exatamente o que vocês me viram fazer ao vivo.

#### ✂️ If you are late · Se atrasar

**EN** Keep the vote but shorten the timer to a 15-second pause. Read one reason and reveal.

**PT-BR** Mantenha a votação, mas reduza para uma pausa de 15 segundos. Leia um motivo e revele.

<!-- slide:optional-extension -->
### 11:48–11:51 BRT · 3 min · slide 17/20 · block 3 · Evidence · 1 click

**Read a bounded counterexample**

#### Hands-on · Passo a passo

**EN** Open `artifacts/formal/phase06-tlc-verified/summary.md`. Point to the two reads and two commits in the seven-state trace. Click once for the locked result and point to the bounds before reading the state count.

**PT-BR** Abra `artifacts/formal/phase06-tlc-verified/summary.md`. Aponte as duas leituras e as duas confirmações no traço de sete estados. Clique uma vez para o resultado com bloqueio e leia os limites antes da contagem.

**EN** ✅ The defective configuration reports BudgetNotExceeded and exit 12. The locked configuration reports exit 0, 225 distinct states and zero left on the queue.

**PT-BR** ✅ A configuração defeituosa relata BudgetNotExceeded e exit 12. A configuração com bloqueio relata exit 0, 225 estados distintos e fila vazia.

**EN** ⚠️ This is prepared evidence for `6ba0bed`; say so. Do not start TLC on stage. This is the first slide to cut when you are behind.

**PT-BR** ⚠️ É evidência preparada para `6ba0bed`; diga isso. Não inicie o TLC no palco. Este é o primeiro slide a cortar se estiver atrasada.

#### Say it · Fale (leia em voz alta)

**Read the trace · Leia o traço**

**EN** This is a prepared model run. A runtime test observes one execution. TLC asks a different question: in this finite model, can any ordering exceed the budget? In the failing trace, both workers read before either commits, and fourteen units get promised against ten.

**PT-BR** Esta é uma execução de modelo preparada. Um teste de runtime observa uma execução. O TLC faz outra pergunta: neste modelo finito, existe alguma ordenação que estoure o orçamento? No traço que falha, os dois leem antes que um deles confirme, e catorze unidades são prometidas contra dez.

**Click 1 · Clique 1**

**EN** Here is the locked version. Under these bounds, TLC explored two hundred and twenty-five distinct states and exhausted the queue. That result belongs to the model and its bounds. The PostgreSQL checks cover how our application implements the protocol. Together, they give a reviewer two different reasons to trust the change.

**PT-BR** Aqui está a versão com bloqueio. Sob esses limites, o TLC explorou duzentos e vinte e cinco estados distintos e esgotou a fila. Esse resultado vale para o modelo e seus limites. As checagens no PostgreSQL cobrem como a aplicação implementa o protocolo. Juntas, dão a quem revisa duas razões diferentes para confiar na mudança.

#### ✂️ If you are late · Se atrasar

**EN** Skip this slide entirely and say “The formal model is in your guide, section 18.”

**PT-BR** Pule este slide e diga “The formal model is in your guide, section 18.”

<!-- slide:your-path -->
### 11:51–11:53 BRT · 2 min · slide 18/20 · block 4 · Close · 0 clicks

**Give participants their own verification path**

#### Hands-on · Passo a passo

**EN** Walk the four cards in order. Point to the profile names, the commit step, and the authorization rule.

**PT-BR** Percorra os quatro cartões em ordem. Aponte os nomes dos perfis, o passo do commit e a regra de autorização.

**EN** ✅ Participants know the starter profile expects the failure, the solution profile checks their own committed fix, and the PR stays local unless a review repository is authorized.

**PT-BR** ✅ A turma sabe que o perfil starter espera a falha, que o perfil solution verifica a própria correção commitada e que o PR fica local, a menos que haja um repositório de revisão autorizado.

**EN** ⚠️ If someone asks for the reference solution, repeat that it is separate material shared only after the exercise with organizer authorization.

**PT-BR** ⚠️ Se alguém pedir a solução de referência, repita que é material separado, compartilhado só depois do exercício com autorização da organização.

#### Say it · Fale (leia em voz alta)

**Your path · Seu caminho**

**EN** Here’s how to repeat what we just did on your own copy. First, run the starter profile. It expects the PH-42 failure on either edition, so a red result there means your copy is set up correctly. Then make your own fix and commit it on your branch. The solution profile verifies your committed candidate. Solution is the name of the passing profile, not a branch, and you don’t need the reference to use it. Finally, draft the pull request locally from the template. Push only if the organizer gives you an authorized review repository. The reference edition is separate, and it’s shared only after the exercise, with explicit authorization.

**PT-BR** Eis como repetir o que fizemos na cópia de vocês. Primeiro, rodem o perfil starter. Ele espera a falha PH-42 nas duas edições, então um resultado vermelho ali significa que a cópia está configurada corretamente. Depois façam a própria correção e o commit na branch de vocês. O perfil solution verifica o candidato commitado. Solution é o nome do perfil que deve passar, não uma branch, e não é preciso a referência para usá-lo. Por fim, rascunhem o pull request localmente a partir do template. Só façam push se a organização fornecer um repositório de revisão autorizado. A edição de referência é separada e só é compartilhada depois do exercício, com autorização explícita.

#### ✂️ If you are late · Se atrasar

**EN** Say “Section 16 of your guide has these four steps” and advance.

**PT-BR** Diga “Section 16 of your guide has these four steps” e avance.

<!-- slide:takeaways -->
### 11:53–11:55 BRT · 2 min · slide 19/20 · block 4 · Close · 0 clicks

**Take one template home**

#### Hands-on · Passo a passo

**EN** Point to the user action, the rule to observe and the evidence to keep. Read the template path.

**PT-BR** Aponte a ação, a regra a observar e a evidência a guardar. Leia o caminho do template.

**EN** ✅ Participants can identify one reusable file and one rule for their own team.

**PT-BR** ✅ A turma consegue identificar um arquivo reutilizável e uma regra para sua própria equipe.

**EN** ⚠️ If you are still in a report window, switch back to the deck before speaking.

**PT-BR** ⚠️ Se ainda estiver em uma janela de relatório, volte ao deck antes de falar.

#### Say it · Fale (leia em voz alta)

**Takeaway · Aplicação**

**EN** Pick one operation in your own system that would be expensive to get wrong. Start a Feature Map for it. Write what someone does, which record should change, and how a reviewer can find that record on the tested revision. Don’t just build better prompts. Build an environment where an agent can prove its work, and where a human can check that proof.

**PT-BR** Escolham uma operação no sistema de vocês que custaria caro se desse errado. Comecem um Feature Map para ela. Escrevam o que a pessoa faz, qual registro deve mudar e como alguém encontra esse registro na revisão testada. Não construam apenas prompts melhores. Construam um ambiente em que um agente consiga provar o próprio trabalho e em que uma pessoa consiga conferir essa prova.

#### ✂️ If you are late · Se atrasar

**EN** Read the template path and open questions at 11:55.

**PT-BR** Leia o caminho do template e abra as perguntas às 11:55.

<!-- slide:questions -->
### 11:55–12:00 BRT · 5 min · slide 20/20 · block 4 · Close · 0 clicks

**Questions and handoff**

#### Hands-on · Passo a passo

**EN** Use 11:55–11:59 for questions. Repeat each question before answering. At 11:59, stop taking new questions, invite Debbie and release screen share at 12:00.

**PT-BR** Use 11:55–11:59 para perguntas. Repita cada pergunta antes de responder. Às 11:59, encerre novas perguntas, convide Debbie e solte o compartilhamento às 12:00.

**EN** ✅ Participants have a next step and Debbie receives the stage at noon BRT.

**PT-BR** ✅ A turma sai com um próximo passo e Debbie recebe o palco ao meio-dia de Brasília.

**EN** ⚠️ If the chat is quiet, use one prepared question below. If time is up, go straight to the handoff.

**PT-BR** ⚠️ Se o chat ficar quieto, use uma das perguntas preparadas abaixo. Se o tempo acabar, faça a passagem imediatamente.

#### Say it · Fale (leia em voz alta)

**Open the floor · Abra as perguntas**

**EN** What evidence would you want to see before approving a change like this on your team? You can ask about the bots, the database or the review. I’ll repeat each question so everyone watching the recording can hear it.

**PT-BR** Que evidência vocês gostariam de ver antes de aprovar uma mudança dessas na sua equipe? Podem perguntar sobre os bots, o banco ou a revisão. Vou repetir cada pergunta para quem estiver vendo a gravação.

**If asked about retries · Se perguntarem sobre repetições**

**EN** A common question is whether a retry key alone would have prevented this incident. Think back to our two buyers. Each purchase was valid and had its own identity. A retry key recognizes the same decision a second time. We still need a budget check that sees the latest committed amount across different purchases.

**PT-BR** Uma pergunta comum é se a chave de repetição sozinha evitaria o incidente. Lembrem-se dos dois compradores. Cada compra era válida e tinha identidade própria. A chave reconhece a mesma decisão pela segunda vez. Ainda precisamos de uma checagem que veja o comprometimento atualizado entre compras diferentes.

**If asked about adoption · Se perguntarem sobre adoção**

**EN** If your team can add only one check tomorrow, start with the record a customer or auditor would care about. Write the expected effect in one sentence. Choose the smallest real interface that can confirm it, and keep that result with the reviewed commit.

**PT-BR** Se a equipe só puder acrescentar uma checagem amanhã, comece pelo registro importante para o cliente ou auditor. Descreva o efeito esperado em uma frase. Escolha a menor interface real que o confirme e guarde o resultado junto ao commit revisado.

**11:59 · Handoff**

**EN** Thank you for reviewing this incident with me. We followed one request from the issue to evidence a human can inspect. I’ll hand over to Debbie O’Brien now. Debbie will show how she coordinates a team of specialist bots across her own workflows. Debbie, over to you.

**PT-BR** Obrigada por revisarem este incidente comigo. Seguimos um pedido da issue até a evidência que uma pessoa pode inspecionar. Agora passo a palavra à Debbie O’Brien. Ela vai mostrar como coordena um time de bots especialistas nos próprios fluxos de trabalho. Debbie, é com você.

#### ✂️ If you are late · Se atrasar

**EN** At 11:59 take the handoff line even if questions remain. Close at 12:00 BRT.

**PT-BR** Às 11:59 use a fala de passagem, mesmo que restem perguntas. Encerre às 12:00 de Brasília.
