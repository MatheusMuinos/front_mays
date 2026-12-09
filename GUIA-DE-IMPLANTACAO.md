# Guia de implantação e entrega ao cliente

Este guia leva a loja do código até o ar. O que é código já está pronto. O que depende de contas, dinheiro ou decisões do cliente está marcado como **(você/cliente)**.

## 1. O que já vem pronto

- Catálogo, carrinho, solicitação de pedido e acompanhamento por código.
- Frete por faixa de CEP, calculado no pedido e cadastrado no painel (**Entrega**).
- Aviso por e-mail à loja a cada pedido e mensagem, e confirmação ao cliente.
- Painel com pedidos, mensagens, catálogo com envio de fotos, entrega, usuários e troca de senha.
- Páginas de privacidade, termos de uso e entrega/trocas, rodapé com dados da loja e CNPJ.
- Título e descrição por página, `sitemap.xml` e `robots.txt`.
- Backup do banco (manual e diário), limites contra spam e testes automatizados na API.

## 2. O que ainda depende de você ou do cliente

| Item | O que fazer |
| --- | --- |
| Pagamento online | O pagamento é combinado depois do pedido (Pix, WhatsApp). Para cobrar no site, é preciso contratar um gateway (Mercado Pago, Stripe, Pagar.me) e integrá-lo. Isso exige a conta do cliente e não está incluído. |
| Textos legais | Os textos são modelos. Peça a um advogado para revisar antes de publicar e ajuste prazos e regras de troca ao que a loja pratica. |
| Dados da loja | Preencha CNPJ, razão social, telefone, WhatsApp, endereço e horário nas variáveis `MAYS_*`. |
| Catálogo real | Cadastre produtos, preços e fotos reais em **Catálogo** e apague os produtos de demonstração. |
| Regiões de entrega | Cadastre as faixas de CEP e as taxas em **Entrega**. |
| Domínio | Registre o domínio (por exemplo no Registro.br) e aponte para a Vercel. |
| Conta de e-mail | Use um provedor SMTP (do próprio domínio, Brevo, Mailgun, Resend…) e preencha `MAYS_SMTP_URL`. |
| Contrato | Escopo, custos recorrentes (domínio, hospedagem, gateway) e manutenção por escrito. |

## 3. Publicar o back-end (Render ou similar)

O banco é um arquivo SQLite, então a hospedagem precisa de **disco persistente** (planos pagos no Render).

1. Crie um Web Service Node 24 apontando para o repositório `back_mays`. Comando de início: `npm start`.
2. Anexe um disco persistente, por exemplo em `/var/data`.
3. Cadastre as variáveis do `.env.example`. As obrigatórias em produção:
   - `NODE_ENV=production`, `HOST=0.0.0.0`
   - `MAYS_DB=/var/data/mays.sqlite`
   - `MAYS_ORIGINS` e `MAYS_PUBLIC_URL` com o endereço HTTPS do site
   - `MAYS_TRUST_PROXY=1`, `MAYS_AUTO_BACKUP=1`
4. No terminal do serviço, crie a conta da dona: `npm run admin:owner -- email@dela.com "Nome"`.
5. Confirme `https://SUA-API/api/health`.

## 4. Publicar o front-end (Vercel)

1. Importe o repositório `front_mays` com Node 24.
2. Variáveis de Production: `MAYS_API_ORIGIN` (origem HTTPS da API) e `VITE_API_URL=/api`.
3. Publique e aponte o domínio da loja para o projeto.
4. Volte ao back-end e confira que `MAYS_ORIGINS` e `MAYS_PUBLIC_URL` têm exatamente o domínio final. Reinicie o serviço.

## 5. Roteiro de teste em produção

1. Abra `/api/health`, o catálogo e `/admin`. Entre com a conta da dona.
2. Cadastre um produto com foto enviada do celular e confira a imagem na loja.
3. Cadastre uma região de entrega e teste um CEP dentro e outro fora dela.
4. Faça um pedido de teste. Confirme: e-mail para a loja, e-mail para o cliente, pedido no painel, acompanhamento pelo código e a chave Pix/WhatsApp exibidos.
5. Mande uma mensagem pelo Contato e confira o e-mail e o painel.
6. Abra `/sitemap.xml`, `/robots.txt`, `/privacidade`, `/termos` e `/trocas`.
7. Mude o pedido para outra situação e recarregue o acompanhamento.
8. Troque a senha em **Minha conta** e entre de novo.
9. Rode `npm run backup` no servidor e confira o arquivo gerado.

## 6. Operação depois da entrega

- **Monitoramento:** cadastre `https://SUA-API/api/health` em um monitor gratuito (UptimeRobot) com aviso por e-mail.
- **Backups:** o banco é copiado todo dia para `backups/`. Leve essas cópias e a pasta `uploads/` para fora do servidor (armazenamento em nuvem) com frequência combinada.
- **Senha esquecida:** a dona pode redefinir com o mesmo comando `admin:owner` no servidor. Operadores têm a senha redefinida pela dona em **Usuários**.
- **Mudanças de variáveis:** o back-end precisa reiniciar. O front só muda com um novo deploy se `MAYS_API_ORIGIN` mudar.
- **Datas comemorativas** (Dia das Mães, Dia dos Namorados): reveja as regiões, os produtos e o horário de atendimento uma semana antes.

## 7. Treinamento (cerca de uma hora)

Mostre à dona: ver e atualizar pedidos, responder mensagens, cadastrar produto com foto, marcar produto indisponível, cadastrar região de entrega e trocar a senha.

## 8. Pontos de atenção conhecidos

- O SQLite embutido do Node 24 ainda é marcado como experimental. Funciona bem para uma loja pequena, mas mantenha os backups em dia.
- Os limites de envio ficam na memória do servidor e reiniciam junto com ele.
- Não há integração de pagamento nem cálculo de frete por distância ou peso.
