/**
 * Controller de Logs.
 * Recebe requisições HTTP para consulta e gerenciamento dos logs da API.
 * Não contém regras de negócio — apenas orquestra a comunicação.
 */

/**
 * Cria as funções do controller de logs.
 * @param {import('../repositories/logRepository')} logRepository
 * @returns {object} Objeto com as funções do controller
 */
function createLogController(logRepository) {
    return {
        /**
         * GET /logs
         * Retorna todos os logs com paginação e filtros.
         * Query params: limit, offset, metodo, status, usuario
         */
        async findAll(req, res, next) {
            try {
                const limit = parseInt(req.query.limit, 10) || 100;
                const offset = parseInt(req.query.offset, 10) || 0;
                const { metodo, status, usuario } = req.query;

                let logs;

                if (usuario) {
                    logs = logRepository.findByUser(usuario, limit, offset);
                } else if (metodo) {
                    logs = logRepository.findByMethod(metodo, limit, offset);
                } else if (status) {
                    logs = logRepository.findByStatus(parseInt(status, 10), limit, offset);
                } else {
                    logs = logRepository.findAll(limit, offset);
                }

                const total = logRepository.count();

                res.json({
                    total,
                    limit,
                    offset,
                    dados: logs,
                });
            } catch (error) {
                next(error);
            }
        },

        /**
         * GET /logs/stats
         * Retorna estatísticas completas dos logs.
         */
        async getStats(req, res, next) {
            try {
                const stats = logRepository.getStats();
                res.json(stats);
            } catch (error) {
                next(error);
            }
        },

        /**
         * GET /logs/usuarios
         * Retorna a lista de usuários únicos que fizeram requisições.
         */
        async getUsers(req, res, next) {
            try {
                const users = logRepository.getUsers();
                res.json(users);
            } catch (error) {
                next(error);
            }
        },

        /**
         * DELETE /logs/limpar
         * Remove logs antigos (padrão: mais de 30 dias).
         * Query params: dias (padrão 30)
         */
        async limpar(req, res, next) {
            try {
                const dias = parseInt(req.query.dias, 10) || 30;
                logRepository.limparAntigos(dias);
                res.json({ message: `Logs com mais de ${dias} dias foram removidos.` });
            } catch (error) {
                next(error);
            }
        },
    };
}

module.exports = createLogController;
