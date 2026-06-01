import { api } from './api.js';

const app = document.getElementById('app');
const token = localStorage.getItem('token');

// Aplica tema ao carregar
document.addEventListener('DOMContentLoaded', () => {
    const config = JSON.parse(localStorage.getItem('config') || '{}');
    if (config.tema) {
        document.documentElement.setAttribute('data-theme', config.tema);
    }
});

if (!token) {
    renderLogin();
} else {
    renderApp();
}

function renderLogin() {
    app.innerHTML = `
        <div class="login">
            <div class="login-card">
                <h1 style="text-align:center;margin-bottom:24px">
                    <i class="fa-solid fa-scissors" style="color:var(--accent)"></i><br>
                    Barbearia Pro
                </h1>
                <input type="email" id="email" placeholder="Email" value="admin@barbearia.com">
                <input type="password" id="senha" placeholder="Senha" value="123">
                <button class="btn" onclick="login()">Entrar</button>
                <p id="msg" style="color:#ff6b6b;margin-top:12px"></p>
            </div>
        </div>
    `;
}

window.login = async () => {
    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;
    try {
        const data = await api('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, senha })
        });
        localStorage.setItem('token', data.token);
        localStorage.setItem('usuario', JSON.stringify(data.usuario));
        renderApp();
    } catch (err) {
        document.getElementById('msg').textContent = err.message;
    }
};

window.logout = () => {
    localStorage.clear();
    location.reload();
};

window.navigate = (page) => {
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    document.querySelector(`[data-page="${page}"]`).classList.add('active');

    if (window.innerWidth <= 768) {
        toggleSidebar();
    }

    if (page === 'dashboard') renderDashboard();
    if (page === 'clientes') renderClientes();
    if (page === 'servicos') renderServicos();
    if (page === 'agendamentos') renderAgendamentos();
    if (page === 'financeiro') renderFinanceiro();
    if (page === 'configuracoes') renderConfiguracoes();
};

function renderApp() {
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    app.innerHTML = `
        <div class="app">
            <button class="hamburger" onclick="toggleSidebar()">
                <i class="fa-solid fa-bars"></i>
            </button>
            <div class="sidebar-overlay" onclick="toggleSidebar()"></div>
            <aside class="sidebar" id="sidebar">
                <div class="sidebar-header">
                    <i class="fa-solid fa-scissors"></i>
                    <span>Barbearia Pro</span>
                    <button class="close-sidebar" onclick="toggleSidebar()">
                        <i class="fa-solid fa-times"></i>
                    </button>
                </div>
                <nav>
                    <div class="nav-item active" data-page="dashboard" onclick="navigate('dashboard')">
                        <i class="fa-solid fa-chart-line"></i> Dashboard
                    </div>
                    <div class="nav-item" data-page="agendamentos" onclick="navigate('agendamentos')">
                        <i class="fa-solid fa-calendar"></i> Agendamentos
                    </div>
                    <div class="nav-item" data-page="clientes" onclick="navigate('clientes')">
                        <i class="fa-solid fa-users"></i> Clientes
                    </div>
                    <div class="nav-item" data-page="servicos" onclick="navigate('servicos')">
                        <i class="fa-solid fa-scissors"></i> Serviços
                    </div>
                    <div class="nav-item" data-page="financeiro" onclick="navigate('financeiro')">
                        <i class="fa-solid fa-wallet"></i> Financeiro
                    </div>
                    <div class="nav-item" data-page="configuracoes" onclick="navigate('configuracoes')">
                        <i class="fa-solid fa-gear"></i> Configurações
                    </div>
                </nav>
                <div style="margin-top:auto;padding-top:24px;border-top:1px solid var(--border)">
                    <div style="color:var(--text-secondary);font-size:0.9rem">${usuario.nome} - ${usuario.role}</div>
                    <button class="btn btn-secondary" style="margin-top:12px" onclick="logout()">Sair</button>
                </div>
            </aside>
            <main class="main" id="content"></main>
        </div>
        <div id="modal-root"></div>
    `;
    renderDashboard();
}

window.toggleSidebar = () => {
    document.getElementById('sidebar').classList.toggle('open');
    document.querySelector('.sidebar-overlay').classList.toggle('active');
};

