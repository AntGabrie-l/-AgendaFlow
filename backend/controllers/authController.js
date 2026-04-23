const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
require('dotenv').config();

const registrar = async (req, res) => {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
        return res.status(400).json({ erro: 'Nome, email e senha são obrigatórios.' });
    }

    try {
        const [existe] = await db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
        if (existe.length > 0) {
            return res.status(409).json({ erro: 'Email já cadastrado.' });
        }

        const hash = await bcrypt.hash(senha, 10);
        const [result] = await db.query(
            'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
            [nome, email, hash]
        );

        // Criar configurações padrão para o usuário
        await db.query('INSERT INTO configuracoes_agenda (usuario_id) VALUES (?)', [result.insertId]);

        return res.status(201).json({ mensagem: 'Usuário criado com sucesso!', id: result.insertId });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao registrar usuário.', detalhe: err.message });
    }
};

const login = async (req, res) => {
    const { email, senha } = req.body;

    if (!email || !senha) {
        return res.status(400).json({ erro: 'Email e senha são obrigatórios.' });
    }

    try {
        const [rows] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        if (rows.length === 0) {
            return res.status(401).json({ erro: 'Email ou senha inválidos.' });
        }

        const usuario = rows[0];
        const senhaCorreta = await bcrypt.compare(senha, usuario.senha_hash);
        if (!senhaCorreta) {
            return res.status(401).json({ erro: 'Email ou senha inválidos.' });
        }

        const token = jwt.sign(
            { id: usuario.id, email: usuario.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        return res.json({
            token,
            usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email }
        });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao fazer login.', detalhe: err.message });
    }
};

const perfil = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT id, nome, email, criado_em FROM usuarios WHERE id = ?',
            [req.usuarioId]
        );
        if (rows.length === 0) return res.status(404).json({ erro: 'Usuário não encontrado.' });
        return res.json(rows[0]);
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao buscar perfil.' });
    }
};

module.exports = { registrar, login, perfil };
