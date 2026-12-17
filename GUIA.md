# Como colocar o Estudos e Revisitas no ar

O site usa o **mesmo projeto do Supabase do Relatórios de Congregação**. Assim:

- os irmãos que dão continuidade vêm direto dos publicadores do Relatórios (nome, grupo e privilégios);
- você entra com o mesmo e-mail e senha do Relatórios.

O que este site cria no banco é separado: tabelas e funções novas, todas começando com `estudos_`. Nada do Relatórios é alterado.

Você já tem tudo configurado por causa do Relatórios, então são só 5 passos. Leva cerca de 20 minutos.

| Serviço | Para que serve |
|---|---|
| **Supabase** | O mesmo projeto do Relatórios. Guarda os registros e cuida do login. |
| **GitHub** | Guarda o código do site (um repositório novo). |
| **Netlify** | Publica o site em `estudoscampanha.netlify.app`. |

---

## 1. Supabase: criar as tabelas do site

1. Em supabase.com/dashboard, abra o projeto **do Relatórios**.
2. No menu da esquerda, abra **SQL Editor** → **New query**.
3. Abra no seu computador o arquivo `supabase/estudos.sql` desta pasta.
4. Copie **tudo** (Cmd+A, Cmd+C), cole no editor e clique em **Run** (ou Cmd+Enter).
   - Deve aparecer *Success. No rows returned*.
   - Se aparecer um aviso de "operação destrutiva", pode confirmar: o arquivo só remove e recria as regras de acesso das tabelas `estudos_`. Ele nunca apaga dados.
5. Em **Table Editor**, confira se apareceram quatro tabelas novas:
   - `estudos_config`
   - `estudos_irmaos`
   - `estudos_membros`
   - `estudos_registros`

   As tabelas do Relatórios continuam lá, iguais.

---

## 2. Supabase: liberar o endereço do site novo

1. Em **Authentication → URL Configuration**, na parte **Redirect URLs**, clique em **Add URL**.
2. Cole `https://estudoscampanha.netlify.app/**` e salve.
3. **Não mude o Site URL.** Ele continua sendo o do Relatórios.

Isso faz os e-mails de convite e de "Esqueci a senha" pedidos por este site abrirem este site, e não o Relatórios.

---

## 3. GitHub: subir o código

1. Em github.com, clique no **+** (canto de cima) → **New repository**.
   - **Repository name:** `estudos-campanha`
   - Marque **Private**.
   - Não marque nenhuma opção de README, .gitignore ou licença.
   - Clique em **Create repository**.
2. Envie o conteúdo desta pasta (`site`). Escolha um jeito:
   - **Pelo terminal, comigo:** me passe o endereço do repositório e eu faço o envio.
   - **Pelo navegador:** na página do repositório vazio, clique em **uploading an existing file**.
     - Arraste **o conteúdo** da pasta `site`: as pastas `public`, `netlify` e `supabase`, e os arquivos `netlify.toml`, `GUIA.md` e `.gitignore`. Não arraste a pasta `site` em si.
     - Clique em **Commit changes**.
     - Confira se apareceu a pasta `public/fontes` com 5 arquivos `.ttf`. Sem ela, o PDF sai com outra fonte.

---

## 4. Netlify: publicar o site

1. Em app.netlify.com: **Add new project → Import an existing project → GitHub** → escolha `estudos-campanha`.
2. Deixe a configuração como está. O arquivo `netlify.toml` já diz tudo: Publish directory `public`, Functions directory `netlify/functions`.
3. Antes de publicar, clique em **Add environment variables** e cadastre **os mesmos três valores do Relatórios**:

   | Nome | Valor |
   |---|---|
   | `SUPABASE_URL` | igual ao do Relatórios |
   | `SUPABASE_ANON_KEY` | igual ao do Relatórios |
   | `SUPABASE_SERVICE_ROLE_KEY` | igual ao do Relatórios |

   Para copiar: no Netlify, abra o projeto do Relatórios → **Project configuration → Environment variables** → clique em cada variável para ver o valor.

4. Clique em **Deploy**.
5. Em **Project configuration → General → Change project name**, escreva `estudoscampanha`. O endereço vira `estudoscampanha.netlify.app`.
   - Se o nome já estiver em uso, escolha outro. Nesse caso, ajuste também:
     - o endereço do passo 2;
     - a linha `og:image` no começo de `public/index.html`.
6. Se você cadastrou as variáveis só depois do primeiro deploy: **Deploys → Trigger deploy → Deploy project**.
7. **Desligue a proteção do Netlify:** em **Project configuration → Access & security → Visitor access**, escolha **No protection**.
   - Sem isso, o link de leitura não abre para ninguém e o site não instala como aplicativo.
8. **Teste:** abra `https://estudoscampanha.netlify.app/api/config`. Deve aparecer um texto com `url` e `anonKey` preenchidos.

---

## 5. Primeiro acesso

