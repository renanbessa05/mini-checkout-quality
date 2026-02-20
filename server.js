/**
 * Ponto de entrada da aplicação.
 * Inicializa o banco de dados e inicia o servidor Express.
 */
const { createApp } = require('./src/app');
const { createDatabase } = require('./src/models/database');

const PORT = process.env.PORT || 3000;

/**
 * Inicialização assíncrona do servidor.
 * createDatabase() é async pois sql.js precisa carregar o WASM.
 */
async function start() {
    const db = await createDatabase('./data/mini-checkout.db');
    const app = createApp(db);

    app.listen(PORT, () => {
        console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    });
}

start().catch((err) => {
    console.error('Falha ao iniciar o servidor:', err);
    process.exit(1);
});
