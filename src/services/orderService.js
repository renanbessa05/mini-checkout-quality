/**
 * Serviço de Pedidos.
 * Contém todas as regras de negócio para operações com pedidos.
 * Valida dados, verifica estado do pedido e calcula totais.
 */

class OrderService {
    /**
     * @param {import('../repositories/orderRepository')} orderRepository
     * @param {import('../repositories/productRepository')} productRepository
     */
    constructor(orderRepository, productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    /**
     * Cria um novo pedido com status 'ABERTO'.
     * @returns {object} Pedido criado
     */
    async create() {
        return this.orderRepository.create();
    }

    /**
     * Adiciona um item a um pedido existente.
     * Regras de negócio aplicadas:
     *   - Pedido deve existir
     *   - Pedido não pode estar FINALIZADO
     *   - Produto deve existir
     *   - Quantidade deve ser > 0
     *
     * @param {number} pedidoId - ID do pedido
     * @param {number} produtoId - ID do produto
     * @param {number} quantidade - Quantidade (deve ser > 0)
     * @returns {object} Item adicionado
     * @throws {Error} Se qualquer validação falhar
     */
    async addItem(pedidoId, produtoId, quantidade) {
        // Validação: quantidade deve ser > 0
        if (!quantidade || typeof quantidade !== 'number' || quantidade <= 0) {
            const error = new Error('Quantidade deve ser maior que zero');
            error.statusCode = 400;
            throw error;
        }

        // Validação: pedido deve existir
        const pedido = this.orderRepository.findById(pedidoId);
        if (!pedido) {
            const error = new Error(`Pedido com ID ${pedidoId} não encontrado`);
            error.statusCode = 404;
            throw error;
        }

        // Validação: pedido FINALIZADO não pode receber itens
        if (pedido.status === 'FINALIZADO') {
            const error = new Error('Não é possível adicionar itens a um pedido finalizado');
            error.statusCode = 400;
            throw error;
        }

        // Validação: produto deve existir
        const produto = this.productRepository.findById(produtoId);
        if (!produto) {
            const error = new Error(`Produto com ID ${produtoId} não encontrado`);
            error.statusCode = 404;
            throw error;
        }

        // Adiciona o item com o preço atual do produto
        return this.orderRepository.addItem(pedidoId, produtoId, quantidade, produto.preco);
    }

    /**
     * Finaliza um pedido, calculando o total como soma de (preço × quantidade).
     * Regras:
     *   - Pedido deve existir
     *   - Pedido não pode já estar FINALIZADO
     *
     * @param {number} pedidoId - ID do pedido
     * @returns {object} Pedido finalizado com total
     * @throws {Error} Se validação falhar
     */
    async finalize(pedidoId) {
        // Validação: pedido deve existir
        const pedido = this.orderRepository.findById(pedidoId);
        if (!pedido) {
            const error = new Error(`Pedido com ID ${pedidoId} não encontrado`);
            error.statusCode = 404;
            throw error;
        }

        // Validação: pedido já finalizado
        if (pedido.status === 'FINALIZADO') {
            const error = new Error('Este pedido já foi finalizado');
            error.statusCode = 400;
            throw error;
        }

        // Calcula o total: soma (preco_unitario * quantidade) de todos os itens
        const itens = this.orderRepository.findItemsByOrderId(pedidoId);
        const total = itens.reduce(
            (sum, item) => sum + item.preco_unitario * item.quantidade,
            0
        );

        return this.orderRepository.finalize(pedidoId, parseFloat(total.toFixed(2)));
    }

    /**
     * Retorna todos os pedidos com itens e total calculado.
     * @returns {Array<object>} Lista de pedidos
     */
    async findAll() {
        return this.orderRepository.findAll();
    }
}

module.exports = OrderService;
