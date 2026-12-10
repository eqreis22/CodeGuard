# CodeGuard - Documentação Completa do Projeto

## Repositório no GitHub

O código-fonte do projeto está disponível em: <https://github.com/eqreis22/CodeGuard.git>

## 1. Visão geral

O CodeGuard é uma aplicação web que auxilia na identificação de padrões de segurança potencialmente inseguros em trechos de código-fonte. O usuário pode digitar ou enviar um arquivo, iniciar a análise e visualizar achados organizados por severidade, categoria e linha.

O projeto funciona como uma ferramenta local de revisão estática baseada em expressões regulares. A análise é executada no navegador e não envia o código para um serviço externo.

### Objetivo

Fornecer uma primeira revisão rápida para:

- apontar credenciais ou segredos codificados diretamente no código;
- sinalizar senhas em texto puro;
- identificar possíveis vulnerabilidades de XSS;
- localizar execução dinâmica de código;
- detectar construção insegura de consultas SQL;
- chamar atenção para entrada externa possivelmente sem validação;
- indicar possíveis rotas sem proteção visível;
- alertar sobre modo de depuração ativo.

### Limitação importante

O CodeGuard realiza uma análise heurística. Ele não substitui SAST profissional, testes de segurança, revisão humana ou ferramentas de análise semântica. A ausência de achados significa apenas que nenhuma das regras atuais foi acionada.

## 2. Tecnologias utilizadas

| Tecnologia | Utilização |
|---|---|
| HTML5 | Estrutura da interface |
| CSS3 | Layout, tema escuro, tema claro e responsividade |
| JavaScript ES Modules | Interação da interface e execução do analisador |
| Node.js | Ambiente de execução dos testes e do servidor |
| HTTP nativo do Node.js | Disponibilização dos arquivos estáticos |
| Express, body-parser e cors | Dependências declaradas no projeto |
| Node Test Runner | Testes automatizados da análise |

O navegador recebe o código diretamente em `app.js`, que importa `analyzeCode` de `analyzer.js`. Não há banco de dados, autenticação ou API de análise remota nesta versão.

## 3. Estrutura do projeto

```text
CodeGuard/
|-- index.html
|-- styles.css
|-- app.js
|-- analyzer.js
|-- server.js
|-- package.json
|-- tests/
|   |-- analyzer.test.js
|   `-- fixtures/
|       |-- vulnerable.js
|       |-- vulnerable.py
|       |-- application.env
|       `-- clean.txt
|-- docs/
|   `-- README.pdf
`-- README.md
```

### Arquivos principais

- `index.html`: define a marcação da tela, os painéis, os botões e os elementos de acessibilidade.
- `styles.css`: cria os temas claro e escuro, os cartões de resultado e os ajustes para telas menores.
- `app.js`: controla estado da interface, upload de arquivos, contador de linhas, tema e renderização dos achados.
- `analyzer.js`: contém as regras de segurança e implementa a função `analyzeCode`.
- `server.js`: inicia um servidor HTTP local e entrega os arquivos estáticos da aplicação.
- `package.json`: declara metadados, dependências e comandos npm.
- `tests/analyzer.test.js`: valida alguns cenários básicos do analisador.
- `tests/fixtures/vulnerable.js`: fornece um arquivo JavaScript com segredo, senha, entrada externa e consulta SQL concatenada para testar o upload.
- `tests/fixtures/vulnerable.py`: fornece um arquivo Python com senha em texto puro, modo de depuração e execução dinâmica.
- `tests/fixtures/application.env`: fornece um arquivo de ambiente com credenciais e modo de depuração.
- `tests/fixtures/clean.txt`: fornece um arquivo sem padrões monitorados pelas regras atuais.
- `docs/README.pdf`: contém esta documentação em formato PDF.

## 4. Execução do projeto

### Pré-requisitos

- Node.js instalado;
- npm disponível no sistema.

### Instalação

Na raiz do projeto, execute:

```powershell
npm install
```

