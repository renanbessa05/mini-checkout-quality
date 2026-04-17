/**
 * Serviço de Produtos.
 * Contém as regras de negócio para operações com produtos.
 * Valida dados antes de delegar ao repositório.
 */

class ProductService {
    /**
     * @param {import('../repositories/productRepository')} productRepository
     */
    constructor(productRepository) {
        this.productRepository = productRepository;
    }

    /**
     * Cria um novo produto após validar os dados de entrada.
     * @param {string} nome - Nome do produto (obrigatório)
     * @param {number} preco - Preço do produto (deve ser >= 0)
     * @returns {object} Produto criado
     * @throws {Error} Se nome estiver vazio ou preço < 0
     */
    async create(nome, preco) {
        // Validação: nome é obrigatório
        if (!nome || typeof nome !== 'string' || nome.trim() === '') {
            const error = new Error('Nome do produto é obrigatório');
            error.statusCode = 400;
            throw error;
        }

        // Validação: preço deve ser >= 0
        if (preco === undefined || preco === null || typeof preco !== 'number' || preco < 0) {
            const error = new Error('Preço deve ser um número maior ou igual a zero');
            error.statusCode = 400;
            throw error;
        }

        return this.productRepository.create(nome.trim(), preco);
    }

    /**
     * Retorna todos os produtos cadastrados.
     * @returns {Array<object>} Lista de produtos
     */
    async findAll() {
        return this.productRepository.findAll();
    }

    /**
     * Busca um produto pelo ID.
     * @param {number} id - ID do produto
     * @returns {object} Produto encontrado
     * @throws {Error} Se produto não for encontrado
     */
    async findById(id) {
        const produto = this.productRepository.findById(id);
        if (!produto) {
            const error = new Error(`Produto com ID ${id} não encontrado`);
            error.statusCode = 404;
            throw error;
        }
        return produto;
    }
}

module.exports = ProductService;
