let usuarios = [
    { id: 1, nome: 'Admin', email: 'admin@barbearia.com', senha: '123', role: 'admin' }
];

let clientes = [
    { id: 1, nome: 'João Silva', telefone: '11999999999', email: 'joao@email.com', criado_em: '2026-05-01' }
];

let servicos = [
    { id: 1, nome: 'Corte Masculino', preco: 40, duracao: 30, ativo: true },
    { id: 2, nome: 'Barba', preco: 30, duracao: 20, ativo: true }
];

let barbeiros = [
    { id: 1, nome: 'Carlos Silva', email: 'carlos@barbearia.com', senha: '123', comissao: 50, ativo: true }
];

let agendamentos = [
    { id: 1, cliente_id: 1, servico_id: 1, barbeiro_id: 1, data: '2026-05-30T14:00:00', status: 'concluido', observacoes: '' }
];

let transacoes = [
    { id: 1, tipo: 'entrada', categoria: 'servico', descricao: 'Corte Masculino', valor: 40, data: '2026-05-30', agendamento_id: 1, criado_em: '2026-05-30T14:00:00.000Z' },
    { id: 2, tipo: 'saida', categoria: 'despesa', descricao: 'Aluguel', valor: 1500, data: '2026-05-01', criado_em: '2026-05-01T10:00:00.000Z' }
];

let bloqueios = [];

module.exports = {
    usuarios,
    clientes,
    servicos,
    agendamentos,
    transacoes,
    barbeiros,
    bloqueios
};

module.exports = {
    usuarios: [{ id: 1, nome: 'Admin', email: 'admin@barbearia.com', senha: 'admin123' }],
    clientes: [],
    servicos: [],
    agendamentos: [],
    transacoes: [],
    barbeiros: [],
    bloqueios: [] // <- adiciona essa linha
};