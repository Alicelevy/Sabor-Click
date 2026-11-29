
import { Api } from "./api.js";

const formularioLogin = document.getElementById("form-login");
const formularioCadastro = document.getElementById("form-cadastro");
const notificacoes = document.getElementById("notificacoes");

function notificar(mensagem, tipo = "info") {
    if (!notificacoes) return;

    notificacoes.replaceChildren();

    const elemento = document.createElement("div");
    elemento.className = `notificacao notificacao-${tipo}`;
    elemento.textContent = mensagem;

    notificacoes.append(elemento);
}

function controlarBotao(botao, carregando, textoOriginal) {
    botao.disabled = carregando;
    botao.textContent = carregando ? "Aguarde..." : textoOriginal;
}

Api.aoReceberMensagens(mensagens => {
    mensagens.forEach(({ categoria, texto }) => {
        notificar(texto, categoria);
    });
});

// LOGIN
if (formularioLogin) {
    const emailParam = new URLSearchParams(window.location.search)
        .get("email");

    if (emailParam) {
        formularioLogin.elements.email.value = emailParam;
    }

    formularioLogin.addEventListener("submit", async evento => {
        evento.preventDefault();

        const botao = formularioLogin.querySelector(
            'button[type="submit"]'
        );

        const email = formularioLogin.elements.email.value.trim();
        const senha = formularioLogin.elements.senha.value;

        if (!email || !senha) {
            notificar("Preencha seu e-mail e sua senha.", "error");
            return;
        }

        controlarBotao(botao, true, "Entrar");

        try {
            await Api.entrar(email, senha);
            window.location.href = "/painel";

        } catch (erro) {
            notificar(erro.message, "error");

        } finally {
            controlarBotao(botao, false, "Entrar");
        }
    });
}

// CADASTRO
if (formularioCadastro) {
    formularioCadastro.addEventListener("submit", async evento => {
        evento.preventDefault();

        const botao = formularioCadastro.querySelector(
            'button[type="submit"]'
        );

        const dados = Object.fromEntries(
            new FormData(formularioCadastro)
        );

        dados.nome = dados.nome.trim();
        dados.email = dados.email.trim();

        if (dados.senha.length < 8) {
            notificar("A senha precisa ter pelo menos 8 caracteres.", "error");
            return;
        }

        controlarBotao(botao, true, "Criar minha conta");

        try {
            const resposta = await Api.cadastrarCliente(dados);

            notificar(
                resposta.mensagem || "Cadastro realizado com sucesso!",
                "success"
            );

            window.location.href =
                "/login?email=" + encodeURIComponent(dados.email);

        } catch (erro) {
            notificar(erro.message, "error");

        } finally {
            controlarBotao(botao, false, "Criar minha conta");
        }
    });
}
