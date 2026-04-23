// services/googleCalendarService.js
const { google } = require('googleapis');
const db = require('../config/db');
require('dotenv').config();

const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
);

const SCOPES = ['https://www.googleapis.com/auth/calendar'];

// Gerar URL de autorização
const gerarUrlAutorizacao = () => {
    return oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: SCOPES,
        prompt: 'consent',
    });
};

// Trocar código por token e salvar no banco
const salvarToken = async (code, usuarioId) => {
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    await db.query(
        'UPDATE usuarios SET google_refresh_token = ? WHERE id = ?',
        [tokens.refresh_token, usuarioId]
    );
    return tokens;
};

// Obter cliente autenticado para um usuário
const getClienteAutenticado = async (usuarioId) => {
    const [rows] = await db.query('SELECT google_refresh_token FROM usuarios WHERE id = ?', [usuarioId]);
    if (!rows[0]?.google_refresh_token) throw new Error('Usuário não conectou o Google Agenda.');

    oauth2Client.setCredentials({ refresh_token: rows[0].google_refresh_token });
    return google.calendar({ version: 'v3', auth: oauth2Client });
};

// Criar evento no Google Agenda
const criarEvento = async (usuarioId, agendamento) => {
    const calendar = await getClienteAutenticado(usuarioId);

    const evento = {
        summary: agendamento.titulo,
        description: agendamento.descricao || '',
        start: { dateTime: new Date(agendamento.data_inicio).toISOString(), timeZone: 'America/Sao_Paulo' },
        end:   { dateTime: new Date(agendamento.data_fim).toISOString(),   timeZone: 'America/Sao_Paulo' },
        reminders: {
            useDefault: false,
            overrides: [
                { method: 'email', minutes: 24 * 60 },
                { method: 'popup', minutes: 30 },
            ],
        },
    };

    const result = await calendar.events.insert({ calendarId: 'primary', resource: evento });
    return result.data.id;
};

// Atualizar evento no Google Agenda
const atualizarEvento = async (usuarioId, googleEventId, agendamento) => {
    const calendar = await getClienteAutenticado(usuarioId);
    await calendar.events.update({
        calendarId: 'primary',
        eventId: googleEventId,
        resource: {
            summary: agendamento.titulo,
            description: agendamento.descricao || '',
            start: { dateTime: new Date(agendamento.data_inicio).toISOString(), timeZone: 'America/Sao_Paulo' },
            end:   { dateTime: new Date(agendamento.data_fim).toISOString(),   timeZone: 'America/Sao_Paulo' },
        },
    });
};

// Excluir evento do Google Agenda
const excluirEvento = async (usuarioId, googleEventId) => {
    const calendar = await getClienteAutenticado(usuarioId);
    await calendar.events.delete({ calendarId: 'primary', eventId: googleEventId });
};

// Listar eventos do Google Agenda
const listarEventos = async (usuarioId, dataInicio, dataFim) => {
    const calendar = await getClienteAutenticado(usuarioId);
    const response = await calendar.events.list({
        calendarId: 'primary',
        timeMin: new Date(dataInicio).toISOString(),
        timeMax: new Date(dataFim).toISOString(),
        singleEvents: true,
        orderBy: 'startTime',
    });
    return response.data.items;
};

module.exports = { gerarUrlAutorizacao, salvarToken, criarEvento, atualizarEvento, excluirEvento, listarEventos };
