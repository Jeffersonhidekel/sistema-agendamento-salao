
document.addEventListener("DOMContentLoaded", async () => {

    const form = document.getElementById("formRedefinirSenha");
    const mensagem = document.getElementById("mensagemSenha");

    const novaSenha = document.getElementById("novaSenha");
    const confirmarSenha = document.getElementById("confirmarSenha");

    let sessaoValida = false;

    // VERIFICAR SE O LINK DE RECUPERAÇÃO É VÁLIDO

    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) {

        mensagem.textContent =
            "Link de recuperação inválido ou expirado. Solicite um novo e-mail.";

        form.style.display = "none";

        return;
    }

    sessaoValida = true;

    // PROCESSAR A NOVA SENHA

    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        if (!sessaoValida) {
            mensagem.textContent =
                "Sua sessão de recuperação não é válida.";
            return;
        }

        const senha = novaSenha.value;
        const confirmacao = confirmarSenha.value;

        // VALIDAR SENHAS

        if (senha.length < 6) {

            mensagem.textContent =
                "A senha deve possuir pelo menos 6 caracteres.";

            return;
        }

        if (senha !== confirmacao) {

            mensagem.textContent =
                "As senhas não são iguais.";

            return;
        }

        mensagem.textContent = "Salvando nova senha...";

        // ATUALIZAR SENHA NO SUPABASE

        const { error: erroAtualizacao } =
            await supabaseClient.auth.updateUser({
                password: senha
            });

        if (erroAtualizacao) {

            console.error(
                "Erro ao atualizar senha:",
                erroAtualizacao
            );

            mensagem.textContent =
                "Não foi possível alterar a senha. Tente novamente.";

            return;
        }

        // ENCERRAR SESSÃO DE RECUPERAÇÃO

        await supabaseClient.auth.signOut();

        sessaoValida = false;

        form.style.display = "none";

        mensagem.textContent =
            "Senha alterada com sucesso! Agora você pode entrar com sua nova senha.";

    });

});
