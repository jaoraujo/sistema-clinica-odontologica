# Sistema — Clínica Odontológica

Projeto acadêmico desenvolvido para a disciplina de Serviços Web.

## Sobre o projeto

O Sistema — Clínica Odontológica tem como objetivo desenvolver uma aplicação web para gerenciamento de pacientes, consultas e usuários de uma clínica odontológica.

O sistema contará com autenticação, controle de acesso, cadastro de pacientes, agendamento de consultas e gerenciamento das informações da clínica.

## Tecnologias

**Backend**
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose

**Frontend**
- React
- JavaScript
- React Router
- CSS

**Ferramentas**
- Git e GitHub
- Swagger/OpenAPI
- Visual Studio Code

## Integrantes e responsabilidades

| Integrante | Responsabilidade no Backend |
|---|---|
| Thallyta | Estrutura geral, organização dos módulos e integração entre as funcionalidades |
| João Araújo | Autenticação, cadastro de usuários, gerenciamento de usuários, controle de acesso e Dashboard |
| Débora | Gerenciamento de pacientes: cadastro, consulta, edição, exclusão, filtros e validações |
| Emmeline | Gerenciamento de consultas: agendamentos, cadastro, consulta, edição, cancelamento e filtros |

As responsabilidades incluem o desenvolvimento das rotas, controllers, models, regras de negócio, validações e integração com o banco de dados MongoDB, conforme a funcionalidade de cada integrante.

## Organização do projeto

O projeto está dividido em Backend e Frontend.

O Backend é desenvolvido utilizando Node.js, Express e MongoDB, sendo responsável pelas regras de negócio, persistência de dados, autenticação, validações e gerenciamento das informações.

O Frontend é desenvolvido utilizando React, sendo responsável pelas interfaces, navegação, formulários, listagens e interação do usuário com o sistema.

## Como executar

As instruções de instalação, configuração das variáveis de ambiente e execução do backend estão disponíveis no [README do backend](backend/README.md).

As instruções de instalação e execução do frontend estão disponíveis no [README do frontend](frontend/README.md).

## Organização das branches

- `main` — versão principal do projeto.
- `feature/autenticacao` — autenticação e usuários.
- `feature/pacientes` — gerenciamento de pacientes.
- `feature/consultas` — gerenciamento de consultas.
- `feature/infraestrutura` — infraestrutura, integração e documentação.
- `feature/frontend-joao` — desenvolvimento do frontend de autenticação, dashboard e usuários.

Cada integrante deverá desenvolver suas funcionalidades na branch correspondente e utilizar Pull Requests para integrar as alterações à `main`.

## Status do projeto

**Frontend e Backend — Em desenvolvimento.**

O frontend está sendo desenvolvido com React, enquanto o backend utiliza Node.js, Express e MongoDB. As duas partes serão integradas para permitir o funcionamento completo do sistema.
