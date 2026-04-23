const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/espacosController');
const { autenticar } = require('../middlewares/authMiddleware');

router.use(autenticar);
router.get('/disponibilidade', ctrl.verificarDisponibilidade);
router.get('/', ctrl.listar);
router.get('/:id', ctrl.buscarPorId);
router.post('/', ctrl.criar);
router.put('/:id', ctrl.atualizar);
router.delete('/:id', ctrl.excluir);

module.exports = router;
