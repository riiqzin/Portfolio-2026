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

Aparelhos que já entraram no CRM, ou abriram um protótipo com `?eu`, entram no "Histórico de acessos" como "você" e não contam, assim como visitas da mesma internet usada no CRM nos últimos 3 dias (`motivo`: navegador, internet ou mao). No CRM, "Fui eu" tira a visita da conta (`minha`) e "Apagar" some com ela de tudo (`apagada`; a linha continua no banco e dá para voltar).

## Leads novos
Os caçadores (`riiqzin/cacador-de-leads` e `riiqzin/cacador-negocios-italia`, no GitHub Actions) mandam cada lead para a função `crm3-leads` do Supabase, que confere o token OIDC do GitHub (sem senha guardada) e grava em `crm3_leads`, com as capas do canal ou a foto da tela do site (bucket público `crm3-leads`) e os `sinais`, que viram ícones pela tabela `PROBLEMA` do `painel.js`. Na tela, "Quero esse" cria o contato na etapa `pronto`, com o problema e o rascunho nas anotações; "Não quero" tira da lista (dá para trazer de volta por 30 dias).

Três abas (`#inicio`, `#leads`, `#acessos`). Leads abre em "Um por um" (arrastar ou setas: direita quer, esquerda não; Desfazer vale enquanto o contato não foi usado) e tem "Lista". O Instagram vem do site, do mapa ou da busca do Claude; sem perfil confirmado, a tela mostra "Procurar Instagram". Nunca deduzir o perfil.

`visto_em` marca quando ele viu o lead (a carta ficou uns 2 s na tela); até lá é "Novo". `crm3_agenda` guarda o horário de cada busca automática e quando terminou da última vez: a tela usa isso para prever a próxima, porque o GitHub atrasa horas. Mudou um `cron` nos caçadores? Mudar a linha em `crm3_agenda` também.

## Follow-up
O banco calcula a data (`crm3_followup`): canais 4 dias depois do envio, negócios locais 5, ou 1 dia depois de abrirem o protótipo. Pula fins de semana e feriados; para negócios locais pula também segundas, 24/12 a 6/1 e 8 a 23/8. No máximo 2 follow-ups, com 7 dias entre eles. O CRM só avisa: quem decide mandar é o Ricky.

Quando ele colar o pedido: conferir respostas no Gmail, mostrar os textos, **esperar o ok** e só então mandar na mesma conversa. Depois gravar `{"followups":<atual+1>,"followup_em":"...","followup_adiado":null}`.

## Avisos no aparelho
Visita nova ou resposta dispara `crm3_avisar`, que chama a função `crm3-avisos` do Supabase. Não há lembrete diário (o Ricky pediu para tirar em 24/12/2026).

## Escrever para clientes
Antes de qualquer mensagem (primeira, follow-up ou resposta), ler `nucleo-copy/LEIA.md` no repositório privado `riiqzin/cacador-negocios-italia` e seguir o processo. Sem acesso a ele, pedir ao Ricky para adicionar o repositório à conversa.
