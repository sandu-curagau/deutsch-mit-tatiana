# Deutsch mit Tatiana

Aplicação de alemão A1 em português de Portugal. React, TypeScript e Vite, com progresso local e áudio incluído.

## Executar no Windows

Na pasta do projeto, com Node.js 24:

```powershell
npm ci
npm run build
npm run preview
```

Abre [Deutsch mit Tatiana](http://127.0.0.1:4317/). O modo de produção ativa o service worker. Para alterar a interface durante o desenvolvimento, usa `npm run dev` e abre a porta 5173.

## Perfil e progresso

No primeiro acesso, escolhe um nome e um avatar. Cada navegador tem um perfil e um ID próprio. Ao atualizar a partir de uma versão anterior, podes trazer o progresso do último perfil usado nesse navegador para o novo perfil. Em **Definições**, podes guardar uma cópia de segurança e importá-la noutro navegador.

Em **O meu perfil**, usa **Descarregar resumo para a professora** e envia-lhe o ficheiro JSON. O resumo inclui o nome e o ID do aluno. A área da professora pode ser ativada na criação do perfil ou em **O meu perfil → Área da professora**.

No painel, usa **Importar resumos** para carregar um ou vários ficheiros. Cada ID fica com o último resumo recebido pela data de geração, e os mais recentes aparecem primeiro. Em **Quem falta enviar**, guarda a lista da turma com um nome por linha. Podes indicar uma data mínima e associar manualmente um resumo se o nome no ficheiro for diferente ou repetido.

Em **Gerir desafios**, a professora pode usar exercícios da aplicação ou escrever perguntas em português ou alemão. **Copiar link** gera um convite para os alunos. O fragmento do URL transporta um JSON codificado em Base64URL, com o identificador dos exercícios da aplicação ou com as perguntas e soluções escritas pela professora. As respostas e o progresso ficam no navegador do aluno.

A meta pode medir dias de estudo ou respostas certas na semana, a contar de segunda-feira, ou o total de aulas concluídas. Os desafios incluem 20 tarefas em alemão e uma seleção diária de quatro perguntas. Cada tarefa tem uma resposta modelo e uma explicação em português e em alemão. As explicações das respostas erradas também aparecem na página **Os meus erros**.

O seletor **Português / Deutsch** muda a interface. O vocabulário de tradução conserva o português nas traduções e nos exercícios que o praticam. [Wortstellung · Leibniz-Institut für Deutsche Sprache](https://grammis.ids-mannheim.de/sgt/2289) · [A1 · Goethe-Institut](https://bfu.goethe.de/a1_sd1/hoeren.php?panel=a13)

## Verificar

Executa `npm test` para os testes de números, horas, inventário, perguntas, metas e progresso. Com o servidor de pré-visualização a correr, executa `npm run test:browser` para testar no Chrome e no Edge instalados. O teste usa uma fonte de microfone simulada e contextos de navegador isolados. `npm run test:class` verifica os perfis, o progresso anterior, a separação dos dados, a mudança de idioma, as metas e os desafios. Podes definir `DMT_TEST_CHANNEL` como `msedge` para testar os perfis no Edge ou `DMT_TEST_URL` para testar outra origem, mantendo a barra final.

## Dados e manutenção

- `src/data/` contém os módulos, vocabulário, gramática, diálogos, exercícios de leitura, fontes, inventário e mapas.
- `public/conteudo-local.json` é lido ao abrir a aplicação. Para juntar cartões a um tema existente, altera o ficheiro em `public/` e coloca a versão atualizada na mesma localização da pasta publicada. A interface lê os cartões sem recompilar o JavaScript. As entradas repetidas preservam as referências e partilham o progresso.
- O formato de extensões é `{"schema":1,"entries":[{"de":"der Empfang","pt":"receção","topic":"receção","article":"der","plural":"Empfänge","wordClass":"substantivo","example":"Der Empfang ist gleich hier.","examplePt":"A receção fica logo aqui.","sources":[{"file":"Material de apoio","page":"1","kind":"complementar"}]}]}`. Para entradas novas, podes acrescentar `ipa`, `hint` e `note`.
- `scripts/audio-plan.ts` prepara a lista do material para áudio. A ferramenta `scripts/generate-audio.py` requer Python com Piper e os modelos alemães descritos em [Créditos](CREDiTOS.md), além de FFmpeg. O áudio novo tem de ficar em `public/audio/` com uma entrada no respetivo `index.json`. Sem um MP3, usa-se uma voz de-DE disponível no navegador.
- O progresso fica no IndexedDB e as preferências no LocalStorage. O navegador trata versões com origens diferentes como aplicações diferentes. Usa a exportação e a importação nas Definições para levar o progresso da versão local para a versão publicada.

## GitHub Pages

A [versão online](https://sandu-curagau.github.io/deutsch-mit-tatiana/) é publicada pelo workflow de [publicação](.github/workflows/pages.yml). Para publicar uma atualização, abre a ação **Publicar no GitHub Pages** e executa **Run workflow**. O workflow instala as dependências, corre os testes, compila e publica a pasta `dist/`.

O site usa caminhos relativos, incluindo para áudio, fontes, imagens e service worker. A navegação usa o fragmento da URL. A versão publicada não precisa de chaves de API ou de um servidor de aplicações. [Configuração de publicação do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
