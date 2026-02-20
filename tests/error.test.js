/**
 * Teste de Erro.
 * Verifica que a API retorna erro adequado ao tentar
 * adicionar item com produto inexistente.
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

describe('Testes de Erro', () => {
    /**
     * Teste: Adicionar item com produto inexistente deve retornar erro 404.
     * Verifica o formato padronizado { error: true, message: "..." }.
     */
    test('deve retornar erro ao adicionar item com produto inexistente', async () => {
        // Arrange: cria apenas um pedido (sem produtos)
        const pedido = await request(app)
            .post('/pedidos')
            .send();

        // Act: tenta adicionar item com produtoId que não existe
        const res = await request(app)
            .post(`/pedidos/${pedido.body.id}/itens`)
            .send({ produtoId: 999, quantidade: 1 })
            .expect('Content-Type', /json/)
            .expect(404);

        // Assert: resposta deve seguir o padrão de erro
        expect(res.body).toEqual({
            error: true,
            message: 'Produto com ID 999 não encontrado',
        });
    });
});
