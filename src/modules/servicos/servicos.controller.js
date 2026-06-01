const { servicos } = require('../../database/db.js');

const listar = (req, res) => {
    res.json(servicos);
};

const criar = (req, res) => {
    const { nome, preco, duracao } = req.body;
    if (!nome || !preco || !duracao) {
        return res.status(400).json({ error: 'Nome, preço e duração são obrigatórios' });
    }
    const novo = {
        id: servicos.length + 1,
        nome,
        preco: parseFloat(preco),
        duracao: parseInt(duracao),
        ativo: true
    };
    servicos.push(novo);
    res.status(201).json(novo);
};

const atualizar = (req, res) => {
    const { id } = req.params;
    const { nome, preco, duracao } = req.body;
    const idx = servicos.findIndex(s => s.id == id);
    if (idx === -1) return res.status(404).json({ error: 'Serviço não encontrado' });

    servicos[idx] = {
        ...servicos[idx],
        nome,
        preco: parseFloat(preco),
        duracao: parseInt(duracao)
    };
    res.json(servicos[idx]);
};

module.exports = { listar, criar, atualizar };