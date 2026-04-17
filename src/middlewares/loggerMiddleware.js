/**
 * Middleware de Logger Automático Completo.
 * Intercepta todas as requisições da API e registra automaticamente
 * no banco de dados (tabela tblLogs) os detalhes completos de cada operação.
 *
 * Informações registradas:
 * - Método HTTP e URL
 * - Código de status e tempo de resposta
 * - Usuário que executou a ação (via header X-Usuario)
 * - Ação descritiva (tradução automática da rota)
 * - Recurso afetado (ID ou nome do recurso modificado)
 * - Corpo da requisição e resposta
 * - Query params, Content-Type, Referrer
 * - Tamanho da resposta, hostname
 * - IP e User-Agent do cliente
 */

/**
 * Mapeia rotas e métodos HTTP para descrições legíveis das ações.
 * @param {string} method - Método HTTP
 * @param {string} url - URL da requisição
 * @param {object} requestBody - Corpo da requisição
 * @param {object} responseBody - Corpo da resposta
 * @returns {{ acao: string, recursoAfetado: string }} Descrição e recurso
 */
function describeAction(method, url, requestBody, responseBody) {
    const cleanUrl = url.split('?')[0]; // Remove query params
    const parts = cleanUrl.split('/').filter(Boolean);

    let acao = `${method} ${cleanUrl}`;
    let recursoAfetado = '';

    // --- Produtos ---
    if (parts[0] === 'produtos') {
        if (method === 'GET' && parts.length === 1) {
            acao = 'Listar todos os produtos';
        } else if (method === 'GET' && parts.length === 2) {
            acao = `Consultar produto`;
            recursoAfetado = `Produto #${parts[1]}`;
        } else if (method === 'POST' && parts.length === 1) {
            acao = 'Criar novo produto';
            if (requestBody && requestBody.nome) {
                recursoAfetado = `Produto: "${requestBody.nome}" - R$ ${requestBody.preco}`;
            }
            if (responseBody && responseBody.id) {
                recursoAfetado = `Produto #${responseBody.id}: "${requestBody?.nome || ''}"`;
            }
        } else if (method === 'PUT' || method === 'PATCH') {
            acao = `Atualizar produto`;
            recursoAfetado = `Produto #${parts[1]}`;
            if (requestBody && requestBody.nome) {
                recursoAfetado += ` → "${requestBody.nome}"`;
            }
        } else if (method === 'DELETE') {
            acao = `Excluir produto`;
            recursoAfetado = `Produto #${parts[1]}`;
        }
    }

    // --- Pedidos ---
    else if (parts[0] === 'pedidos') {
        if (method === 'GET' && parts.length === 1) {
            acao = 'Listar todos os pedidos';
        } else if (method === 'GET' && parts.length === 2) {
            acao = `Consultar pedido`;
            recursoAfetado = `Pedido #${parts[1]}`;
        } else if (method === 'POST' && parts.length === 1) {
            acao = 'Criar novo pedido';
            if (responseBody && responseBody.id) {
                recursoAfetado = `Pedido #${responseBody.id}`;
            }
        } else if (method === 'POST' && parts.length === 3 && parts[2] === 'itens') {
            acao = `Adicionar item ao pedido`;
            recursoAfetado = `Pedido #${parts[1]}`;
            if (requestBody) {
                recursoAfetado += ` → Produto #${requestBody.produtoId} (x${requestBody.quantidade})`;
            }
        } else if (method === 'POST' && parts.length === 3 && parts[2] === 'finalizar') {
            acao = `Finalizar pedido`;
            recursoAfetado = `Pedido #${parts[1]}`;
            if (responseBody && responseBody.total) {
                recursoAfetado += ` — Total: R$ ${responseBody.total}`;
            }
        } else if (method === 'DELETE') {
            acao = `Excluir pedido`;
            recursoAfetado = `Pedido #${parts[1]}`;
        }
    }

    // --- Logs ---
    else if (parts[0] === 'logs') {
        if (method === 'GET' && parts.length === 1) {
            acao = 'Consultar logs da API';
        } else if (method === 'GET' && parts[1] === 'stats') {
            acao = 'Consultar estatísticas dos logs';
        } else if (method === 'DELETE' && parts[1] === 'limpar') {
            acao = 'Limpar logs antigos';
        }
    }

    return { acao, recursoAfetado };
}

