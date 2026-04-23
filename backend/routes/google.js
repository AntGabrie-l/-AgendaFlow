const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/googleCalendarController');
const { autenticar } = require('../middlewares/authMiddleware');

router.get('/auth', autenticar, ctrl.iniciarOAuth);
router.get('/callback', autenticar, ctrl.callbackOAuth);
router.get('/status', autenticar, ctrl.verificarConexao);
router.post('/sincronizar/:id', autenticar, ctrl.sincronizarAgendamento);
router.get('/eventos', autenticar, ctrl.listarEventosGoogle);

module.exports = router;
