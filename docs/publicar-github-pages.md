# Como publicar no GitHub Pages

O site é estático (HTML, CSS e JS) e usa só caminhos relativos, então funciona direto no GitHub Pages.

## 1. Criar o repositório

1. Entre em https://github.com e faça login.
2. Clique em **New** (ou no **+** no canto superior > **New repository**).
3. Dê um nome sem espaços, por exemplo `indusense`.
4. Marque **Public** (no plano gratuito o Pages precisa de repositório público).
5. Clique em **Create repository**.

## 2. Subir os arquivos

**Pelo navegador (mais simples):**

1. Descompacte o zip do projeto no seu computador.
2. No repositório, clique em **uploading an existing file** (ou **Add file > Upload files**).
3. Arraste o **conteúdo** da pasta: `index.html`, as páginas, e as pastas `app`, `css`, `js`, `img` e `docs`. O `index.html` precisa ficar na raiz do repositório.
4. Escreva uma mensagem de commit (ex.: "Versão inicial do site") e clique em **Commit changes**.

**Pelo terminal (se usar Git):**

```
cd indusense
git init
git add .
git commit -m "Versão inicial do site"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/indusense.git
git push -u origin main
```

## 3. Ativar o Pages na branch main

1. No repositório, abra **Settings > Pages**.
2. Em **Build and deployment > Source**, escolha **Deploy from a branch**.
3. Em **Branch**, escolha **main** e a pasta **/ (root)**, e clique em **Save**.
4. Aguarde de 1 a 3 minutos e atualize a página. O endereço aparece no topo:
   `https://SEU-USUARIO.github.io/indusense/`

## 4. Conferir

- Abra o endereço e teste o menu, o carrossel, o carrinho em **Planos** e a entrada no painel.
- Se aparecer a página 404, confira se o `index.html` está na raiz e se o Pages está na branch **main**.
- Se o visual aparecer sem estilo, confira se as pastas `css` e `js` foram enviadas e se os nomes estão em minúsculas.
- Depois de editar um arquivo e fazer commit, o site atualiza sozinho em poucos minutos (use Ctrl+F5 para limpar o cache).

## 5. Finalizar

Copie o endereço publicado e cole no `README.md` (seção "Link do GitHub Pages") e no texto de entrega.
