/**
 * Rotas de Pedidos.
 * Define os endpoints REST para operações com pedidos.
 */
const { Router } = require('express');

/**
 * Cria o router de pedidos vinculado ao controller.
 * @param {object} orderController - Controller de pedidos
 * @returns {Router} Router Express configurado
 */
function createOrderRoutes(orderController) {
    const router = Router();

    // POST /pedidos - Criar pedido
    router.post('/', (req, res, next) => orderController.create(req, res, next));

    // POST /pedidos/:id/itens - Adicionar item ao pedido
    router.post('/:id/itens', (req, res, next) => orderController.addItem(req, res, next));

    // POST /pedidos/:id/finalizar - Finalizar pedido
    router.post('/:id/finalizar', (req, res, next) => orderController.finalize(req, res, next));

    // GET /pedidos - Listar pedidos com total
    router.get('/', (req, res, next) => orderController.findAll(req, res, next));

    return router;
}

module.exports = createOrderRoutes;
