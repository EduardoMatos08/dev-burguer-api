# Dev Burguer API

API REST do sistema Dev Burguer para autenticação, catálogo, pedidos e pagamentos. O servidor foi desenvolvido com Node.js e Express e separa os dados do catálogo em PostgreSQL dos pedidos em MongoDB.

## Funcionalidades

- Cadastro e login de usuários com autenticação JWT
- Controle de acesso para usuários comuns e administradores
- Cadastro, edição, exclusão e listagem de produtos
- Cadastro, edição e listagem de categorias
- Upload de imagens com Multer
- Criação, listagem e atualização de pedidos
- Criação de Payment Intents para pagamentos via Stripe
- Servidor de arquivos estáticos para imagens enviadas

## Tecnologias Utilizadas

- Node.js e Express
- PostgreSQL e Sequelize
- MongoDB e Mongoose
- JSON Web Token e bcrypt
- Multer
- Yup
- Stripe
- dotenv
- Biome

## Pré-requisitos

- Node.js 18 ou superior
- pnpm
- PostgreSQL
- MongoDB

## Instalação e Configuração

Clone o repositório e instale as dependências:

```bash
git clone https://github.com/EduardoMatos08/dev-burguer-api.git
cd dev-burguer-api
pnpm install
```

### PostgreSQL

Crie um banco chamado `dev-burguer-db` e ajuste o usuário, a senha e o host em `src/config/database.cjs` quando necessário.

Depois, execute as migrações:

```bash
pnpm run migrate
```

Os scripts disponíveis criam usuários, categorias e produtos e adicionam campos usados pela API.

### MongoDB

A aplicação espera o MongoDB em `mongodb://localhost:27017/dev-burguer-db`. Altere a URL em `src/database/index.js` se o ambiente usar outra conexão.

### Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
STRIPE_SECRET_KEY=sk_test_sua_chave_secreta
```

> Não adicione chaves reais ao código ou ao controle de versão.

## Como Usar

Desenvolvimento com recarga automática:

```bash
pnpm run dev
```

Produção:

```bash
pnpm start
```

Por padrão, a API fica disponível em `http://localhost:3001`.

## Endpoints

Todas as rotas, exceto cadastro e login, exigem o header:

```http
Authorization: Bearer <token>
```

### Usuários

- `POST /users` - cadastra um usuário
- `POST /session` - autentica e retorna o token JWT

### Produtos

- `POST /products` - cria um produto (administrador)
- `PUT /products/:id` - atualiza um produto (administrador)
- `DELETE /products/:id` - remove um produto (administrador)
- `GET /products` - lista os produtos

Envie a imagem no campo multipart `file`.

### Categorias

- `POST /categories` - cria uma categoria (administrador)
- `PUT /categories/:id` - atualiza uma categoria (administrador)
- `GET /categories` - lista as categorias

Envie a imagem no campo multipart `file`.

### Pedidos

- `POST /orders` - cria um pedido
- `PUT /orders/:id` - atualiza o status do pedido
- `GET /orders` - lista os pedidos

### Pagamentos

- `POST /create-payment-intent` - cria um Payment Intent no Stripe

### Imagens

- `GET /product-file/:nome-do-arquivo`
- `GET /category-file/:nome-do-arquivo`

## Estrutura do Projeto

```
src/
├── app/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   └── schemas/
├── config/
├── database/
│   ├── index.js
│   └── migrations/
├── app.js
├── routes.js
└── server.js
uploads/
```

## Scripts Disponíveis

- `pnpm start` - inicia o servidor
- `pnpm run dev` - inicia o servidor em modo watch
- `pnpm run migrate` - executa as migrações do PostgreSQL


- ## Projetos Relacionados

- [Dev Burguer Interface](https://github.com/EduardoMatos08/dev-burguer-interface)


## Autor

Eduardo Camargo de Matos
