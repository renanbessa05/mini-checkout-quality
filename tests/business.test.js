/**
 * Testes de Regras de Negócio.
 * Verifica as validações do serviço de pedidos e produtos
 * sem depender da camada HTTP.
 *
 * Utiliza banco SQLite em memória para isolamento total.
 */
const { createDatabase } = require('../src/models/database');
const ProductRepository = require('../src/repositories/productRepository');
const OrderRepository = require('../src/repositories/orderRepository');
const ProductService = require('../src/services/productService');
const OrderService = require('../src/services/orderService');

let db;
let productService;
let orderService;

beforeEach(async () => {
    // Cria banco em memória fresco para cada teste
    db = await createDatabase(null);
    const productRepo = new ProductRepository(db);
    const orderRepo = new OrderRepository(db);
    productService = new ProductService(productRepo);
    orderService = new OrderService(orderRepo, productRepo);
});

afterEach(() => {
    db.close();
});

describe('Regras de Negócio', () => {
    /**
     * Teste 1: Quantidade deve ser maior que zero.
     * A regra impede que itens com quantidade inválida sejam adicionados.
     */
    test('deve rejeitar item com quantidade igual a zero', async () => {
        // Arrange: cria produto e pedido válidos
        const produto = await productService.create('Notebook', 2500);
        const pedido = await orderService.create();

        // Act & Assert: quantidade 0 deve lançar erro
        await expect(
            orderService.addItem(pedido.id, produto.id, 0)
        ).rejects.toThrow('Quantidade deve ser maior que zero');
    });

    /**
     * Teste 2: Preço deve ser >= 0.
     * A regra impede criação de produtos com preço negativo.
     */
    test('deve rejeitar produto com preço negativo', async () => {
        // Act & Assert: preço negativo deve lançar erro
        await expect(
            productService.create('Produto Inválido', -10)
        ).rejects.toThrow('Preço deve ser um número maior ou igual a zero');
    });

    /**
     * Teste 3: Pedido finalizado não pode receber itens.
     * Após finalização, o pedido deve ser imutável quanto a itens.
     */
    test('deve rejeitar adição de item em pedido finalizado', async () => {
        // Arrange: cria produto, pedido, adiciona item e finaliza
        const produto = await productService.create('Mouse', 50);
        const pedido = await orderService.create();
        await orderService.addItem(pedido.id, produto.id, 1);
        await orderService.finalize(pedido.id);

        // Act & Assert: tentar adicionar item ao pedido finalizado deve falhar
        await expect(
            orderService.addItem(pedido.id, produto.id, 2)
        ).rejects.toThrow('Não é possível adicionar itens a um pedido finalizado');
    });
});
