# CurriClean no App Store Connect: as respostas

App `com.curriclean`, pasta `curriclean-app`. Tirado do código (`curriclean-app/`, `web-client/`, `curriclean-api/` e a política em `web-client/src/content/privacy.ts`) e do `store/listing.md`, para as duas lojas dizerem a mesma coisa. Rótulo em inglês com o rótulo em português entre parênteses (a Apple muda rótulos às vezes: na dúvida, vá pela posição).

## "Unable to Add for Review": o que resolver, onde

Marque na ordem. Cada linha leva à seção com o texto pronto.

| ✓ | Erro (literal) | Onde clicar | O que pôr |
|---|---|---|---|
| ☐ | "You must respond to the required age ratings questions" | **General → App Information** (Informações do app) → **Age Rating** → *Set Up Age Rating* / *Edit* | tabela da seção 2.3 → **Save** |
| ☐ | "You must set up Content Rights Information in App Information" | **App Information** → **Content Rights** (Direitos de conteúdo) → *Set Up Content Rights Information* | "Does your app contain, show, or access third-party content?" → **Yes** (e marque que você tem os direitos) → Done → **Save** |
| ☐ | "Before you can submit this app for review, an Admin must provide information about the app's privacy practices in the App Privacy section" | **Trust & Safety → App Privacy** (Privacidade do app) → *Get Started* (Admin ou Account Holder) | coleta **Yes**; os 5 tipos da seção 3, todos **App Functionality**, **linked = Yes**, **tracking = No** → **Publish** (salvar não basta) |
| ☐ | "You must select a primary category" | **App Information** → **Category** (Categoria) | Primary **Business (Negócios)**, Secondary **Productivity (Produtividade)** → **Save** |
| ☐ | "You must enter a Privacy Policy URL in App Privacy" | **App Privacy** → **Privacy Policy** → *Edit* | `https://curriclean.com/privacy` (Inglês (EUA)); `https://curriclean.com/privacy` (Português (Brasil)) → Save |
| ☐ | Description / Keywords / Support URL obrigatórios | **iOS App → 1.0 Prepare for Submission** (Preparar para envio); renomeie a versão para **1.1.0**, a do build; uma vez por idioma (seletor no alto da página) | textos da seção 5.1; Copyright `2026 RUBRION TECH LTDA` → **Save** |
| ☐ | (aviso) "Security Assessment Required for China Mainland Distribution" e "AIGC Services Declaration Required for China Mainland Distribution" | **Pricing and Availability** (Preço e disponibilidade) → **Availability** → *Edit* | tirar **China mainland**. Sem ela, os avisos de **App Compliance** são só informação. Não preencha |
| ☐ | (fora da lista, mas exigido) Build | versão → **Build** → **+** (Add Build) | o build do Codemagic/TestFlight `1.1.0 (N)`; export compliance já respondido pelo Info.plist |
| ☐ | (fora da lista) Screenshots | versão → **Previews and Screenshots**, uma aba por tamanho | `store/ios/`: iPhone 6.3", iPhone 6.9" e iPad 13" (seção 5.1), na ordem dos números; repetir em cada idioma |
| ☐ | (fora da lista) App Review Information | versão, rolar até **App Review Information** | seção 5.2 |
| ☐ | (fora da lista) Version Release | versão, fim da página → **App Store Version Release** | **Automatically release this version** |
| ☐ | (fora da lista) Price | **Pricing and Availability** → **Price Schedule** → *Add Pricing* | **Free** (0,00) |
| ☐ | Enviar | versão → **Save** → **Add for Review** → painel **Review Submission** → **Submit for Review** | "Add for Review" só junta a versão num rascunho; nada vai para a Apple até o **Submit for Review** |

## 0. Situação

