/**
 * Repositório de Produtos.
 * Camada de acesso a dados para a tabela 'produtos'.
 */

class ProductRepository {
    /**
     * @param {object} db - Wrapper do banco de dados
     */
    constructor(db) {
        this.db = db;
    }

    /**
     * Insere um novo produto no banco de dados.
     * @param {string} nome - Nome do produto
     * @param {number} preco - Preço do produto (deve ser >= 0)
     * @returns {object} Produto criado com id, nome e preco
     */
    create(nome, preco) {
        const result = this.db.run(
            'INSERT INTO produtos (nome, preco) VALUES (?, ?)',
            [nome, preco]
        );
        return { id: result.lastInsertRowid, nome, preco };
    }

    /**
     * Retorna todos os produtos cadastrados.
     * @returns {Array<object>} Lista de produtos
     */
    findAll() {
        return this.db.all('SELECT * FROM produtos');
    }

    /**
     * Busca um produto pelo seu ID.
     * @param {number} id - ID do produto
     * @returns {object|undefined} Produto encontrado ou undefined
     */
    findById(id) {
        return this.db.get('SELECT * FROM produtos WHERE id = ?', [id]);
    }
}

module.exports = ProductRepository;
