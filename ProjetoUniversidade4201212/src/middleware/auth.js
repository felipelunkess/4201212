// src/middleware/auth.js
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "segredo_dev_123"; // em produção, use .env

// Middleware para verificar se o usuário está logado
function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];

  if (!authHeader) {
    return res.status(401).json({ erro: "Token não informado" });
  }

  const [type, token] = authHeader.split(" ");

  if (type !== "Bearer" || !token) {
    return res.status(401).json({ erro: "Formato de token inválido" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; // { id, nome, email, tipo }
    next();
  } catch (err) {
    return res.status(401).json({ erro: "Token inválido ou expirado" });
  }
}

// Middleware para checar papel (tipo de usuário)
function authorizeRoles(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.user || !rolesPermitidos.includes(req.user.tipo)) {
      return res.status(403).json({ erro: "Acesso negado" });
    }
    next();
  };
}

module.exports = {
  authMiddleware,
  authorizeRoles,
  JWT_SECRET,
};
