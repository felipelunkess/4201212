const sql = require("mssql");

const dbConfig = {
  user: "sa",
  password: "123456", // mesma senha usada no SSMS!
  server: "localhost",
  database: "ProjetoUniversidadeWeb2",
  options: {
    encrypt: true,
    trustServerCertificate: true
  }
};

let pool = null;

async function connectDB() {
  try {
    if (!pool) {
      console.log("🔌 Conectando como SA...");
      pool = await sql.connect(dbConfig);
      console.log("✅ Conectado ao banco com SA!");
    }
    return pool;
  } catch (err) {
    console.error("❌ Erro ao conectar com SA:", err);
    throw err;
  }
}

function getPool() {
  if (!pool) {
    throw new Error("Pool não inicializado. Execute connectDB() antes.");
  }
  return pool;
}

module.exports = {
  connectDB,
  getPool,
  sql
};
