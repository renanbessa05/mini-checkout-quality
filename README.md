# 🛒 Mini Checkout Quality

Mini sistema de pedidos (e-commerce básico) com foco em **qualidade de software**, **testes automatizados**, **métricas de performance** e **registro completo de logs**.

## 📋 Sobre o Projeto

API REST + Front-end para gerenciamento de produtos e pedidos, construída com:

- **Node.js** + **Express** — API REST
- **SQLite** (sql.js) — Persistência de dados
- **Jest** + **Supertest** — Testes automatizados
- **Arquitetura em camadas** — Controller → Service → Repository
- **Sistema de Logs Automático** — Registro completo de todas as operações da API

## 🚀 Instalação

```bash
# Clone ou acesse o diretório do projeto
cd mini-checkout-quality

# Instale as dependências
npm install
```

## ▶️ Como Rodar

```bash
# Inicia o servidor na porta 3000
npm start
```

Acesse: [http://localhost:3000](http://localhost:3000)

## 🧪 Como Rodar os Testes

```bash
npm test
```

Os testes incluem:
- **3 testes de regra de negócio** — validações de quantidade, preço e status
- **2 testes de API** — criação de produto e listagem de pedidos com total
- **1 teste de erro** — produto inexistente ao adicionar item

## 🌐 Rotas Disponíveis

### Produtos

| Método | Rota | Descrição |
|--------|------|-----------| 
| `POST` | `/produtos` | Criar produto |
| `GET` | `/produtos` | Listar produtos |

**Body POST /produtos:**
```json
{
  "nome": "Notebook Dell",
  "preco": 3500.00
}
```

### Pedidos

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/pedidos` | Criar pedido |
| `POST` | `/pedidos/:id/itens` | Adicionar item ao pedido |
| `POST` | `/pedidos/:id/finalizar` | Finalizar pedido |
| `GET` | `/pedidos` | Listar pedidos com total |

**Body POST /pedidos/:id/itens:**
```json
{
  "produtoId": 1,
  "quantidade": 2
}
```

### Logs da API

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/logs` | Listar logs com paginação e filtros |
| `GET` | `/logs/stats` | Estatísticas completas dos logs |
| `GET` | `/logs/usuarios` | Lista de usuários que fizeram requisições |
| `DELETE` | `/logs/limpar` | Remover logs antigos |

**Query params GET /logs:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `limit` | `number` | Limite de resultados (padrão: 100) |
| `offset` | `number` | Offset para paginação (padrão: 0) |
| `metodo` | `string` | Filtrar por método HTTP (`GET`, `POST`, etc.) |
| `usuario` | `string` | Filtrar por nome do usuário |

## 📋 Sistema de Logs Automático

O sistema registra **automaticamente** todas as requisições da API no banco de dados (`tblLogs`), capturando informações completas para auditoria e monitoramento.

### Dados registrados em cada log:

| Campo | Descrição |
|-------|-----------|
| **Usuário** | Nome de quem executou a ação (via header `X-Usuario`) |
| **Ação** | Descrição legível da operação (ex: "Criar novo produto") |
| **Recurso Afetado** | Detalhes do recurso modificado (ex: `Produto #3: "Notebook Dell"`) |
| **Método HTTP** | GET, POST, PUT, DELETE, etc. |
| **URL** | URL completa da requisição |
| **Status HTTP** | Código de resposta (200, 201, 400, 404, 500, etc.) |
| **Tempo de Resposta** | Duração em milissegundos |
| **IP do Cliente** | Endereço IP de origem |
| **Request Body** | Corpo da requisição (JSON) |
| **Response Body** | Corpo da resposta (JSON) |
| **Query Params** | Parâmetros de consulta da URL |
| **User-Agent** | Navegador/cliente utilizado |
| **Content-Type** | Tipo de conteúdo da requisição |
| **Referrer** | Página de origem |
| **Tamanho da Resposta** | Tamanho em bytes da resposta |
| **Hostname** | Nome do host do servidor |
| **Data/Hora** | Timestamp da requisição |

### Identificação do Usuário

Na primeira visita ao sistema, um modal solicita a identificação do usuário. O nome é salvo no `localStorage` do navegador e enviado automaticamente em todas as requisições via header `X-Usuario`. O usuário pode alterar seu nome a qualquer momento clicando em seu perfil na sidebar.

### Dashboard de Logs

Acesse `/logs.html` para visualizar:
- 📊 **Cards de estatísticas** — Total de requisições, sucessos, erros, tempo médio e usuários ativos
- 👤 **Painel de atividade por usuário** — Contagem de ações por usuário
- 🔍 **Filtros** — Por método HTTP, status e usuário
- 📋 **Tabela detalhada** — Com todas as informações do log
- 👁️ **Modal de detalhes** — Visão completa de cada log individual
- 🔄 **Auto-atualização** — Atualiza automaticamente a cada 10 segundos

## 📏 Regras de Negócio

- Quantidade deve ser **> 0**
- Preço deve ser **≥ 0**
- Produto deve **existir** no banco
- Pedido **FINALIZADO** não pode receber itens
- Total = **Σ (preço × quantidade)**

## 📁 Estrutura do Projeto

```
src/
├── controllers/
│   ├── productController.js   # Controller de produtos
│   ├── orderController.js     # Controller de pedidos
│   └── logController.js       # Controller de logs
├── services/
│   ├── productService.js      # Regras de negócio de produtos
│   └── orderService.js        # Regras de negócio de pedidos
├── repositories/
│   ├── productRepository.js   # Acesso a dados de produtos
│   ├── orderRepository.js     # Acesso a dados de pedidos
│   └── logRepository.js       # Acesso a dados de logs
├── routes/
│   ├── productRoutes.js       # Rotas de produtos
│   ├── orderRoutes.js         # Rotas de pedidos
│   └── logRoutes.js           # Rotas de logs
├── middlewares/
│   ├── metrics.js             # Métricas de performance
│   ├── loggerMiddleware.js    # Logger automático (salva no banco)
│   └── errorHandler.js        # Tratamento global de erros
├── models/
│   └── database.js            # Configuração e schema do banco SQLite
└── app.js                     # Factory da aplicação Express

public/
├── css/
│   └── styles.css             # Design system (dark theme premium)
├── js/
│   └── utils.js               # Utilitários, sidebar, identificação de usuário
├── index.html                 # Dashboard principal
├── produtos.html              # Gerenciamento de produtos
├── pedidos.html               # Listagem de pedidos
├── novo-pedido.html           # Criação de pedido
└── logs.html                  # Dashboard de logs da API

tests/                         # Testes automatizados (Jest + Supertest)
server.js                      # Ponto de entrada
```

## 🗃️ Banco de Dados

O sistema utiliza **SQLite** (via sql.js) com as seguintes tabelas:

| Tabela | Descrição |
|--------|-----------|
| `produtos` | Cadastro de produtos (id, nome, preco, criado_em) |
| `pedidos` | Pedidos do sistema (id, status, total, criado_em, finalizado_em) |
| `pedido_itens` | Itens dos pedidos (id, pedido_id, produto_id, quantidade, preco_unitario) |
| `tblLogs` | Logs automáticos da API (18 campos detalhados) |

## 📊 Métricas

O middleware de métricas registra para cada requisição:
- ⏱️ **Tempo de resposta** por rota (em ms)
- ❌ **Contador de erros** por rota
- Logs formatados no console

## 🛡️ Tratamento de Erros

Todas as respostas de erro seguem o formato padronizado:

```json
{
  "error": true,
  "message": "Descrição clara do erro"
}
```

## 📝 Licença

MIT
