/**
 * Testes de API (Integração).
 * Verifica os endpoints HTTP usando Supertest.
 * Cada teste usa banco SQLite em memória para isolamento.
 */
const request = require('supertest');
const { createApp } = require('../src/app');
const { createDatabase } = require('../src/models/database');

let db;
let app;

beforeEach(async () => {
    db = await createDatabase(null);
    app = createApp(db);
});

afterEach(() => {
    db.close();
});

describe('Testes de API', () => {
    /**
     * Teste 1: POST /produtos deve criar produto e retornar 201.
     */
    test('POST /produtos deve criar um produto com sucesso', async () => {
        const res = await request(app)
            .post('/produtos')
            .send({ nome: 'Teclado Mecânico', preco: 350 })
            .expect('Content-Type', /json/)
            .expect(201);

        // Verifica que o produto criado tem os campos esperados
        expect(res.body).toHaveProperty('id');
        expect(res.body.nome).toBe('Teclado Mecânico');
        expect(res.body.preco).toBe(350);
    });

    /**
     * Teste 2: GET /pedidos retorna lista com totais calculados corretamente.
     */
    test('GET /pedidos deve retornar pedidos com total correto', async () => {
        // Arrange: cria produtos
        const produto1 = await request(app)
            .post('/produtos')
            .send({ nome: 'Mouse', preco: 80 });

        const produto2 = await request(app)
            .post('/produtos')
            .send({ nome: 'Mousepad', preco: 40 });

        // Cria pedido
        const pedido = await request(app)
            .post('/pedidos')
            .send();

        // Adiciona itens ao pedido
        await request(app)
            .post(`/pedidos/${pedido.body.id}/itens`)
            .send({ produtoId: produto1.body.id, quantidade: 2 }); // 80 * 2 = 160

        await request(app)
            .post(`/pedidos/${pedido.body.id}/itens`)
            .send({ produtoId: produto2.body.id, quantidade: 3 }); // 40 * 3 = 120

        // Act: busca pedidos
        const res = await request(app)
            .get('/pedidos')
            .expect(200);

        // Assert: total deve ser 160 + 120 = 280
        expect(res.body).toHaveLength(1);
        expect(res.body[0].total).toBe(280);
        expect(res.body[0].itens).toHaveLength(2);
    });
});
