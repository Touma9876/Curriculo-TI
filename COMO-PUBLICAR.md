# Publicar o currículo pelo próprio site

O botão **Publicar para todos** envia o conteúdo editado para o GitHub. O token fica guardado como segredo no Cloudflare Worker — nunca no HTML público.

## 1. Criar um token limitado no GitHub
1. Abra https://github.com/settings/personal-access-tokens/new
2. Escolha **Fine-grained token**.
3. Em **Repository access**, marque **Only select repositories** e selecione `Curriculo-TI`.
4. Em **Repository permissions**, dê somente **Contents: Read and write**.
5. Gere o token e copie-o. Não o envie em mensagens nem o coloque no HTML.

## 2. Criar o Worker no Cloudflare
1. Entre em https://dash.cloudflare.com/ e crie uma conta gratuita, se necessário.
2. Abra **Workers & Pages** → **Create** → **Create Worker**.
3. Dê o nome `curriculo-publicador` e crie o Worker.
4. Abra **Edit code**, substitua o código de exemplo pelo conteúdo de `cloudflare-worker.js` deste repositório e clique em **Deploy**.
5. Nas configurações do Worker, abra **Settings** → **Variables and Secrets** e adicione um secret:
   - Nome: `GITHUB_TOKEN`
   - Valor: o token criado no passo 1.
6. Na mesma tela, adicione outro secret:
   - Nome: `PUBLISH_PASSWORD`
   - Valor: crie uma senha forte, diferente da senha simples do botão Editar.
7. Salve e copie o endereço público do Worker (termina em `.workers.dev`).

## 3. Ligar o site ao Worker
1. No GitHub, abra o arquivo `index.html`.
2. Procure `PUBLISH_API_URL`.
3. Troque `COLE_AQUI_A_URL_DO_CLOUDFLARE_WORKER` pelo endereço copiado, mantendo as aspas.
4. Salve a alteração com **Commit changes**.

## 4. Usar
1. Abra o site e entre em **Editar**.
2. Faça suas alterações normalmente.
3. Clique em **Publicar para todos**.
4. Aguarde a mensagem de sucesso. Outras pessoas verão o conteúdo publicado ao atualizar o site.

**Importante:** a senha de edição atual (`1234`) já está no código público e não é uma proteção real. O Worker restringe a origem do site, mas isso não substitui autenticação forte. Não publique informações privadas. Se a foto for muito grande, reduza o arquivo antes de enviar.
