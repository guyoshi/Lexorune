# Conectar o Google Drive ao Lexorune

O código já está pronto (`supabase/functions/drive-exchange`, `src/DriveConnection.tsx`). Falta só a configuração do servidor. Depois disso, a conexão é feita no app: Configurações → IA → Google Drive → Conectar → Testar conexão.

## 1. Google Cloud (uma vez)
1. Crie um projeto em console.cloud.google.com.
2. Ative as APIs **Google Drive API** e **Google Docs API**.
3. Tela de consentimento OAuth: tipo Externo; escopo `https://www.googleapis.com/auth/drive.file`; em modo Teste, adicione seu e-mail como usuário de teste.
4. Credenciais → Criar ID do cliente OAuth → **Aplicativo da Web**. URI de redirecionamento autorizado:
   `https://<ref-do-projeto>.supabase.co/functions/v1/drive-exchange`
   Guarde o Client ID (termina em `.apps.googleusercontent.com`) e o Client Secret.

## 2. Chave de criptografia (32 bytes, base64url)
```
openssl rand -base64 32 | tr '+/' '-_' | tr -d '='
```

## 3. Supabase (na pasta do projeto)
```
supabase secrets set LEXORUNE_DRIVE_ENABLED=true LEXORUNE_DRIVE_CLIENT_ID=<id> LEXORUNE_DRIVE_CLIENT_SECRET=<segredo> LEXORUNE_DRIVE_ENCRYPTION_KEY=<chave>
supabase db push
supabase functions deploy drive-exchange --no-verify-jwt
```
`--no-verify-jwt` é necessário porque o Google volta por GET sem token; a função valida o token dos pedidos POST por conta própria.

## 4. Verificação
No app, Configurações → IA → Google Drive: "Conectar", autorize, depois "Testar conexão". Sem os segredos acima, o app mostra "A configuração OAuth do Lexorune ainda não foi ativada".

Nunca coloque o Client Secret ou a chave no front-end nem no `.env` do Vite.
