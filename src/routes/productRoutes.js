/**
 * Rotas de Produtos.
 * Define os endpoints REST para operações com produtos.
 */
const { Router } = require('express');

/**
 * Cria o router de produtos vinculado ao controller.
 * @param {object} productController - Controller de produtos
 * @returns {Router} Router Express configurado
 */
function createProductRoutes(productController) {
    const router = Router();

    // POST /produtos - Criar produto
    router.post('/', (req, res, next) => productController.create(req, res, next));

    // GET /produtos - Listar produtos
    router.get('/', (req, res, next) => productController.findAll(req, res, next));

    return router;
}

module.exports = createProductRoutes;