| Item | Situação |
|---|---|
| Conta de revisão | ✓ entra em produção (testado em 26/12/2026); 4 candidaturas, 2 com análise. É a mesma das revisões da Anthropic e da OpenAI: não mude a senha |
| Deploy do web | ☐ **antes da revisão**: GitHub e Microsoft ainda aparecem no login do app (4.8); o deploy os esconde no iOS. Traz também a página de suporte, o quadro que cabe no iPad e a política citando os dois apps |
| Excluir conta no app | ✓ menu da conta → Delete account |
| Política de privacidade | ✓ `https://curriclean.com/privacy` (200) |
| Suporte | `https://curriclean.com/support`: 200 só depois do deploy |
| Capturas iOS | ✓ `store/ios/`: iPhone 6.3", 6.9" e iPad 13", RGB. Da conta de revisão, já com o layout que o deploy traz |
| Info.plist | ✓ câmera, fotos, microfone; `ITSAppUsesNonExemptEncryption = false`; iPhone + iPad |
| Test Information | ☐ seção 6, antes do primeiro build |

## 1. New App (Novo app): Apps → +

O bundle id aparece na lista depois que o `store-secrets apply` (repo `rubrion/.github`) o registra na conta da Apple. À mão: developer.apple.com → Certificates, Identifiers & Profiles → Identifiers → **+** → App IDs → App → *Explicit* `com.curriclean`, sem capabilities.

| Campo | Resposta | O que é |
|---|---|---|
| Platforms (Plataformas) | iOS | vale para iPhone e iPad |
| Name (Nome) | `CurriClean: CV & Job Tracker` (28/30) | nome na loja, único na App Store inteira. Se já existir, a Apple recusa: use `CurriClean: CV Match` (20/30) |
| Primary Language (Idioma principal) | English (U.S.) | vale nos países sem tradução própria |
| Bundle ID (ID do pacote) | `com.curriclean` | não muda depois do primeiro build |
| SKU | `curriclean-ios` | código interno, só você vê; não muda depois |
| User Access (Acesso de usuário) | Full Access (Acesso total) | todos os usuários da conta da Apple veem o app; *Limited* serve para esconder de alguém |

Na tela do celular o nome é `CurriClean` (`CFBundleDisplayName`).

## 2. App Information (Informações do app)

### 2.1 Localizable Information

Idioma principal Inglês (EUA). Para o outro: seletor de idioma no alto da página → *Add Language* → Português (Brasil).

| Idioma | Campo | Resposta | Limite |
|---|---|---|---|
| Inglês (EUA) | Name (Nome) | `CurriClean: CV & Job Tracker` | 28/30 |
| Inglês (EUA) | Subtitle (Subtítulo) | `AI match score for every job` | 28/30 |
| Português (Brasil) | Name (Nome) | `CurriClean: Currículo e Vagas` | 29/30 |
| Português (Brasil) | Subtitle (Subtítulo) | `Nota de compatibilidade com IA` | 30/30 |

### 2.2 General Information

| Campo | Resposta |
|---|---|
| Category → Primary (Categoria principal) | **Business (Negócios)** |
| Category → Secondary (Secundária) | **Productivity (Produtividade)** |
| Content Rights (Direitos de conteúdo) | "Does your app contain, show, or access third-party content?" **Yes** (e marque que você tem os direitos). "Jobs for you" mostra vagas públicas de outras empresas, com link para a original |
| License Agreement (Contrato de licença) | Apple's Standard License Agreement (não mexer) |
| Digital Services Act (UE) | para distribuir na União Europeia é preciso declarar. A RUBRION TECH LTDA é empresa, então **trader**: endereço, telefone e e-mail ficam públicos nas lojas da UE. **Você decide**: declarar, ou deixar a UE fora da disponibilidade por enquanto |

### 2.3 Age Rating (Classificação etária): questionário atual

App Information → Age Rating → *Edit*. Responder tudo e **Save**.