async function renderDashboard() {
    const content = document.getElementById('content');

    try {
        const [metricas, agendamentos, bloqueios] = await Promise.all([
            api('/metricas/dashboard'),
            api('/agendamentos'),
            api('/config/bloqueios')
        ]);

        content.innerHTML = `
            <header style="margin-bottom:32px">
                <h1>Dashboard</h1>
                <p style="color:var(--text-secondary)">Visão geral do seu negócio</p>
            </header>

            <div class="grid grid-cols-4">
                <div class="card">
                    <div style="color:var(--accent);font-size:1.5rem"><i class="fa-solid fa-calendar-check"></i></div>
                    <div class="stat-valor">${metricas.agendamentosHoje}</div>
                    <div style="color:var(--text-secondary)">Agendamentos Hoje</div>
                </div>

                <div class="card">
                    <div style="color:var(--accent);font-size:1.5rem"><i class="fa-solid fa-users"></i></div>
                    <div class="stat-valor">${metricas.totalClientes}</div>
                    <div style="color:var(--text-secondary)">Total Clientes</div>
                </div>

                <div class="card">
                    <div style="color:var(--success);font-size:1.5rem"><i class="fa-solid fa-dollar-sign"></i></div>
                    <div class="stat-valor">R$ ${metricas.faturamento}</div>
                    <div style="color:var(--text-secondary)">Faturamento Mês</div>
                </div>

                <div class="card">
                    <div style="color:${metricas.saldo >= 0 ? 'var(--success)' : '#ff6b6b'};font-size:1.5rem"><i class="fa-solid fa-scale-balanced"></i></div>
                    <div class="stat-valor">R$ ${metricas.saldo}</div>
                    <div style="color:var(--text-secondary)">Saldo Atual</div>
                </div>
            </div>

            <div class="card" style="margin-top:24px">
                <h3 style="margin-bottom:16px">Calendário de Agendamentos</h3>
                <div id="calendar"></div>
            </div>
        `;

        const eventosAgendamento = agendamentos.map(a => ({
            id: `ag_${a.id}`,
            title: `${a.cliente_nome} - ${a.servico_nome}`,
            start: a.data,
            backgroundColor: a.status === 'concluido' ? '#4ade80' :
                a.status === 'cancelado' ? '#ff6b6b' :
                    a.status === 'confirmado' ? '#d4af37' : '#888',
            borderColor: a.status === 'concluido' ? '#4ade80' :
                a.status === 'cancelado' ? '#ff6b6b' :
                    a.status === 'confirmado' ? '#d4af37' : '#888',
            extendedProps: { ...a }
        }));

        const eventosBloqueio = bloqueios.map(b => ({
            id: `bloq_${b.id}`,
            title: '🚫 ' + (b.motivo || 'Bloqueado'),
            start: b.data,
            allDay: true,
            display: 'background',
            backgroundColor: '#ff6b6b',
            className: 'fc-bloqueado'
        }));

        const calendarEl = document.getElementById('calendar');
        const calendar = new FullCalendar.Calendar(calendarEl, {
            initialView: 'dayGridMonth',
            locale: 'pt-br',
            height: 'auto',
            slotDuration: '00:30:00',
            slotMinTime: '07:00:00',
            slotMaxTime: '22:00:00',
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
            },
            buttonText: {
                today: 'Hoje',
                month: 'Mês',
                week: 'Semana',
                day: 'Dia'
            },
            events: [...eventosAgendamento, ...eventosBloqueio],
            dateClick: function (info) {
                const isBlocked = bloqueios.some(b => b.data === info.dateStr);
                if (isBlocked) {
                    alert('Este dia está bloqueado');
                    return;
                }
                navigate('agendamentos');
                setTimeout(() => abrirModalAgendamento(info.dateStr), 100);
            },
            eventClick: function (info) {
                if (info.event.id.startsWith('bloq_')) return;
                navigate('agendamentos');
                setTimeout(() => editarAgendamento(info.event.extendedProps.id), 100);
            },
            eventDidMount: function (info) {
                if (info.event.id.startsWith('bloq_')) {
                    info.el.style.background = 'repeating-linear-gradient(45deg, #ff6b6b, #ff6b6b 10px, #cc5555 10px, #cc5555 20px)';
                    info.el.style.opacity = '0.7';
                }
            }
        });

        calendar.render();

    } catch (err) {
        content.innerHTML = `
            <header style="margin-bottom:32px">
                <h1>Dashboard</h1>
            </header>
            <div class="card" style="background:#ff6b6b20;border:1px solid #ff6b6b">
                <p style="color:#ff6b6b">Erro: ${err.message}</p>
            </div>
        `;
        console.error(err);
    }
}

