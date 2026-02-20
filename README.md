# 🛒 Mini Checkout Quality

Mini sistema de pedidos (e-commerce básico) com foco em **qualidade de software**, **testes automatizados** e **métricas de performance**.

## 📋 Sobre o Projeto

API REST + Front-end para gerenciamento de produtos e pedidos, construída com:

- **Node.js** + **Express** — API REST
- **SQLite** (better-sqlite3) — Persistência de dados
- **Jest** + **Supertest** — Testes automatizados
- **Arquitetura em camadas** — Controller → Service → Repository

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

## 📏 Regras de Negócio

- Quantidade deve ser **> 0**
- Preço deve ser **≥ 0**
- Produto deve **existir** no banco
- Pedido **FINALIZADO** não pode receber itens
- Total = **Σ (preço × quantidade)**

## 📁 Estrutura do Projeto

```
src/
├── controllers/       # Camada HTTP (recebe req, retorna res)
├── services/          # Regras de negócio e validações
├── repositories/      # Acesso a dados (SQLite)
├── routes/            # Definição de rotas Express
├── middlewares/        # Métricas e tratamento de erros
├── models/            # Configuração do banco de dados
└── app.js             # Factory da aplicação Express

tests/                 # Testes automatizados (Jest + Supertest)
public/                # Front-end (HTML)
server.js              # Ponto de entrada
```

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
