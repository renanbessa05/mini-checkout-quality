/**
 * Configuração principal da aplicação Express.
 * Monta middlewares, rotas e tratamento de erros.
 *
 * Usa o padrão factory (createApp) para permitir injeção
 * de dependências e facilitar testes com banco em memória.
 */
const express = require('express');
const cors = require('cors');
const path = require('path');

// Middlewares
const { metricsMiddleware } = require('./middlewares/metrics');
const { createLoggerMiddleware } = require('./middlewares/loggerMiddleware');
const errorHandler = require('./middlewares/errorHandler');

// Repositories
const ProductRepository = require('./repositories/productRepository');
const OrderRepository = require('./repositories/orderRepository');
const LogRepository = require('./repositories/logRepository');

// Services
const ProductService = require('./services/productService');
const OrderService = require('./services/orderService');

// Controllers
const createProductController = require('./controllers/productController');
const createOrderController = require('./controllers/orderController');
const createLogController = require('./controllers/logController');

// Routes
const createProductRoutes = require('./routes/productRoutes');
const createOrderRoutes = require('./routes/orderRoutes');
const createLogRoutes = require('./routes/logRoutes');

/**
 * Cria e configura a aplicação Express.
 * @param {import('better-sqlite3').Database} db - Instância do banco de dados
 * @returns {import('express').Application} App Express configurado
 */
function createApp(db) {
    const app = express();

    // --- Injeção de dependências ---
    const productRepository = new ProductRepository(db);
    const orderRepository = new OrderRepository(db);
    const logRepository = new LogRepository(db);

    const productService = new ProductService(productRepository);
    const orderService = new OrderService(orderRepository, productRepository);

    const productController = createProductController(productService);
    const orderController = createOrderController(orderService);
    const logController = createLogController(logRepository);

    // --- Middlewares globais ---
    app.use(cors());
    app.use(express.json());
    app.use(metricsMiddleware);

    // Logger automático — registra todas as requisições da API no banco de dados
    app.use(createLoggerMiddleware(logRepository, db));

    // --- Servir arquivos estáticos do front-end ---
    app.use(express.static(path.join(__dirname, '..', 'public')));

    // --- Rotas ---
    app.use('/produtos', createProductRoutes(productController));
    app.use('/pedidos', createOrderRoutes(orderController));
    app.use('/logs', createLogRoutes(logController));

    // --- Tratamento global de erros (deve ser o último middleware) ---
    app.use(errorHandler);

    return app;
}

module.exports = { createApp };
