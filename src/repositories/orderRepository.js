/**
 * Repositório de Pedidos.
 * Camada de acesso a dados para as tabelas 'pedidos' e 'pedido_itens'.
 * Gerencia criação, consulta, adição de itens e finalização de pedidos.
 */

class OrderRepository {
    /**
     * @param {object} db - Wrapper do banco de dados
     */
    constructor(db) {
        this.db = db;
    }

    /**
     * Cria um novo pedido com status 'ABERTO'.
     * @returns {object} Pedido criado com id e status
     */
    create() {
        const result = this.db.run(
            "INSERT INTO pedidos (status) VALUES ('ABERTO')"
        );
        return { id: result.lastInsertRowid, status: 'ABERTO', total: 0 };
    }

    /**
     * Busca um pedido pelo seu ID.
     * @param {number} id - ID do pedido
     * @returns {object|undefined} Pedido encontrado ou undefined
     */
    findById(id) {
        return this.db.get('SELECT * FROM pedidos WHERE id = ?', [id]);
    }

    /**
     * Retorna todos os pedidos com seus itens e total calculado.
     * O total é a soma de (preco_unitario * quantidade) de cada item.
     * @returns {Array<object>} Lista de pedidos com itens e total
     */
    findAll() {
        const pedidos = this.db.all('SELECT * FROM pedidos');

        return pedidos.map((pedido) => {
            const itens = this.db.all(
                `SELECT pi.*, p.nome AS produto_nome
         FROM pedido_itens pi
         JOIN produtos p ON p.id = pi.produto_id
         WHERE pi.pedido_id = ?`,
                [pedido.id]
            );
            const total = itens.reduce(
                (sum, item) => sum + item.preco_unitario * item.quantidade,
                0
            );
            return { ...pedido, itens, total: parseFloat(total.toFixed(2)) };
        });
    }

    /**
     * Adiciona um item a um pedido existente.
     * @param {number} pedidoId - ID do pedido
     * @param {number} produtoId - ID do produto
     * @param {number} quantidade - Quantidade do item (deve ser > 0)
     * @param {number} precoUnitario - Preço unitário no momento da adição
     * @returns {object} Item criado
     */
    addItem(pedidoId, produtoId, quantidade, precoUnitario) {
        const result = this.db.run(
            'INSERT INTO pedido_itens (pedido_id, produto_id, quantidade, preco_unitario) VALUES (?, ?, ?, ?)',
            [pedidoId, produtoId, quantidade, precoUnitario]
        );
        return {
            id: result.lastInsertRowid,
            pedido_id: pedidoId,
            produto_id: produtoId,
            quantidade,
            preco_unitario: precoUnitario,
        };
    }

    /**
     * Finaliza um pedido, calculando o total e atualizando o status.
     * @param {number} id - ID do pedido
     * @param {number} total - Total calculado do pedido
     * @returns {object} Pedido finalizado
     */
    finalize(id, total) {
        this.db.run(
            "UPDATE pedidos SET status = 'FINALIZADO', total = ?, finalizado_em = CURRENT_TIMESTAMP WHERE id = ?",
            [total, id]
        );
        return this.findById(id);
    }

    /**
     * Retorna todos os itens de um pedido específico.
     * @param {number} pedidoId - ID do pedido
     * @returns {Array<object>} Lista de itens do pedido
     */
    findItemsByOrderId(pedidoId) {
        return this.db.all(
            'SELECT * FROM pedido_itens WHERE pedido_id = ?',
            [pedidoId]
        );
    }
}

module.exports = OrderRepository;