### Inicialização

```powershell
npm start
```

Por padrão, a aplicação fica disponível em:

```text
http://localhost:8000
```

A porta pode ser alterada por meio da variável de ambiente `PORT`.

Exemplo no PowerShell:

```powershell
$env:PORT=8000
npm start
```

### Execução dos testes

```powershell
npm test
```

O projeto utiliza `node --test tests/analyzer.test.js`.

## 5. Interface da aplicação

### Cabeçalho

O cabeçalho apresenta:

- a identidade visual CodeGuard;
- o indicador “Motor local ativo”;
- um botão para alternar entre tema escuro e tema claro.

A opção de tema é aplicada pela classe `light` no elemento `body`. As cores e superfícies são alteradas por variáveis CSS.

### Área de entrada

O painel “Código-fonte” oferece:

- um exemplo inicial para demonstração;
- uma área de texto para edição;
- o nome do arquivo ou trecho em uso;
- a quantidade de linhas;
- um botão para enviar arquivo;
- um botão Limpar;
- um botão Analisar código.

Arquivos de entrada podem ter até 2 MB. Os formatos aceitos pela interface incluem JavaScript, TypeScript, Python, Java, PHP, HTML, CSS, JSON, `.env`, texto puro, C#, Ruby, Go, C e C++.

### Área de resultados

O painel “Achados” apresenta:

- o estado inicial de aguardando análise;
- o nível geral de risco;
- o número total de achados;
- a quantidade de itens de alta prioridade;
- a quantidade de outros achados;
- cartões expansíveis com detalhes de cada ocorrência.

Cada achado informa:

- nome da regra;
- categoria;
- linha encontrada;
- severidade;
- descrição do problema;
- recomendação de correção;
- trecho da linha identificada.

### Responsividade

A interface usa duas colunas em telas largas. Quando a largura é menor que 900 pixels, os painéis passam a ser exibidos verticalmente. Abaixo de 600 pixels, o cabeçalho ocupa menos espaço, o indicador de status é ocultado e os espaçamentos são reduzidos.

## 6. Fluxo de funcionamento

1. `index.html` carrega `styles.css` e o módulo `app.js`.
2. `app.js` inicializa a área de texto com um exemplo de código JavaScript.
3. O usuário escreve código ou seleciona um arquivo.
4. Ao carregar um arquivo, o navegador lê seu conteúdo com `file.text()`.
5. Ao clicar em “Analisar código”, `app.js` chama `analyzeCode(codeInput.value)`.
6. `analyzer.js` percorre todas as regras configuradas.
7. Cada expressão regular é aplicada ao texto completo.
8. A linha correspondente à ocorrência é calculada.
9. O analisador remove duplicidades por regra e linha e ordena os achados pela posição vertical.
10. `app.js` contabiliza severidades e monta o resumo e os cartões.
11. O usuário pode expandir ou recolher cada achado.

## 7. Analisador estático

A análise é centralizada em `analyzer.js`. Cada regra possui:

- `id`: identificador interno;
- `name`: nome exibido na interface;
- `category`: classificação do problema;
- `severity`: criticidade;
- `regex`: expressão responsável pela detecção;
- `description`: explicação;
- `recommendation`: orientação de correção.

### Regras implementadas

| ID | Nome | Categoria | Severidade |
|---|---|---|---|
| `hardcoded-secret` | Segredo hardcoded | Segredos | Crítica |
| `plain-password` | Senha em texto puro | Autenticação | Alta |
| `unsafe-xss` | Renderização insegura | XSS | Alta |
| `unsafe-eval` | Execução dinâmica | Entrada e saída | Crítica |
| `sql-concat` | Possível SQL inseguro | Injeção | Crítica |
| `weak-validation` | Validação insuficiente | Validação | Média |
| `unprotected-route` | Possível rota desprotegida | Controle de acesso | Alta |
| `debug-mode` | Modo de depuração ativo | Configuração | Média |

### Cálculo da linha

