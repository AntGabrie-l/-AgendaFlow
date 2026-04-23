const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares globais
app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir frontend estático
app.use(express.static('../frontend'));

// Rotas da API
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/agendamentos', require('./routes/agendamentos'));
app.use('/api/clientes',     require('./routes/clientes'));
app.use('/api/espacos',      require('./routes/espacos'));
app.use('/api/google',       require('./routes/google'));

// Rota de saúde
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', versao: '1.0.0', sistema: 'AgendaFlow' });
});

// Job automático: enviar lembretes a cada hora
const { verificarEEnviarLembretes } = require('./services/emailService');
cron.schedule('0 * * * *', () => {
    console.log('⏰ Verificando lembretes...');
    verificarEEnviarLembretes();
});

app.listen(PORT, () => {
    console.log(`
  ╔═══════════════════════════════════╗
  ║   🗓️  AgendaFlow — Backend         ║
  ║   Rodando em: http://localhost:${PORT} ║
  ╚═══════════════════════════════════╝
    `);
});
