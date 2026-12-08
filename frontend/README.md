# Frontend — Sistema de Clínica Odontológica

## 1. Sobre o Projeto

O Sistema de Clínica Odontológica é uma aplicação web desenvolvida para facilitar o gerenciamento de pacientes, consultas e usuários de uma clínica odontológica.

O objetivo é reunir essas informações em um só lugar, facilitando o trabalho dos funcionários e diminuindo a necessidade de controles manuais.

O sistema é voltado para recepcionistas, dentistas e administradores de clínicas odontológicas, que podem consultar informações, organizar agendamentos e acompanhar as atividades da clínica.

O frontend foi desenvolvido utilizando React e integrado ao backend por meio de uma API REST, permitindo trabalhar com dados armazenados no MongoDB.

## 2. Tecnologias Utilizadas

- **React** — Desenvolvimento das interfaces e componentes.
- **Vite** — Ambiente de desenvolvimento.
- **JavaScript (JSX)** — Implementação dos componentes.
- **CSS** — Estilização e responsividade.
- **React Router** — Navegação entre as páginas.
- **ESLint** — Análise estática do código.
- **Fetch API** — Comunicação com o backend.

## 3. Integrantes e Responsabilidades

O frontend foi dividido entre quatro integrantes.

| Integrante | E-mail | Responsabilidade |
|---|---|---|
| Thallyta | thallyta.freire@maisunifacisa.com.br | Layout e navegação |
| João Araújo | joao.vicctor@maisunifacisa.com.br | Login, cadastro, dashboard e usuários |
| Débora | debora.goncalo@maisunifacisa.com.br | Gerenciamento de pacientes |
| Emmeline | alexandra.roma@maisunifacisa.com.br | Gerenciamento de consultas |

### Layout e Navegação — Thallyta

Responsável pela estrutura visual geral da aplicação, incluindo header, sidebar, menus, componentes compartilhados e organização do layout.

### Autenticação, Dashboard e Usuários — João

Responsável pelas telas de login, cadastro, dashboard e gerenciamento de usuários, incluindo a integração com a API, autenticação JWT e controle de acesso às páginas conforme o perfil do usuário.

### Gerenciamento de Pacientes — Débora

Responsável pelas interfaces de listagem, busca, filtros, cadastro, edição e exclusão de pacientes, incluindo a integração com o backend.

### Gerenciamento de Consultas — Emmeline

Responsável pelas interfaces de listagem, agendamento, edição e gerenciamento de consultas, incluindo os filtros de data e status e a integração com o backend.

## 4. Modelagem de Dados

O sistema trabalha com três entidades principais: Usuários, Pacientes e Consultas.

### Usuários

Representam as pessoas que utilizam o sistema.

**Atributos:**
- Identificador
- Nome
- E-mail
- Senha
- Perfil de acesso
- Status

Os perfis disponíveis são administrador, recepcionista e dentista.

### Pacientes

Armazenam as informações dos pacientes cadastrados na clínica.

**Atributos:**
- Identificador
- Nome
- CPF
- Telefone
- E-mail
- Data de nascimento

### Consultas

Representam os agendamentos realizados na clínica.

**Atributos:**
- Identificador
- Paciente
- Data e horário
- Motivo
- Status da consulta

### Relacionamentos

A principal relação do sistema ocorre entre Pacientes e Consultas.

**Paciente (1) — (N) Consulta**

Um paciente pode possuir várias consultas, mas cada consulta está associada a apenas um paciente.

Os usuários são responsáveis por acessar e gerenciar as informações da clínica conforme suas permissões.

### Regras de Negócio

- Para agendar uma consulta, o paciente deve estar cadastrado.
- Cada consulta deve estar vinculada a um paciente.
- Os dados obrigatórios devem ser preenchidos nos formulários.
- O e-mail dos usuários deve possuir um formato válido.
- O gerenciamento de usuários é reservado aos administradores.
- As consultas podem possuir status como agendada, concluída ou cancelada.
- Antes de excluir registros, o sistema solicita uma confirmação.

## 5. Rotas da Aplicação

A navegação é realizada utilizando React Router, permitindo acessar as páginas sem recarregar o site.

| Rota | Funcionalidade |
|---|---|
| `/` | Redirecionamento para Login ou Dashboard |
| `/login` | Tela de login |
| `/cadastro` | Tela de cadastro |
| `/dashboard` | Painel principal da clínica |
| `/pacientes` | Gerenciamento de pacientes |
| `/consultas` | Gerenciamento de consultas |
| `/usuarios` | Gerenciamento de usuários |

Os formulários de cadastro e edição de pacientes e consultas são acessados pelas respectivas interfaces de gerenciamento.

### Controle de Acesso

As páginas internas exigem autenticação.

Quando o usuário não está logado, ele é redirecionado para `/login`.

Após realizar o login, o usuário recebe um token JWT, utilizado nas requisições à API.

