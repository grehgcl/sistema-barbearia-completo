const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Middleware - nome certo e path certo
const autenticar = require('./src/middlewares/auth');

// Rotas públicas - SEM autenticar
app.use('/api/auth', require('./src/modules/auth/auth.routes'));

// Rotas protegidas - COM autenticar
app.use('/api/clientes', autenticar, require('./src/modules/clientes/clientes.routes'));
app.use('/api/servicos', autenticar, require('./src/modules/servicos/servicos.routes'));
app.use('/api/agendamentos', autenticar, require('./src/modules/agendamentos/agendamentos.routes'));
app.use('/api/metricas', autenticar, require('./src/modules/metricas/metricas.routes'));
app.use('/api/financeiro', autenticar, require('./src/modules/financeiro/financeiro.routes'));
app.use('/api/barbeiros', autenticar, require('./src/modules/barbeiros/barbeiros.routes'));
app.use('/api/config', autenticar, require('./src/modules/config/config.routes'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 http://localhost:${PORT}`);
});