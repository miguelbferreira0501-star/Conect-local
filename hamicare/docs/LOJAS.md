# Colocar o Lumbi na Google Play e na App Store

O Lumbi já está no ar em `https://www.meulumbi.com.br`. Para as lojas, o app vira um pacote
que abre esse mesmo endereço em tela cheia, sem a barra do navegador. Tudo o que muda no site
chega no app das lojas na hora, sem precisar mandar versão nova.

Imagens prontas para as lojas ficam em [`docs/lojas/`](lojas): ícone 512×512, banner 1024×500 e
6 capturas 1080×1920 com legenda.

---

## 0. Antes de começar

- [x] **Seus dados na política e nos termos** (`LEGAL_INFO` em `web/src/shared/legal.ts`): nome, cidade e
      e-mail de contato já preenchidos. CPF não vai no texto público; CNPJ entra em `documento` quando houver.
- [ ] **Plano Starter no Render (US$ 7/mês).** No plano grátis o servidor dorme e leva 1 minuto para abrir.
      Quem avalia o app nas lojas pode recusar um app que demora para abrir.
- [x] **Domínio próprio:** `https://www.meulumbi.com.br` (o antigo, `hamicare.onrender.com`, precisa continuar
      ligado: os apps instalados falam com o servidor por ele, e é nele que o login do celular está guardado).
- [ ] **Público-alvo.** Decida se o app nas lojas é para 13 anos ou mais (mais simples) ou se inclui
      crianças de até 12 anos. Com crianças, a Google Play aplica a Política para Famílias, que tem mais regras e uma revisão mais longa.

---

## 1. Google Play (Android)