O acesso às funcionalidades respeita o perfil do usuário. A página de gerenciamento de usuários é reservada aos administradores.

## 6. Telas e Funcionalidades

As principais interfaces foram desenvolvidas em React, seguindo um padrão visual para manter a navegação organizada e facilitar o uso do sistema.

### Login e Cadastro

A tela de login permite informar e-mail e senha para acessar o sistema.

A tela de cadastro permite registrar novos usuários, com validação dos campos e integração com a API.

### Dashboard

O Dashboard apresenta um resumo das informações da clínica, incluindo indicadores de pacientes cadastrados, consultas agendadas, atendimentos do dia e consultas pendentes.

Os dados são obtidos por meio da API, permitindo acompanhar as informações registradas no banco de dados.

Também permite acessar as demais funcionalidades pelo menu de navegação.

### Gerenciamento de Pacientes

A interface de pacientes permite visualizar os registros cadastrados, realizar buscas, utilizar filtros e acessar as opções de cadastro, edição e exclusão.

As operações são realizadas por meio da API.

### Gerenciamento de Consultas

A interface de consultas permite visualizar agendamentos, aplicar filtros e acessar as opções de criação, edição e cancelamento de consultas.

### Gerenciamento de Usuários

A interface de usuários permite visualizar e administrar as contas do sistema, respeitando o perfil de acesso do usuário logado.

É possível cadastrar, editar, pesquisar e excluir usuários.

## 7. Validações e Estados da Interface

### Validação dos Formulários

Os formulários verificam o preenchimento dos campos obrigatórios e os formatos dos dados informados.

Entre as validações estão:

- Campos obrigatórios não preenchidos.
- E-mail com formato inválido.
- Senha com tamanho mínimo exigido.
- Informações incorretas ou incompletas.
- Tentativa de cadastrar informações duplicadas, quando aplicável.

As mensagens de validação orientam o usuário sobre os ajustes necessários.

### Estado de Carregamento (Loading)

Durante operações que dependem de comunicação com a API, a interface pode apresentar indicadores de carregamento.

Os botões envolvidos podem ser desabilitados temporariamente para evitar envios repetidos.

### Erros de Comunicação com a API

Quando ocorre uma falha de comunicação, a interface apresenta mensagens para informar o problema.

Os comportamentos incluem:

- **Erro 401:** indica falha de autenticação.
- **Erro 403:** indica falta de permissão para acessar determinado recurso.
- **Erro de conexão:** informa que não foi possível conectar ao servidor.

### Listas Vazias

Quando não há registros para exibir, o sistema apresenta uma mensagem como "Nenhum registro encontrado".

### Exclusão de Registros

Antes de excluir um paciente ou usuário, a interface solicita confirmação para evitar exclusões acidentais.

## 8. Estrutura do Projeto

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   └── layout/
│   ├── contexts/
│   ├── pages/
│   │   ├── auth/
│   │   ├── consultas/
│   │   ├── dashboard/
│   │   ├── pacientes/
│   │   └── usuarios/
│   ├── services/
│   ├── styles/
│   ├── utils/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

### Organização das Pastas

- **assets/** — Imagens, ícones e recursos visuais.
- **components/common/** — Componentes reutilizáveis, como campos, diálogos, filtros e paginação.
- **components/layout/** — Componentes de estrutura visual, como header, sidebar e layout.
- **contexts/** — Contextos e estados compartilhados da aplicação.
- **pages/** — Páginas e funcionalidades do sistema.
- **services/** — Serviços responsáveis pela comunicação com o backend.
- **styles/** — Estilos compartilhados.
- **utils/** — Funções auxiliares utilizadas na aplicação.

## 9. Como Executar o Frontend

### Pré-requisitos

- Node.js
- npm

### Instalação

Abra o terminal na pasta `frontend` e instale as dependências:

```bash
npm install
```

### Executar o projeto

```bash
npm run dev
```

Após iniciar o servidor, acesse o endereço exibido no terminal, normalmente:

**http://localhost:5173/**

Para o funcionamento completo do sistema, o backend também precisa estar em execução e conectado ao MongoDB.

## 10. Organização do Desenvolvimento

O projeto utiliza Git e GitHub para versionamento.

Cada integrante desenvolve suas funcionalidades em uma branch específica.

As alterações são integradas à branch `main` por meio de Pull Requests.

## 11. Estado Atual

O frontend foi desenvolvido utilizando React, Vite e React Router.

As interfaces de Login, Cadastro, Dashboard, Pacientes, Consultas e Usuários estão implementadas.

A aplicação está integrada ao backend por meio de uma API REST, utilizando autenticação JWT e controle de acesso conforme o perfil do usuário.

As funcionalidades de gerenciamento de usuários, pacientes e consultas utilizam dados armazenados no MongoDB.

O Dashboard também apresenta informações obtidas da API, permitindo acompanhar os dados reais da clínica.

Os testes e ajustes finais continuam em andamento.
