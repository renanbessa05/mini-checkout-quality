/**
 * Rotas de Logs.
 * Define os endpoints REST para consulta e gerenciamento dos logs da API.
 */
const { Router } = require('express');

/**
 * Cria o router de logs vinculado ao controller.
 * @param {object} logController - Controller de logs
 * @returns {Router} Router Express configurado
 */
function createLogRoutes(logController) {
    const router = Router();

    // GET /logs - Listar logs com paginação e filtros
    router.get('/', (req, res, next) => logController.findAll(req, res, next));

    // GET /logs/stats - Estatísticas completas dos logs
    router.get('/stats', (req, res, next) => logController.getStats(req, res, next));

    // GET /logs/usuarios - Lista de usuários únicos
    router.get('/usuarios', (req, res, next) => logController.getUsers(req, res, next));

    // DELETE /logs/limpar - Limpar logs antigos
    router.delete('/limpar', (req, res, next) => logController.limpar(req, res, next));

    return router;
}

module.exports = createLogRoutes;
