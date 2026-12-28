# CRM do Ricky (`/CRM/`)

Tela simples: contatos por etapa e quem abriu o protótipo. Arquivos: `CRM/index.html`, `painel.css`, `painel.js`. O CRM anterior (`CRM/antigo.html` e `api/gmail*`, `api/outreach.js`, `api/radar*`) está aposentado: sem link e sem tarefa automática. Não religar.

Dados no Supabase, projeto PORTFOLIO 2026 LINKS (`crjnawbtlwtruwwzbkzk`), tabelas `crm3_clientes` e `crm3_visitas`. Nunca colocar dados de contatos neste repositório: tudo aqui é servido pelo site.

## Atualizar pelo conector do Supabase
- Novo contato: `select crm3_gravar(null, '{"nome":"...","tipo":"site","etapa":"pronto","prototipo":"pasta"}'::jsonb)`
- Mudar: `select crm3_gravar('<id>', '{"etapa":"enviado","enviado_em":"...","enviado_por":"E-mail","assunto":"...","email_link":"..."}'::jsonb)`
- `tipo`: site ou thumb. `etapa`: pronto, enviado, conversa, fechado, nao. Para tirar da tela, usar `{"arquivado":true}`; não apagar.
- Ao confirmar um envio ou uma resposta, atualizar a etapa e as datas do contato.

## Todo protótipo novo
1. Antes de `</body>`: `<script defer src="/analytics/visita.js" data-p="pasta"></script>`
2. Salvar `capa.webp` (800x500) na pasta e usar `/pasta/capa.webp` em `foto`.
3. Criar o contato no CRM com `prototipo` igual ao `data-p`.
4. **Sempre** gerar as imagens de prévia, e de novo quando a primeira tela mudar: `node scripts/previas.cjs pasta`. Grava `previa-pc.jpg` (1600x800) e `previa-cel.jpg` sem o cartão de créditos; olhar as duas antes de publicar. O CRM mostra na ficha para o Ricky copiar e colar no WhatsApp.

Aparelhos que já entraram no CRM, ou abriram um protótipo com `?eu`, entram no "Histórico de acessos" como "você" e não contam, assim como visitas da mesma internet usada no CRM nos últimos 3 dias (`motivo`: navegador, internet ou mao). No CRM, "Fui eu" tira a visita da conta (`minha`) e "Apagar" some com ela de tudo (`apagada`; a linha continua no banco e dá para voltar).

## Créditos do Ricky ("coloca meus créditos")
Padrão escolhido por ele em 26/12/2026. Vale para todo protótipo novo; os antigos ficam como estão. Modelo a copiar: `dom-felipe/index.html` (classes `.firma`, `.autor`, `.coda`; o CSS e o `IntersectionObserver` que esconde o cartão). Cores e fontes podem acompanhar o site; a estrutura não muda. Em português, os créditos são em português do Brasil, sem sotaque de Portugal, mesmo em cliente de Portugal (28/12/2026); manter os 10% e a barrinha. Nos outros casos, textos na língua e no tratamento do cliente (versão italiana: `torino-dietista/index.html`, `.firma`, `#autore`).

1. **Cartão flutuante `.firma`** (branco, canto inferior direito): foto `ricky.webp` (copiar para a pasta do protótipo), "Ricky Mangini", "Protótipo, 10% pronto" com barrinha em 10%, e botão redondo de WhatsApp. Tocar na foto ou no nome leva ao bloco final. No celular vira uma faixa fixa no topo (deixar espaço para ela). Some quando o bloco final aparece na tela do computador.
2. **Bloco final `#autor`**: foto, "Esta é só uma primeira ideia", quem é ele e de onde veio o material (só o que for verdade), que é cerca de 10% do site e o resto ele quer construir com o cliente, sem compromisso. Botões: WhatsApp, e-mail (rickymanginidev@gmail.com, assunto com o nome do cliente) e portfólio.
3. **Rodapé `.coda`**: "Protótipo não oficial", de onde vieram logotipo, textos e fotos, e "Design e desenvolvimento de Ricky Mangini" com link para https://portfolio-ricky-mangini.vercel.app/
4. **WhatsApp:** número italiano, +39 379 369 1944 (`wa.me/393793691944`), o único em uso desde 28/12/2026, e o texto já preenchido ("Olá Ricky! Vi o protótipo da …") do modelo.

## Leads novos
Os caçadores (`riiqzin/cacador-de-leads` e `riiqzin/cacador-negocios-italia`, no GitHub Actions) mandam cada lead para a função `crm3-leads` do Supabase, que confere o token OIDC do GitHub (sem senha guardada) e grava em `crm3_leads`, com as capas do canal ou a foto da tela do site (bucket público `crm3-leads`) e os `sinais`, que viram ícones pela tabela `PROBLEMA` do `painel.js`. Na tela, "Quero esse" cria o contato na etapa `pronto`, com o problema e o rascunho nas anotações; "Não quero" tira da lista (dá para trazer de volta por 30 dias).

