/**
 * Controller de Produtos.
 * Recebe requisições HTTP, delega ao serviço e retorna respostas padronizadas.
 * Não contém regras de negócio — apenas orquestra a comunicação.
 */

/**
 * Cria as funções do controller de produtos.
 * @param {import('../services/productService')} productService
 * @returns {object} Objeto com as funções do controller
 */
function createProductController(productService) {
    return {
        /**
         * POST /produtos
         * Cria um novo produto.
         * Body esperado: { nome: string, preco: number }
         */
        async create(req, res, next) {
            try {
                const { nome, preco } = req.body;
                const produto = await productService.create(nome, preco);
                res.status(201).json(produto);
            } catch (error) {
                next(error);
            }
        },

        /**
         * GET /produtos
         * Retorna todos os produtos cadastrados.
         */
        async findAll(req, res, next) {
            try {
                const produtos = await productService.findAll();
                res.json(produtos);
            } catch (error) {
                next(error);
            }
        },
    };
}

module.exports = createProductController;
