const express = require('express');
const router = express.Router();
const autenticar = require('../../middlewares/auth');
const controller = require('./financeiro.controller');

router.use(autenticar);

router.get('/', controller.listar);
router.get('/relatorio', controller.relatorio);
router.post('/', controller.criar);

module.exports = router;