// ============================================================
// AgendaFlow — Módulo de Calendário Visual
// ============================================================

const calendar = (() => {
    let dataAtual = new Date();
    let vistaAtual = 'semana'; // 'semana' | 'mes'
    let agendamentosCache = [];

    const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho',
                   'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

    function setView(v) {
        vistaAtual = v;
        document.querySelectorAll('.cal-view-btn').forEach(btn => {
            btn.classList.toggle('active', btn.textContent.toLowerCase().includes(v === 'semana' ? 'semana' : 'mês'));
        });
        renderizar();
    }

    function hoje() { dataAtual = new Date(); renderizar(); }

    function navAnterior() {
        if (vistaAtual === 'semana') dataAtual.setDate(dataAtual.getDate() - 7);
        else dataAtual.setMonth(dataAtual.getMonth() - 1);
        renderizar();
    }

    function navProximo() {
        if (vistaAtual === 'semana') dataAtual.setDate(dataAtual.getDate() + 7);
        else dataAtual.setMonth(dataAtual.getMonth() + 1);
        renderizar();
    }

    function getPrimeiroDiaSemana(data) {
        const d = new Date(data);
        const dia = d.getDay();
        d.setDate(d.getDate() - dia);
        return d;
    }

    async function carregarAgendamentos(inicio, fim) {
        try {
            agendamentosCache = await api.listarAgendamentos({
                inicio: inicio.toISOString(),
                fim: fim.toISOString()
            });
        } catch(e) { agendamentosCache = []; }
    }

    function getAgendamentosNaData(data) {
        return agendamentosCache.filter(a => {
            const ini = new Date(a.data_inicio);
            return ini.toDateString() === data.toDateString();
        });
    }

    async function renderizar() {
        const container = document.getElementById('cal-body');
        const titulo    = document.getElementById('cal-title');
        if (!container) return;

        if (vistaAtual === 'semana') await renderizarSemana(container, titulo);
        else await renderizarMes(container, titulo);
    }

    async function renderizarSemana(container, titulo) {
        const primeiroDia = getPrimeiroDiaSemana(dataAtual);
        const ultimoDia = new Date(primeiroDia);
        ultimoDia.setDate(primeiroDia.getDate() + 6);
        ultimoDia.setHours(23, 59, 59);

        await carregarAgendamentos(primeiroDia, ultimoDia);

        titulo.textContent = `${primeiroDia.toLocaleDateString('pt-BR', { day:'2-digit', month:'short' })} — ${ultimoDia.toLocaleDateString('pt-BR', { day:'2-digit', month:'short', year:'numeric' })}`;

        const hoje = new Date();
        let html = `<div style="display:grid;grid-template-columns:60px repeat(7,1fr);border-bottom:1px solid var(--gray);background:var(--white)">
            <div style="padding:8px"></div>`;

        for (let i = 0; i < 7; i++) {
            const d = new Date(primeiroDia);
            d.setDate(primeiroDia.getDate() + i);
            const ehHoje = d.toDateString() === hoje.toDateString();
            html += `<div class="cal-day-header ${ehHoje ? 'today' : ''}">
                <div>${DIAS_SEMANA[d.getDay()]}</div>
                <div class="day-num">${d.getDate()}</div>
            </div>`;
        }
        html += '</div>';
        html += '<div style="overflow-y:auto;max-height:calc(100vh - 320px)">';

        for (let hora = 7; hora <= 21; hora++) {
            html += `<div style="display:grid;grid-template-columns:60px repeat(7,1fr);min-height:56px">
                <div class="cal-hour-label" style="padding:4px 8px 0 0;font-size:11px;color:var(--gray-md);text-align:right">${hora}:00</div>`;

            for (let col = 0; col < 7; col++) {
                const d = new Date(primeiroDia);
                d.setDate(primeiroDia.getDate() + col);
                d.setHours(hora, 0, 0, 0);
                const dataISO = d.toISOString();

                const ags = agendamentosCache.filter(a => {
                    const ini = new Date(a.data_inicio);
                    return ini.toDateString() === d.toDateString() && ini.getHours() === hora;
                });

                const eventos = ags.map(a => `
                    <div class="cal-event" style="background:${a.status_cor || '#2563EB'}"
                         onclick='editarAgendamento(${JSON.stringify(a)})' title="${a.titulo}">
                        ${new Date(a.data_inicio).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})} ${a.titulo}
                    </div>
                `).join('');

                html += `<div class="cal-cell" onclick="abrirModalNovoAgendamento('${dataISO}')">${eventos}</div>`;
            }
            html += '</div>';
        }
        html += '</div>';
        container.innerHTML = html;
    }

    async function renderizarMes(container, titulo) {
        const ano = dataAtual.getFullYear();
        const mes = dataAtual.getMonth();
        titulo.textContent = `${MESES[mes]} ${ano}`;

        const primeiroDiaMes = new Date(ano, mes, 1);
        const ultimoDiaMes   = new Date(ano, mes + 1, 0, 23, 59, 59);
        await carregarAgendamentos(primeiroDiaMes, ultimoDiaMes);

        const hoje = new Date();
        let html = `<div style="overflow-x:auto">
            <div class="cal-month-grid" style="min-width:600px">`;

        DIAS_SEMANA.forEach(d => { html += `<div class="cal-month-header">${d}</div>`; });

        const primeiroDia = primeiroDiaMes.getDay();
        for (let i = 0; i < primeiroDia; i++) {
            const d = new Date(primeiroDiaMes);
            d.setDate(d.getDate() - (primeiroDia - i));
            html += `<div class="cal-day-cell other-month"><div class="day-num">${d.getDate()}</div></div>`;
        }

        const diasNoMes = ultimoDiaMes.getDate();
        for (let dia = 1; dia <= diasNoMes; dia++) {
            const d = new Date(ano, mes, dia);
            const ehHoje = d.toDateString() === hoje.toDateString();
            const ags = getAgendamentosNaData(d).slice(0, 3);

            html += `<div class="cal-day-cell ${ehHoje ? 'today' : ''}" onclick="abrirModalNovoAgendamento('${d.toISOString()}')">
                <div class="day-num">${dia}</div>
                ${ags.map(a => `
                    <div class="cal-event" style="background:${a.status_cor || '#2563EB'}"
                         onclick='event.stopPropagation();editarAgendamento(${JSON.stringify(a)})'>
                        ${a.titulo}
                    </div>
                `).join('')}
            </div>`;
        }

        const totalCelulas = primeiroDia + diasNoMes;
        const restantes = totalCelulas % 7 === 0 ? 0 : 7 - (totalCelulas % 7);
        for (let i = 1; i <= restantes; i++) {
            html += `<div class="cal-day-cell other-month"><div class="day-num">${i}</div></div>`;
        }

        html += '</div></div>';
        container.innerHTML = html;
    }

    return { renderizar, setView, hoje, navAnterior, navProximo };
})();
