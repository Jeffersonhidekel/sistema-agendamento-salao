
document.addEventListener("DOMContentLoaded", async function () {

    const formAgendamento = document.getElementById("form-agendamento");
    const selectServico = document.getElementById("servico");
    const inputData = document.getElementById("data");
    const selectHorario = document.getElementById("horario");

    // Impede a escolha de datas anteriores a hoje
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    inputData.min = `${ano}-${mes}-${dia}`;

    // Busca os serviços ativos no Supabase
    async function carregarServicos() {

        const { data: servicos, error } = await supabaseClient
            .from("servicos")
            .select("id, nome, duracao_minutos, preco")
            .eq("ativo", true)
            .order("nome");

        if (error) {
            console.error("Erro ao carregar serviços:", error);
            alert("Não foi possível carregar os serviços.");
            return;
        }

        if (!servicos || servicos.length === 0) {
            alert("Nenhum serviço está disponível no momento.");
            return;
        }

        servicos.forEach(function (servico) {

            const opcao = document.createElement("option");

            opcao.value = servico.id;

            opcao.textContent =
                `${servico.nome} - ${servico.duracao_minutos} minutos - R$ ${Number(servico.preco).toFixed(2)}`;

            selectServico.appendChild(opcao);

        });
    }

    await carregarServicos();

});
