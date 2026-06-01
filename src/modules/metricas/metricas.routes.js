const router = require('express').Router();
const autenticar = require('../../middlewares/auth');
const controller = require('./metricas.controller');

router.get('/dashboard', autenticar, controller.dashboard);

module.exports = router;