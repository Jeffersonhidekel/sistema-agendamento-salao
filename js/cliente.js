
// ========================================
// SISTEMA DE AGENDAMENTO - SALÃO DE BELEZA
// CADASTRO DE CLIENTES COM SUPABASE
// ========================================

const formulario = document.getElementById("formCadastro");

// Validação do CPF
function validarCPF(cpf) {
    cpf = cpf.replace(/\D/g, "");

    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
        return false;
    }

    let soma = 0;

    for (let i = 0; i < 9; i++) {
        soma += Number(cpf[i]) * (10 - i);
    }

    let digito1 = (soma * 10) % 11;
    if (digito1 === 10) digito1 = 0;

    if (digito1 !== Number(cpf[9])) {
        return false;
    }

    soma = 0;

    for (let i = 0; i < 10; i++) {
        soma += Number(cpf[i]) * (11 - i);
    }

    let digito2 = (soma * 10) % 11;
    if (digito2 === 10) digito2 = 0;

    return digito2 === Number(cpf[10]);
}

// Validação do telefone
function validarTelefone(telefone) {
    const numero = telefone.replace(/\D/g, "");
    return numero.length === 10 || numero.length === 11;
}

// Exibe mensagens no formulário
function mostrarMensagem(mensagem, tipo) {
    let resultado = document.getElementById("mensagemCadastro");

    if (!resultado) {
        resultado = document.createElement("p");
        resultado.id = "mensagemCadastro";
        formulario.appendChild(resultado);
    }

    resultado.textContent = mensagem;

    resultado.style.color =
        tipo === "sucesso" ? "#18181b" : "#b42318";

    resultado.style.backgroundColor =
        tipo === "sucesso" ? "#f09ca2" : "#f4f4f6";

    resultado.style.padding = "12px";
    resultado.style.borderRadius = "8px";
    resultado.style.marginTop = "15px";
    resultado.style.textAlign = "center";
}

// Cadastro do cliente
if (formulario) {

    formulario.addEventListener("submit", async function(event) {

        event.preventDefault();

        const nome = document.getElementById("nome").value.trim();
        const cpf = document.getElementById("cpf").value.replace(/\D/g, "");
        const telefone = document.getElementById("telefone").value.replace(/\D/g, "");

        const rua = document.getElementById("rua").value.trim();
        const numero = document.getElementById("numero").value.trim();
        const bairro = document.getElementById("bairro").value.trim();
        const cidade = document.getElementById("cidade").value.trim();

        const email = document.getElementById("email").value.trim();
        const senha = document.getElementById("senha").value;
        const confirmarSenha = document.getElementById("confirmarSenha").value;

        // Verifica campos obrigatórios
        if (!nome || !cpf || !telefone || !email || !senha || !confirmarSenha) {
            mostrarMensagem("Preencha todos os campos obrigatórios!", "erro");
            return;
        }

        // Valida CPF
        if (!validarCPF(cpf)) {
            mostrarMensagem("CPF inválido. Verifique os números.", "erro");
            return;
        }

        // Valida telefone
        if (!validarTelefone(telefone)) {
            mostrarMensagem("Telefone inválido.", "erro");
            return;
        }

        // Valida senha
        if (senha.length < 6) {
            mostrarMensagem("A senha precisa ter pelo menos 6 caracteres.", "erro");
            return;
        }

        if (senha !== confirmarSenha) {
            mostrarMensagem("As senhas não são iguais!", "erro");
            return;
        }

        // Verifica se o Supabase foi inicializado
        if (typeof supabaseClient === "undefined") {
            mostrarMensagem("Erro na conexão com o Supabase. Verifique a configuração.", "erro");
            return;
        }

        const botao = formulario.querySelector('button[type="submit"]');
        botao.disabled = true;
        botao.textContent = "Cadastrando...";

        try {

            const { data, error } = await supabaseClient.auth.signUp({
                email: email,
                password: senha,

                options: {
                    data: {
                        tipo_usuario: "cliente",    
                        nome_completo: nome,
                        cpf: cpf,
                        telefone: telefone,
                        rua: rua,
                        numero: numero,
                        bairro: bairro,
                        cidade: cidade
                    }
                }
            });

            if (error) {
                throw error;
            }

            if (data.session) {
                mostrarMensagem(
                    "Conta criada com sucesso! Você já pode entrar no sistema.",
                    "sucesso"
                );
            } else {
                mostrarMensagem(
                    "Cadastro iniciado! Verifique seu e-mail para confirmar sua conta.",
                    "sucesso"
                );
            }

            formulario.reset();

        } catch (erro) {

            console.error("Erro no cadastro:", erro.message);

            mostrarMensagem(
                "Não foi possível realizar o cadastro: " + erro.message,
                "erro"
            );

        } finally {

            botao.disabled = false;
            botao.textContent = "Cadastrar";

        }

    });
}
