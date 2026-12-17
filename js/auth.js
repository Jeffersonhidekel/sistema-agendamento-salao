
// ========================================
// SISTEMA DE AGENDAMENTO - SALÃO DE BELEZA
// LOGIN E PROTEÇÃO DA ÁREA DO CLIENTE
// ========================================

// ----------------------------------------
// LOGIN DO CLIENTE
// ----------------------------------------

const formularioLogin = document.getElementById("formLogin");

if (formularioLogin) {

    formularioLogin.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const senha = document.getElementById("senha").value;

        const mensagem = document.getElementById("mensagemLogin");
        const botao = formularioLogin.querySelector('button[type="submit"]');

        if (typeof supabaseClient === "undefined") {
            mensagem.textContent = "Erro na conexão com o sistema.";
            return;
        }

        botao.disabled = true;
        botao.textContent = "Entrando...";

        try {

            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: senha
                });

            if (error) {
                throw error;
            }

            mensagem.textContent = "Login realizado com sucesso!";
            mensagem.style.color = "#18181b";
            mensagem.style.backgroundColor = "#f09ca2";
            mensagem.style.padding = "12px";
            mensagem.style.borderRadius = "8px";

            setTimeout(() => {
                window.location.href = "cliente.html";
            }, 1000);

        } catch (erro) {

            console.error("Erro no login:", erro.message);

            mensagem.textContent =
                erro.message === "Invalid login credentials"
                    ? "E-mail ou senha incorretos."
                    : erro.message === "Email not confirmed"
                        ? "Confirme seu e-mail antes de entrar."
                        : "Não foi possível realizar o login.";

            mensagem.style.color = "#b42318";
            mensagem.style.backgroundColor = "#f4f4f6";
            mensagem.style.padding = "12px";
            mensagem.style.borderRadius = "8px";

        } finally {

            botao.disabled = false;
            botao.textContent = "Entrar";

        }

    });

}


// ----------------------------------------
// PROTEÇÃO DA ÁREA DO CLIENTE
// ----------------------------------------

const elementoNomeCliente = document.getElementById("nomeCliente");
const botaoSair = document.getElementById("btnSair");

if (elementoNomeCliente) {

    async function verificarAcessoCliente() {

        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error || !data.session) {
            window.location.href = "login_cliente.html";
            return;
        }

        const usuario = data.session.user;

        // Busca o nome cadastrado no banco
        const { data: cliente, error: erroCliente } =
            await supabaseClient
                .from("clientes")
                .select("nome_completo")
                .eq("id", usuario.id)
                .maybeSingle();

        if (cliente && cliente.nome_completo) {
            elementoNomeCliente.textContent =
                "Olá, " + cliente.nome_completo + "! Seja bem-vindo(a).";
        } else {
            elementoNomeCliente.textContent =
                "Olá! Seja bem-vindo(a) à sua área de cliente.";
        }

        if (erroCliente) {
            console.error("Erro ao consultar perfil:", erroCliente.message);
        }
    }

    verificarAcessoCliente();

}


// ----------------------------------------
// SAIR DA CONTA
// ----------------------------------------

if (botaoSair) {

    botaoSair.addEventListener("click", async function() {

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            alert("Não foi possível sair da conta.");
            console.error(error.message);
            return;
        }

        window.location.href = "login_cliente.html";

    });

}