A função `lineAt` conta as quebras de linha antes do índice encontrado pela expressão regular. A função `lineText` recupera a linha correspondente para exibir um trecho no cartão do achado.

### Deduplicação e ordenação

Os achados são organizados por linha. Cada combinação de identificador base e linha é mantida apenas uma vez em um `Map`, evitando registros repetidos da mesma regra na mesma linha.

## 8. Servidor local

`server.js` utiliza o módulo HTTP nativo do Node.js.

O servidor:

- define `index.html` como página inicial;
- entrega arquivos HTML, CSS e JavaScript;
- usa `application/octet-stream` para extensões não configuradas;
- devolve HTTP 404 para arquivos inexistentes;
- utiliza a porta da variável `PORT` ou a porta `8000`.

Como os arquivos estãoticos são servidos diretamente e `app.js` importa `analyzer.js`, o servidor precisa ser iniciado para que o navegador reconheça corretamente os módulos JavaScript.

## 9. Testes automatizados

Os testes em `tests/analyzer.test.js` usam `node:test` e `node:assert/strict`.

Os cenários atuais cobrem:

1. detecção de segredo hardcoded e senha em texto puro;
2. detecção de renderização insegura e SQL concatenado;
3. detecção de entrada externa sem validação;
4. retorno vazio para entrada composta apenas por espaços ou quebras de linha.

Os testes confirmaram que os quatro cenários passam.

### Arquivos de exemplo para upload

A pasta `tests/fixtures/` contém arquivos prontos para serem enviados pela interface da aplicação:

| Arquivo | Finalidade |
|---|---|
| `vulnerable.js` | Testar detecção de segredo, senha, entrada externa e SQL concatenado em JavaScript |
| `vulnerable.py` | Testar detecção de senha em texto puro, depuração ativa e execução dinâmica em Python |
| `application.env` | Testar credenciais hardcoded e modo de depuração em um arquivo de ambiente |
| `clean.txt` | Verificar o estado sem achados em um arquivo composto por texto comum |

## 10. Segurança e privacidade

Os principais pontos de segurança desta versão são:

- a análise é processada no próprio navegador;
- o código não é enviado por padrão para a rede;
- o HTML gerado pelos achados é tratado pela função `escapeHtml`;
- o tamanho dos arquivos enviados é limitado a 2 MB;
- não há persistência de código em banco de dados ou armazenamento local.

Mesmo assim, o projeto não deve ser considerado um scanner de segurança completo. As regras baseadas em regex podem gerar falso positivo ou não detectar padrões em linguagens e construções diferentes das previstas.

## 11. Possíveis melhorias futuras

O projeto pode evoluir nas seguintes áreas:

- ampliar a cobertura de regras para vulnerabilidades OWASP Top 10;
- adicionar suporte a AST e análise contextual por linguagem;
- identificar mais linguagens e extensões;
- apresentar números de linhas e colunas em vez de apenas a linha;
- fornecer sugestão de correção substituível;
- permitir exportação dos resultados em JSON ou HTML;
- adicionar filtros por severidade e categoria;
- salvar preferências de tema no navegador;
- incluir testes unitários para todas as regras;
- testar o sistema de upload e a interface em navegadores;
- configurar headers HTTP de segurança;
- separar ainda mais os módulos de servidor, análise e apresentação;
- implementar detecção de falsos negativos por meio de correlação entre regras;
- substituir o servidor estático simples por uma solução com caminho seguro e suporte a ambientes de produção.

## 12. Considerações finais

O CodeGuard demonstra um fluxo completo de aplicação web de segurança: entrada de código, análise heurística, classificação de risco, apresentação visual e testes básicos. Sua maior qualidade é a simplicidade: não exige backend de análise, conta com processamento local e permite integração fácil de novas regras.

Para uso real, recomenda-se combinar o CodeGuard com ferramentas maduras de análise estática, testes automatizados, revisão por pares e processos contínuos de segurança no ciclo de desenvolvimento.

### Criado por Erllison Reis