const googleService = require('../services/googleCalendarService');
const db = require('../config/db');

const iniciarOAuth = (req, res) => {
    const url = googleService.gerarUrlAutorizacao();
    return res.json({ url });
};

const callbackOAuth = async (req, res) => {
    const { code } = req.query;
    const usuarioId = req.usuarioId;

    try {
        await googleService.salvarToken(code, usuarioId);
        return res.redirect(`${process.env.FRONTEND_URL}/dashboard.html?google=conectado`);
    } catch (err) {
        return res.redirect(`${process.env.FRONTEND_URL}/dashboard.html?google=erro`);
    }
};

const sincronizarAgendamento = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.query(
            `SELECT a.*, c.nome AS cliente_nome FROM agendamentos a
             LEFT JOIN clientes c ON a.cliente_id = c.id
             WHERE a.id = ? AND a.usuario_id = ?`,
            [id, req.usuarioId]
        );
        if (rows.length === 0) return res.status(404).json({ erro: 'Agendamento não encontrado.' });

        const ag = rows[0];
        let googleEventId;

        if (ag.google_event_id) {
            await googleService.atualizarEvento(req.usuarioId, ag.google_event_id, ag);
            googleEventId = ag.google_event_id;
        } else {
            googleEventId = await googleService.criarEvento(req.usuarioId, ag);
            await db.query('UPDATE agendamentos SET google_event_id = ? WHERE id = ?', [googleEventId, id]);
        }

        return res.json({ mensagem: 'Sincronizado com Google Agenda!', google_event_id: googleEventId });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao sincronizar.', detalhe: err.message });
    }
};

const listarEventosGoogle = async (req, res) => {
    const { inicio, fim } = req.query;
    try {
        const eventos = await googleService.listarEventos(req.usuarioId, inicio, fim);
        return res.json(eventos);
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao listar eventos do Google.', detalhe: err.message });
    }
};

const verificarConexao = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT google_refresh_token FROM usuarios WHERE id = ?', [req.usuarioId]);
        return res.json({ conectado: !!rows[0]?.google_refresh_token });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao verificar conexão.' });
    }
};

module.exports = { iniciarOAuth, callbackOAuth, sincronizarAgendamento, listarEventosGoogle, verificarConexao };
