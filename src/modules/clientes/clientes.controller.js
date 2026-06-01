const { clientes } = require('../../database/db.js');

const listar = (req, res) => {
    res.json(clientes);
};

const criar = (req, res) => {
    const { nome, telefone, email } = req.body;
    if (!nome || !telefone) {
        return res.status(400).json({ error: 'Nome e telefone são obrigatórios' });
    }
    const novo = {
        id: clientes.length + 1,
        nome,
        telefone,
        email: email || '',
        criado_em: new Date().toISOString()
    };
    clientes.push(novo);
    res.status(201).json(novo);
};

const atualizar = (req, res) => {
    const { id } = req.params;
    const { nome, telefone, email } = req.body;
    const idx = clientes.findIndex(c => c.id == id);
    if (idx === -1) return res.status(404).json({ error: 'Cliente não encontrado' });

    clientes[idx] = { ...clientes[idx], nome, telefone, email };
    res.json(clientes[idx]);
};

module.exports = { listar, criar, atualizar };