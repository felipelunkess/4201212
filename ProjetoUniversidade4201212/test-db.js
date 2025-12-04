const sql = require('mssql');

const config = {
  user: 'sa',
  password: 'SaTeste123@',
  server: 'localhost',
  database: 'ProjetoUniversidadeWeb2',
  options: {
    encrypt: true,
    trustServerCertificate: true
  }
};

async function main() {
  try {
    console.log('Tentando conectar com:', {
      user: config.user,
      server: config.server,
      database: config.database,
    });

    const pool = await sql.connect(config);
    console.log('✅ Conectado com sucesso como SA!');
    const result = await pool.request().query('SELECT 1 AS ok');
    console.log('Resultado:', result.recordset);
    await sql.close();
  } catch (err) {
    console.error('❌ Erro ao conectar:', err);
  }
}

main();
