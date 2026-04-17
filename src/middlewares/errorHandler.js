/**
 * Middleware de Tratamento Global de Erros.
 * Captura erros lançados pelos controllers/services e retorna
 * uma resposta JSON padronizada com status HTTP adequado.
 */

/**
 * Handler global de erros Express.
 * Formato de resposta: { error: true, message: "Descrição clara" }
 *
 * @param {Error} err - Erro capturado
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function errorHandler(err, req, res, next) {
    // Determina o status HTTP: usa statusCode do erro ou 500 como padrão
    const statusCode = err.statusCode || 500;

    // Log do erro para debugging (apenas erros internos)
    if (statusCode === 500) {
        console.error(`🔴 [ERROR] ${req.method} ${req.originalUrl}:`, err.message);
        console.error(err.stack);
    }

    // Resposta padronizada
    res.status(statusCode).json({
        error: true,
        message: err.message || 'Erro interno do servidor',
    });
}

module.exports = errorHandler;