| Seção | Pergunta | Resposta |
|---|---|---|
| In-App Controls | Parental Controls | **No** |
|  | Age Assurance | **No** |
| Capabilities | Unrestricted Web Access | **No**: só o CurriClean abre no app; vagas e outros links vão para o Safari. ("Yes" leva a 16+) |
|  | User-Generated Content | **No**: cada pessoa vê só as próprias candidaturas |
|  | Social Media | **No** |
|  | Messaging and Chat | **No** |
|  | Shared Location | **No** |
|  | Advertising | **No** |
| Mature Themes | Profanity or Crude Humor | **None** |
|  | Horror/Fear Themes | **None** |
|  | Alcohol, Tobacco, or Drug Use or References | **None** |
|  | Dating and Relationships (inclui companheiro virtual) | **None** / **No** |
| Medical or Wellness | Medical or Treatment Information | **None** |
|  | Health or Wellness Topics | **No** |
| Sexuality or Nudity | Mature or Suggestive Themes | **None** |
|  | Sexual Content or Nudity | **None** |
|  | Graphic Sexual Content and Nudity | **None** |
| Violence | Cartoon or Fantasy Violence | **None** |
|  | Realistic Violence | **None** |
|  | Prolonged Graphic or Sadistic Realistic Violence | **None** |
|  | Guns or Other Weapons | **None** |
| Chance-Based Activities | Simulated Gambling | **None** |
|  | Gambling | **No** |
|  | Contests | **None** |
|  | Loot Boxes | **No** |
| Additional | Age Rating Override | **16+**: os termos pedem 16 anos |
| | Age Suitability URL | vazio |
| | Made for Kids | **No** |

O questionário não tem pergunta própria sobre IA: ela só entra em "Dating and Relationships" (companheiro virtual) e "Messaging and Chat". A nota final é calculada pela Apple ao salvar (no Brasil aparece a equivalente).

## 3. App Privacy (Privacidade do app)

Trust & Safety → App Privacy. Só Admin ou Account Holder publica.

### 3.1 Privacy Policy

| Campo | Resposta |
|---|---|
| Privacy Policy URL (Inglês (EUA)) | `https://curriclean.com/privacy` |
| Privacy Policy URL (Português (Brasil)) | `https://curriclean.com/privacy` |
| User Privacy Choices URL (Inglês (EUA)) (opcional) | `https://curriclean.com/delete-account` |
| User Privacy Choices URL (Português (Brasil)) (opcional) | `https://curriclean.com/delete-account` |

### 3.2 Data Collection → Get Started

"Do you or your third-party partners collect data from this app?" **Yes, we collect data from this app**. A Apple não tem a exceção de "prestador de serviço" da Play: hospedagem, e-mail e IA contam como coleta sua.

Marque estes tipos e **Save**:

| Tipo (grupo → tipo) | Por quê |
|---|---|
| Contact Info → **Name** | cadastro |
| Contact Info → **Email Address** | login, confirmação e senha |
| User Content → **Other User Content** | vagas, candidaturas, notas e análises. O texto do currículo é usado só na análise pedida e não é guardado (declarado por segurança) |
| Identifiers → **User ID** | id da conta |
| Diagnostics → **Other Diagnostic Data** | registros de acesso (IP e navegador), por poucos dias |

Não marcar: Phone Number, Location, Contacts, Photos or Videos, Audio Data, Search/Browsing History, Device ID, Purchases (créditos só no site, sem link no app), Financial Info, Health, Sensitive Info, Usage Data, Crash Data. Sem SDK de análise, anúncios ou falhas.

Depois, para **cada** tipo (*Set Up*):

| Pergunta | Resposta |
|---|---|
| How is this data used? (purposes) | só **App Functionality** |
| Is this data linked to the user's identity? | **Yes** |
| Do you or your third-party partners use this data for tracking? | **No** |

Por fim **Publish** (canto superior direito). Na loja aparece "Data Linked to You"; nada em "Data Used to Track You". Sem App Tracking Transparency.

## 4. Pricing and Availability (Preço e disponibilidade)

| Campo | Resposta |
|---|---|
| Price Schedule → Base Country | United States |
| Price | **Free** (0,00) |
| Availability (Disponibilidade) | todos os países, **menos China mainland** (e menos a União Europeia, se você não quiser declarar *trader*, seção 2.2) |
| Pre-Orders | No |
| App Distribution Methods | Public |
| iPhone and iPad Apps on Apple Silicon Macs | **desmarcar** (no Mac, o site) |
| Apple Vision Pro | **desmarcar** (nunca testado) |
| Tax Category | padrão |

**App Compliance (China).** Os avisos pedem documentos chineses (avaliação de segurança e registro de serviço de IA generativa na CAC). Com a China fora da disponibilidade eles não bloqueiam o "Add for Review". Não preencha.

