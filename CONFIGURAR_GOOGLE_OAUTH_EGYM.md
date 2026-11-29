# Como Configurar o Nome **EGYM** e a Logo no Login com Google (OAuth Branding)

> **Por que aparece `"Prosseguir para tgmuzjcgrjduhcvujcoh.supabase.co"`?**  
> Quando você ainda não personalizou o nome/logo do aplicativo na **Tela de permissão OAuth** no Google Cloud Console (ou ainda não vinculou seu próprio **Client ID** no Supabase), o Google exibe o domínio técnico do callback do Supabase em vez da marca **EGYM**.

Siga este passo a passo rápido (leva cerca de 3 minutos):

---

## Etapa 1 — Configurar o Nome **EGYM** e a Logo no Google Cloud Console

1. Acesse o **Google Cloud Console**:  
   `https://console.cloud.google.com/auth/branding`  
   *(ou navegue em **APIs e Serviços → Tela de permissão OAuth → Branding / Identidade visual**)*.
2. Preencha os campos principais:
   - **Nome do aplicativo:** `EGYM`
   - **E-mail de suporte ao usuário:** seu e-mail principal da EJ Consultoria.
   - **Logotipo do aplicativo:** faça upload da logo oficial (`public/logo-ej.png`, recomendada em `512×512` PNG).
   - **Domínio da página inicial do app:** seu domínio oficial (ou URL de produção).
   - **Domínios autorizados:** adicione `supabase.co` (obrigatório para o callback do Supabase Auth).
3. Clique em **Salvar**.

### Importante — Público-alvo (Audience) como **Externo**
1. No menu lateral esquerdo, abra **Público-alvo (Audience)**:  
   `https://console.cloud.google.com/auth/audience`
2. Se o tipo de usuário estiver como **Interno (Internal)** (causa do erro `403: org_internal` para contas Gmail pessoais), clique em **Tornar externo (Make external)** e depois em **Publicar aplicativo (Publish app)** para que qualquer aluno possa entrar com qualquer conta Google.

---

## Etapa 2 — Criar ou Conferir o OAuth Client ID (Aplicativo da Web)

1. Acesse **APIs e Serviços → Credenciais**:  
   `https://console.cloud.google.com/apis/credentials`
2. Clique em **+ Criar credenciais → ID do cliente OAuth** (ou edite o cliente Web já existente).
3. Selecione **Tipo de aplicativo:** `Aplicativo da Web` e dê o nome `EGYM Web & Android (Supabase)`.
4. Em **Origens JavaScript autorizadas**, adicione:
   - `http://localhost:3000` (desenvolvimento local)
   - `https://tgmuzjcgrjduhcvujcoh.supabase.co`
   - Sua URL HTTPS de produção (quando publicada)
5. Em **URIs de redirecionamento autorizados**, adicione **exatamente**:
   ```text
   https://tgmuzjcgrjduhcvujcoh.supabase.co/auth/v1/callback
   ```
6. Clique em **Salvar** e copie o **ID do cliente (Client ID)** e a **Chave secreta do cliente (Client Secret)**.

---

## Etapa 3 — Vincular o Client ID no Supabase Auth & Ativar Deep Link Android

1. Acesse o painel do projeto no Supabase:  
   `https://supabase.com/dashboard/project/tgmuzjcgrjduhcvujcoh/auth/providers`
2. Clique em **Google**, ative o provedor (**Enable Sign in with Google**) e cole:
   - **Client ID:** o Client ID copiado do Google Cloud Console
   - **Client Secret:** o Client Secret copiado do Google Cloud Console
3. Clique em **Save**.
4. Agora abra **Authentication → URL Configuration**:  
   `https://supabase.com/dashboard/project/tgmuzjcgrjduhcvujcoh/auth/url-configuration`
5. Em **Redirect URLs**, adicione **todas** as URLs abaixo para suportar Web + Android nativo (APK/AAB):
   ```text
   http://localhost:3000/auth-callback
   com.ejconsultoria.egym://login-callback
   ```
   *(Adicione também `https://SEU-DOMINIO.com.br/auth-callback` quando publicar a versão web).*
6. Clique em **Save**.

---

## Etapa 4 — Testar no Web e no Aplicativo Android

- **Web:** clique em **Continuar com Google** — a tela do Google passará a exibir **"Fazer login no EGYM"** com a logo oficial da EJ Consultoria.
- **Android (Capacitor APK/AAB):** o app já está configurado com `appId: "com.ejconsultoria.egym"` e o Deep Link nativo `com.ejconsultoria.egym://login-callback` no `AndroidManifest.xml` e no `src/lib/supabaseClient.ts`. Ao concluir o login no Google, o Android retorna automaticamente para dentro do **EGYM** autenticado.

> **Dica Extra (Domínio Customizado no Supabase):** caso queira eliminar até o subtítulo `tgmuzjcgrjduhcvujcoh.supabase.co` nas telas de consentimento, basta ativar um *Custom Domain* (ex.: `auth.ejconsultoria.com.br`) no Supabase Pro e atualizar `VITE_SUPABASE_URL` no `.env`.
