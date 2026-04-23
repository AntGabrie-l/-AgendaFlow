const nodemailer = require('nodemailer');
const db = require('../config/db');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const enviarLembrete = async (agendamento) => {
    if (!agendamento.cliente_email) return;

    const dataFormatada = new Date(agendamento.data_inicio).toLocaleString('pt-BR', {
        dateStyle: 'full', timeStyle: 'short', timeZone: 'America/Sao_Paulo'
    });

    const html = `
    <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
      <div style="background: #2563EB; padding: 24px; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 24px;">📅 AgendaFlow</h1>
        <p style="color: #bfdbfe; margin: 4px 0 0;">Lembrete de Agendamento</p>
      </div>
      <div style="padding: 32px;">
        <p style="font-size: 16px; color: #1f2937;">Olá, <strong>${agendamento.cliente_nome || 'Cliente'}</strong>!</p>
        <p style="color: #4b5563;">Você tem um agendamento marcado:</p>
        <div style="background: #f3f4f6; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #2563EB;">
          <p style="margin: 0; font-size: 18px; font-weight: bold; color: #1f2937;">${agendamento.titulo}</p>
          <p style="margin: 8px 0 0; color: #6b7280;">📆 ${dataFormatada}</p>
          ${agendamento.espaco_nome ? `<p style="margin: 4px 0 0; color: #6b7280;">📍 ${agendamento.espaco_nome}</p>` : ''}
          ${agendamento.descricao ? `<p style="margin: 4px 0 0; color: #6b7280;">📝 ${agendamento.descricao}</p>` : ''}
        </div>
        <p style="color: #6b7280; font-size: 14px;">Em caso de dúvidas ou necessidade de cancelamento, entre em contato.</p>
      </div>
      <div style="background: #f9fafb; padding: 16px; text-align: center; border-top: 1px solid #e5e7eb;">
        <p style="color: #9ca3af; font-size: 12px; margin: 0;">AgendaFlow — Sistema de Agendamento e Gestão</p>
      </div>
    </div>
    `;

    await transporter.sendMail({
        from: `"AgendaFlow" <${process.env.EMAIL_USER}>`,
        to: agendamento.cliente_email,
        subject: `Lembrete: ${agendamento.titulo} — ${dataFormatada}`,
        html,
    });
};

// Job automático: verificar e enviar lembretes
const verificarEEnviarLembretes = async () => {
    try {
        const agora = new Date();
        const em24h = new Date(agora.getTime() + 24 * 60 * 60 * 1000);

        const [agendamentos] = await db.query(
            `SELECT a.*, c.nome AS cliente_nome, c.email AS cliente_email, e.nome AS espaco_nome
             FROM agendamentos a
             LEFT JOIN clientes c ON a.cliente_id = c.id
             LEFT JOIN espacos e ON a.espaco_id = e.id
             WHERE a.status_id IN (1, 2) AND a.lembrete_enviado = FALSE
               AND a.data_inicio > ? AND a.data_inicio <= ?`,
            [agora, em24h]
        );

        for (const ag of agendamentos) {
            if (ag.cliente_email) {
                try {
                    await enviarLembrete(ag);
                    await db.query('UPDATE agendamentos SET lembrete_enviado = TRUE WHERE id = ?', [ag.id]);
                    console.log(`✅ Lembrete enviado para ${ag.cliente_email} — ${ag.titulo}`);
                } catch (emailErr) {
                    console.error(`❌ Erro ao enviar lembrete para ${ag.cliente_email}:`, emailErr.message);
                }
            }
        }
    } catch (err) {
        console.error('Erro no job de lembretes:', err.message);
    }
};

module.exports = { enviarLembrete, verificarEEnviarLembretes };
