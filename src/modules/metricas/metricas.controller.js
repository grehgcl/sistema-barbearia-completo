const { agendamentos, clientes, transacoes, servicos } = require('../../database/db.js');

const dashboard = (req, res) => {
    const hoje = new Date().toISOString().split('T')[0];
    const mesAtual = new Date().toISOString().slice(0, 7);

    const agendamentosHoje = agendamentos.filter(a => a.data.startsWith(hoje));
    const totalClientes = clientes.length;

    const entradas = transacoes
        .filter(t => t.tipo === 'entrada' && t.data.startsWith(mesAtual))
        .reduce((sum, t) => sum + t.valor, 0);

    const saidas = transacoes
        .filter(t => t.tipo === 'saida' && t.data.startsWith(mesAtual))
        .reduce((sum, t) => sum + t.valor, 0);

    const servicoCount = {};
    agendamentos.forEach(a => {
        servicoCount[a.servico_id] = (servicoCount[a.servico_id] || 0) + 1;
    });

    let servicoMaisUsado = 'Nenhum';
    if (Object.keys(servicoCount).length > 0) {
        const idMaisUsado = Object.keys(servicoCount).reduce((a, b) =>
            servicoCount[a] > servicoCount[b] ? a : b
        );
        servicoMaisUsado = servicos.find(s => s.id == idMaisUsado)?.nome || 'Nenhum';
    }

    // Não usa success(res, {...}) se você não tem esse utils
    res.json({
        agendamentosHoje: agendamentosHoje.length,
        totalClientes,
        faturamento: entradas,
        despesas: saidas,
        saldo: entradas - saidas,
        servicoMaisUsado,
        proximosAgendamentos: agendamentosHoje.slice(0, 5).map(a => ({
            ...a,
            cliente: clientes.find(c => c.id === a.cliente_id),
            servico: servicos.find(s => s.id === a.servico_id)
        }))
    });
};

module.exports = { dashboard };