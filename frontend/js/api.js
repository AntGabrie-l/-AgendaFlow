// ============================================
// AgendaFlow — Módulo de Comunicação com API
// ============================================

const API_URL = 'http://localhost:3001/api';

const api = {
    getToken() {
        return localStorage.getItem('af_token');
    },

    getUser() {
        const u = localStorage.getItem('af_user');
        return u ? JSON.parse(u) : null;
    },

    salvarSessao(token, usuario) {
        localStorage.setItem('af_token', token);
        localStorage.setItem('af_user', JSON.stringify(usuario));
    },

    limparSessao() {
        localStorage.removeItem('af_token');
        localStorage.removeItem('af_user');
    },

    async request(method, endpoint, body = null) {
        const headers = { 'Content-Type': 'application/json' };
        const token = this.getToken();
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const opts = { method, headers };
        if (body) opts.body = JSON.stringify(body);

        const res = await fetch(`${API_URL}${endpoint}`, opts);

        if (res.status === 401 || res.status === 403) {
            this.limparSessao();
            window.location.href = '/index.html';
            return;
        }

        const data = await res.json();
        if (!res.ok) throw new Error(data.erro || 'Erro na requisição');
        return data;
    },

    get(endpoint)          { return this.request('GET',    endpoint); },
    post(endpoint, body)   { return this.request('POST',   endpoint, body); },
    put(endpoint, body)    { return this.request('PUT',    endpoint, body); },
    delete(endpoint)       { return this.request('DELETE', endpoint); },

    // Auth
    login(email, senha)         { return this.post('/auth/login',    { email, senha }); },
    registrar(nome, email, senha) { return this.post('/auth/registrar', { nome, email, senha }); },
    perfil()                    { return this.get('/auth/perfil'); },

    // Agendamentos
    listarAgendamentos(params = {}) {
        const q = new URLSearchParams(params).toString();
        return this.get(`/agendamentos${q ? '?' + q : ''}`);
    },
    criarAgendamento(dados)     { return this.post('/agendamentos', dados); },
    atualizarAgendamento(id, d) { return this.put(`/agendamentos/${id}`, d); },
    excluirAgendamento(id)      { return this.delete(`/agendamentos/${id}`); },
    listarStatus()              { return this.get('/agendamentos/status'); },

    // Clientes
    listarClientes(busca = '')   {
        return this.get(`/clientes${busca ? '?busca=' + encodeURIComponent(busca) : ''}`);
    },
    criarCliente(dados)          { return this.post('/clientes', dados); },
    atualizarCliente(id, dados)  { return this.put(`/clientes/${id}`, dados); },
    excluirCliente(id)           { return this.delete(`/clientes/${id}`); },

    // Espaços
    listarEspacos()              { return this.get('/espacos'); },
    criarEspaco(dados)           { return this.post('/espacos', dados); },
    atualizarEspaco(id, dados)   { return this.put(`/espacos/${id}`, dados); },
    excluirEspaco(id)            { return this.delete(`/espacos/${id}`); },

    // Google Calendar
    statusGoogle()               { return this.get('/google/status'); },
    iniciarOAuthGoogle()         { return this.get('/google/auth'); },
    sincronizarGoogleEvento(id)  { return this.post(`/google/sincronizar/${id}`, {}); },
    listarEventosGoogle(inicio, fim) {
        return this.get(`/google/eventos?inicio=${inicio}&fim=${fim}`);
    },
};

// Toast helper
function toast(msg, tipo = 'info', duracao = 3500) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    const el = document.createElement('div');
    el.className = `toast ${tipo}`;
    el.innerHTML = `<span>${icons[tipo] || ''}</span> ${msg}`;
    container.appendChild(el);
    setTimeout(() => el.remove(), duracao);
}

// Formatar data para input datetime-local
function toDatetimeLocal(dt) {
    const d = new Date(dt);
    return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

// Formatar data para exibição
function formatarData(dt, opcoes = {}) {
    return new Date(dt).toLocaleString('pt-BR', {
        dateStyle: opcoes.dateStyle || 'short',
        timeStyle: opcoes.timeStyle || 'short',
        timeZone: 'America/Sao_Paulo',
        ...opcoes,
    });
}
