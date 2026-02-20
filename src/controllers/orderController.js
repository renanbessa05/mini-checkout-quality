/**
 * Controller de Pedidos.
 * Recebe requisições HTTP, delega ao serviço e retorna respostas padronizadas.
 * Não contém regras de negócio — apenas orquestra a comunicação.
 */

/**
 * Cria as funções do controller de pedidos.
 * @param {import('../services/orderService')} orderService
 * @returns {object} Objeto com as funções do controller
 */
function createOrderController(orderService) {
    return {
        /**
         * POST /pedidos
         * Cria um novo pedido.
         */
        async create(req, res, next) {
            try {
                const pedido = await orderService.create();
                res.status(201).json(pedido);
            } catch (error) {
                next(error);
            }
        },

        /**
         * POST /pedidos/:id/itens
         * Adiciona um item a um pedido existente.
         * Body esperado: { produtoId: number, quantidade: number }
         */
        async addItem(req, res, next) {
            try {
                const pedidoId = parseInt(req.params.id, 10);
                const { produtoId, quantidade } = req.body;
                const item = await orderService.addItem(pedidoId, produtoId, quantidade);
                res.status(201).json(item);
            } catch (error) {
                next(error);
            }
        },

        /**
         * POST /pedidos/:id/finalizar
         * Finaliza um pedido, calculando o total.
         */
        async finalize(req, res, next) {
            try {
                const pedidoId = parseInt(req.params.id, 10);
                const pedido = await orderService.finalize(pedidoId);
                res.json(pedido);
            } catch (error) {
                next(error);
            }
        },

        /**
         * GET /pedidos
         * Retorna todos os pedidos com itens e total.
         */
        async findAll(req, res, next) {
            try {
                const pedidos = await orderService.findAll();
                res.json(pedidos);
            } catch (error) {
                next(error);
            }
        },
    };
}

module.exports = createOrderController;
