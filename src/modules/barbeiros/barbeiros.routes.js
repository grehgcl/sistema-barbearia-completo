const express = require('express');
const router = express.Router();
const autenticar = require('../../middlewares/auth');
const { verificarRole } = require('../../middlewares/auth');
const controller = require('./barbeiros.controller');

router.use(autenticar);

router.get('/', controller.listar);
router.post('/', verificarRole('admin'), controller.criar);
router.put('/:id', controller.atualizar);

module.exports = router;