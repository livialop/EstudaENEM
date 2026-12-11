# Frontend — EstudaENEM

Aplicação React responsável pela interface da plataforma EstudaENEM. O frontend permite autenticação, seleção de questões, resolução de provas, simulados e visualização do desempenho do usuário.

## Como executar

```bash
npm install
npm run dev
```

Comandos disponíveis:

- `npm run dev`: inicia o servidor de desenvolvimento.
- `npm run build`: gera a versão de produção.
- `npm run lint`: verifica problemas no código.
- `npm run preview`: executa a versão gerada pelo build.

A variável opcional `VITE_API_URL` define o endereço da API. Quando não configurada, o frontend usa `http://localhost:8080`.

## Tecnologias principais

- React 19.
- React Router para navegação entre páginas.
- Context API para autenticação e dados do usuário.
- Fetch API para comunicação com o backend.
- Lucide React para ícones.
- CSS próprio organizado em `src/styles/`.

## Arquivos principais

### `src/main.jsx`

Ponto de entrada da aplicação. Usa `createRoot` para renderizar o componente `App` dentro do elemento HTML `root`.

### `src/App.jsx`

Configura o provedor de autenticação, o navegador React Router e todas as rotas da aplicação.

Rotas principais:

- `/`: página inicial.
- `/login` e `/register`: autenticação e cadastro.
- `/areausuario`: perfil e desempenho.
- `/areainicial`: área principal após login.
- `/selecionarquest`: seleção de prova e área.
- `/questoes/resolver`: resolução de questões.
- `/simulados`: escolha de simulados.

Rotas internas ficam dentro de `ProtectedRoute`, impedindo o acesso de usuários não autenticados.

### `src/pages/areausuario/AuthContext.jsx`

Centraliza o estado de autenticação da aplicação.

Métodos importantes:

- `login(userData, authToken)`: salva o usuário e o token no `localStorage`.
- `updateUser(partialUser)`: atualiza parcialmente os dados do usuário autenticado.
- `logout()`: remove a autenticação e limpa os dados da sessão.
- `useAuth()`: permite que páginas obtenham usuário, token e funções de autenticação.

Os dados ficam armazenados na chave `estudaenem_auth`.

### `src/pages/areausuario/ProtectedRoute.jsx`

Protege páginas internas. Enquanto a autenticação está sendo carregada, mostra uma mensagem de espera. Usuários sem token são redirecionados para `/login`.

### `src/components/NavBar.jsx`

Componente compartilhado da barra superior. Sua apresentação muda conforme o usuário esteja autenticado e conforme a variante `default`, `login` ou `register`.

Ela também mostra o nome do usuário e permite navegar para Simulados, Questões, Sobre Nós e Área do Usuário.

### `src/utils/simuladoService.js`

Concentra a comunicação HTTP relacionada às questões.

Método principal:

```js
buscarQuestoes({ provaId, ano, disciplina, idioma, signal })
```

Ele monta os parâmetros da URL e envia uma requisição para `GET /simulado`. O `signal` permite cancelar a busca quando o componente deixa de ser utilizado.

### `src/pages/Selecionarquest.jsx`

Página responsável pela escolha do ano da prova e da área de conhecimento.

Métodos importantes:

- `handleIrParaQuestoes()`: valida a seleção e cria os parâmetros da URL.
- O `useEffect` busca as questões quando o ID da prova muda.
- O `useMemo` calcula a quantidade de questões de cada área.

Os filtros são enviados pela URL para a página de resolução:

```text
/questoes/resolver?prova_id=1&ano=2023&disciplina=linguagens
```

### `src/pages/resolverquestoes/UseSessaoQuestoes.js`

Hook central que controla uma sessão de resolução de questões.

Responsabilidades:

- Buscar e validar as questões.
- Remover questões duplicadas.
- Embaralhar a lista com o método `embaralhar()`.
- Separar as questões em blocos de cinco.
- Guardar respostas confirmadas, rascunhos e questões marcadas.
- Navegar entre questões e blocos.
- Calcular acertos, erros, questões em branco e percentual.

Métodos importantes:

- `selecionar(letra)`: seleciona temporariamente uma alternativa.
- `confirmar()`: confirma a alternativa escolhida.
- `alternarMarcacao()`: marca ou desmarca uma questão para revisão.
- `anterior()` e `proxima()`: navegam entre questões.
- `continuarBloco()` e `revisarBloco()`: controlam os blocos.
- `finalizar()`: abre o resultado final.
- `tentarNovamente()`: embaralha novamente e reinicia a sessão.

### `src/pages/ResolverQuestoes.jsx`

Página que reúne a interface da resolução de questões. Ela lê `prova_id`, `ano` e `disciplina` da URL e entrega esses valores ao hook `useSessaoQuestoes`.

A página decide qual área mostrar: questão atual, resumo do bloco, resultado final, carregamento, erro ou lista vazia.

### `src/pages/Perfil.jsx`

Exibe os dados pessoais, foto e estatísticas do usuário.

Métodos importantes:

- `handleFotoChange(event)`: converte a imagem selecionada em Base64 e a envia ao backend.
- `removerFoto()`: remove a foto do perfil.
- `formatTempo(minutos)`: transforma minutos em uma leitura como `2h 30min`.
- `salvarNoBackend(partial)`: atualiza dados do usuário com `PATCH /usuarios/me`.

Os dados de perfil vêm de `GET /usuarios/me`, e as estatísticas vêm de `GET /usuarios/me/desempenho`.
O endpoint de desempenho agrega os resultados de simulados salvos. O tempo de estudo permanece em zero enquanto a API não registrar duração das sessões.

### Área inicial e autenticação

- `GET /area_inicial`: retorna o usuário autenticado e seu resumo de desempenho para o dashboard.
- `POST /auth/login`: recebe `username` e `password` como formulário URL-encoded e retorna `access_token`.

O serviço `src/utils/authService.js` centraliza o login e a consulta de `GET /usuarios/me`, compartilhada pelos formulários de entrada.

## Estrutura de estilos

Os estilos ficam em `src/styles/`:

- `App.css`: estilos gerais.
- `AreaInicial.css`: área inicial e dashboard.
- `Selecionarquest.css`: seleção de provas e áreas.
- `ResolverQuestoes.css`: questões, respostas e resultados.
- `Perfil.css`: perfil e estatísticas.
- `Simulado.css`: página de simulados.

## Organização das páginas

- `src/components/`: componentes reutilizáveis.
- `src/pages/`: páginas principais.
- `src/pages/areausuario/`: autenticação e componentes do usuário.
- `src/pages/resolverquestoes/`: componentes específicos da resolução.
- `src/pages/selecionarquest/`: componentes de seleção de prova e área.
- `src/utils/`: funções e serviços de comunicação.
- `src/styles/`: arquivos CSS por funcionalidade.
