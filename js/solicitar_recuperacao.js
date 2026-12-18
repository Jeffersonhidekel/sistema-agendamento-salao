
document.addEventListener("DOMContentLoaded", () => {

    const botao = document.getElementById("btnEsqueciSenha");
    const mensagem = document.getElementById("mensagemRecuperacao");

    if (!botao || !mensagem) return;

    botao.addEventListener("click", async () => {

        // Identificar o campo de e-mail da página atual
        const campoEmail =
            document.getElementById("email") ||
            document.getElementById("emailProfissional");

        const email = campoEmail.value.trim();

        if (!email) {
            mensagem.textContent =
                "Digite seu e-mail antes de solicitar a recuperação.";
            campoEmail.focus();
            return;
        }

        mensagem.textContent = "Enviando e-mail de recuperação...";

        const { error } =
            await supabaseClient.auth.resetPasswordForEmail(email, {
                redirectTo:
                    window.location.origin +
                    "/pages/redefinir_senha.html"
            });

        if (error) {
            console.error("Erro na recuperação:", error);

            mensagem.textContent =
                "Não foi possível enviar o e-mail. Tente novamente.";

            return;
        }

        mensagem.textContent =
            "Se o e-mail estiver cadastrado, você receberá as instruções de recuperação. Verifique também o spam.";

    });

});
