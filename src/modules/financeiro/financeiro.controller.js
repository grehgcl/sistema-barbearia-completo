const { transacoes, barbeiros, usuarios } = require('../../database/db.js');

const listar = (req, res) => {
    let resultado = transacoes;

    // Barbeiro só vê as próprias transações
    if (req.usuario.role === 'barbeiro') {
        resultado = resultado.filter(t => t.barbeiro_id === req.usuario.id);
    }

    res.json(resultado);
};

const relatorio = (req, res) => {
    let transacoesFiltradas = transacoes;

    // Barbeiro só vê relatório dele
    if (req.usuario.role === 'barbeiro') {
        transacoesFiltradas = transacoes.filter(t => t.barbeiro_id === req.usuario.id);
    }

    const entradas = transacoesFiltradas
        .filter(t => t.tipo === 'entrada')
        .reduce((sum, t) => sum + parseFloat(t.valor), 0);

    const saidas = transacoesFiltradas
        .filter(t => t.tipo === 'saida')
        .reduce((sum, t) => sum + parseFloat(t.valor), 0);

    // Junta barbeiros + admin pra calcular comissão
    const todosProfissionais = [
        ...barbeiros,
        ...usuarios.filter(u => u.role === 'admin').map(u => ({
            id: u.id,
            nome: u.nome,
            comissao: 100, // Admin fica com 100% do que ele mesmo faz
            ativo: true
        }))
    ];

    const comissoes = todosProfissionais
        .filter(b => b.ativo !== false)
        .map(b => {
            const servicosDoProfissional = transacoesFiltradas.filter(t =>
                t.categoria === 'servico' && t.barbeiro_id === b.id
            );
            const totalServicos = servicosDoProfissional.reduce((sum, t) => sum + parseFloat(t.valor), 0);
            const comissao = (totalServicos * (b.comissao || 0)) / 100;

            return {
                barbeiro_id: b.id,
                barbeiro_nome: b.nome,
                total_servicos: totalServicos,
                comissao_percentual: b.comissao || 0,
                comissao_valor: comissao
            };
        })
        .filter(c => c.total_servicos > 0); // Só mostra quem teve serviço

    res.json({
        entradas,
        saidas,
        saldo: entradas - saidas,
        comissoes
    });
};

const criar = (req, res) => {
    const { tipo, categoria, descricao, valor, data } = req.body;

    if (!tipo || !categoria || !valor || !data) {
        return res.status(400).json({ error: 'Tipo, categoria, valor e data são obrigatórios' });
    }

    const nova = {
        id: transacoes.length + 1,
        tipo,
        categoria,
        descricao: descricao || '',
        valor: parseFloat(valor),
        data,
        barbeiro_id: req.usuario.role === 'barbeiro' ? req.usuario.id : null
    };

    transacoes.push(nova);
    res.status(201).json(nova);
};

module.exports = { listar, relatorio, criar };