/**
 * Cria o middleware de logging completo que persiste no banco de dados.
 * @param {import('../repositories/logRepository')} logRepository - Repositório de logs
 * @param {object} db - Wrapper do banco de dados (para salvar após cada log)
 * @returns {Function} Middleware Express
 */
function createLoggerMiddleware(logRepository, db) {
    return function loggerMiddleware(req, res, next) {
        // Ignora requisições de arquivos estáticos
        const ignoredPaths = [
            '/css/', '/js/', '/favicon', '.html', '.css', '.js',
            '.png', '.jpg', '.gif', '.svg', '.ico', '.woff', '.ttf',
        ];

        const shouldIgnore = ignoredPaths.some(p => req.originalUrl.includes(p))
            || req.originalUrl === '/';

        if (shouldIgnore) {
            return next();
        }

        const start = process.hrtime.bigint();

        // Captura o corpo da resposta interceptando res.json()
        const originalJson = res.json.bind(res);
        let responseBody = null;

        res.json = function (body) {
            responseBody = body;
            return originalJson(body);
        };

        // Quando a resposta terminar, registra o log completo
        res.on('finish', () => {
            try {
                const end = process.hrtime.bigint();
                const durationMs = Number(end - start) / 1_000_000;

                // ─── Dados do usuário ───
                // O frontend envia o nome do usuário via header X-Usuario
                const usuario = req.get('X-Usuario') || 'Anônimo';

                // ─── Ação e recurso ───
                const { acao, recursoAfetado } = describeAction(
                    req.method,
                    req.originalUrl,
                    req.body,
                    responseBody
                );

                // ─── Corpo da requisição (limitado a 4KB) ───
                let requestBody = null;
                if (req.body && Object.keys(req.body).length > 0) {
                    const bodyStr = JSON.stringify(req.body);
                    requestBody = bodyStr.length > 4096 ? bodyStr.substring(0, 4096) + '...' : bodyStr;
                }

                // ─── Corpo da resposta (limitado a 4KB) ───
                let responseStr = null;
                if (responseBody) {
                    const respStr = JSON.stringify(responseBody);
                    responseStr = respStr.length > 4096 ? respStr.substring(0, 4096) + '...' : respStr;
                }

                // ─── Query params ───
                let queryParams = null;
                if (req.query && Object.keys(req.query).length > 0) {
                    queryParams = JSON.stringify(req.query);
                }

                // ─── IP do cliente ───
                const ip = req.headers['x-forwarded-for']
                    || req.ip
                    || req.connection?.remoteAddress
                    || 'desconhecido';

                // ─── Tamanho da resposta ───
                const responseSize = res.getHeader('content-length')
                    ? parseInt(res.getHeader('content-length'), 10)
                    : (responseStr ? responseStr.length : 0);

                logRepository.create({
                    metodo: req.method,
                    url: req.originalUrl,
                    statusCode: res.statusCode,
                    tempoRespostaMs: parseFloat(durationMs.toFixed(2)),
                    ip: ip,
                    usuario: usuario,
                    acao: acao,
                    recursoAfetado: recursoAfetado,
                    requestBody: requestBody,
                    responseBody: responseStr,
                    queryParams: queryParams,
                    userAgent: req.get('User-Agent') || 'desconhecido',
                    contentType: req.get('Content-Type') || null,
                    referrer: req.get('Referer') || req.get('Referrer') || null,
                    responseSize: responseSize,
                    hostname: req.hostname || req.headers.host || 'desconhecido',
                });

                // Persiste no banco após inserir o log
                db.save();
            } catch (err) {
                // Falha silenciosa — o log não deve impedir o funcionamento da API
                console.error('⚠️ [LOGGER] Erro ao registrar log:', err.message);
            }
        });

        next();
    };
}

module.exports = { createLoggerMiddleware };
