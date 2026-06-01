const db = require('../../database/db');

const listar = (req, res) => {
    // Barbeiro só vê ele mesmo, admin vê todos
    if (req.usuario.role === 'barbeiro') {
        const barbeiro = db.barbeiros.find(b => b.id === req.usuario.id);
        return res.json(barbeiro ? [barbeiro] : []);
    }
    res.json(db.barbeiros);
};

const criar = (req, res) => {
    const { nome, email, senha, comissao } = req.body;

    if (!nome || !email || !senha) {
        return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    }

    const existe = db.barbeiros.find(b => b.email === email);
    if (existe) return res.status(400).json({ error: 'Email já cadastrado' });

    const novo = {
        id: db.barbeiros.length + 1,
        nome,
        email,
        senha, // sem hash por enquanto
        comissao: parseFloat(comissao) || 50,
        ativo: req.body.ativo !== false,
        role: 'barbeiro'
    };

    db.barbeiros.push(novo);
    res.status(201).json(novo);
};

const atualizar = (req, res) => {
    const id = parseInt(req.params.id);

    // Barbeiro só pode editar ele mesmo
    if (req.usuario.role === 'barbeiro' && req.usuario.id !== id) {
        return res.status(403).json({ message: 'Sem permissão' });
    }

    const index = db.barbeiros.findIndex(b => b.id === id);
    if (index === -1) return res.status(404).json({ message: 'Barbeiro não encontrado' });

    const { senha, ...dados } = req.body;

    db.barbeiros[index] = {
        ...db.barbeiros[index],
        ...dados,
        ...(senha && { senha }) // só atualiza senha se enviar
    };

    res.json(db.barbeiros[index]);
};

module.exports = { listar, criar, atualizar };