Quatro abas (`#inicio`, `#leads`, `#abordados`, `#acessos`). Leads abre em "Um por um" (arrastar ou setas: direita quer, esquerda não; Desfazer vale enquanto o contato não foi usado) e tem "Lista". O Instagram vem do site, do mapa ou da busca do Claude; sem perfil confirmado, a tela mostra "Procurar Instagram". Nunca deduzir o perfil.

`visto_em` marca quando ele viu o lead (a carta ficou uns 2 s na tela); até lá é "Novo". `crm3_agenda` guarda o horário de cada busca automática e quando terminou da última vez: a tela usa isso para prever a próxima, porque o GitHub atrasa horas. Mudou um `cron` nos caçadores? Mudar a linha em `crm3_agenda` também.

**Pausa:** o botão da aba Leads (`crm3_buscas_pausar`) grava `crm3_privado.buscas_pausadas_em`. Os dois caçadores perguntam à função `crm3-leads` (GET) antes de começar e param se estiver pausado, também quando disparados à mão; `crm3_agenda.pulada` guarda a rodada pulada. A pausa não mexe nas mensagens, respostas nem visitas.

## "Respondeu" em O que fazer agora
Só aparece quando há o que responder (pedido do Ricky, 28/12/2026). Some sozinho se a pessoa apenas se despediu depois de uma resposta dele (`despediu`, em `painel.js`; na dúvida mostra) ou com "Não precisa responder" (`sem_resposta_em`). Mensagem nova traz de volta.

## Follow-up
O banco calcula a data (`crm3_followup`): canais 4 dias depois do envio, negócios locais 5, ou 1 dia depois de abrirem o protótipo. Pula fins de semana e feriados; para negócios locais pula também segundas, 24/12 a 6/1 e 8 a 23/8. No máximo 2 follow-ups, com 7 dias entre eles. O CRM só avisa: quem decide mandar é o Ricky.

Só contatos **com protótipo** têm follow-up (pedido do Ricky, 24/12/2026).

**Follow-up só por e-mail** (pedido do Ricky, 28/12/2026): no WhatsApp e no Instagram é uma mensagem só. Sem resposta, deixar quieto; nunca sugerir insistir por lá.

## Abordados (pedido do Ricky, 28/12/2026: simples, só duas cores)
- Na tela existem só três situações: **Falta abordar**, **Abordado (amarelo)** e **Fechado (verde)**. Não voltar a mostrar "esperando resposta", "conversando" etc. As etapas do banco continuam por baixo: `enviado`, `conversa` e `nao` aparecem como Abordado (`faseDe`).
- A aba conta sozinha por `enviado_em`: hoje, semana, total, por dia e por tipo. E-mail entra sozinho; WhatsApp e Instagram, quando ele toca em "Já mandei" ou em "Abordado". `crm3_fase` muda a situação e desfaz; `fechado_em` guarda o dia do fechamento; arquivados continuam na conta (`crm3_abordados_arquivados`).
- **Canal:** negócio local = WhatsApp, sem WhatsApp = e-mail. Thumbnail = Instagram, sem Instagram = e-mail.
- `[IMAGEM]` no texto marca onde o Ricky manda o print (ele faz a imagem). A ficha manda em duas partes e tira a marca.

