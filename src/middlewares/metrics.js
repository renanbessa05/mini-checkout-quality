/**
 * Middleware de Métricas.
 * Mede o tempo de resposta por rota e mantém contadores de erros.
 * Os dados são logados no console para monitoramento.
 */

// Contador global de erros por rota
const errorCounts = {};

// Histórico de tempos de resposta por rota (para cálculo de média)
const responseTimes = {};

/**
 * Middleware que registra o tempo de resposta de cada requisição.
 * Loga no console o método, rota, status e tempo em milissegundos.
 */
function metricsMiddleware(req, res, next) {
    const start = process.hrtime.bigint();

    // Intercepta o evento 'finish' da resposta para medir o tempo total
    res.on('finish', () => {
        const end = process.hrtime.bigint();
        const durationMs = Number(end - start) / 1_000_000;
        const route = `${req.method} ${req.originalUrl}`;

        // Armazena tempo de resposta
        if (!responseTimes[route]) {
            responseTimes[route] = [];
        }
        responseTimes[route].push(durationMs);

        // Incrementa contador de erros se status >= 400
        if (res.statusCode >= 400) {
            errorCounts[route] = (errorCounts[route] || 0) + 1;
        }

        // Log formatado para monitoramento
        const statusIcon = res.statusCode >= 400 ? '❌' : '✅';
        console.log(
            `${statusIcon} [METRICS] ${route} → ${res.statusCode} | ${durationMs.toFixed(2)}ms`
        );
    });

    next();
}

/**
 * Retorna as métricas coletadas (útil para testes e debug).
 * @returns {object} Objeto com errorCounts e responseTimes
 */
function getMetrics() {
    return { errorCounts, responseTimes };
}

/**
 * Reseta as métricas (útil para testes).
 */
function resetMetrics() {
    Object.keys(errorCounts).forEach((key) => delete errorCounts[key]);
    Object.keys(responseTimes).forEach((key) => delete responseTimes[key]);
}

module.exports = { metricsMiddleware, getMetrics, resetMetrics };