## 5. Versão 1.1.0 (iOS App → Prepare for Submission)

### 5.1 Textos e imagens

**Previews and Screenshots** (de `curriclean-app/`), uma vez por idioma:

- iPhone with Dynamic Island (medium display), 6.3": `<idioma>-iphone-63-1-dashboard.png`, `…-2-match`, `…-3-board`, `…-4-list` (1206×2622)
- iPhone 6.9" Display (large): `<idioma>-iphone-69-1-dashboard.png`, `…-2-match`, `…-3-board`, `…-4-list` (1320×2868)
- iPad 13" Display: `<idioma>-ipad-13-1-dashboard.png`, `…-2-match`, `…-3-board`, `…-4-list` (2064×2752)
- Creative assets (opcionais; aparecem do iOS 27 em diante): **Product page header** `<idioma>-cabecalho-3840x1646.png` e **Search results** `<idioma>-busca-3840x2560.png`. Dá para enviar pela **Asset Library**, sem versão nova; confira o corte no Preview
- `<idioma>` é `pt` ou `en`. Tamanhos menores herdam desses. Sem vídeo de prévia. As imagens 1080×1920 da Play não servem para a Apple.

#### Inglês (EUA)

**Promotional Text** (Texto promocional), 112/170. Muda a qualquer hora, sem nova versão:
```
Paste a job and your CV and get an honest fit score, what is missing and the questions you will likely be asked.
```

**Description** (Descrição), 731/4000. Só muda com nova versão:
```
CurriClean helps you apply smarter. Paste a job description and your CV, and get an honest fit score with what matches, what's missing and the questions you'll likely be asked.

• Match score from 0 to 100, with strengths, gaps and interview prep for each job
• Tailored CV: a new headline, summary and rewritten bullet points for the role, with the keywords recruiters look for
• Application board: track every job from Saved to Applied, Interviewing and Offer, as a list or a board
• Jobs for you: open postings that fit your CV
• People to reach: one tap to find recruiters and people in the role
• Your CV is never stored. It's used only for the analysis you ask for

Open source, light and dark themes, English and Portuguese.
```

**Keywords** (Palavras-chave), 99 caracteres / 99 bytes (≤100). Sem as palavras do nome e do subtítulo, que a Apple já indexa:
```
resume,career,interview,application,ats,recruiter,hiring,cover,letter,search,skills,employment,work
```

#### Português (Brasil)

**Promotional Text** (Texto promocional), 127/170. Muda a qualquer hora, sem nova versão:
```
Cole a vaga e o seu currículo e receba uma nota honesta de compatibilidade, o que falta e as perguntas prováveis da entrevista.
```

**Description** (Descrição), 820/4000. Só muda com nova versão:
```
O CurriClean ajuda você a se candidatar melhor. Cole a descrição da vaga e seu currículo e receba uma nota honesta de compatibilidade, com o que combina, o que falta e as perguntas que provavelmente vão te fazer.

• Nota de compatibilidade de 0 a 100, com pontos fortes, lacunas e preparação para a entrevista
• Currículo sob medida: novo título, resumo e tópicos reescritos para a vaga, com as palavras-chave que recrutadores procuram
• Quadro de candidaturas: acompanhe cada vaga de Salva a Enviada, Entrevistas e Oferta, em lista ou quadro
• Vagas para você: vagas abertas que combinam com o seu currículo
• Pessoas para contatar: encontre recrutadores e pessoas no cargo com um toque
• Seu currículo nunca é armazenado. Ele é usado só na análise que você pede

Código aberto, tema claro e escuro, português e inglês.
```

**Keywords** (Palavras-chave), 90 caracteres / 94 bytes (≤100). Sem as palavras do nome e do subtítulo, que a Apple já indexa:
```
emprego,entrevista,candidatura,carreira,trabalho,cv,recrutador,análise,contratação,estágio
```

