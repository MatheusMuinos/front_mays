# May’s Flowers

Loja React + Vite com catálogo, carrinho, solicitação de entrega e acompanhamento por código. A identidade visual usa tons de linho, rosa queimado, oliva e cacau, com títulos em Palatino e texto em Segoe UI (com alternativas locais).

## Desenvolvimento

Requer Node.js 24.13 ou superior. Em um terminal, abra `back_mays` e rode `npm.cmd start`. Em outro, abra `front_mays` e rode:

```powershell
npm.cmd ci
npm.cmd run dev
```

Acesse `http://localhost:5173`. O Vite encaminha `/api` ao backend local. Caso seu arquivo `.env` tenha uma URL antiga, use `VITE_API_URL=/api`. O catálogo demonstrativo e os comandos de gestão de pedidos e mensagens ficam no backend.

## Build

```powershell
npm.cmd run build
```

Sirva `dist` com fallback para `index.html` nas rotas do front e encaminhe `/api` para a API. Use HTTPS para o checkout. O catálogo inicial e suas imagens são ilustrativos. O fluxo atual registra a solicitação para que a equipe combine a entrega e o pagamento pelo contato informado.

## Dados da loja, frete e páginas legais

O rodapé, o contato, as páginas `/privacidade`, `/termos` e `/trocas` e a tela de pagamento do pedido usam os dados configurados no back-end (`GET /api/store`). Não é preciso alterar o código para trocar CNPJ, telefone, endereço ou chave Pix. O frete é calculado no checkout pelo CEP, com as regiões cadastradas em **Entrega** no painel. Os textos legais são modelos e devem ser revisados por um advogado. O passo a passo para colocar a loja no ar está em [GUIA-DE-IMPLANTACAO.md](GUIA-DE-IMPLANTACAO.md).

## Painel da loja

Crie a conta proprietária em `back_mays` com `npm.cmd run admin:owner -- seu@email.com "Seu nome"` e entre em `/admin` com e-mail e senha. A conta proprietária pode cadastrar operadores pela página Usuários. O painel (pedidos, mensagens, catálogo com envio de fotos, entrega, usuários e troca de senha) usa `/api/admin` no mesmo domínio do front. Para desenvolvimento com a API em outra porta, ajuste `MAYS_API_TARGET` antes de iniciar o Vite e inclua a origem do front em `MAYS_ORIGINS` no backend.

## Publicação na Vercel

1. Publique primeiro o backend Node com HTTPS e SQLite em um disco persistente. As configurações estão no README do repositório `back_mays`.
2. Importe o repositório `front_mays` na Vercel. Use a raiz do repositório, a branch que contém a versão atual e Node 24.x.
3. Nas variáveis do ambiente Production, defina `MAYS_API_ORIGIN` com a origem HTTPS da API, como `https://sua-api.onrender.com`. Defina `VITE_API_URL=/api`.
4. Publique. Em `back_mays`, configure `MAYS_ORIGINS` com a origem HTTPS exata informada pela Vercel ou com o domínio personalizado definitivo. Reinicie o backend após alterar a variável.
5. No domínio publicado, abra `/api/health`, `/products` e `/admin`. Confirme o login, recarregue a página do painel para testar a sessão e faça um pedido de teste para verificar o acompanhamento.

O arquivo `vercel.mjs` encaminha `/api/*` à API e permite abrir diretamente as rotas da aplicação. A variável `MAYS_API_ORIGIN` é avaliada no build. Ao alterá-la, faça um novo deploy. Use somente as origens de produção autorizadas para operar o painel. Para testar login em um preview, use um backend de teste com seu próprio banco e sua origem de preview autorizada.
