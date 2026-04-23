const db = require('../config/db');

const listar = async (req, res) => {
    const { inicio, fim, status_id, espaco_id } = req.query;
    try {
        let query = `
            SELECT a.*, 
                   c.nome AS cliente_nome, c.email AS cliente_email, c.telefone AS cliente_telefone,
                   e.nome AS espaco_nome,
                   s.nome AS status_nome, s.cor AS status_cor
            FROM agendamentos a
            LEFT JOIN clientes c ON a.cliente_id = c.id
            LEFT JOIN espacos e ON a.espaco_id = e.id
            LEFT JOIN status_agendamento s ON a.status_id = s.id
            WHERE a.usuario_id = ?
        `;
        const params = [req.usuarioId];

        if (inicio && fim) {
            query += ' AND a.data_inicio >= ? AND a.data_fim <= ?';
            params.push(inicio, fim);
        }
        if (status_id) { query += ' AND a.status_id = ?'; params.push(status_id); }
        if (espaco_id) { query += ' AND a.espaco_id = ?'; params.push(espaco_id); }

        query += ' ORDER BY a.data_inicio ASC';
        const [rows] = await db.query(query, params);
        return res.json(rows);
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao listar agendamentos.', detalhe: err.message });
    }
};

const buscarPorId = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT a.*, c.nome AS cliente_nome, c.email AS cliente_email,
                    e.nome AS espaco_nome, s.nome AS status_nome, s.cor AS status_cor
             FROM agendamentos a
             LEFT JOIN clientes c ON a.cliente_id = c.id
             LEFT JOIN espacos e ON a.espaco_id = e.id
             LEFT JOIN status_agendamento s ON a.status_id = s.id
             WHERE a.id = ? AND a.usuario_id = ?`,
            [req.params.id, req.usuarioId]
        );
        if (rows.length === 0) return res.status(404).json({ erro: 'Agendamento não encontrado.' });
        return res.json(rows[0]);
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao buscar agendamento.' });
    }
};

const criar = async (req, res) => {
    const { cliente_id, espaco_id, status_id, titulo, descricao, data_inicio, data_fim } = req.body;

    if (!titulo || !data_inicio || !data_fim) {
        return res.status(400).json({ erro: 'Título, data de início e fim são obrigatórios.' });
    }

    try {
        // Verificar conflito de espaço
        if (espaco_id) {
            const [conflito] = await db.query(
                `SELECT id FROM agendamentos 
                 WHERE espaco_id = ? AND usuario_id = ? AND status_id != 4
                 AND ((data_inicio < ? AND data_fim > ?) OR (data_inicio < ? AND data_fim > ?))`,
                [espaco_id, req.usuarioId, data_fim, data_inicio, data_fim, data_inicio]
            );
            if (conflito.length > 0) {
                return res.status(409).json({ erro: 'Conflito de horário neste espaço.' });
            }
        }

        const [result] = await db.query(
            `INSERT INTO agendamentos (cliente_id, espaco_id, usuario_id, status_id, titulo, descricao, data_inicio, data_fim)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [cliente_id || null, espaco_id || null, req.usuarioId, status_id || 1, titulo, descricao || null, data_inicio, data_fim]
        );

        return res.status(201).json({ mensagem: 'Agendamento criado!', id: result.insertId });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao criar agendamento.', detalhe: err.message });
    }
};

const atualizar = async (req, res) => {
    const { cliente_id, espaco_id, status_id, titulo, descricao, data_inicio, data_fim } = req.body;
    try {
        const [result] = await db.query(
            `UPDATE agendamentos SET cliente_id=?, espaco_id=?, status_id=?, titulo=?, descricao=?, data_inicio=?, data_fim=?
             WHERE id = ? AND usuario_id = ?`,
            [cliente_id || null, espaco_id || null, status_id || 1, titulo, descricao || null, data_inicio, data_fim, req.params.id, req.usuarioId]
        );
        if (result.affectedRows === 0) return res.status(404).json({ erro: 'Agendamento não encontrado.' });
        return res.json({ mensagem: 'Agendamento atualizado!' });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao atualizar agendamento.' });
    }
};

const excluir = async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM agendamentos WHERE id = ? AND usuario_id = ?',
            [req.params.id, req.usuarioId]
        );
        if (result.affectedRows === 0) return res.status(404).json({ erro: 'Agendamento não encontrado.' });
        return res.json({ mensagem: 'Agendamento excluído!' });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao excluir agendamento.' });
    }
};

const listarStatus = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM status_agendamento ORDER BY id');
        return res.json(rows);
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao listar status.' });
    }
};

module.exports = { listar, buscarPorId, criar, atualizar, excluir, listarStatus };