### 1.1 Conta de desenvolvedor
1. Acesse [play.google.com/console](https://play.google.com/console) com a sua conta Google.
2. Escolha **conta pessoal** (ou organização, se tiver CNPJ e número D-U-N-S).
3. Pague a taxa única de **US$ 25** e envie o documento para a verificação de identidade (leva alguns dias).

> **Conta pessoal nova:** antes de liberar para todo mundo, a Google exige um **teste fechado com pelo
> menos 12 pessoas por 14 dias seguidos**. Comece a chamar os testadores cedo (amigos e família com Android).
> Contas de organização não têm essa exigência.

### 1.2 Gerar o pacote do app (PWABuilder)
1. Abra [pwabuilder.com](https://www.pwabuilder.com) e cole `https://hamicare.onrender.com`.
2. Toque em **Package for stores → Android → Generate Package** e preencha as opções:
   - **Package ID:** `com.hamicare.app`
   - **App name:** `Lumbi` · **Launcher name:** `Lumbi`
   - **App version:** `1.0.0` · **Version code:** `1`
   - **Signing key:** *Create new* (o PWABuilder cria a chave)
3. Baixe o arquivo `.zip`. Dentro dele estão:
   - `*.aab`: o app que vai para a Google Play;
   - `signing.keystore` e `signing-key-info.txt`: a chave e as senhas;
   - `assetlinks.json`: o vínculo do app com o site.
4. ⚠️ **Guarde o `signing.keystore` e o `signing-key-info.txt` num lugar seguro** (ex.: Google Drive privado).
   Sem eles não dá para mandar versões novas. Não mande esses arquivos no chat.

### 1.3 Ligar o app ao site (tela cheia, sem barra do navegador)
1. Abra o `assetlinks.json` do zip e copie o valor de `sha256_cert_fingerprints`
   (uma sequência como `AB:CD:EF:...`). Ele **não é segredo**.
2. No Render → serviço **hamicare** → **Environment**, adicione:
   - `ANDROID_PACKAGE_NAME` = `com.hamicare.app`
   - `ANDROID_CERT_SHA256` = a sequência copiada
3. Salve. Depois de publicar, abra `https://hamicare.onrender.com/.well-known/assetlinks.json`:
   tem que aparecer o nome do pacote e a sequência.
4. **Depois de enviar o app para a Play (passo 1.6):** a Google assina o app com uma chave dela.
   Em **Play Console → Testar e lançar → Configuração → Integridade do app → Assinatura do app**, copie a
   **Impressão digital do certificado SHA-256** da *chave de assinatura do app* e acrescente no
   `ANDROID_CERT_SHA256`, separada por vírgula:
   `AB:CD:...(do PWABuilder), 12:34:...(da Play)`.
   Sem isso, o app baixado da loja abre com a barra do navegador.

### 1.4 Criar o app no Play Console
**Criar app** → nome `Lumbi` · idioma padrão **Português (Brasil)** · **App** · **Gratuito**.

### 1.5 Página do app na loja (Presença na loja → Página principal)
- **Nome do app:** `Lumbi: Self-Care`
- **Descrição curta** e **descrição completa:** veja a seção 3.
- **Ícone:** `docs/lojas/icone-512.png`
- **Recurso gráfico (banner):** `docs/lojas/banner-1024x500.png`
- **Capturas de tela do celular:** as 8 de `docs/lojas/android/`
- **Categoria:** Saúde e fitness · **E-mail de contato:** o mesmo da política

### 1.6 Conteúdo do app (Política → Conteúdo do app)
| Formulário | O que responder |
| --- | --- |
| Política de Privacidade | `https://www.meulumbi.com.br/privacidade` |
| Acesso ao app | Tudo funciona sem conta. A conta (Ajustes → Conta e nuvem) pode ser criada com qualquer e-mail. |
| Anúncios | Não tem anúncios |
| Classificação do conteúdo | Questionário IARC: sem violência, sem conteúdo sexual, sem apostas. **Usuários interagem entre si: sim** (amigos e grupos com moderação). Não compartilha localização. **Compras digitais: não** (os baús usam só sementes do app). |
| Público-alvo | Conforme a decisão do passo 0 (sugestão: 13 anos ou mais) |
| Apps de saúde | Marque **Controle de peso e nutrição** e **Saúde mental e bem-estar (estresse, sono, meditação)**. O app não é dispositivo médico e não faz diagnóstico. |
| Exclusão de conta | Sim, pelo app e pelo site: `https://www.meulumbi.com.br/excluir-conta` |
| Segurança dos dados | Veja a tabela abaixo |
| Apps governamentais / financeiros | Não |

**Segurança dos dados (Data safety)**
- Os dados são criptografados em trânsito: **sim**. O usuário pode pedir a exclusão: **sim**.
- Coletado só para quem cria conta, **não compartilhado** com terceiros, finalidade **funcionalidade do app**:
  - Informações pessoais: **nome** e **endereço de e-mail** (gerenciamento da conta)
  - Saúde e fitness: **informações de saúde** e **de fitness** (peso, calorias e humor, se a pessoa registrar, no backup)
  - Fotos: **fotos** (só as que a pessoa posta nos grupos)
  - Mensagens / conteúdo do usuário: **outros conteúdos gerados pelo usuário** (posts e comentários)
  - Atividade no app: **interações no app** (missões, progresso do jogo)
  - Identificadores: **outros IDs** (inscrição para lembretes)
- Sem conta, nada sai do aparelho.

### 1.7 Teste fechado (obrigatório para conta pessoal nova)
1. **Testar e lançar → Teste fechado → Criar faixa** → envie o `.aab`.
2. Crie uma lista com os e-mails Google de **12 ou mais testadores** e salve.
3. Mande o **link de participação** para eles. Cada um aceita e instala pela Play.
4. Espere **14 dias seguidos** com os 12 participando. Depois, em **Painel**, peça o **acesso à produção**
   e responda as perguntas sobre o teste.

### 1.8 Produção
**Produção → Criar versão** → use o mesmo `.aab` (ou um novo com *version code* maior) → **Enviar para revisão**.
A primeira revisão costuma levar de alguns dias a 1 semana.

---

### 1.9 Assinatura Lumbi+ pela Google Play (para as pessoas pagarem no Android)

O app Android usa o pagamento da própria Google Play (obrigatório para assinaturas digitais).
A compra é confirmada pelo servidor do Lumbi, que libera o Plus.

1. **Perfil de pagamentos:** Play Console → Configuração → Perfil de pagamentos. Precisa estar ativo
   (conta da Jessika, com conta bancária para receber).
2. **Criar as assinaturas:** Monetizar com o Play → Produtos → Assinaturas → Criar assinatura:
   - ID `com.hamicare.app.plus.mensal`, nome "Lumbi+ Mensal" → plano básico `mensal`, renovação automática,
     período 1 mês, preço R$ 10,00 → Ativar.
   - ID `com.hamicare.app.plus.anual`, nome "Lumbi+ Anual" → plano básico `anual`, renovação automática,
     período 1 ano, preço R$ 65,90 → Ativar.
   - Os IDs têm que ser exatamente esses (o app e o servidor procuram por eles).
   - **Teste grátis (oferta da Play):** em cada plano básico → Adicionar oferta → fase "Teste gratuito",
     qualificação "Aquisição de novos clientes": **7 dias** no `anual` e **3 dias** no `mensal` → Ativar.
     O teste sem cartão do próprio app acabou (6/12/2026): agora o teste é só pela loja, com forma de pagamento.
3. **Conta de serviço (para o servidor conferir as compras):**
   - Play Console → Configuração → Acesso à API → vincular um projeto do Google Cloud (criar novo).
   - No Google Cloud (link na mesma tela): IAM → Contas de serviço → Criar → nome `lumbi-pagamentos` →
     Concluir. Abra a conta → Chaves → Adicionar chave → JSON. Baixa um arquivo `.json` (guarde, é secreto).
   - De volta na Play Console → Usuários e permissões → Convidar usuário → o e-mail da conta de serviço
     (termina em `iam.gserviceaccount.com`) → Permissões do app: Lumbi → marque **Ver dados financeiros**
     e **Gerenciar pedidos e assinaturas** → Convidar.
   - No Render → Environment → `GOOGLE_SERVICE_ACCOUNT_JSON` = cole o conteúdo inteiro do arquivo `.json`.
     Salve e faça Manual Deploy. (Pode levar até 24 h para a permissão valer no Google.)
4. **Avisos de renovação e cancelamento (RTDN):**
   - Google Cloud → Pub/Sub → Criar tópico `lumbi-play`. Em Permissões do tópico, adicione
     `google-play-developer-notifications@system.gserviceaccount.com` como **Editor do Pub/Sub**.
   - No tópico → Criar assinatura → tipo **Push** → endereço
     `https://hamicare.onrender.com/api/google-webhook/SENHA` (SENHA = o valor de `GOOGLE_RTDN_TOKEN`
     no Render, em Environment).
   - Play Console → Monetizar com o Play → Configuração da monetização → Notificações em tempo real →
     tópico `projects/SEU-PROJETO/topics/lumbi-play` → Enviar notificação de teste → Salvar.
5. **Pacote com o Google Play Billing ligado:** no PWABuilder, gere o pacote Android de novo com a opção
   **"Google Play billing"** marcada, **Version code 2** (e assim por diante a cada envio) e a **mesma
   chave** (Signing key → Use mine → `signing.keystore` e a senha do `signing-key-info.txt`). Envie o
   `.aab` novo numa versão nova do teste fechado.
6. **Testar sem cobrar:** Play Console → Configuração → Teste de licença → adicione os Gmails de teste.
   Para essas contas, a compra aparece como "cartão de teste" e renova em minutos.

## 2. App Store (iPhone)

O projeto do iPhone já está no repositório (`hamicare/web/ios`, feito com Capacitor 8): o app web vai dentro
do app, conversa com o servidor (`hamicare.onrender.com`) e os lembretes viram **notificações do próprio
iPhone** (chegam com o app fechado e sem internet). Ícone, tela de abertura, textos de permissão da câmera e
das fotos, só iPhone e só em pé: tudo pronto. As capturas no tamanho da App Store (iPhone 6,9", 1320 × 2868)
estão em `docs/lojas/iphone/`.

### Antes de tudo: a conta tem que ser de um adulto

A Apple só aceita quem tem 18 anos ou mais, com o **nome civil verdadeiro** e documento da própria pessoa.
Por isso a conta precisa ser **de um adulto responsável (pai, mãe ou responsável), no nome e no Apple ID
dele**, pago com o cartão dele. O nome desse adulto aparece na App Store como desenvolvedor (ou o nome da
empresa, se for feito com CNPJ: aí precisa também de um número D-U-N-S, que é grátis e sai em alguns dias).
Não use documento de outra pessoa numa conta que não está no nome dela: foi o que travou a Google Play.

### Passo a passo

1. **Conta Apple Developer (o adulto faz):** [developer.apple.com/programs/enroll](https://developer.apple.com/programs/enroll)
   → entrar com o Apple ID dele (com verificação em duas etapas ligada) → **Pessoa física** → nome igual ao
   documento → pagar a anuidade (**US$ 99 por ano**, cobrada em reais no cartão). A aprovação leva de 1 a 2 dias.
2. **Criar o app no App Store Connect** ([appstoreconnect.apple.com](https://appstoreconnect.apple.com)) →
   Apps → **+** → Novo app: plataforma iOS, nome `Lumbi: hábitos e calma`, idioma **Português (Brasil)**,
   ID do pacote **`com.hamicare.app`** (se não aparecer na lista, criar antes em developer.apple.com →
   Certificates, IDs & Profiles → Identifiers → **+** → App IDs, com esse mesmo pacote), SKU `hamicare-ios`.
3. **Chave de API para o Codemagic:** App Store Connect → Usuários e acesso → **Integrações** → App Store
   Connect API → gerar chave com acesso **App Manager**. Baixar o arquivo `.p8` (só dá para baixar uma vez)
   e anotar o **Issuer ID** e o **Key ID**.
4. **Codemagic** (compila no Mac da nuvem, grátis até 500 minutos por mês): [codemagic.io](https://codemagic.io)
   → entrar com o GitHub → adicionar o repositório. No app → **Environment variables**, crie no grupo
   **`appstore`** (todas marcadas como **Secure**), colando o texto:
   `APP_STORE_CONNECT_ISSUER_ID` (Issuer ID), `APP_STORE_CONNECT_KEY_IDENTIFIER` (Key ID),
   `APP_STORE_CONNECT_PRIVATE_KEY` (o texto inteiro do `.p8`; no celular, renomeie para `.txt` para abrir e copiar)
   e `CERTIFICATE_PRIVATE_KEY` (chave RSA do certificado de distribuição, guardada em lugar seguro).
   Não precisa enviar arquivo: o workflow **Lumbi iOS (TestFlight)** cria sozinho o certificado e o perfil da
   App Store na conta da Apple, gera o app assinado e manda para o TestFlight. A primeira compilação leva uns 20 minutos.
5. **Testar no seu iPhone (TestFlight):** App Store Connect → Usuários e acesso → **+** → adicionar o seu
   e-mail do Apple ID (a função *Marketing* basta). No app → TestFlight → Testes internos → adicionar você.
   Instale o app **TestFlight** no iPhone e aceite o convite. O teste interno não passa pela revisão da Apple.
6. **Antes de mandar para a revisão da Apple** (para aparecer na App Store):
   - **Assinatura do Plus pela compra da Apple.** A Apple exige que assinaturas vendidas no iPhone usem a
     compra dela. O adulto assina o *Contrato de apps pagos* (App Store Connect → Negócios: dados bancários e
     fiscais dele) e cria um grupo de assinaturas **Lumbi+** com dois produtos:
     `com.hamicare.app.plus.anual` (R$ 65,90) e `com.hamicare.app.plus.mensal` (R$ 10,00), cada um com uma
     **oferta introdutória grátis** (7 dias no anual, 3 dias no mensal). A compra já está ligada no app e no servidor: veja o passo
     a passo completo em `docs/APP-STORE-RAPIDO.md`.
   - **Dados de quem publica** em `web/src/shared/legal.ts` (`LEGAL_INFO`): já preenchidos (nome, cidade e e-mail).
   - **Privacidade do app** (App Store Connect → Privacidade do app): coleta *e-mail e nome* (conta),
     *saúde e condicionamento* (peso, só se a pessoa ligar), *conteúdo do usuário* (fotos, posts, diário no
     backup), *identificador do usuário*. Tudo **ligado à conta**, **nada usado para rastreamento**, sem anúncios.
   - **Classificação etária:** responder o questionário com sinceridade (tem conteúdo de usuários com
     moderação, denúncia e bloqueio, e acompanhamento de peso só para maiores de 18).
   - **URLs:** política de privacidade `https://www.meulumbi.com.br/privacidade`, termos
     `https://www.meulumbi.com.br/termos`, suporte e exclusão de conta `https://www.meulumbi.com.br/excluir-conta`.
   - **Capturas:** as 6 de `docs/lojas/iphone/` (1320 × 2868). Como o app é só para iPhone, não precisa de iPad.
   - **Notas para a revisão:** criar uma conta de teste (e-mail e senha) e informar no campo *Informações
     para revisão*; contar que os amigos precisam de duas contas e que o peso só aparece para maiores de 18.
7. **Revisão:** a Apple costuma responder em 1 a 3 dias. Se pedir alguma mudança, é só mandar o print.

### Versões novas

Mudou algo no app? Rodar de novo o workflow no Codemagic: ele aumenta o número da versão sozinho e manda
para o TestFlight. Para a App Store, escolher a compilação nova na página da versão e mandar para revisão.

---

## 2.1 Widget do Hami na tela do celular

O widget mostra o Hami, as missões de hoje (ex.: 3/7), a água em litros e a ofensiva. O app manda o resumo
sozinho sempre que algo muda (plugin próprio em `hamicare/web/plugins/hami-widget`). No site e no navegador ele não existe.

### No iPhone (uma vez só, no site da Apple)
1. Entre em [developer.apple.com/account](https://developer.apple.com/account) → **Certificates, IDs & Profiles**.
2. **Identifiers → +** → **App Groups** → descrição `Lumbi` e identificador `group.com.hamicare.app`.
3. Em **Identifiers**, abra `com.hamicare.app` → marque **App Groups** → **Configure** → escolha `group.com.hamicare.app` → **Save**.
4. **Identifiers → + → App IDs → App** → descrição `Lumbi Widget`, Bundle ID `com.hamicare.app.widget`,
   marque **App Groups** e escolha o mesmo grupo → **Register**.
   Se o grupo não aparecer na hora de registrar, abra o ID depois, toque em **Configure** ao lado de App Groups e escolha.
5. Rode o workflow **Lumbi iOS (TestFlight)**. Antes, no `codemagic.yaml`, troque `HAMI_WIDGET` para `"1"` nos dois fluxos do iPhone. Os perfis novos são
   criados sozinhos (os antigos ficam inválidos quando o App Group é ligado).
6. No iPhone: segure a tela inicial → **+** → procure **Lumbi**. Na tela de bloqueio: segure → **Personalizar**.

Sem os passos 1 a 4, a etapa de assinatura falha. Com `HAMI_WIDGET: "0"` (como está hoje) o app sai sem widget.

### No Android
O widget vem junto com o app Android feito com Capacitor (parte 2.2). Depois de instalar: segure a tela
inicial → **Widgets** → **Lumbi** → arraste o **Hami** para a tela.

### Na tela de bloqueio (menu → Tela de bloqueio)
- **Android** (a partir da versão que levar este código): o **cartão do Lumbi** é uma notificação fixa e sem som, com
  frases de companhia (`src/data/falasTela.ts`) e a arte do momento (`src/data/momentosTela.ts`). Com o celular
  bloqueado o Android mostra a notificação fechada; o cartão grande e sempre aberto ainda falta (a ideia é desenhá-lo
  no papel de parede, sobre uma foto que a pessoa escolhe: `LockScreen.java` já sabe trocar o fundo só da tela de bloqueio).
- **iPhone, cartão grande colorido** (ainda não feito): é uma Atividade ao Vivo, 371×160, no máximo 8 h por vez. Para
  aparecer sem abrir o app precisa de um aviso do servidor (iOS 17.2+) e da chave de notificações da Apple.
- As artes: prompts em `docs/arte-ia/PROMPTS-TELA-BLOQUEIO.md`.
- **iPhone, widget pequeno**: vem junto com o widget (passos acima). A pessoa coloca pelo próprio iPhone:
  segura a tela bloqueada → Personalizar → Tela Bloqueada → espaço embaixo do relógio → Lumbi.
- Nunca colocar ali nome da pessoa, humor, missões, ciclo, anúncio ou oferta: qualquer um pode ler, e a Google proíbe
  ganhar dinheiro com a tela bloqueada.
- Testes do lado Android: `cd hamicare/web/android && ./gradlew :hami-widget:testDebugUnitTest`.

---

## 2.2 Android com Capacitor (com widget), no lugar do PWABuilder

O PWABuilder (parte 1.2) gera um app que é só o site em tela cheia: **não dá para ter widget**. Agora o projeto
também tem o app Android de verdade em `hamicare/web/android` (igual ao do iPhone), com o widget e os lembretes
nativos. Ele é gerado no Codemagic, no workflow **Lumbi Android**.

1. **Chave de assinatura.** Se você já gerou o pacote no PWABuilder, use a mesma chave (`signing.keystore` e as
   senhas do `signing-key-info.txt`). Se ainda não mandou nada para a Play, pode criar uma nova no Codemagic.
   No Codemagic → **Team settings → Code signing identities → Android keystores → Add keystore**: envie o arquivo,
   preencha as senhas e o alias, e dê o nome `hamicare_keystore`. Nunca mande esses arquivos no chat.
2. **Conta de serviço da Google Play** (para o Codemagic enviar o app): siga o guia do Codemagic
   "Google Play service account" e guarde o JSON no Codemagic → **Environment variables**, no grupo `google_play`,
   com o nome `GCLOUD_SERVICE_ACCOUNT_CREDENTIALS` (marque como secreto).
3. **Primeiro envio:** a Google exige que o primeiro `.aab` seja enviado à mão. Rode o workflow, baixe o `.aab`
   em **Artifacts** e envie em **Play Console → Testar e lançar → Teste interno → Criar versão**. Dos próximos
   em diante, o Codemagic manda sozinho para o teste interno (como rascunho).
4. O nome do pacote continua `com.hamicare.app`. O `assetlinks.json` (parte 1.3) não é mais necessário para
   este app, mas pode ficar.

---

## 2.3 Guardiões do Hami: pagamento pelo Mercado Pago

Quem pode pagar dá Lumbi+ para quem não pode (pagamento único, Pix ou cartão, só pelo site: os apps das
lojas mostram o mural e o pedido de ajuda, mas não vendem). Sem estas chaves, o botão aparece como "Abre em breve".

1. Crie a conta no [Mercado Pago](https://www.mercadopago.com.br) **no nome do adulto responsável**
   (CPF ou CNPJ, o mesmo do app).
2. Em [mercadopago.com.br/developers](https://www.mercadopago.com.br/developers) → **Suas integrações → Criar aplicação**
   (tipo "Pagamentos on-line", produto "Checkout Pro").
3. **Credenciais de produção → Access token** → copie e coloque no Render (serviço hamicare → Environment)
   como `MP_ACCESS_TOKEN`. É segredo: não mande no chat.
4. Na mesma aplicação → **Webhooks → Configurar notificações**:
   - URL de produção: `https://hamicare.onrender.com/api/guardiao-webhook`
   - Evento: **Pagamentos**
   - Salve e copie a **Assinatura secreta** para o Render como `MP_WEBHOOK_SECRET`.
5. Salve no Render (ele reinicia sozinho). Teste com um valor pequeno (Aliado, 1 mês) e veja o seu nome no mural.

O servidor nunca confia no aviso: ele confere o pagamento direto no Mercado Pago antes de entregar as vagas.
Cada vaga vira 1 mês (ou 1 ano) de Lumbi+ para a próxima pessoa da fila de quem pediu ajuda.

---

## 3. Textos da loja

Posicionamento (lição do Finch): o Lumbi se apresenta como **app de autocuidado e saúde emocional**, não
como "jogo de bichinho". O bichinho é o jeito gostoso de cuidar de você. Categoria: **Saúde e fitness**.
Nada de promessa médica: é bem-estar, não tratamento.

**Nome (até 30):** `Lumbi: Self-Care`

**Subtítulo da App Store (até 30):** `Hábitos e calma com um pet`

**Descrição curta da Google Play (até 80):**
`Cuide de você e o Lumbi cresce junto: hábitos, calma, humor e diário.`

**Palavras-chave da App Store (até 100):**
`autocuidado,saúde mental,ansiedade,hábitos,calma,bem-estar,rotina,humor,diário,água,pet virtual`

**Descrição completa:**

> Conheça o Lumbi, um cachorrinho que cresce junto com você. Cada cuidado que você tem consigo, como beber água,
> arrumar a cama, alongar ou respirar fundo, vira uma missão cumprida: explode confete e o Hami fica feliz.
>
> **Autocuidado sem pressão**
> • Missões pequenas do seu jeito, e uma meta do dia que você escolhe
> • Missões rápidas a cada 8 horas: nomeie sua emoção, escreva uma reflexão, complete uma meta
> • Água em litros, com garrafinha e lembretes
> • Como você está agora? Check-in de humor com a carinha que muda
> • Dias de descanso não quebram a sua ofensiva, e o martelinho conserta um dia que faltou
>
> **Um cantinho só seu**
> • Decore a casa do Hami, vista roupas fofas e se veja nele (bandeiras, cordão de girassol, bomba de insulina, cadeira de rodas e mais)
> • Mande o Hami em passeios e colecione pets companheiros
> • Widget na tela do celular com o Hami e as missões do dia
>
> **Ninguém fica sem cuidado**
> • O essencial é sempre grátis e sem anúncios
> • Não dá para pagar o Lumbi+ agora? Peça de presente a um Guardião do Hami
> • Amigos e grupos só de gentileza, com moderação
>
> O Lumbi é um app de bem-estar e não substitui acompanhamento profissional.
> Em uma crise, ligue para o CVV (188) ou o SAMU (192).

**O que há de novo (versão 1.0.0):** `Primeira versão do Lumbi na loja.`

O plano de divulgação (anúncios, TikTok e comunidade) está em `docs/DIVULGACAO.md`.
