
document.addEventListener("DOMContentLoaded", async () => {

    // ========================================
    // ELEMENTOS DA PÁGINA
    // ========================================

    const nomeProfissional = document.getElementById("nomeProfissional");
    const listaAgendamentos = document.getElementById("listaAgendamentos");
    const listaServicos = document.getElementById("listaServicos");
    const formServico = document.getElementById("formServico");
    const mensagem = document.getElementById("mensagem");
    const formHorarios = document.getElementById("formHorarios");
    const mensagemHorarios = document.getElementById("mensagemHorarios");
    const btnSair = document.getElementById("btnSair");

    let usuarioAtual = null;

    // ========================================
    // IDENTIFICAR ADMINISTRADOR
    // ========================================

    async function verificarAdministrador() {

        const { data, error } = await supabaseClient.auth.getUser();

        if (error || !data.user) {
            nomeProfissional.textContent =
                "Acesso não autorizado. Faça login novamente.";
            return false;
        }

        usuarioAtual = data.user;

        const { data: profissional, error: erroProfissional } =
            await supabaseClient
                .from("profissionais")
                .select("id, nome, usuario_id")
                .eq("usuario_id", usuarioAtual.id)
                .eq("ativo", true)
                .maybeSingle();

        if (erroProfissional || !profissional) {
            nomeProfissional.textContent =
                "Nenhum profissional vinculado a esta conta.";

            return false;
        }

        nomeProfissional.textContent =
            `Bem-vinda(o), ${profissional.nome}!`;

        return true;
    }

    // ========================================
    // CADASTRAR SERVIÇOS
    // ========================================

    async function cadastrarServico(event) {

        event.preventDefault();

        mensagem.textContent = "Cadastrando serviço...";

        const nome = document.getElementById("nomeServico").value.trim();
        const descricao = document.getElementById("descricao").value.trim();
        const duracao = Number(document.getElementById("duracao").value);
        const preco = Number(document.getElementById("preco").value);

        if (!nome || !Number.isInteger(duracao) || duracao <= 0 ||
            !Number.isFinite(preco) || preco < 0) {

            mensagem.textContent = "Confira os dados do serviço.";
            return;
        }

        const { error } = await supabaseClient
            .from("servicos")
            .insert([{
                nome: nome,
                descricao: descricao || null,
                duracao_minutos: duracao,
                preco: preco,
                ativo: true
            }]);

        if (error) {
            console.error("Erro ao cadastrar serviço:", error);
            mensagem.textContent =
                "Não foi possível cadastrar o serviço: " + error.message;
            return;
        }

        mensagem.textContent = "Serviço cadastrado com sucesso!";
        formServico.reset();

        await carregarServicos();
    }

    // ========================================
    // LISTAR SERVIÇOS
    // ========================================

    async function carregarServicos() {

        listaServicos.textContent = "Carregando serviços...";

        const { data, error } = await supabaseClient
            .from("servicos")
            .select("id, nome, descricao, duracao_minutos, preco, ativo")
            .order("nome");

        if (error) {
            console.error("Erro ao carregar serviços:", error);
            listaServicos.textContent =
                "Erro ao carregar serviços: " + error.message;
            return;
        }

        listaServicos.replaceChildren();

        const servicosAtivos = data.filter(servico => servico.ativo !== false);

        if (data.length === 0) {
            listaServicos.textContent = "Nenhum serviço cadastrado.";
            return;
        }

        data.forEach(servico => {

            const item = document.createElement("div");
            item.className = "campo";

            const titulo = document.createElement("strong");
            titulo.textContent = servico.nome;

            const detalhes = document.createElement("p");
            detalhes.textContent =
                `${servico.duracao_minutos} minutos | R$ ${Number(servico.preco).toFixed(2)}`;

            const descricao = document.createElement("p");
            descricao.textContent = servico.descricao || "Sem descrição.";

            const situacao = document.createElement("p");
            situacao.textContent =
                servico.ativo === false ? "Inativo" : "Ativo";

            item.append(titulo, detalhes, descricao, situacao);
            listaServicos.appendChild(item);
        });
    }

    // ========================================
    // LISTAR AGENDAMENTOS
    // ========================================

    async function carregarAgendamentos() {

        listaAgendamentos.textContent = "Carregando agendamentos...";

        const { data, error } = await supabaseClient
            .from("agendamentos")
            .select(`
                id,
                nome_cliente,
                telefone_cliente,
                nome_servico,
                horario_inicio,
                horario_fim,
                status,
                observacoes
            `)
            .order("horario_inicio", { ascending: true });

        if (error) {
            console.error("Erro ao carregar agendamentos:", error);
            listaAgendamentos.textContent =
                "Erro ao carregar agendamentos: " + error.message;
            return;
        }

        listaAgendamentos.replaceChildren();

        if (!data || data.length === 0) {
            listaAgendamentos.textContent =
                "Nenhum agendamento encontrado.";
            return;
        }

        data.forEach(agendamento => {

            const item = document.createElement("div");
            item.className = "campo";

            const titulo = document.createElement("strong");
            titulo.textContent = agendamento.nome_cliente;

            const servico = document.createElement("p");
            servico.textContent = "Serviço: " + agendamento.nome_servico;

            const telefone = document.createElement("p");
            telefone.textContent = "Telefone: " + agendamento.telefone_cliente;

            const inicio = new Date(agendamento.horario_inicio);
            const fim = new Date(agendamento.horario_fim);

            const horario = document.createElement("p");
            horario.textContent =
                "Início: " + inicio.toLocaleString("pt-BR") +
                " | Fim: " + fim.toLocaleTimeString("pt-BR");

            const status = document.createElement("p");
            status.textContent = "Status: " + agendamento.status;

            const observacoes = document.createElement("p");
            observacoes.textContent =
                "Observações: " + (agendamento.observacoes || "Nenhuma");

            item.append(
                titulo,
                servico,
                telefone,
                horario,
                status,
                observacoes
            );

            listaAgendamentos.appendChild(item);
        });
    }

    // ========================================
    // CARREGAR HORÁRIOS DE FUNCIONAMENTO
    // ========================================

    async function carregarHorarios() {

        mensagemHorarios.textContent = "Carregando horários...";

        const { data, error } = await supabaseClient
            .from("horarios_funcionamento")
            .select("*")
            .order("dia_semana");

        if (error) {
            console.error("Erro ao carregar horários:", error);
            mensagemHorarios.textContent =
                "Erro ao carregar horários: " + error.message;
            return;
        }

        data.forEach(dia => {

            const checkbox = document.getElementById(
                `dia${dia.dia_semana}Ativo`
            );

            const abertura = document.getElementById(
                `dia${dia.dia_semana}Abertura`
            );

            const fechamento = document.getElementById(
                `dia${dia.dia_semana}Fechamento`
            );

            if (!checkbox || !abertura || !fechamento) return;

            checkbox.checked = dia.ativo;
            abertura.value = dia.hora_abertura || "";
            fechamento.value = dia.hora_fechamento || "";

        });

        mensagemHorarios.textContent = "";
    }

    // ========================================
    // SALVAR HORÁRIOS DE FUNCIONAMENTO
    // ========================================

    async function salvarHorarios(event) {

        event.preventDefault();

        mensagemHorarios.textContent = "Salvando horários...";

        const dias = [];

        for (let dia = 0; dia <= 6; dia++) {

            const ativo = document.getElementById(
                `dia${dia}Ativo`
            ).checked;

            const abertura = document.getElementById(
                `dia${dia}Abertura`
            ).value;

            const fechamento = document.getElementById(
                `dia${dia}Fechamento`
            ).value;

            if (ativo) {

                if (!abertura || !fechamento || abertura >= fechamento) {

                    mensagemHorarios.textContent =
                        `Confira os horários do dia ${dia}.`;

                    return;
                }
            }

            dias.push({
                dia_semana: dia,
                ativo: ativo,
                hora_abertura: ativo ? abertura : null,
                hora_fechamento: ativo ? fechamento : null
            });
        }

        const { error } = await supabaseClient
            .from("horarios_funcionamento")
            .upsert(dias, {
                onConflict: "dia_semana"
            });

        if (error) {
            console.error("Erro ao salvar horários:", error);

            mensagemHorarios.textContent =
                "Não foi possível salvar os horários: " + error.message;

            return;
        }

        mensagemHorarios.textContent =
            "Horários de funcionamento salvos com sucesso!";
    }

    // ========================================
    // SAIR DA ÁREA ADMINISTRATIVA
    // ========================================

    async function sair() {

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            alert("Não foi possível sair: " + error.message);
            return;
        }

        window.location.href = "../index.html";
    }

    // ========================================
    // INICIALIZAÇÃO
    // ========================================

    if (formServico) {
        formServico.addEventListener("submit", cadastrarServico);
    }

    if (formHorarios) {
        formHorarios.addEventListener("submit", salvarHorarios);
    }

    if (btnSair) {
        btnSair.addEventListener("click", sair);
    }

    const autorizado = await verificarAdministrador();

    if (!autorizado) {
        if (formServico) formServico.hidden = true;
        if (formHorarios) formHorarios.hidden = true;
        return;
    }

    await carregarServicos();
    await carregarAgendamentos();
    await carregarHorarios();

});
