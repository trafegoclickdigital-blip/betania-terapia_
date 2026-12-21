# Betânia Terapia | Vercel

## Resolver o erro 404

1. Descompacte o ZIP no computador. No Mac, abra a pasta extraída e selecione seu conteúdo com ⌘ A.
2. Abra no GitHub o repositório conectado ao projeto da Vercel. Em **Add file → Upload files**, arraste os seis itens internos de uma vez. Confirme em **Commit changes** na branch de produção. Se a página tiver alterações próprias, preserve-as antes de substituir os arquivos.
3. Na primeira tela do repositório devem aparecer as pastas **public** e **api** ao lado dos arquivos **vercel.json**, **package.json**, **build.mjs** e **README.md**. Abra public e confirme que existe index.html. Não envie o ZIP fechado. As sobras do pacote da Cloudflare, como functions e banco.sql, não são necessárias aqui.
4. Abra o [painel da Vercel](https://vercel.com/dashboard) e escolha **betania-terapia → Settings → Build and Deployment**. Em **Root Directory**, use a raiz do repositório, normalmente indicada como ./ ou sem valor. Se os seis itens estiverem dentro de uma subpasta, escolha essa subpasta. O diretório raiz deve conter vercel.json e as duas pastas irmãs.
5. Escolha **Other** como Framework Preset. Deixe os comandos de instalação e build no padrão. O arquivo vercel.json configura o comando `node build.mjs` e a pasta de saída `public`. Se uma configuração anterior indicar dist, remova a substituição. Salve.
6. Em **Deployments**, confirme que a implantação de produção usa o commit que acabou de enviar. Se alterou as configurações depois do envio, abra o menu de três pontos dessa implantação e clique em **Redeploy**. Não selecione uma implantação de código antigo. Quando aparecer **Ready**, abra **Visit**.
7. Confira o endereço da implantação e [betania-terapia.vercel.app](https://betania-terapia.vercel.app/). Se só o segundo falhar, confira **Settings → Domains** e se a implantação correta é a de produção. Se ambos falharem, confira **Resources** e **Build Logs** na implantação. Verifique se o arquivo inicial existe e se a branch enviada está ligada à produção.

## Salvar os contatos antes do WhatsApp

Sem banco conectado, a versão para Vercel mostra o contato direto pelo WhatsApp. Essa etapa não grava leads. Para exibir o formulário com armazenamento, conecte uma base Neon dedicada ao consultório.

1. No [Marketplace da Vercel](https://vercel.com/marketplace/neon), selecione a integração Neon Postgres. Crie uma base para este projeto, confira as condições do plano e escolha a região apropriada. Auth e Realtime são dispensáveis para o formulário.
2. Use **Connect to Project** e escolha **betania-terapia**. Selecione **Production** e deixe **Custom Prefix** vazio. A integração fornece a variável secreta DATABASE_URL. Não compartilhe o valor nem o inclua no GitHub.
3. Em **Deployments**, execute **Redeploy** do commit atualizado. O build cria automaticamente a tabela betania_leads se ainda não existir. Não execute o banco.sql da versão Cloudflare. Os dados anteriores não são migrados.
4. Abra o endereço de produção. Verifique se a seção Contato exibe nome, celular, e-mail e autorização. Preencha com dados próprios e confirme se abre o WhatsApp de (91) 98142-5222. Você pode encerrar o teste antes de enviar a mensagem.
5. Em **Storage → sua base → Open in Neon → SQL Editor**, confira os cadastros recentes. Restrinja o acesso aos responsáveis pelo atendimento.

```sql
SELECT nome, celular, email, recebido_em
FROM betania_leads
ORDER BY recebido_em DESC
LIMIT 10;
```

Se aparecer apenas o WhatsApp, confira se DATABASE_URL está vinculada ao ambiente Production, sem prefixo, e refaça a implantação. Se o formulário indicar erro, use os registros da função /api/contato para diagnosticar. O visitante tem a opção de usar o link direto quando a gravação falha.

## Antes de divulgar

A publicação na Vercel pode tornar a página pública. Revise as autorizações dos depoimentos e o tratamento dos dados de contato. Os quatro comentários foram transcritos dos prints sem nomes ou fotos. A nota e a quantidade de avaliações são fixas, referentes a 21/12/2026.

- [Diagnóstico do erro 404 na Vercel](https://vercel.com/docs/errors/not_found)
- [Diretórios e build](https://vercel.com/docs/builds/configure-a-build)
- [Conexão do Neon com a Vercel](https://neon.com/docs/guides/vercel-managed-integration)
