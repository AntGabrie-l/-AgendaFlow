const db = require('../config/db');

const listar = async (req, res) => {
    const { busca } = req.query;
    try {
        let query = 'SELECT * FROM clientes';
        const params = [];
        if (busca) {
            query += ' WHERE nome LIKE ? OR email LIKE ? OR telefone LIKE ?';
            params.push(`%${busca}%`, `%${busca}%`, `%${busca}%`);
        }
        query += ' ORDER BY nome ASC';
        const [rows] = await db.query(query, params);
        return res.json(rows);
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao listar clientes.' });
    }
};

const buscarPorId = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM clientes WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ erro: 'Cliente não encontrado.' });
        return res.json(rows[0]);
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao buscar cliente.' });
    }
};

const criar = async (req, res) => {
    const { nome, email, telefone, observacoes } = req.body;
    if (!nome) return res.status(400).json({ erro: 'Nome é obrigatório.' });
    try {
        const [result] = await db.query(
            'INSERT INTO clientes (nome, email, telefone, observacoes) VALUES (?, ?, ?, ?)',
            [nome, email || null, telefone || null, observacoes || null]
        );
        return res.status(201).json({ mensagem: 'Cliente criado!', id: result.insertId });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao criar cliente.' });
    }
};

const atualizar = async (req, res) => {
    const { nome, email, telefone, observacoes } = req.body;
    try {
        const [result] = await db.query(
            'UPDATE clientes SET nome=?, email=?, telefone=?, observacoes=? WHERE id=?',
            [nome, email || null, telefone || null, observacoes || null, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ erro: 'Cliente não encontrado.' });
        return res.json({ mensagem: 'Cliente atualizado!' });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao atualizar cliente.' });
    }
};

const excluir = async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM clientes WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ erro: 'Cliente não encontrado.' });
        return res.json({ mensagem: 'Cliente excluído!' });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao excluir cliente.' });
    }
};

module.exports = { listar, buscarPorId, criar, atualizar, excluir };
