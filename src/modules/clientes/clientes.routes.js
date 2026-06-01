const router = require('express').Router();
const autenticar = require('../../middlewares/auth');
const controller = require('./clientes.controller');

router.use(autenticar);
router.get('/', controller.listar);
router.post('/', controller.criar);
router.put('/:id', controller.atualizar);

module.exports = router;