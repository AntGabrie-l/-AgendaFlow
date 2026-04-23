const db = require('../config/db');

const listar = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM espacos ORDER BY nome ASC');
        return res.json(rows);
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao listar espaços.' });
    }
};

const buscarPorId = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM espacos WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ erro: 'Espaço não encontrado.' });
        return res.json(rows[0]);
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao buscar espaço.' });
    }
};

const criar = async (req, res) => {
    const { nome, descricao, capacidade } = req.body;
    if (!nome) return res.status(400).json({ erro: 'Nome é obrigatório.' });
    try {
        const [result] = await db.query(
            'INSERT INTO espacos (nome, descricao, capacidade) VALUES (?, ?, ?)',
            [nome, descricao || null, capacidade || 1]
        );
        return res.status(201).json({ mensagem: 'Espaço criado!', id: result.insertId });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao criar espaço.' });
    }
};

const atualizar = async (req, res) => {
    const { nome, descricao, capacidade, ativo } = req.body;
    try {
        const [result] = await db.query(
            'UPDATE espacos SET nome=?, descricao=?, capacidade=?, ativo=? WHERE id=?',
            [nome, descricao || null, capacidade || 1, ativo !== undefined ? ativo : true, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ erro: 'Espaço não encontrado.' });
        return res.json({ mensagem: 'Espaço atualizado!' });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao atualizar espaço.' });
    }
};

const excluir = async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM espacos WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ erro: 'Espaço não encontrado.' });
        return res.json({ mensagem: 'Espaço excluído!' });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao excluir espaço.' });
    }
};

// Verificar disponibilidade de espaço
const verificarDisponibilidade = async (req, res) => {
    const { espaco_id, data_inicio, data_fim, excluir_id } = req.query;
    try {
        let query = `
            SELECT id FROM agendamentos
            WHERE espaco_id = ? AND status_id != 4
            AND ((data_inicio < ? AND data_fim > ?) OR (data_inicio < ? AND data_fim > ?))
        `;
        const params = [espaco_id, data_fim, data_inicio, data_fim, data_inicio];
        if (excluir_id) { query += ' AND id != ?'; params.push(excluir_id); }

        const [conflitos] = await db.query(query, params);
        return res.json({ disponivel: conflitos.length === 0 });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao verificar disponibilidade.' });
    }
};

module.exports = { listar, buscarPorId, criar, atualizar, excluir, verificarDisponibilidade };