1. Abra `https://estudoscampanha.netlify.app` e entre com **o mesmo e-mail e senha do Relatórios**.
   - Como você usa o aplicativo autenticador lá, o site pede o código também aqui.
   - Marque "Não pedir o código de novo neste aparelho" para não precisar dele por 30 dias.
2. Você entra direto como **responsável**: todo administrador da congregação no Relatórios é responsável aqui, sem cadastro.
3. Os irmãos do Relatórios já aparecem em **Irmãos → Trazer do Relatórios**. Ao importar do WhatsApp, o nome do irmão citado na mensagem se liga sozinho ao publicador.

---

## 6. Dar acesso a outras pessoas

Em **Compartilhar → Quem pode registrar**, informe nome, e-mail e perfil:

- **Auxiliar:** registra, importa do WhatsApp, atualiza a situação e registra voltas. Não apaga registros e não vê a página Compartilhar.
- **Responsável:** tudo.

Ter acesso aqui **não dá acesso ao Relatórios**. Os auxiliares entram só com e-mail e senha, sem aplicativo autenticador. O código só é pedido para quem já ativou o aplicativo no Relatórios.

> **Atenção, igual ao Relatórios:** o envio de e-mails padrão do Supabase só entrega para os membros da sua equipe no Supabase. Para dar acesso a outras pessoas:
> - **Mais simples:** no Supabase, em **Authentication → Users → Add user**, crie a pessoa com **Auto Confirm User** e uma senha provisória, e passe a senha a ela. Depois, no site, use **Dar acesso** com o mesmo e-mail: o sistema só libera o acesso, sem enviar e-mail. Ela pode trocar a senha depois com "Esqueci a senha".
> - **Com convite por e-mail:** se você já configurou um serviço de e-mail (SMTP) para o Relatórios, ele vale aqui também.
>
> O texto do e-mail de convite é o mesmo do Relatórios, porque o projeto é um só. Se quiser, troque por um texto que sirva para os dois sites em **Authentication → Emails**.

---

## 7. Link de leitura

Em **Compartilhar → Link de leitura**:

- **Copiar** ou **Enviar pelo WhatsApp**: quem abrir o link vê o panorama e as listas por semana, sem login e sem poder mudar nada.
- **O que aparece no link:**
  - Telefone, endereço completo, ponto de referência e observações ficam escondidos.
  - Para mostrar algum deles, marque a opção correspondente.
  - O banco só entrega ao link o que está marcado: o que está escondido nem sai do servidor.
- **Gerar link novo:** o link antigo para de funcionar na hora. Use se ele foi parar onde não devia.

---

## 8. Cuidados

- **Dados de moradores:** nomes, endereços e telefones de pessoas da campanha são dados pessoais.
  - Dê acesso só a quem precisa.
  - Deixe o telefone escondido no link de leitura.
- **Cópia de segurança:** o Supabase gratuito não faz backup automático. De vez em quando:
  - use **Compartilhar → Copiar planilha** (cola no Google Planilhas) ou **Baixar PDF**; ou
  - no Supabase, em **Table Editor → estudos_registros → Export → Export table as CSV**.
- **Supabase pausado:** a consulta diária do Relatórios já mantém o projeto ativo para os dois sites.
- **Sem internet:** se uma mudança não for salva, aparece um aviso vermelho embaixo da tela. O site tenta de novo sozinho quando a internet volta. Não feche o site enquanto o aviso estiver lá.
- **Atualizações:** quando o código mudar no GitHub, o Netlify publica sozinho em 1 ou 2 minutos. Se a mudança também trouxer um `estudos.sql` novo, rode o SQL **depois** que o Netlify publicar.
- **Depois da campanha:** os dados ficam guardados. Se um dia quiser apagar tudo deste site sem mexer no Relatórios, me peça o comando.

---

## 9. Se algo der errado

| O que aparece | O que fazer |
|---|---|
| "Não consegui conectar" ao abrir o site | As variáveis do Netlify faltam ou estão erradas (passo 4.3). Corrija e faça um novo deploy (passo 4.6). |
| "E-mail ou senha incorretos" | Use o mesmo e-mail do Relatórios, ou "Esqueci a senha". |
| "Ainda sem acesso" depois de entrar | A pessoa entrou, mas ninguém deu acesso a ela. Use **Compartilhar → Dar acesso** com o e-mail dela. |
| Você não aparece como responsável | Confira se você é **administrador** da congregação no Relatórios (tela Usuários de lá). |
| Os irmãos do Relatórios não aparecem | Rode o `estudos.sql` de novo (passo 1) e recarregue o site. |
| O e-mail de convite ou de "Esqueci a senha" abre o Relatórios | Falta o endereço do passo 2. |
| O e-mail de convite não chega | Veja o aviso do passo 6. |
| O link de leitura diz que não funciona mais | O responsável gerou um link novo. Peça o atualizado. |
| Página do Netlify com robô ou "Log in with a different user" | A proteção do Netlify está ligada. Desligue (passo 4.7). |
