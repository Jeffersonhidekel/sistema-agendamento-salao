
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("formLoginProfissional");
    const mensagem = document.getElementById("mensagemLogin");

    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        mensagem.textContent = "Verificando acesso...";

        const email = document
            .getElementById("emailProfissional")
            .value.trim();

        const senha = document
            .getElementById("senhaProfissional")
            .value;

        // 1. AUTENTICAR NO SUPABASE

        const { data, error } = await supabaseClient.auth
            .signInWithPassword({
                email: email,
                password: senha
            });

        if (error) {
            console.error("Erro no login:", error);

            mensagem.textContent =
                "E-mail ou senha incorretos.";

            return;
        }

        // 2. VERIFICAR SE É UMA PROFISSIONAL AUTORIZADA

        const { data: profissional, error: erroProfissional } =
            await supabaseClient
                .from("profissionais")
                .select("id, nome, usuario_id")
                .eq("usuario_id", data.user.id)
                .eq("ativo", true)
                .maybeSingle();

        if (erroProfissional) {

            console.error(
                "Erro ao verificar profissional:",
                erroProfissional
            );

            mensagem.textContent =
                "Não foi possível verificar sua autorização. Tente novamente.";

            await supabaseClient.auth.signOut();

            return;
        }

        // 3. BLOQUEAR USUÁRIOS QUE NÃO SÃO PROFISSIONAIS

        if (!profissional) {

            await supabaseClient.auth.signOut();

            mensagem.textContent =
                "Acesso restrito. Esta conta não possui autorização administrativa.";

            return;
        }

        // 4. REDIRECIONAR PARA A ÁREA ADMINISTRATIVA

        mensagem.textContent =
            "Acesso autorizado! Entrando na área administrativa...";

        window.location.href = "profissional.html";

    });

});
