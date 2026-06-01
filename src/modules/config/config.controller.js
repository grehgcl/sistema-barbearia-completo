let barbeiros = [{ id: 1, nome: 'Admin', email: 'admin@barbearia.com', senha: '123' }];
let bloqueios = [];

const listarBarbeiros = (req, res) => {
    res.json(barbeiros.map(b => ({ id: b.id, nome: b.nome, email: b.email })));
};

const criarBarbeiro = (req, res) => {
    const { nome, email, senha } = req.body;
    if (barbeiros.find(b => b.email === email)) {
        return res.status(400).json({ error: 'Email já existe' });
    }
    const novo = { id: barbeiros.length + 1, nome, email, senha };
    barbeiros.push(novo);
    res.status(201).json({ id: novo.id, nome: novo.nome, email: novo.email });
};

const atualizarBarbeiro = (req, res) => {
    const id = parseInt(req.params.id);
    const idx = barbeiros.findIndex(b => b.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Não encontrado' });

    barbeiros[idx] = { ...barbeiros[idx], ...req.body };
    if (req.body.senha) barbeiros[idx].senha = req.body.senha;

    res.json({ id: barbeiros[idx].id, nome: barbeiros[idx].nome, email: barbeiros[idx].email });
};

const listarBloqueios = (req, res) => res.json(bloqueios);

const criarBloqueio = (req, res) => {
    const novo = { id: bloqueios.length + 1, ...req.body };
    bloqueios.push(novo);
    res.status(201).json(novo);
};

const deletarBloqueio = (req, res) => {
    const id = parseInt(req.params.id);
    bloqueios = bloqueios.filter(b => b.id !== id);
    res.json({ ok: true });
};

module.exports = { listarBarbeiros, criarBarbeiro, atualizarBarbeiro, listarBloqueios, criarBloqueio, deletarBloqueio };