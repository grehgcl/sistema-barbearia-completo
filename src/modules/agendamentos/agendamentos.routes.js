const router = require('express').Router();
const autenticar = require('../../middlewares/auth');
const controller = require('./agendamentos.controller');

router.get('/', autenticar, controller.listar);
router.post('/', autenticar, controller.criar);
router.put('/:id', autenticar, controller.atualizarStatus);

module.exports = router;