async function renderClientes() {
    const content = document.getElementById('content');
    const clientes = await api('/clientes');

    content.innerHTML = `
        <header style="display:flex;justify-content:space-between;align-items:center;margin-bottom:32px">
            <div>
                <h1>Clientes</h1>
                <p style="color:var(--text-secondary)">${clientes.length} cadastrados</p>
            </div>
            <button class="btn" style="width:auto;padding:12px 24px" onclick="abrirModalCliente()">
                <i class="fa-solid fa-plus"></i> Novo Cliente
            </button>
        </header>
        <div class="card">
            <table style="width:100%;border-collapse:collapse">
                <thead>
                    <tr style="border-bottom:1px solid var(--border);text-align:left">
                        <th style="padding:12px">Nome</th>
                        <th style="padding:12px">Telefone</th>
                        <th style="padding:12px">Email</th>
                        <th style="padding:12px;width:100px">Ações</th>
                    </tr>
                </thead>
                <tbody>
                    ${clientes.map(c => `
                        <tr style="border-bottom:1px solid var(--border)">
                            <td style="padding:12px">${c.nome}</td>
                            <td style="padding:12px">${c.telefone}</td>
                            <td style="padding:12px">${c.email || '-'}</td>
                            <td style="padding:12px">
                                <div class="table-actions">
                                    <button class="btn btn-icon" onclick='editarCliente(${JSON.stringify(c)})'>
                                        <i class="fa-solid fa-pen"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

window.abrirModalCliente = (cliente = null) => {
    const modal = document.getElementById('modal-root');
    modal.innerHTML = `
        <div class="modal active" onclick="fecharModal(event)">
            <div class="modal-content" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h2>${cliente ? 'Editar' : 'Novo'} Cliente</h2>
                    <button class="modal-close" onclick="fecharModal()">&times;</button>
                </div>
                <form onsubmit="salvarCliente(event, ${cliente?.id || null})">
                    <label>Nome</label>
                    <input type="text" id="nome" value="${cliente?.nome || ''}" required>
                    <label>Telefone</label>
                    <input type="tel" id="telefone" value="${cliente?.telefone || ''}" required>
                    <label>Email</label>
                    <input type="email" id="email-cliente" value="${cliente?.email || ''}">
                    <button type="submit" class="btn" style="margin-top:8px">Salvar</button>
                </form>
            </div>
        </div>
    `;
};

window.editarCliente = (cliente) => abrirModalCliente(cliente);

window.salvarCliente = async (e, id) => {
    e.preventDefault();
    const dados = {
        nome: document.getElementById('nome').value,
        telefone: document.getElementById('telefone').value,
        email: document.getElementById('email-cliente').value
    };

    try {
        if (id) {
            await api(`/clientes/${id}`, {
                method: 'PUT',
                body: JSON.stringify(dados)
            });
        } else {
            await api('/clientes', {
                method: 'POST',
                body: JSON.stringify(dados)
            });
        }
        fecharModal();
        renderClientes();
    } catch (err) {
        alert('Erro: ' + err.message);
    }
};

async function renderServicos() {
    const content = document.getElementById('content');
    const servicos = await api('/servicos');

    content.innerHTML = `
        <header style="display:flex;justify-content:space-between;align-items:center;margin-bottom:32px">
            <div>
                <h1>Serviços</h1>
                <p style="color:var(--text-secondary)">${servicos.length} ativos</p>
            </div>
            <button class="btn" style="width:auto;padding:12px 24px" onclick="abrirModalServico()">
                <i class="fa-solid fa-plus"></i> Novo Serviço
            </button>
        </header>
        <div class="grid grid-cols-4">
            ${servicos.map(s => `
                <div class="card">
                    <div style="display:flex;justify-content:space-between;align-items:start">
                        <h3>${s.nome}</h3>
                        <button class="btn btn-icon" onclick='editarServico(${JSON.stringify(s)})'>
                            <i class="fa-solid fa-pen"></i>
                        </button>
                    </div>
                    <div style="margin:16px 0">
                        <div style="font-size:1.8rem;font-weight:700;color:var(--accent)">R$ ${s.preco}</div>
                        <div style="color:var(--text-secondary);font-size:0.9rem">${s.duracao} min</div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

window.abrirModalServico = (servico = null) => {
    const modal = document.getElementById('modal-root');
    modal.innerHTML = `
        <div class="modal active" onclick="fecharModal(event)">
            <div class="modal-content" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h2>${servico ? 'Editar' : 'Novo'} Serviço</h2>
                    <button class="modal-close" onclick="fecharModal()">&times;</button>
                </div>
                <form onsubmit="salvarServico(event, ${servico?.id || null})">
                    <label>Nome do Serviço</label>
                    <input type="text" id="nome-servico" value="${servico?.nome || ''}" required>
                    <label>Preço R$</label>
                    <input type="number" id="preco" value="${servico?.preco || ''}" step="0.01" required>
                    <label>Duração em minutos</label>
                    <input type="number" id="duracao" value="${servico?.duracao || ''}" required>
                    <button type="submit" class="btn" style="margin-top:8px">Salvar</button>
                </form>
            </div>
        </div>
    `;
};

window.editarServico = (servico) => abrirModalServico(servico);

window.salvarServico = async (e, id) => {
    e.preventDefault();
    const dados = {
        nome: document.getElementById('nome-servico').value,
        preco: document.getElementById('preco').value,
        duracao: document.getElementById('duracao').value
    };

    try {
        if (id) {
            await api(`/servicos/${id}`, {
                method: 'PUT',
                body: JSON.stringify(dados)
            });
        } else {
            await api('/servicos', {
                method: 'POST',
                body: JSON.stringify(dados)
            });
        }
        fecharModal();
        renderServicos();
    } catch (err) {
        alert('Erro: ' + err.message);
    }
};

window.fecharModal = (e) => {
    if (!e || e.target.classList.contains('modal') || e.target.classList.contains('modal-close')) {
        document.getElementById('modal-root').innerHTML = '';
    }
};

async function renderAgendamentos() {
    const content = document.getElementById('content');
    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

    const agendamentos = await api(`/agendamentos`);

    const horarios = [];
    for (let h = 7; h <= 22; h++) {
        horarios.push(`${h.toString().padStart(2, '0')}:00`);
        if (h < 22) horarios.push(`${h.toString().padStart(2, '0')}:30`);
    }

    const dataAtual = new Date();
    const dia = dataAtual.getDay();
    const diff = dataAtual.getDate() - dia + (dia === 0 ? -6 : 1);
    const segunda = new Date(dataAtual.setDate(diff));

    const diasSemana = [];
    for (let i = 0; i < 7; i++) {
        const d = new Date(segunda);
        d.setDate(segunda.getDate() + i);
        diasSemana.push({
            data: d.toISOString().split('T')[0],
            nome: d.toLocaleDateString('pt-BR', { weekday: 'short' }),
            dia: d.getDate()
        });
    }

    content.innerHTML = `
        <header style="margin-bottom:32px;display:flex;justify-content:space-between;align-items:center">
            <div>
                <h1>Agenda</h1>
                <p style="color:var(--text-secondary)">Agenda compartilhada - ${diasSemana[0].dia}/${segunda.getMonth() + 1} a ${diasSemana[6].dia}/${segunda.getMonth() + 1}</p>
            </div>
            <button class="btn" style="width:auto;padding:12px 24px" onclick="abrirModalAgendamento()">
                <i class="fa-solid fa-plus"></i> Novo Agendamento
            </button>
        </header>

        <div class="card" style="overflow-x:auto">
            <div style="display:grid;grid-template-columns:80px repeat(7,1fr);gap:1px;background:var(--border);min-width:900px">
                <div style="background:var(--card);padding:12px;font-weight:600;position:sticky;left:0;z-index:2">Horário</div>
                ${diasSemana.map(d => `
                    <div style="background:var(--card);padding:12px;text-align:center;font-weight:600">
                        ${d.nome}<br><span style="font-size:20px">${d.dia}</span>
                    </div>
                `).join('')}

                ${horarios.map(h => `
                    <div style="background:var(--card);padding:8px;font-size:12px;color:var(--text-secondary);position:sticky;left:0;z-index:1">${h}</div>
                    ${diasSemana.map(d => {
        const ag = agendamentos.find(a => {
            const dataAg = a.data.slice(0, 10);
            const horaAg = a.data.slice(11, 16);
            return dataAg === d.data && horaAg === h;
        });

        if (ag) {
            const podeEditar = usuario.role === 'admin' || ag.barbeiro_id === usuario.id;
            const cor = ag.status === 'concluido' ? '#4ade80' :
                ag.status === 'cancelado' ? '#ff6b6b' :
                    ag.barbeiro_id === usuario.id ? 'var(--primary)' : 'var(--secondary)';

            return `<div style="background:${cor};padding:8px;font-size:11px;cursor:${podeEditar ? 'pointer' : 'default'};border-radius:4px;opacity:${ag.status === 'cancelado' ? '0.5' : '1'}"
                                ${podeEditar ? `onclick="editarAgendamento(${ag.id})"` : ''}>
                                <strong>${ag.cliente_nome}</strong><br>
                                ${ag.servico_nome}<br>
                                <span style="opacity:0.8">${ag.barbeiro_nome}</span>
                            </div>`;
        }
        return `<div style="background:var(--card);padding:8px;font-size:11px;color:var(--border);cursor:pointer"
                            onclick="abrirModalAgendamento('${d.data}T${h}')">+</div>`;
    }).join('')}
                `).join('')}
            </div>
        </div>
    `;
}

window.abrirModalAgendamento = async (dataHora = '') => {
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    const [clientes, servicos, barbeiros, bloqueios] = await Promise.all([
        api('/clientes'),
        api('/servicos'),
        api('/barbeiros'),
        api('/config/bloqueios')
    ]);

    let dataValue = '';
    let horaValue = '07';
    let minValue = '00';

    if (dataHora) {
        const dt = new Date(dataHora);
        dataValue = dt.toISOString().slice(0, 10);
        horaValue = dt.getHours().toString().padStart(2, '0');
        minValue = dt.getMinutes() < 30 ? '00' : '30';
    } else {
        const agora = new Date();
        dataValue = agora.toISOString().slice(0, 10);
        horaValue = agora.getHours().toString().padStart(2, '0');
        minValue = agora.getMinutes() < 30 ? '00' : '30';
        if (minValue === '30' && parseInt(horaValue) < 22) horaValue = (parseInt(horaValue) + 1).toString().padStart(2, '0');
    }

    const horas = [];
    for (let h = 7; h <= 22; h++) {
        horas.push(h.toString().padStart(2, '0'));
    }

    const selectBarbeiro = usuario.role === 'admin' ? `
        <label>Barbeiro</label>
        <select id="barbeiro_id" style="width:100%;padding:14px;background:var(--bg-primary);border:1px solid var(--border);border-radius:var(--radius);color:var(--text-primary);margin-bottom:16px">
            <option value="">Selecione um barbeiro</option>
            ${barbeiros.filter(b => b.ativo).map(b => `
                <option value="${b.id}">${b.nome} - ${b.comissao}%</option>
            `).join('')}
        </select>
        
        <label style="display:flex;align-items:center;gap:8px;margin-bottom:16px;font-size:0.9rem;cursor:pointer">
            <input type="checkbox" id="dono_atende" onchange="toggleSelectBarbeiro()">
            <span>Sou eu mesmo atendendo - sem comissão</span>
        </label>
    ` : '';

    const modal = document.getElementById('modal-root');
    modal.innerHTML = `
        <div class="modal active" onclick="fecharModal(event)">
            <div class="modal-content" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h2>Novo Agendamento</h2>
                    <button class="modal-close" onclick="fecharModal()">&times;</button>
                </div>
                <form onsubmit="salvarAgendamento(event)">
                    <label>Cliente</label>
                    <div style="display:flex;gap:8px;margin-bottom:16px">
                        <input
                            list="lista-clientes"
                            id="cliente_input"
                            placeholder="Digite ou selecione um cliente"
                            style="flex:1;padding:14px;background:var(--bg-primary);border:1px solid var(--border);border-radius:var(--radius);color:var(--text-primary)"
                            required
                        >
                        <datalist id="lista-clientes">
                            ${clientes.map(c => `<option value="${c.nome} - ${c.telefone}">`).join('')}
                        </datalist>
                        <button type="button" class="btn" onclick="criarClienteRapido()" style="padding:0 12px;width:auto">+</button>
                    </div>

                    ${selectBarbeiro}

                    <label>Serviço</label>
                    <select id="servico_id" required style="width:100%;padding:14px;background:var(--bg-primary);border:1px solid var(--border);border-radius:var(--radius);color:var(--text-primary);margin-bottom:16px">
                        <option value="">Selecione um serviço</option>
                        ${servicos.map(s => `
                            <option value="${s.id}">${s.nome} - R$ ${s.preco} - ${s.duracao}min</option>
                        `).join('')}
                    </select>

                    <label>Data e Hora</label>
                    <div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:8px;margin-bottom:16px">
                        <input type="date" id="data" value="${dataValue}" required 
                            style="padding:14px;background:var(--bg-primary);border:1px solid var(--border);border-radius:var(--radius);color:var(--text-primary)">
                        
                        <select id="hora" required 
                            style="padding:14px;background:var(--bg-primary);border:1px solid var(--border);border-radius:var(--radius);color:var(--text-primary)">
                            ${horas.map(h => `<option value="${h}" ${h === horaValue ? 'selected' : ''}>${h}</option>`).join('')}
                        </select>
                        
                        <select id="minuto" required 
                            style="padding:14px;background:var(--bg-primary);border:1px solid var(--border);border-radius:var(--radius);color:var(--text-primary)">
                            <option value="00" ${minValue === '00' ? 'selected' : ''}>00</option>
                            <option value="30" ${minValue === '30' ? 'selected' : ''}>30</option>
                        </select>
                    </div>

                    <label>Observações</label>
                    <textarea id="observacoes" rows="3" style="width:100%;padding:14px;background:var(--bg-primary);border:1px solid var(--border);border-radius:var(--radius);color:var(--text-primary);margin-bottom:16px"></textarea>

                    <button type="submit" class="btn" style="margin-top:8px">Agendar</button>
                </form>
            </div>
        </div>
    `;

    const inputData = document.getElementById('data');
    inputData.addEventListener('change', (e) => {
        const dataSelecionada = e.target.value;
        const isBlocked = bloqueios.some(b => b.data === dataSelecionada);
        if (isBlocked) {
            alert('Este dia está bloqueado. Escolha outra data.');
            e.target.value = '';
        }
    });
};

window.toggleSelectBarbeiro = () => {
    const checkbox = document.getElementById('dono_atende');
    const select = document.getElementById('barbeiro_id');
    if (checkbox.checked) {
        select.disabled = true;
        select.value = '';
    } else {
        select.disabled = false;
    }
};

window.criarClienteRapido = async () => {
    const nome = prompt('Nome do novo cliente:');
    if (!nome || !nome.trim()) return;
    const telefone = prompt('Telefone:');
    if (!telefone || !telefone.trim()) return;

    try {
        const novo = await api('/clientes', {
            method: 'POST',
            body: JSON.stringify({ nome: nome.trim(), telefone: telefone.trim() })
        });

        const input = document.getElementById('cliente_input');
        input.value = `${novo.nome} - ${novo.telefone}`;

        const clientes = await api('/clientes');
        document.getElementById('lista-clientes').innerHTML =
            clientes.map(c => `<option value="${c.nome} - ${c.telefone}">`).join('');
    } catch (err) {
        alert(err.message);
    }
};

window.salvarAgendamento = async (e, id = null) => {
    e.preventDefault();
    const usuario = JSON.parse(localStorage.getItem('usuario'));

    const form = e.target;
    const inputCliente = form.querySelector('#cliente_input');
    const inputServico = form.querySelector('#servico_id');
    const inputData = form.querySelector('#data');
    const inputHora = form.querySelector('#hora');
    const inputMinuto = form.querySelector('#minuto');
    const inputObs = form.querySelector('#observacoes');
    const inputBarbeiro = form.querySelector('#barbeiro_id');
    const donoAtende = document.getElementById('dono_atende')?.checked;

    const valorCliente = inputCliente.value.trim();
    if (!valorCliente) {
        alert('Selecione um cliente');
        return;
    }

    const nomeCliente = valorCliente.split(' - ')[0].trim();
    const clientes = await api('/clientes');
    const cliente = clientes.find(c => c.nome.trim() === nomeCliente);

    if (!cliente) {
        alert('Cliente não encontrado. Clique no + para cadastrar.');
        return;
    }

    const servico_id = inputServico.value;
    const data = inputData.value;
    const hora = inputHora.value;
    const minuto = inputMinuto.value;

    if (!servico_id || !data || !hora || !minuto) {
        alert('Preencha todos os campos');
        return;
    }

    if (usuario.role === 'admin' && !donoAtende && !inputBarbeiro?.value) {
        alert('Selecione um barbeiro ou marque "Sou eu mesmo atendendo"');
        return;
    }

    const dataHoraCompleta = `${data}T${hora}:${minuto}:00`;

    // AQUI É O FIX: se dono_atende = true, força null
    let barbeiro_id_final = null;
    if (usuario.role === 'barbeiro') {
        barbeiro_id_final = usuario.id;
    } else if (usuario.role === 'admin' && !donoAtende) {
        barbeiro_id_final = parseInt(inputBarbeiro.value);
    }
    // Se donoAtende = true, barbeiro_id_final continua null

    const dados = {
        cliente_id: parseInt(cliente.id),
        servico_id: parseInt(servico_id),
        barbeiro_id: barbeiro_id_final,
        data: dataHoraCompleta,
        observacoes: inputObs.value,
        dono_atende: donoAtende || false
    };

    if (id) {
        const inputStatus = form.querySelector('#status');
        if (inputStatus) dados.status = inputStatus.value;
    }

    try {
        if (id) {
            await api(`/agendamentos/${id}`, {
                method: 'PUT',
                body: JSON.stringify(dados)
            });
        } else {
            await api('/agendamentos', {
                method: 'POST',
                body: JSON.stringify(dados)
            });
        }
        fecharModal();
        renderAgendamentos();
    } catch (err) {
        alert('Erro: ' + err.message);
        console.error(err);
    }
};

window.editarAgendamento = async (id) => {
    const agendamentos = await api('/agendamentos');
    const ag = agendamentos.find(a => a.id === id);
    if (!ag) return;

    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');
    const podeEditar = usuario.role === 'admin' || ag.barbeiro_id === usuario.id;

    if (!podeEditar) {
        alert('Você só pode editar seus próprios agendamentos');
        return;
    }

    const modal = document.getElementById('modal-root');
    modal.innerHTML = `
        <div class="modal active" onclick="fecharModal(event)">
            <div class="modal-content" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h2>Agendamento</h2>
                    <button class="modal-close" onclick="fecharModal()">&times;</button>
                </div>
                <div style="margin-bottom:16px">
                    <p><strong>Cliente:</strong> ${ag.cliente_nome}</p>
                    <p><strong>Serviço:</strong> ${ag.servico_nome}</p>
                    <p><strong>Data/Hora:</strong> ${new Date(ag.data).toLocaleString('pt-BR')}</p>
                    <p><strong>Barbeiro:</strong> ${ag.barbeiro_nome}</p>
                    <p><strong>Status:</strong> <span style="text-transform:capitalize;color:${ag.status === 'concluido' ? 'var(--success)' : ag.status === 'cancelado' ? '#ff6b6b' : 'var(--accent)'}">${ag.status}</span></p>
                    ${ag.observacoes ? `<p><strong>Obs:</strong> ${ag.observacoes}</p>` : ''}
                </div>
                ${ag.status === 'agendado' || ag.status === 'confirmado' ? `
                    <div style="display:flex;gap:8px;margin-bottom:8px">
                        <button class="btn" onclick="concluirAgendamento(${ag.id})">
                            <i class="fa-solid fa-check"></i> Concluir
                        </button>
                        <button class="btn btn-secondary" onclick="cancelarAgendamento(${ag.id})">
                            <i class="fa-solid fa-xmark"></i> Cancelar
                        </button>
                    </div>
                ` : ''}
                <button class="btn btn-secondary" onclick="fecharModal()">Fechar</button>
            </div>
        </div>
    `;
};

window.concluirAgendamento = async (id) => {
    try {
        await api(`/agendamentos/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ status: 'concluido' })
        });
        alert('Serviço concluído! Comissão lançada no financeiro');
        fecharModal();
        renderAgendamentos();
    } catch (err) {
        alert(err.message);
    }
};

window.cancelarAgendamento = async (id) => {
    if (!confirm('Tem certeza que deseja cancelar este agendamento?')) return;

    try {
        await api(`/agendamentos/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ status: 'cancelado' })
        });
        alert('Agendamento cancelado');
        fecharModal();
        renderAgendamentos();
    } catch (err) {
        alert(err.message);
    }
};

