/**
 * Repositório de Logs.
 * Camada de acesso a dados para a tabela 'tblLogs'.
 * Gerencia inserção e consulta dos registros de log de API.
 */

class LogRepository {
    /**
     * @param {object} db - Wrapper do banco de dados
     */
    constructor(db) {
        this.db = db;
    }

    /**
     * Insere um novo registro de log completo no banco de dados.
     * @param {object} logData - Dados completos do log
     * @returns {object} Log criado com id
     */
    create(logData) {
        const result = this.db.run(
            `INSERT INTO tblLogs (
                metodo, url, status_code, tempo_resposta_ms, ip,
                usuario, acao, recurso_afetado,
                request_body, response_body, query_params,
                user_agent, content_type, referrer,
                response_size, hostname
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                logData.metodo,
                logData.url,
                logData.statusCode,
                logData.tempoRespostaMs,
                logData.ip,
                logData.usuario || 'Anônimo',
                logData.acao,
                logData.recursoAfetado,
                logData.requestBody,
                logData.responseBody,
                logData.queryParams,
                logData.userAgent,
                logData.contentType,
                logData.referrer,
                logData.responseSize || 0,
                logData.hostname,
            ]
        );
        return { id: result.lastInsertRowid, ...logData };
    }

    /**
     * Retorna todos os logs, ordenados do mais recente para o mais antigo.
     * @param {number} limit - Limite de resultados (padrão: 100)
     * @param {number} offset - Offset para paginação (padrão: 0)
     * @returns {Array<object>} Lista de logs
     */
    findAll(limit = 100, offset = 0) {
        return this.db.all(
            'SELECT * FROM tblLogs ORDER BY id DESC LIMIT ? OFFSET ?',
            [limit, offset]
        );
    }

    /**
     * Retorna a contagem total de logs.
     * @returns {number} Total de registros
     */
    count() {
        const result = this.db.get('SELECT COUNT(*) as total FROM tblLogs');
        return result ? result.total : 0;
    }

    /**
     * Busca logs filtrados por método HTTP.
     * @param {string} metodo - Método HTTP para filtrar
     * @param {number} limit - Limite de resultados
     * @param {number} offset - Offset para paginação
     * @returns {Array<object>} Lista de logs filtrados
     */
    findByMethod(metodo, limit = 100, offset = 0) {
        return this.db.all(
            'SELECT * FROM tblLogs WHERE metodo = ? ORDER BY id DESC LIMIT ? OFFSET ?',
            [metodo.toUpperCase(), limit, offset]
        );
    }

    /**
     * Busca logs filtrados por código de status.
     * @param {number} statusCode - Código de status HTTP
     * @param {number} limit - Limite de resultados
     * @param {number} offset - Offset para paginação
     * @returns {Array<object>} Lista de logs filtrados
     */
    findByStatus(statusCode, limit = 100, offset = 0) {
        return this.db.all(
            'SELECT * FROM tblLogs WHERE status_code = ? ORDER BY id DESC LIMIT ? OFFSET ?',
            [statusCode, limit, offset]
        );
    }

    /**
     * Busca logs filtrados por usuário.
     * @param {string} usuario - Nome do usuário para filtrar
     * @param {number} limit - Limite de resultados
     * @param {number} offset - Offset para paginação
     * @returns {Array<object>} Lista de logs filtrados
     */
    findByUser(usuario, limit = 100, offset = 0) {
        return this.db.all(
            'SELECT * FROM tblLogs WHERE usuario = ? ORDER BY id DESC LIMIT ? OFFSET ?',
            [usuario, limit, offset]
        );
    }

    /**
     * Retorna lista de usuários únicos nos logs.
     * @returns {Array<object>} Lista de usuários com contagem
     */
    getUsers() {
        return this.db.all(
            'SELECT usuario, COUNT(*) as total FROM tblLogs GROUP BY usuario ORDER BY total DESC'
        );
    }

    /**
     * Retorna estatísticas resumidas dos logs.
     * @returns {object} Estatísticas completas com total, erros, tempo médio, por usuário, etc.
     */
    getStats() {
        const total = this.count();
        const erros = this.db.get(
            'SELECT COUNT(*) as total FROM tblLogs WHERE status_code >= 400'
        );
        const tempoMedio = this.db.get(
            'SELECT AVG(tempo_resposta_ms) as media FROM tblLogs'
        );
        const tempoMax = this.db.get(
            'SELECT MAX(tempo_resposta_ms) as maximo FROM tblLogs'
        );
        const tempoMin = this.db.get(
            'SELECT MIN(tempo_resposta_ms) as minimo FROM tblLogs WHERE tempo_resposta_ms > 0'
        );
        const porMetodo = this.db.all(
            'SELECT metodo, COUNT(*) as total FROM tblLogs GROUP BY metodo ORDER BY total DESC'
        );
        const porStatus = this.db.all(
            'SELECT status_code, COUNT(*) as total FROM tblLogs GROUP BY status_code ORDER BY total DESC'
        );
        const porUsuario = this.db.all(
            'SELECT usuario, COUNT(*) as total FROM tblLogs GROUP BY usuario ORDER BY total DESC'
        );
        const acoesMaisFrequentes = this.db.all(
            'SELECT acao, COUNT(*) as total FROM tblLogs WHERE acao IS NOT NULL GROUP BY acao ORDER BY total DESC LIMIT 10'
        );
        const ultimaRequisicao = this.db.get(
            'SELECT criado_em FROM tblLogs ORDER BY id DESC LIMIT 1'
        );
        const tamanhoTotal = this.db.get(
            'SELECT SUM(response_size) as total FROM tblLogs'
        );

        return {
            totalRequisicoes: total,
            totalErros: erros ? erros.total : 0,
            tempoMedioMs: tempoMedio && tempoMedio.media ? parseFloat(tempoMedio.media.toFixed(2)) : 0,
            tempoMaximoMs: tempoMax ? tempoMax.maximo : 0,
            tempoMinimoMs: tempoMin ? tempoMin.minimo : 0,
            porMetodo,
            porStatus,
            porUsuario,
            acoesMaisFrequentes,
            ultimaRequisicao: ultimaRequisicao ? ultimaRequisicao.criado_em : null,
            tamanhoTotalRespostas: tamanhoTotal ? tamanhoTotal.total : 0,
        };
    }

    /**
     * Remove logs mais antigos que um determinado número de dias.
     * @param {number} dias - Número de dias para manter
     * @returns {void}
     */
    limparAntigos(dias = 30) {
        this.db.run(
            "DELETE FROM tblLogs WHERE criado_em < datetime('now', ? || ' days')",
            [`-${dias}`]
        );
    }
}

module.exports = LogRepository;
