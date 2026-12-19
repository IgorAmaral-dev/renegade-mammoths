# Painel Renegade Mammoths 🐘💚

Site do clã Renegade Mammoths (Warframe): eventos, calendário, aniversários, sorteio, arsenal de builds, Fashionframe, Warframes e resets.
A galera entra com a **conta Google**. Não precisa de conta no Claude.
Tudo grátis: GitHub Pages pro site e Firebase (plano Spark, sem cartão) pros dados.

---

## O que tem nesta pasta

| Arquivo | Pra que serve |
|---|---|
| `index.html` | A página do painel |
| `tools.js` | Arsenal, Warframes e resets |
| `fashion.js` | Galeria de Fashionframe |
| `adapter.js` | Liga o painel ao Firebase (não precisa mexer) |
| `firebase-config.js` | **Você vai editar esse** (passo 3) |
| `firestore.rules` | Regras de segurança (passo 5) |
| `logo.webp` | Logo do clã |

---

## Passo 1: subir os arquivos no GitHub

1. Entre em **github.com** com sua conta.
2. Clique no **+** (canto de cima, à direita) → **New repository**.
3. Em **Repository name**, escreva: `renegade-mammoths`
4. Deixe marcado **Public**.
5. Clique em **Create repository**.
6. Na tela seguinte, clique no link **uploading an existing file**.
7. Descompacte o .zip no seu computador. Abra a pasta e **arraste todos os arquivos** (não a pasta, os arquivos de dentro) pra página do GitHub.
8. Espere carregar e clique em **Commit changes**.

## Passo 2: ligar o site (GitHub Pages)

1. No seu repositório, clique em **Settings** (engrenagem, no menu de cima).
2. No menu da esquerda, clique em **Pages**.
3. Em **Source**, escolha **Deploy from a branch**.
4. Em **Branch**, escolha **main** e **/ (root)**. Clique em **Save**.
5. Espere 1 ou 2 minutos e atualize a página. Vai aparecer o endereço do site, tipo:
   `https://SEU-USUARIO.github.io/renegade-mammoths/`
   Guarde esse endereço!

Se abrir o site agora, ele aparece, mas ainda diz "Firebase não configurado". Os próximos passos resolvem isso.

## Passo 3: criar o projeto no Firebase

1. Entre em **console.firebase.google.com** com sua conta Google.
2. Clique em **Criar um projeto** (ou "Adicionar projeto").
3. Nome: `renegade-mammoths`. Clique em continuar.
4. Pode **desativar o Google Analytics** (não precisa). Clique em **Criar projeto**.
5. Quando terminar, na tela inicial do projeto, clique no ícone **`</>`** (Web).
6. Em apelido, escreva `painel` e clique em **Registrar app**. (Não precisa marcar o Firebase Hosting.)
7. Vai aparecer um código com `const firebaseConfig = { ... }`. Deixe essa tela aberta.
8. Volte pro GitHub, abra o arquivo **firebase-config.js** e clique no **lápis** (Edit) no canto direito.
9. Troque cada `"COLE_AQUI"` pelo valor que o Firebase mostrou (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).
10. Na linha `window.DONO_EMAIL`, troque `seuemail@gmail.com` pelo **seu Gmail** (o que você vai usar pra entrar no site como líder).
11. Clique em **Commit changes**.

> Pode ficar tranquilo: essas informações do Firebase são feitas pra ficar públicas. Quem protege os dados são as regras do passo 5.

## Passo 4: ligar o login com Google

1. No Firebase, no menu da esquerda, vá em **Criação** → **Authentication**.
2. Clique em **Vamos começar** (ou "Primeiros passos").
3. Na aba **Método de login**, clique em **Google**.
4. Ative a chave **Ativar**, escolha seu e-mail de suporte e clique em **Salvar**.
5. Ainda em Authentication, vá na aba **Configurações** → **Domínios autorizados**.
6. Clique em **Adicionar domínio** e escreva: `SEU-USUARIO.github.io` (o começo do endereço do passo 2, sem o `https://` e sem o `/renegade-mammoths`). Clique em **Adicionar**.

## Passo 5: criar o banco de dados

1. No menu da esquerda, vá em **Criação** → **Firestore Database**.
2. Clique em **Criar banco de dados**.
3. Local: escolha **southamerica-east1 (São Paulo)**. Clique em Avançar.
4. Escolha **Iniciar no modo de produção**. Clique em **Criar**.
5. Quando abrir, clique na aba **Regras**.
6. Apague tudo que tem lá e cole o conteúdo do arquivo **firestore.rules** desta pasta.
7. Na linha que tem `seuemail@gmail.com`, troque pelo **mesmo Gmail** do passo 3.
8. Clique em **Publicar**.

## Passo 6: testar! 🎉

1. Abra o endereço do site (passo 2).
2. Clique em **Entrar com Google** e escolha sua conta.
3. Deve aparecer **"Você é o líder do clã 👑"**. Se não aparecer, confira se o Gmail é o mesmo no `firebase-config.js` e no `firestore.rules`.
4. Vá em **Meu perfil**, coloque seu nick e salve.
5. Em **Eventos**, crie o evento de Natal.
6. Mande o link do site pra galera! 🐘

---

## Perguntas comuns

**Vou pagar alguma coisa?**
Não. O GitHub Pages é grátis, e o Firebase no plano Spark (sem cartão) também. Sem cartão cadastrado, o Firebase nunca cobra: se um dia passar do limite grátis, ele só para de carregar até o dia ou o mês virar.

**Quantas fotos cabem no Fashionframe?**
Cada foto é diminuída pra uns 150 a 250 KB. O banco grátis tem 1 GB, então cabem milhares. A galeria carrega 24 fotos por vez pra economizar o limite.

**Quem pode mexer no quê?**
- Qualquer pessoa vê o painel, mesmo sem entrar.
- Quem entra com Google pode: salvar o perfil, se inscrever, postar builds e fotos e curtir.
- Cada um só consegue mexer no que é seu.
- Só o líder (o Gmail das regras) cria eventos, salva sorteios, cadastra membros manualmente e pode apagar qualquer build ou foto.
- As marcações de Warframes e resets são só da própria pessoa.

**Quero mudar algo no site.**
Edite o arquivo direto no GitHub (lápis) e clique em Commit. Em 1 ou 2 minutos o site atualiza.
