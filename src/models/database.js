/**
 * Configuração e inicialização do banco de dados SQLite.
 * Utiliza sql.js (implementação pura em JavaScript, sem dependências nativas).
 *
 * A função createDatabase() retorna uma instância síncrona do banco
 * que pode ser usada tanto em produção (com persistência em arquivo)
 * quanto em testes (em memória).
 */
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

/**
 * Cria e inicializa uma instância do banco de dados SQLite.
 * @param {string|null} dbPath - Caminho do arquivo do banco, ou null para memória
 * @returns {Promise<object>} Wrapper do banco de dados com métodos utilitários
 */
async function createDatabase(dbPath = null) {
  const SQL = await initSqlJs();

  let db;

  // Carrega banco existente do arquivo, se disponível
  if (dbPath && fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Garante que o diretório do banco exista para persistência
  if (dbPath) {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  // Habilita foreign keys
  db.run('PRAGMA foreign_keys = ON');

  // Criação das tabelas
  db.run(`
    CREATE TABLE IF NOT EXISTS produtos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      preco REAL NOT NULL,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS pedidos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      status TEXT NOT NULL DEFAULT 'ABERTO',
      total REAL DEFAULT 0,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      finalizado_em DATETIME
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS pedido_itens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pedido_id INTEGER NOT NULL,
      produto_id INTEGER NOT NULL,
      quantidade INTEGER NOT NULL,
      preco_unitario REAL NOT NULL,
      FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
      FOREIGN KEY (produto_id) REFERENCES produtos(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tblLogs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      metodo TEXT NOT NULL,
      url TEXT NOT NULL,
      status_code INTEGER,
      tempo_resposta_ms REAL,
      ip TEXT,
      usuario TEXT DEFAULT 'Anônimo',
      acao TEXT,
      recurso_afetado TEXT,
      request_body TEXT,
      response_body TEXT,
      query_params TEXT,
      user_agent TEXT,
      content_type TEXT,
      referrer TEXT,
      response_size INTEGER DEFAULT 0,
      hostname TEXT,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  /**
   * Wrapper que fornece uma API simplificada sobre sql.js.
   * Métodos: prepare/run/get/all/exec/close/save
   */
  const wrapper = {
    /**
     * Executa uma instrução SQL com parâmetros (INSERT/UPDATE/DELETE).
     * Retorna o lastInsertRowid para INSERTs.
     */
    run(sql, params = []) {
      db.run(sql, params);
      // Retorna o último ID inserido
      const result = db.exec('SELECT last_insert_rowid() as id');
      return {
        lastInsertRowid: result.length > 0 ? result[0].values[0][0] : 0,
      };
    },

    /**
     * Executa uma query e retorna a primeira linha como objeto.
     */
    get(sql, params = []) {
      const stmt = db.prepare(sql);
      stmt.bind(params);
      if (stmt.step()) {
        const columns = stmt.getColumnNames();
        const values = stmt.get();
        stmt.free();
        const row = {};
        columns.forEach((col, i) => (row[col] = values[i]));
        return row;
      }
      stmt.free();
      return undefined;
    },

    /**
     * Executa uma query e retorna todas as linhas como array de objetos.
     */
    all(sql, params = []) {
      const stmt = db.prepare(sql);
      stmt.bind(params);
      const rows = [];
      while (stmt.step()) {
        const columns = stmt.getColumnNames();
        const values = stmt.get();
        const row = {};
        columns.forEach((col, i) => (row[col] = values[i]));
        rows.push(row);
      }
      stmt.free();
      return rows;
    },

    /**
     * Salva o banco de dados em arquivo (para persistência).
     */
    save() {
      if (dbPath) {
        const data = db.export();
        const buffer = Buffer.from(data);
        fs.writeFileSync(dbPath, buffer);
      }
    },

    /**
     * Fecha o banco de dados.
     */
    close() {
      // Salva antes de fechar, se persistente
      if (dbPath) {
        this.save();
      }
      db.close();
    },
  };

  return wrapper;
}

module.exports = { createDatabase };
