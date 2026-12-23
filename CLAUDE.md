# CRM do Ricky (`/CRM/`)

Tela simples: contatos por etapa e quem abriu o protótipo. Arquivos: `CRM/index.html`, `painel.css`, `painel.js`. O CRM anterior está em `CRM/antigo.html`.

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

Aparelhos que já entraram no CRM, ou abriram um protótipo com `?eu`, não contam. Visitas da mesma internet usada no CRM nos últimos 3 dias entram como "você".