| Campo | Resposta |
|---|---|
| Support URL (URL de suporte), Inglês (EUA) | `https://curriclean.com/support` |
| Support URL (URL de suporte), Português (Brasil) | `https://curriclean.com/support` |
| Marketing URL (URL de marketing), Inglês (EUA) | `https://curriclean.com` |
| Marketing URL (URL de marketing), Português (Brasil) | `https://curriclean.com/pt` |
| Version (Versão) | `1.1.0`: igual ao `version` de `curriclean-app/package.json`. Se a página veio como "1.0", troque, senão o build não aparece para escolher |
| Copyright (Direitos autorais) | `2026 RUBRION TECH LTDA` |
| Routing App Coverage File | — |
| What's New in This Version | não aparece na primeira versão |

A mesma página abre no idioma do navegador. ⚠ A de suporte é nova (`web-client/src/app/support/`): publique o site antes de preencher.

**Build** → **+** (Add Build) → o build do Codemagic (`1.1.0`, o maior número) que terminou o processamento no TestFlight. Se o "+" não aparece: ainda está processando, ou a versão da página não bate com a do build.

### 5.2 App Review Information (Informações para revisão do app)

| Campo | Resposta |
|---|---|
| Sign-in required (Credenciais necessárias) | ✓ |
| User name | `reviewer@curriclean.com` |
| Password | a saída de `! grep CURRICLEAN_REVIEWER_PASSWORD ~/.config/curriclean/reviewer.env`. Fixa, sem MFA; a conta não fica sem créditos |
| Contact: First name, Last name, Phone, Email | **você decide**: alguém que atende durante a revisão; telefone com +55; e-mail `hello@rubrion.ai` ou o seu |
| Notes (Notas) | texto abaixo (1432/4000) |
| Attachment (Anexo) | nenhum |

```
CurriClean is for job seekers working on their own applications. They save a job, compare it with their CV and get a fit score, gaps, interview questions and CV suggestions, and track every application on a board. It is not a hiring or candidate-screening tool. The app is in English or Portuguese, following the device language.

Sign in: open the app, type the user name above in "Email" and the password in "Password", tap "Sign in". No email code is needed for this account.

The account (Alex Morgan, a fictional person) has four sample applications. Please try:
- Dashboard: numbers and recent applications.
- Applications > the Northwind Freight job: fit score, strengths, gaps, interview questions and the tailored CV.
- Applications: switch between list and board; drag a card to another stage.
- "New application": paste a job description and a CV (or attach a PDF) and run the analysis.

AI: the analysis runs on models hosted by Cloudflare, our hosting provider (named in the privacy policy), only when the user asks for it. The CV text is not stored and is not used for training.

The app sells nothing: no price, credit pack or payment screen is shown. The app shows the account's credit balance; credits bought elsewhere keep working after sign-in.

Account deletion: open the menu, tap the account at the bottom > Delete account. Please don't complete it on this shared demo account, since it erases the sample data.
```

### 5.3 App Store Version Release (Lançamento da versão)

**Automatically release this version** (o mesmo `AFTER_APPROVAL` que o pipeline usa depois). Phased Release só a partir da segunda versão.

### 5.4 Enviar

**Save** → **Add for Review** → painel **Review Submission** → **Submit for Review**. Status *Waiting for Review* → *In Review* → *Ready for Distribution*; costuma levar de 1 a 2 dias.

## 6. TestFlight → Test Information (Informações de teste)

App → aba **TestFlight** → **Test Information**. Uma vez só, **antes do primeiro build** do Codemagic: sem isso o build só chega aos testadores internos ("App is missing required Beta App Information").

| Campo | Resposta |
|---|---|
| Beta App Description (Inglês (EUA)) | `CurriClean helps job seekers: a fit score between your CV and each job, tailored CV suggestions, interview questions and a board to track applications.` |
| Beta App Description (Português (Brasil)) | `O CurriClean ajuda quem procura emprego: nota de compatibilidade entre o currículo e a vaga, sugestões de currículo, perguntas de entrevista e um quadro de candidaturas.` |
| Feedback Email | `hello@rubrion.ai` |
| Marketing URL | `https://curriclean.com` |
| Privacy Policy URL | `https://curriclean.com/privacy` |
| Beta App Review Information | o mesmo contato da 5.2 |
| Sign-in required + User Name / Password | os mesmos da 5.2 |
| Review Notes | as mesmas notas da 5.2 |
| License Agreement | vazio |