## Correio e textos prontos
- `CRM/correio.txt` é o código que o Ricky cola no script.google.com. Roda no Gmail dele a cada 5 minutos com chave própria (só o hash fica em `crm3_privado`): grava envios, respostas e erros de entrega em `crm3_mensagens` e muda a etapa sozinho. Mudou o arquivo? Ele precisa copiar de novo em "Ligações". Mudança que o código antigo não entende: subir `p_versao` e travar em `crm3_texto_decidir`. Link embutido é `[palavras](https://endereço)`; a regra está igual em `painel.js` e `correio.txt`.
- **Programar envio:** `crm3_textos.enviar_em` guarda a hora; o Gmail só pega o texto depois dela (se atrasar mais de 3 h, vira `erro`). A sugestão de horário é calculada em `melhorHora` no `painel.js`: abertura (`crm3_clientes.abre`, formato `ter-sex 9:00-19:00, sab 9:00-13:00`), terça a quinta, feriados, época do ano e fuso da cidade. É bom senso com dados fracos, não promessa.
- **Primeira mensagem** aprovada em conversa: gravar em `crm3_textos` com `tipo='primeira'`, `canal='email'`, `estado='pronto'`, `assunto`, `texto` e `texto_final` (links como `[palavras](https://...)`), para ele programar pelo CRM. Não criar rascunho no Gmail junto, para não sair duas vezes.
- **Canal:** desde 24/12/2026 o Ricky prefere WhatsApp, depois Instagram, telefone e só então e-mail (caiu no spam nos testes). Facebook não aparece. `zapDe` no `painel.js`: número achado no site = certo; celular italiano = provável, ele confirma abrindo o `wa.me`. Não checar números em massa nem ler o Instagram por robô.
- **Escolhidos x Prontos:** as duas listas são `etapa='pronto'`; `semIdeia` separa (sem protótipo e sem texto = Escolhidos). Protótipo é opcional: na ficha ele escolhe o canal (WhatsApp, Instagram, e-mail) e pede a mensagem (`crm3_texto_pedir` tipo `primeira`), escrita curta e sem link.
- **Primeira mensagem:** guia por canal em `cacador-negocios-italia/nucleo-copy/canais.md`. O escritor lê o site ou os vídeos na hora e só cita o que tem prova; sem nada só daquele contato, volta como erro sem texto e a ficha pede ao Ricky o que ele viu. Lead de thumb não vira mais e-mail pronto: também passa por "Como você quer chamar?".
- **Mandar de novo:** `crm3_clientes.de_novo_em` marca quem voltou para "pronto" (os 10 primeiros e-mails, 24/12/2026). O histórico fica em `crm3_mensagens`; o que veio antes dessa data não conta como primeira mensagem e o escritor recebe em `ja_mandei` para não repetir.
- **Problemas do site:** `problemas` (jsonb em `crm3_leads` e `crm3_clientes`) é uma lista `{k,t,d}`: chave da tabela `PROBLEMA`, título (só para `k='visual'`) e o que foi visto. O efeito de cada um vem de `EFEITO` no `painel.js`. O Ricky escreve as mensagens dele com outra IA e usa "Copiar os problemas": só pôr o que foi visto de verdade, e "não achei" quando é ausência. Contato novo feito à mão: abrir o site numa tela de celular e preencher.
- **Quando chamar:** `abre` aceita pausa (`seg-sex 9:00-13:00, seg-sex 15:00-19:00`) e `abre_fonte` diz de onde veio e se é velho. Sem horário, a ficha pede e aceita "ter a sex 9 às 19".
- **Ficha:** ordem fixa: quem é, atalhos de contato, problemas, quando chamar, o que fazer agora, conversa, por que chamar (depois do envio, problemas e horário descem); o resto dobrado. Mensagem pronta aparece resumida, não aberta.
- **Colar contato:** campo único (`achado` no `painel.js`) na ficha e na carta do lead; reconhece Instagram ou WhatsApp e salva ao colar. No lead usa `crm3_lead_contato` e vai junto quando ele diz "quero".
- **Imagem de abertura de e-mail:** só teste entre e-mails do próprio Ricky (`crm3-imagem`, `crm3_rastros`). Não ligar para clientes: o Garante italiano em regra exige consentimento (linhas-guia de 17/04/2026) e o número engana (Apple e filtros carregam sozinhos).
- O código do Gmail (versão 4) põe o remetente "Ricky Mangini" e conta ao CRM em que conta está (`crm3_privado.correio_conta`, só no banco). Trocar de conta = copiar o código de novo em Ligações e colar na conta nova; a chave antiga para de valer.
- `crm3_textos` é a fila: pedido, escrevendo, pronto, aprovado, saindo, enviado (ou descartado, erro). O `pg_cron` pede os follow-ups do dia às 6h07 UTC; uma resposta nova pede a sugestão na hora. Quem escreve é o workflow `mensagens.yml` do `cacador-negocios-italia` (escritor, leitor no papel do dono, correção), pela função `crm3-textos`.
- **Nada sai sem o clique "Enviar" do Ricky.** Nunca pôr um texto em `aprovado` por SQL. Cada texto é entregue ao Gmail uma única vez; se falhar, ele confere nos Enviados.
- Textos que ele muda antes de enviar voltam como exemplo para o escritor.
- WhatsApp é manual: ele cola a mensagem na ficha.

## Avisos no aparelho
Visita nova, resposta ou e-mail que voltou dispara `crm3_avisar`, que chama a função `crm3-avisos` do Supabase. Não há lembrete diário (o Ricky pediu para tirar em 24/12/2026).

## Escrever para clientes
Antes de qualquer mensagem (primeira, follow-up ou resposta), ler `nucleo-copy/LEIA.md` no repositório privado `riiqzin/cacador-negocios-italia` e seguir o processo. Sem acesso a ele, pedir ao Ricky para adicionar o repositório à conversa.