async function renderFinanceiro() {
    const content = document.getElementById('content');
    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

    try {
        const [transacoes, metricas, barbeiros, agendamentos] = await Promise.all([
            api('/financeiro'),
            api('/metricas/dashboard'),
            api('/barbeiros'),
            api('/agendamentos?status=concluido')
        ]);

        const ehDono = usuario.role === 'admin';

        // BARBEIRO: só vê transações próprias
        const minhasTransacoes = ehDono
            ? transacoes
            : transacoes.filter(t => t.barbeiro_id === usuario.id);

        const meuPerfil = barbeiros.find(b => b.id === usuario.id);
        const comissaoPercentual = meuPerfil?.comissao || 0;

        // BARBEIRO: calcula só os serviços que ELE concluiu
        let totalComissoes = 0;
        let faturamentoBarbeiro = 0;
        if (!ehDono) {
            const agendamentosConcluidos = agendamentos.filter(a => a.barbeiro_id === usuario.id);
            agendamentosConcluidos.forEach(a => {
                const transacao = transacoes.find(t => t.agendamento_id === a.id && t.barbeiro_id === usuario.id);
                if (transacao) {
                    faturamentoBarbeiro += transacao.valor;
                    totalComissoes += transacao.valor * comissaoPercentual / 100;
                }
            });
        }

        // ADMIN: comissão por barbeiro + serviços do dono
        let comissoesPorBarbeiro = [];
        let faturamentoDono = 0;
        if (ehDono) {
            comissoesPorBarbeiro = barbeiros.filter(b => b.ativo).map(b => {
                const agendamentosBarbeiro = agendamentos.filter(a => a.barbeiro_id === b.id);

                const totalBruto = agendamentosBarbeiro.reduce((sum, a) => {
                    const transacao = transacoes.find(t => t.agendamento_id === a.id && t.barbeiro_id === b.id);
                    return sum + (transacao ? transacao.valor : 0);
                }, 0);

                return {
                    id: b.id,
                    nome: b.nome,
                    comissao: b.comissao,
                    totalBruto: totalBruto,
                    totalComissao: totalBruto * b.comissao / 100,
                    qtdServicos: agendamentosBarbeiro.length
                };
            }).filter(b => b.qtdServicos > 0);

            // Faturamento do dono = serviços sem barbeiro_id ou com dono_atendeu
            faturamentoDono = agendamentos
                .filter(a => a.dono_atendeu || !a.barbeiro_id)
                .reduce((sum, a) => {
                    const transacao = transacoes.find(t => t.agendamento_id === a.id && t.eh_dono);
                    return sum + (transacao ? transacao.valor : 0);
                }, 0);
        }

        content.innerHTML = `
            <header style="display:flex;justify-content:space-between;align-items:center;margin-bottom:32px">
                <div>
                    <h1>Financeiro</h1>
                    <p style="color:var(--text-secondary)">${ehDono ? 'Controle total' : `Suas comissões - ${comissaoPercentual}%`}</p>
                </div>
                <button class="btn" style="width:auto;padding:12px 24px" onclick="abrirModalTransacao()">
                    <i class="fa-solid fa-plus"></i> Nova Transação
                </button>
            </header>

            <div class="grid grid-cols-${ehDono ? '3' : '3'}" style="margin-bottom:24px">
                ${!ehDono ? `
                <div class="card" style="border-left:4px solid var(--accent)">
                    <div style="color:var(--accent);font-size:1.5rem"><i class="fa-solid fa-percent"></i></div>
                    <div class="stat-valor">${comissaoPercentual}%</div>
                    <div style="color:var(--text-secondary)">Sua Comissão</div>
                </div>
                ` : ''}
                
                <div class="card">
                    <div style="color:var(--success);font-size:1.5rem"><i class="fa-solid fa-arrow-up"></i></div>
                    <div class="stat-valor">R$ ${ehDono ? metricas.faturamento : faturamentoBarbeiro.toFixed(2)}</div>
                    <div style="color:var(--text-secondary)">${ehDono ? 'Entradas Mês' : 'Seus Serviços'}</div>
                </div>

                ${ehDono ? `
                <div class="card">
                    <div style="color:#ff6b6b;font-size:1.5rem"><i class="fa-solid fa-arrow-down"></i></div>
                    <div class="stat-valor">R$ ${metricas.despesas || '0,00'}</div>
                    <div style="color:var(--text-secondary)">Saídas Mês</div>
                </div>
                ` : `
                <div class="card">
                    <div style="color:var(--success);font-size:1.5rem"><i class="fa-solid fa-hand-holding-dollar"></i></div>
                    <div class="stat-valor">R$ ${totalComissoes.toFixed(2)}</div>
                    <div style="color:var(--text-secondary)">A Receber</div>
                </div>
                `}

                <div class="card">
                    <div style="color:${metricas.saldo >= 0 ? 'var(--success)' : '#ff6b6b'};font-size:1.5rem"><i class="fa-solid fa-scale-balanced"></i></div>
                    <div class="stat-valor">R$ ${ehDono ? metricas.saldo : totalComissoes.toFixed(2)}</div>
                    <div style="color:var(--text-secondary)">${ehDono ? 'Saldo' : 'Total Comissão'}</div>
                </div>
            </div>

            ${ehDono && comissoesPorBarbeiro.length > 0 ? `
            <div class="card" style="margin-bottom:24px">
                <h3 style="margin-bottom:16px"><i class="fa-solid fa-users"></i> Comissões por Barbeiro</h3>
                <div class="grid grid-cols-3">
                    ${comissoesPorBarbeiro.map(b => `
                        <div style="background:var(--bg-primary);padding:16px;border-radius:var(--radius);border:1px solid var(--border)">
                            <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:8px">
                                <strong>${b.nome}</strong>
                                <span style="padding:2px 8px;background:var(--accent);color:var(--bg-primary);border-radius:4px;font-size:12px;font-weight:600">
                                    ${b.comissao}%
                                </span>
                            </div>
                            <div style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:4px">
                                ${b.qtdServicos} serviço${b.qtdServicos !== 1 ? 's' : ''} concluído${b.qtdServicos !== 1 ? 's' : ''}
                            </div>
                            <div style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:8px">
                                Faturamento: R$ ${b.totalBruto.toFixed(2)}
                            </div>
                            <div style="font-size:1.4rem;font-weight:700;color:var(--success)">
                                R$ ${b.totalComissao.toFixed(2)}
                            </div>
                            <div style="font-size:0.8rem;color:var(--text-secondary)">a pagar</div>
                        </div>
                    `).join('')}
                </div>
                ${faturamentoDono > 0 ? `
                <div style="margin-top:16px;padding:16px;background:var(--bg-primary);border-radius:var(--radius);border:1px solid var(--accent)">
                    <div style="display:flex;justify-content:space-between;align-items:center">
                        <div>
                            <strong style="color:var(--accent)">Serviços do Dono</strong>
                            <div style="font-size:0.9rem;color:var(--text-secondary)">Sem comissão - lucro direto</div>
                        </div>
                        <div style="font-size:1.4rem;font-weight:700;color:var(--success)">
                            R$ ${faturamentoDono.toFixed(2)}
                        </div>
                    </div>
                </div>
                ` : ''}
            </div>
            ` : ''}

            <div class="card">
                <h3 style="margin-bottom:16px">Transações Recentes</h3>
                <table style="width:100%;border-collapse:collapse">
                    <thead>
                        <tr style="border-bottom:1px solid var(--border);text-align:left">
                            <th style="padding:12px">Data</th>
                            <th style="padding:12px">Descrição</th>
                            <th style="padding:12px">Categoria</th>
                            ${ehDono ? '<th style="padding:12px">Responsável</th>' : ''}
                            <th style="padding:12px">Valor</th>
                            ${!ehDono ? '<th style="padding:12px">Sua Parte</th>' : ''}
                        </tr>
                    </thead>
                    <tbody>
                        ${minhasTransacoes.length === 0 ? `
                            <tr>
                                <td colspan="${ehDono ? '5' : '5'}" style="padding:24px;text-align:center;color:var(--text-secondary)">
                                    Nenhuma transação registrada
                                </td>
                            </tr>
                        ` : minhasTransacoes.map(t => {
            const agendamento = agendamentos.find(a => a.id === t.agendamento_id);
            const ehMeuServico = !ehDono && agendamento?.barbeiro_id === usuario.id;
            const comissao = ehMeuServico && t.tipo === 'entrada' && t.categoria === 'servico'
                ? (t.valor * comissaoPercentual / 100).toFixed(2)
                : null;

            const responsavel = ehDono
                ? (t.eh_dono ? 'Dono' : (barbeiros.find(b => b.id === t.barbeiro_id)?.nome || '-'))
                : null;

            return `
                            <tr style="border-bottom:1px solid var(--border)">
                                <td style="padding:12px">${new Date(t.data).toLocaleDateString('pt-BR')}</td>
                                <td style="padding:12px">${t.descricao}</td>
                                <td style="padding:12px">
                                    <span style="padding:4px 8px;border-radius:4px;background:var(--bg-primary);font-size:12px">
                                        ${t.categoria}
                                    </span>
                                </td>
                                ${ehDono ? `
                                <td style="padding:12px;color:var(--text-secondary);font-size:0.9rem">
                                    ${responsavel}
                                </td>
                                ` : ''}
                                <td style="padding:12px;color:${t.tipo === 'entrada' ? 'var(--success)' : '#ff6b6b'};font-weight:600">
                                    ${t.tipo === 'entrada' ? '+' : '-'} R$ ${t.valor}
                                </td>
                                ${!ehDono ? `
                                <td style="padding:12px;color:var(--accent);font-weight:600">
                                    ${comissao ? `R$ ${comissao}` : '-'}
                                </td>
                                ` : ''}
                            </tr>
                            `;
        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (err) {
        content.innerHTML = `<p style="color:#ff6b6b">Erro ao carregar financeiro: ${err.message}</p>`;
    }
}

window.abrirModalTransacao = () => {
    const modal = document.getElementById('modal-root');
    modal.innerHTML = `
        <div class="modal active" onclick="fecharModal(event)">
            <div class="modal-content" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h2>Nova Transação</h2>
                    <button class="modal-close" onclick="fecharModal()">&times;</button>
                </div>
                <form onsubmit="salvarTransacao(event)">
                    <label>Tipo</label>
                    <select id="tipo" required style="width:100%;padding:14px;background:var(--bg-primary);border:1px solid var(--border);border-radius:var(--radius);color:var(--text-primary);margin-bottom:16px">
                        <option value="entrada">Entrada</option>
                        <option value="saida">Saída</option>
                    </select>

                    <label>Categoria</label>
                    <input type="text" id="categoria" placeholder="Ex: produto, aluguel, comissão" required>

                    <label>Descrição</label>
                    <input type="text" id="descricao" placeholder="Descrição da transação" required>

                    <label>Valor R$</label>
                    <input type="number" id="valor" step="0.01" required>

                    <label>Data</label>
                    <input type="date" id="data-transacao" value="${new Date().toISOString().split('T')[0]}" required>

                    <button type="submit" class="btn" style="margin-top:8px">Salvar</button>
                </form>
            </div>
        </div>
    `;
};

window.salvarTransacao = async (e) => {
    e.preventDefault();
    const dados = {
        tipo: document.getElementById('tipo').value,
        categoria: document.getElementById('categoria').value,
        descricao: document.getElementById('descricao').value,
        valor: parseFloat(document.getElementById('valor').value),
        data: document.getElementById('data-transacao').value
    };

    try {
        await api('/financeiro', {
            method: 'POST',
            body: JSON.stringify(dados)
        });
        fecharModal();
        renderFinanceiro();
    } catch (err) {
        alert('Erro: ' + err.message);
    }
};

async function renderConfiguracoes() {
    const content = document.getElementById('content');
    const config = JSON.parse(localStorage.getItem('config') || '{}');
    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

    const [bloqueios, barbeiros] = await Promise.all([
        api('/config/bloqueios'),
        usuario.role === 'admin' ? api('/barbeiros') : Promise.resolve([])
    ]);

    content.innerHTML = `
        <header style="margin-bottom:32px">
            <h1>Configurações</h1>
            <p style="color:var(--text-secondary)">Personalize o sistema</p>
        </header>

        <div class="grid grid-cols-2">
            <div class="card">
                <h3 style="margin-bottom:16px"><i class="fa-solid fa-palette"></i> Tema</h3>
                <select id="tema" style="width:100%;padding:14px;background:var(--bg-primary);border:1px solid var(--border);border-radius:var(--radius);color:var(--text-primary);margin-bottom:16px">
                    <option value="dark" ${config.tema === 'dark' ? 'selected' : ''}>Escuro</option>
                    <option value="light" ${config.tema === 'light' ? 'selected' : ''}>Claro</option>
                </select>
                <button class="btn" onclick="salvarTema()">Aplicar Tema</button>
            </div>

            ${usuario.role === 'admin' ? `
            <div class="card">
                <h3 style="margin-bottom:16px"><i class="fa-solid fa-ban"></i> Dias Bloqueados</h3>
                <div style="max-height:200px;overflow-y:auto;margin-bottom:16px">
                    ${bloqueios.length === 0 ? '<p style="color:var(--text-secondary)">Nenhum dia bloqueado</p>' : bloqueios.map(b => `
                        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:var(--bg-primary);border-radius:4px;margin-bottom:8px">
                            <span>${new Date(b.data).toLocaleDateString('pt-BR')} - ${b.motivo}</span>
                            <button class="btn btn-icon" onclick="removerBloqueio('${b.id}')" style="width:32px;height:32px">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    `).join('')}
                </div>
                <button class="btn" onclick="abrirModalBloqueio()">
                    <i class="fa-solid fa-plus"></i> Bloquear Dia
                </button>
            </div>
            ` : ''}

            ${usuario.role === 'admin' ? `
            <div class="card" style="grid-column:1/-1">
                <h3 style="margin-bottom:16px"><i class="fa-solid fa-users"></i> Barbeiros</h3>
                <table style="width:100%;border-collapse:collapse">
                    <thead>
                        <tr style="border-bottom:1px solid var(--border);text-align:left">
                            <th style="padding:12px">Nome</th>
                            <th style="padding:12px">Email</th>
                            <th style="padding:12px">Comissão</th>
                            <th style="padding:12px">Status</th>
                            <th style="padding:12px;width:100px">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${barbeiros.map(b => `
                            <tr style="border-bottom:1px solid var(--border)">
                                <td style="padding:12px">${b.nome}</td>
                                <td style="padding:12px">${b.email}</td>
                                <td style="padding:12px">${b.comissao}%</td>
                                <td style="padding:12px">
                                    <span style="padding:4px 8px;border-radius:4px;background:${b.ativo ? 'var(--success)' : '#ff6b6b'};font-size:12px">
                                        ${b.ativo ? 'Ativo' : 'Inativo'}
                                    </span>
                                </td>
                                <td style="padding:12px">
                                    <button class="btn btn-icon" onclick='editarBarbeiro(${JSON.stringify(b)})'>
                                        <i class="fa-solid fa-pen"></i>
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                <button class="btn" style="margin-top:16px" onclick="abrirModalBarbeiro()">
                    <i class="fa-solid fa-plus"></i> Novo Barbeiro
                </button>
            </div>
            ` : ''}
        </div>
    `;
}

window.salvarTema = () => {
    const tema = document.getElementById('tema').value;
    const config = JSON.parse(localStorage.getItem('config') || '{}');
    config.tema = tema;
    localStorage.setItem('config', JSON.stringify(config));
    document.documentElement.setAttribute('data-theme', tema);
    alert('Tema aplicado!');
};

window.abrirModalBloqueio = () => {
    const modal = document.getElementById('modal-root');
    modal.innerHTML = `
        <div class="modal active" onclick="fecharModal(event)">
            <div class="modal-content" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h2>Bloquear Dia</h2>
                    <button class="modal-close" onclick="fecharModal()">&times;</button>
                </div>
                <form onsubmit="salvarBloqueio(event)">
                    <label>Data</label>
                    <input type="date" id="data-bloqueio" required>

                    <label>Motivo</label>
                    <input type="text" id="motivo" placeholder="Ex: Feriado, Manutenção" required>

                    <button type="submit" class="btn" style="margin-top:8px">Bloquear</button>
                </form>
            </div>
        </div>
    `;
};

window.salvarBloqueio = async (e) => {
    e.preventDefault();
    const dados = {
        data: document.getElementById('data-bloqueio').value,
        motivo: document.getElementById('motivo').value
    };

    try {
        await api('/config/bloqueios', {
            method: 'POST',
            body: JSON.stringify(dados)
        });
        fecharModal();
        renderConfiguracoes();
    } catch (err) {
        alert('Erro: ' + err.message);
    }
};

window.removerBloqueio = async (id) => {
    if (!confirm('Remover este bloqueio?')) return;
    try {
        await api(`/config/bloqueios/${id}`, { method: 'DELETE' });
        renderConfiguracoes();
    } catch (err) {
        alert('Erro: ' + err.message);
    }
};

window.abrirModalBarbeiro = (barbeiro = null) => {
    const modal = document.getElementById('modal-root');
    modal.innerHTML = `
        <div class="modal active" onclick="fecharModal(event)">
            <div class="modal-content" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h2>${barbeiro ? 'Editar' : 'Novo'} Barbeiro</h2>
                    <button class="modal-close" onclick="fecharModal()">&times;</button>
                </div>
                <form onsubmit="salvarBarbeiro(event, ${barbeiro?.id || null})">
                    <label>Nome</label>
                    <input type="text" id="nome-barbeiro" value="${barbeiro?.nome || ''}" required>

                    <label>Email</label>
                    <input type="email" id="email-barbeiro" value="${barbeiro?.email || ''}" required>

                    <label>Comissão %</label>
                    <input type="number" id="comissao" value="${barbeiro?.comissao || 50}" min="0" max="100" required>

                    ${!barbeiro ? `
                    <label>Senha</label>
                    <input type="password" id="senha-barbeiro" required>
                    ` : ''}

                    <label style="display:flex;align-items:center;gap:8px;margin-bottom:16px">
                        <input type="checkbox" id="ativo" ${barbeiro?.ativo !== false ? 'checked' : ''}>
                        <span>Ativo</span>
                    </label>

                    <button type="submit" class="btn">Salvar</button>
                </form>
            </div>
        </div>
    `;
};

window.editarBarbeiro = (barbeiro) => abrirModalBarbeiro(barbeiro);

window.salvarBarbeiro = async (e, id) => {
    e.preventDefault();
    const dados = {
        nome: document.getElementById('nome-barbeiro').value,
        email: document.getElementById('email-barbeiro').value,
        comissao: parseFloat(document.getElementById('comissao').value),
        ativo: document.getElementById('ativo').checked
    };

    if (!id) {
        dados.senha = document.getElementById('senha-barbeiro').value;
    }

    try {
        if (id) {
            await api(`/barbeiros/${id}`, {
                method: 'PUT',
                body: JSON.stringify(dados)
            });
        } else {
            await api('/barbeiros', {
                method: 'POST',
                body: JSON.stringify(dados)
            });
        }
        fecharModal();
        renderConfiguracoes();
    } catch (err) {
        alert('Erro: ' + err.message);
    }
};