// src/routes/auth.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getPool, sql } = require("../config/db");
const { JWT_SECRET } = require("../middleware/auth");

const router = express.Router();

// POST /auth/register  (por enquanto aberto; depois você pode restringir)
router.post("/register", async (req, res) => {
  try {
    const { nome, email, senha, tipo } = req.body;

    if (!nome || !email || !senha || !tipo) {
      return res.status(400).json({ erro: "nome, email, senha e tipo são obrigatórios" });
    }

    const pool = getPool();

    // verificar se já existe usuário com esse email
    const jaExiste = await pool
      .request()
      .input("email", sql.VarChar, email)
      .query("SELECT id FROM Usuarios WHERE email = @email");

    if (jaExiste.recordset.length > 0) {
      return res.status(400).json({ erro: "Já existe um usuário com esse e-mail" });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    await pool
      .request()
      .input("nome", sql.VarChar, nome)
      .input("email", sql.VarChar, email)
      .input("senha_hash", sql.VarChar, senhaHash)
      .input("tipo", sql.VarChar, tipo)
      .query(`
        INSERT INTO Usuarios (nome, email, senha_hash, tipo)
        VALUES (@nome, @email, @senha_hash, @tipo)
      `);

    return res.status(201).json({ mensagem: "Usuário criado com sucesso" });
  } catch (err) {
    console.error("Erro no /auth/register:", err);
    res.status(500).json({ erro: "Erro ao criar usuário" });
  }
});

// POST /auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ erro: "E-mail e senha são obrigatórios" });
    }

    const pool = getPool();

    const result = await pool
      .request()
      .input("email", sql.VarChar, email)
      .query("SELECT TOP 1 * FROM Usuarios WHERE email = @email AND ativo = 1");

    if (result.recordset.length === 0) {
      return res.status(401).json({ erro: "Usuário ou senha inválidos" });
    }

    const usuario = result.recordset[0];

    const senhaConfere = await bcrypt.compare(senha, usuario.senha_hash);

    if (!senhaConfere) {
      return res.status(401).json({ erro: "Usuário ou senha inválidos" });
    }

    // monta payload do token
    const payload = {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      tipo: usuario.tipo,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "8h" });

    return res.json({
      mensagem: "Login realizado com sucesso",
      token,
      usuario: payload,
    });
  } catch (err) {
    console.error("Erro no /auth/login:", err);
    res.status(500).json({ erro: "Erro ao fazer login" });
  }
});

module.exports = router;
