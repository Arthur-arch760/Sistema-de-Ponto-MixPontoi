# Publicação do MixPonto no Vercel

## Estrutura

- `public/`: site estático (antiga pasta `src/`).
- `api/[...path].js`: função serverless que atende `/api/contas` e `/api/gestao`.
- `servidor/`: módulos de negócio e Firebase Admin reutilizados pela API.
- `firebase/`: regras do Realtime Database.

## Publicar

1. Envie a pasta deste projeto para um repositório GitHub.
2. No Vercel, escolha **Add New → Project** e importe o repositório.
3. Framework Preset: **Other**. Não configure Build Command. Root Directory: `./`.
4. Cadastre as variáveis de ambiente descritas abaixo em Project Settings → Environment Variables.
5. Faça o Deploy.

O `public/index.html` será servido na raiz do domínio e as rotas `/api/*` serão encaminhadas à função em `api/[...path].js`.

## Variáveis obrigatórias/recomendadas

- `FIREBASE_SERVICE_ACCOUNT`: JSON completo da chave de conta de serviço do Firebase Admin. Gere no Google Cloud/Firebase Console e cole o JSON como valor de uma variável protegida. Não envie esse JSON ao GitHub e não o coloque em `public/`.
- `FIREBASE_PROJECT_ID`: `mixponto-ffe50`.
- `FIREBASE_DATABASE_URL`: `https://mixponto-ffe50-default-rtdb.firebaseio.com`.
- `ALLOWED_ORIGINS`: domínio exato do site, por exemplo `https://seu-projeto.vercel.app`. Para múltiplos domínios, separe por vírgula.
- `PLATFORM_ADMIN_EMAIL`: e-mail do administrador da plataforma, se aplicável.
- `PLATFORM_ADMIN_UIDS`: UIDs administrativos separados por vírgula.
- `RESELLER_UIDS`: UIDs de revendedores separados por vírgula.

`FIREBASE_SERVICE_ACCOUNT` é um segredo. Nunca use a chave de configuração web do Firebase como conta de serviço. A chave web que já existe em `public/fireBase_config.js` é a configuração do SDK cliente e não substitui as credenciais administrativas.

## Depois do primeiro deploy

1. Atualize `ALLOWED_ORIGINS` com o domínio definitivo do Vercel e faça novo deploy.
2. No Firebase Authentication, adicione o domínio Vercel em Authentication → Settings → Authorized domains.
3. Confirme que as regras de `firebase/database.rules.json` estão publicadas no Realtime Database.
4. Teste login, seleção de conta, recuperação de senha e telas de Gestão de contas.
5. Não abra o banco com regras públicas para corrigir erros de permissão.

## Observação importante sobre versões de preview

O domínio `*.vercel.app` de preview pode mudar. Para testar previews, inclua cada origem necessária em `ALLOWED_ORIGINS` ou teste pelo domínio de produção configurado. Não use curingas: o backend valida origens exatas.

## Desenvolvimento local

O servidor Node original em `servidor/` continua disponível para execução local conforme `servidor/README.md`. A função `api/[...path].js` é a entrada usada na implantação Vercel.
