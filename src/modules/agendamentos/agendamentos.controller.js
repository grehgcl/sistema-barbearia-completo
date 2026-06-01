const { agendamentos, clientes, servicos, transacoes, bloqueios, barbeiros, usuarios } = require('../../database/db.js');

const listar = (req, res) => {
    const { data, status } = req.query;
    let resultado = agendamentos;

    if (data) resultado = resultado.filter(a => a.data.startsWith(data));
    if (status) resultado = resultado.filter(a => a.status === status);

    resultado = resultado.map(a => {
        let nomeBarbeiro = 'Dono';
        if (a.barbeiro_id) {
            nomeBarbeiro = barbeiros.find(b => b.id === a.barbeiro_id)?.nome || 'Barbeiro removido';
        }

        return {
            ...a,
            cliente_nome: clientes.find(c => c.id === a.cliente_id)?.nome || 'Cliente removido',
            servico_nome: servicos.find(s => s.id === a.servico_id)?.nome || 'Serviço removido',
            barbeiro_nome: nomeBarbeiro
        };
    });

    res.json(resultado);
};

const criar = (req, res) => {
    const { cliente_id, servico_id, barbeiro_id, data, observacoes, dono_atende } = req.body;

    if (!cliente_id || !servico_id || !data) {
        return res.status(400).json({ error: 'Cliente, serviço e data são obrigatórios' });
    }

    let barbeiroIdFinal = null;
    let ehDonoAtendendo = false;

    if (req.usuario.role === 'barbeiro') {
        barbeiroIdFinal = req.usuario.id;
    } else {
        // Admin: se marcou checkbox, barbeiro_id = null
        if (dono_atende === true || dono_atende === 'true') {
            barbeiroIdFinal = null;
            ehDonoAtendendo = true;
        } else {
            if (!barbeiro_id) {
                return res.status(400).json({ error: 'Selecione um barbeiro ou marque "Sou eu atendendo"' });
            }
            barbeiroIdFinal = parseInt(barbeiro_id);
        }
    }

    // Valida barbeiro SÓ se não for dono
    if (!ehDonoAtendendo && barbeiroIdFinal) {
        const barbeiroExiste = barbeiros.find(b => b.id === barbeiroIdFinal);
        if (!barbeiroExiste) return res.status(404).json({ error: 'Barbeiro não encontrado' });
    }

    // VALIDAÇÃO DE CADEIRAS DISPONÍVEIS
    const dataAgendamento = data.slice(0, 10);
    const horaAgendamento = data.slice(11, 16);

    const barbeirosAtivos = barbeiros.filter(b => b.ativo).length;
    const donoAtendeConfig = usuarios.find(u => u.role === 'admin')?.dono_atende !== false;
    const totalCadeiras = barbeirosAtivos + (donoAtendeConfig ? 1 : 0);

    const agendamentosNoHorario = agendamentos.filter(a => {
        const mesmaData = a.data.slice(0, 10) === dataAgendamento;
        const mesmaHora = a.data.slice(11, 16) === horaAgendamento;
        const naoCancelado = a.status !== 'cancelado';
        return mesmaData && mesmaHora && naoCancelado;
    }).length;

    if (agendamentosNoHorario >= totalCadeiras) {
        return res.status(400).json({
            error: `Horário lotado. Máximo ${totalCadeiras} atendimento${totalCadeiras > 1 ? 's' : ''} simultâneo${totalCadeiras > 1 ? 's' : ''}`
        });
    }

    const horarioBloqueado = bloqueios.find(b => {
        return b.data === dataAgendamento && horaAgendamento >= b.hora_inicio && horaAgendamento <= b.hora_fim;
    });

    if (horarioBloqueado) {
        return res.status(400).json({ error: `Horário bloqueado: ${horarioBloqueado.motivo}` });
    }

    const clienteExiste = clientes.find(c => c.id == cliente_id);
    if (!clienteExiste) return res.status(404).json({ error: 'Cliente não encontrado' });

    const servicoExiste = servicos.find(s => s.id == servico_id);
    if (!servicoExiste) return res.status(404).json({ error: 'Serviço não encontrado' });

    const novo = {
        id: agendamentos.length + 1,
        cliente_id: parseInt(cliente_id),
        servico_id: parseInt(servico_id),
        barbeiro_id: barbeiroIdFinal, // null se for dono
        data,
        status: 'agendado',
        observacoes: observacoes || '',
        criado_em: new Date().toISOString(),
        dono_atendeu: ehDonoAtendendo
    };

    agendamentos.push(novo);
    res.status(201).json(novo);
};

const atualizarStatus = (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const statusValidos = ['agendado', 'confirmado', 'concluido', 'cancelado'];
    if (!statusValidos.includes(status)) {
        return res.status(400).json({ error: 'Status inválido. Use: agendado, confirmado, concluido ou cancelado' });
    }

    const idx = agendamentos.findIndex(a => a.id == id);
    if (idx === -1) return res.status(404).json({ error: 'Agendamento não encontrado' });

    const agendamento = agendamentos[idx];

    // Barbeiro só pode alterar status dos próprios agendamentos
    if (req.usuario.role === 'barbeiro' && agendamento.barbeiro_id !== req.usuario.id) {
        return res.status(403).json({ message: 'Sem permissão' });
    }

    const statusAnterior = agendamento.status;
    agendamento.status = status;

    if (status === 'concluido' && statusAnterior !== 'concluido') {
        const servico = servicos.find(s => s.id === agendamento.servico_id);
        const cliente = clientes.find(c => c.id === agendamento.cliente_id);

        const jaExiste = transacoes.find(t =>
            t.agendamento_id === agendamento.id && t.tipo === 'entrada'
        );

        if (servico && cliente && !jaExiste) {
            const ehDono = agendamento.dono_atendeu || !agendamento.barbeiro_id;

            transacoes.push({
                id: transacoes.length + 1,
                tipo: 'entrada',
                categoria: 'servico',
                descricao: `${servico.nome} - ${cliente.nome}${ehDono ? ' - Dono' : ''}`,
                valor: servico.preco,
                data: agendamento.data.split('T')[0],
                agendamento_id: agendamento.id,
                barbeiro_id: agendamento.barbeiro_id, // null se for dono
                eh_dono: ehDono
            });
        }
    }

    if (status === 'cancelado' && statusAnterior === 'concluido') {
        const idxTransacao = transacoes.findIndex(t =>
            t.agendamento_id === agendamento.id && t.tipo === 'entrada'
        );
        if (idxTransacao !== -1) {
            transacoes.splice(idxTransacao, 1);
        }
    }

    res.json(agendamento);
};

module.exports = { listar, criar, atualizarStatus };