"What to Test" de cada build vem de `store/whatsnew/{pt-BR,en-US}.txt` (texto neutro, sem citar plataforma).

## 7. Pipeline: primeira vez à mão, depois pelo Codemagic

- **Antes do primeiro build:** env group `curriclean` no Codemagic com `APP_STORE_CONNECT_ISSUER_ID`, `APP_STORE_CONNECT_KEY_IDENTIFIER`, `APP_STORE_CONNECT_PRIVATE_KEY` e `CERTIFICATE_PRIVATE_KEY`. O `store-secrets apply` do repo `rubrion/.github` preenche e registra o bundle id. O app precisa existir no App Store Connect (seção 1).
- **Agora (versão 1.1.0):** no Codemagic, rode *CurriClean · iOS · TestFlight (IPA)* (branch `main`): vai para o TestFlight. O envio para revisão é à mão, nesta página: pela API a Apple recusa enquanto as páginas acima estiverem incompletas.
- **Depois:** o mesmo workflow roda sozinho em cada tag `curriclean-app-v*` (criada pelo motor de versões em `main`): manda ao TestFlight, cria a versão na App Store, liga o build, envia para revisão e lança quando a Apple aprovar. "What's New" vai de `store/whatsnew/` a partir da segunda versão.
- Build iniciado à mão, em qualquer branch: só TestFlight.
- **Cuidado:** com a 1.1.0 em revisão, não crie tag `curriclean-app-v*`: o `--cancel-previous-submissions` cancela o envio em andamento.
- Listagem, App Privacy, classificação e capturas continuam à mão. Promotional Text muda a qualquer hora; descrição, keywords e capturas, só com versão nova.

## 8. Riscos de revisão

| Diretriz | O que o app faz |
|---|---|
| 4.2 Funcionalidade mínima | quadro com arrastar e soltar, envio de arquivo do aparelho, tela offline; a página de venda não abre no app. Se a Apple insistir, aviso de entrevista ou extensão de compartilhar vaga são os próximos passos |
| 3.1.1 / 3.1.3(b) Compras | `CurriCleanApp` no user agent: sem página de cobrança, preço ou "comprar créditos"; a API recusa o checkout. Quem comprou no site usa o saldo |
| 4.8 Login de terceiros | no app para iPhone e iPad só e-mail e senha (Google, GitHub e Microsoft somem): Sign in with Apple não é exigido. Quem criou a conta com eles usa "Forgot password?" para criar uma senha |
| 5.1.2(i) Dados e IA de terceiros | a análise só roda quando a pessoa pede; a política nomeia a Cloudflare e diz que o currículo não é guardado |
| 5.1.1(v) Exclusão de conta | menu da conta → Delete account, e `https://curriclean.com/delete-account` |
| 2.3 Metadados | sem prometer emprego nem citar outros apps |
| 2.1 Completude | conta de revisão com dados; layout conferido no iPad 13" |
| Export compliance | `ITSAppUsesNonExemptEncryption = false` (só HTTPS) |

## 9. Capturas e imagens

De uma pasta com o Playwright (por exemplo `~/rubrion/estudapo`), com a conta de revisão, só leitura:

```
set -a; . ~/.config/curriclean/reviewer.env; set +a
export REVIEW_EMAIL="$CURRICLEAN_REVIEWER_EMAIL" REVIEW_PASS="$CURRICLEAN_REVIEWER_PASSWORD"
LANGUAGE=pt_BR node ~/rubrion/curriclean/curriclean-app/scripts/store-shots-ios.mjs
```

Cabeçalho e busca (iOS 27+): `store-creative.mjs`, a partir das capturas; logo e frase dentro das áreas seguras da Apple (1646×661 em (1097, 493) e 2168×1030 em (836, 765)). Rode de uma pasta com o Playwright instalado:

```
node ~/rubrion/curriclean/curriclean-app/scripts/store-creative.mjs
```

Confira sempre: `file curriclean-app/store/ios/*.png` tem de dizer os tamanhos acima e **RGB** (nunca RGBA). O ícone da loja vem do build (`ios/App/App/Assets.xcassets/AppIcon.appiconset`, 1024×1024 RGB): nada a subir.
