import express from 'express';
import session from 'express-session';
import cookieParser from 'cookie-parser';

const app = express();
const porta = 3000;

// O app está acessível e funcionando na Internet (Vercel) (1,0 ponto); --- ok
// Na tela de menu, é possível visualizar informações do último acesso? (1,0 ponto); -- ok
// É possível realizar cadastro de usuários e visualizar os usuários já cadastrados (2,0 pontos); --ok
// Os dados de cadastro de um usuário foram validados pelo servidor? (1,0 ponto); --- OK
// A página de bate-papo, especificamente no campo “usuário” exibe os nomes dos usuários -- OK
// cadastrados no sistema, filtrados por assunto. (2,0 pontos); -- OK
// É possível inserir novas mensagens de um respectivo usuário no bate-papo? (2,0 pontos); -- OK
// O sistema impede a postagem de mensagens vazias e não relacionadas a um usuário? (1,0 ponto); -- OK


var usuarios = [ // usuarios teste (esta Ok até agora)
    { nome: 'Carlos Silva', dataNasc: '1998-03-15', nick: 'carlao10', assunto: 'Futebol' },
    { nome: 'Pedro Souza', dataNasc: '2000-07-22', nick: 'pedrao_gol', assunto: 'Futebol' },
    { nome: 'Lucas Mendes', dataNasc: '1999-11-05', nick: 'luke_gamer', assunto: 'Games' },
    { nome: 'Rafael Costa', dataNasc: '2001-02-18', nick: 'rafa_plays', assunto: 'Games' },
    { nome: 'Bruno Oliveira', dataNasc: '1997-06-30', nick: 'brunao_v8', assunto: 'Carros' },
    { nome: 'Thiago Lima', dataNasc: '1996-09-12', nick: 'thiago_turbo', assunto: 'Carros' },
    { nome: 'Mariana Ferreira', dataNasc: '2002-01-08', nick: 'mari_rock', assunto: 'Musica' },
    { nome: 'Julia Santos', dataNasc: '2000-04-25', nick: 'ju_music', assunto: 'Musica' },
    { nome: 'Diego Alves', dataNasc: '1998-08-14', nick: 'diego_dev', assunto: 'Tecnologia' },
    { nome: 'Felipe Rocha', dataNasc: '1999-12-03', nick: 'fel_tech', assunto: 'Tecnologia' },
    { nome: 'Amanda Torres', dataNasc: '2001-05-19', nick: 'amanda_cine', assunto: 'Cinema' },
    { nome: 'Gabriela Nunes', dataNasc: '2000-10-27', nick: 'gabi_filmes', assunto: 'Cinema' },
];
var mensagens = [];
var assuntos = ['Futebol', 'Games', 'Carros', 'Musica', 'Tecnologia', 'Cinema'];

app.use(session({
    secret: 'M1nh4Ch4v3S3cr3t4',
    resave: true,
    saveUninitialized: true,
    cookie: { secure: false, httpOnly: true, maxAge: 1000 * 60 * 30 } // tempo do coocke = mais segurança
}));

app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

function checarLogin(req, res, next) {
    if (req.session.logado) {
        next();
    } else {
        res.redirect('/login');
    }
}

function cabecalho(titulo) {
    return `<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${titulo}</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body>`;
}

function menu(nome, ultimoAcesso) {
    return `<nav class="navbar navbar-expand-lg navbar-dark bg-dark">
    <div class="container">
        <a class="navbar-brand" href="/">Bate-papo</a>
        <div class="collapse navbar-collapse">
            <ul class="navbar-nav me-auto">
                <li class="nav-item"><a class="nav-link" href="/cadastroUsuario.html">Cadastro de Usuarios</a></li>
                <li class="nav-item"><a class="nav-link" href="/batepapo">Bate-papo</a></li>
                <li class="nav-item"><a class="nav-link" href="/logout">Sair</a></li>
            </ul>
            <span class="navbar-text text-secondary small">
                ${nome} | ultimo acesso: ${ultimoAcesso || 'nenhum'}
            </span>
        </div>
    </div>
</nav>`;
}

const rodape = `<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js"></script>
</body></html>`;

// login - OK
app.get('/login', (req, res) => {
    const ultimo = req.cookies.ultimoAcesso || 'nenhum acesso anterior';
    res.write(cabecalho('Login'));
    res.write(`
    <div class="container mt-5" style="max-width:400px">
        <h4>Login</h4>
        <form method="POST" action="/login" class="mt-3">
            <div class="mb-2">
                <label>Email</label>
                <input type="email" name="email" class="form-control" required>
            </div>
            <div class="mb-3">
                <label>Senha</label>
                <input type="password" name="senha" class="form-control" required>
            </div>
            <button class="btn btn-dark w-100">Entrar</button>
        </form>
        <p class="text-muted mt-3 small">Ultimo acesso: ${ultimo}</p>
    </div>`);
    res.write(rodape);
    res.end();
});

app.post('/login', (req, res) => {
    const { email, senha } = req.body;
    if (email === 'admin@teste.com.br' && senha === 'admin') {
        req.session.logado = true;
        req.session.nomeUsuario = 'Admin';
        res.cookie('ultimoAcesso', new Date().toLocaleString('pt-BR'), {
            maxAge: 1000 * 60 * 60 * 24 * 30,
            httpOnly: true
        });
        res.redirect('/');
    } else {
        const ultimo = req.cookies.ultimoAcesso || 'nenhum acesso anterior';
        res.write(cabecalho('Login'));
        res.write(`
        <div class="container mt-5" style="max-width:400px">
            <h4>Login</h4>
            <div class="alert alert-danger mt-2">Email ou senha incorretos</div>
            <form method="POST" action="/login" class="mt-3">
                <div class="mb-2">
                    <label>Email</label>
                    <input type="email" name="email" class="form-control" value="${email}" required>
                </div>
                <div class="mb-3">
                    <label>Senha</label>
                    <input type="password" name="senha" class="form-control" required>
                </div>
                <button class="btn btn-dark w-100">Entrar</button>
            </form>
            <p class="text-muted mt-3 small">Ultimo acesso: ${ultimo}</p>
        </div>`);
        res.write(rodape);
        res.end();
    }
});

app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

// home - OK
app.get('/', checarLogin, (req, res) => {
    const nome = req.session.nomeUsuario;
    const ultimo = req.cookies.ultimoAcesso || 'nenhum';
    res.write(cabecalho('Menu'));
    res.write(menu(nome, ultimo));
    res.write(`
    <div class="container mt-4">
        <h4>Bem vindo, ${nome}!</h4>
        <p>Ultimo acesso: <strong>${ultimo}</strong></p>
        <a href="/cadastroUsuario.html" class="btn btn-secondary me-2">Cadastro de Usuarios</a>
        <a href="/batepapo" class="btn btn-dark">Bate-papo</a>
    </div>`);
    res.write(rodape);
    res.end();
});

// cadastro - OK
app.get('/cadastroUsuario.html', checarLogin, (req, res) => {
    const nome = req.session.nomeUsuario;
    const ultimo = req.cookies.ultimoAcesso || '';
    const opts = assuntos.map(a => `<option value="${a}">${a}</option>`).join('');

    res.write(cabecalho('Cadastro de Usuarios'));
    res.write(menu(nome, ultimo));
    res.write(`
    <div class="container mt-4">
        <h4>Cadastro de Usuarios</h4>
        <form method="POST" action="/cadastrarUsuario" class="mt-3 border p-3 rounded">
            <div class="mb-2">
                <label>Nome</label>
                <input type="text" name="nome" class="form-control" required>
            </div>
            <div class="mb-2">
                <label>Data de Nascimento</label>
                <input type="date" name="dataNasc" class="form-control" required>
            </div>
            <div class="mb-2">
                <label>Nickname</label>
                <input type="text" name="nick" class="form-control" required>
            </div>
            <div class="mb-3">
                <label>Assunto preferido</label>
                <select name="assunto" class="form-select">
                    <option value="">Selecione...</option>
                    ${opts}
                </select>
            </div>
            <button class="btn btn-dark">Cadastrar</button>
        </form>
    </div>`);
    res.write(rodape);
    res.end();
});

app.post('/cadastrarUsuario', checarLogin, (req, res) => {
    const { nome, dataNasc, nick, assunto } = req.body;
    const nomeAdmin = req.session.nomeUsuario;
    const ultimo = req.cookies.ultimoAcesso || '';
    const opts = assuntos.map(a => `<option value="${a}">${a}</option>`).join('');

    let erros = [];
    if (!nome || nome.trim() == '') erros.push('Nome obrigatorio');
    if (!dataNasc) erros.push('Data de nascimento obrigatoria');
    if (!nick || nick.trim() == '') erros.push('Nickname obrigatorio');
    if (!assunto || assunto == '') erros.push('Selecione um assunto');

    if (erros.length > 0) {
        res.write(cabecalho('Cadastro de Usuarios'));
        res.write(menu(nomeAdmin, ultimo));
        res.write(`
        <div class="container mt-4">
            <h4>Cadastro de Usuarios</h4>
            <div class="alert alert-danger mt-2">
                ${erros.map(e => `<div>${e}</div>`).join('')}
            </div>
            <form method="POST" action="/cadastrarUsuario" class="mt-3 border p-3 rounded">
                <div class="mb-2">
                    <label>Nome</label>
                    <input type="text" name="nome" class="form-control ${!nome ? 'is-invalid' : ''}" value="${nome || ''}">
                </div>
                <div class="mb-2">
                    <label>Data de Nascimento</label>
                    <input type="date" name="dataNasc" class="form-control ${!dataNasc ? 'is-invalid' : ''}" value="${dataNasc || ''}">
                </div>
                <div class="mb-2">
                    <label>Nickname</label>
                    <input type="text" name="nick" class="form-control ${!nick ? 'is-invalid' : ''}" value="${nick || ''}">
                </div>
                <div class="mb-3">
                    <label>Assunto preferido</label>
                    <select name="assunto" class="form-select ${!assunto ? 'is-invalid' : ''}">
                        <option value="">Selecione...</option>
                        ${opts}
                    </select>
                </div>
                <button class="btn btn-dark">Cadastrar</button>
            </form>
        </div>`);
        res.write(rodape);
        res.end();
    } else {
        usuarios.push({ nome: nome.trim(), dataNasc, nick: nick.trim(), assunto });

        res.write(cabecalho('Usuarios Cadastrados'));
        res.write(menu(nomeAdmin, ultimo));
        res.write(`
        <div class="container mt-4">
            <h4>Usuarios Cadastrados</h4>
            <p class="text-success">Usuario <strong>${nome.trim()}</strong> cadastrado com sucesso!</p>
            <table class="table table-bordered table-striped mt-3">
                <thead class="table-dark">
                    <tr><th>#</th><th>Nome</th><th>Nascimento</th><th>Nickname</th><th>Assunto</th></tr>
                </thead>
                <tbody>`);

        for (let i = 0; i < usuarios.length; i++) {
            const u = usuarios[i];
            const data = new Date(u.dataNasc + 'T00:00:00').toLocaleDateString('pt-BR');
            res.write(`<tr>
                <td>${i+1}</td>
                <td>${u.nome}</td>
                <td>${data}</td>
                <td>${u.nick}</td>
                <td>${u.assunto}</td>
            </tr>`);
        }

        res.write(`</tbody></table>
            <a href="/cadastroUsuario.html" class="btn btn-secondary me-2">Novo Cadastro</a>
            <a href="/" class="btn btn-outline-secondary">Menu</a>
        </div>`);
        res.write(rodape);
        res.end();
    }
});

// bate-papo - OK
app.get('/batepapo', checarLogin, (req, res) => {
    const nome = req.session.nomeUsuario;
    const ultimo = req.cookies.ultimoAcesso || '';
    const assuntoEscolhido = req.query.assunto || '';
    const opts = assuntos.map(a => `<option value="${a}" ${a == assuntoEscolhido ? 'selected' : ''}>${a}</option>`).join('');

    res.write(cabecalho('Bate-papo'));
    res.write(menu(nome, ultimo));
    res.write(`
    <div class="container mt-4">
        <h4>Bate-papo</h4>
        <form method="GET" action="/batepapo" class="d-flex gap-2 align-items-end mt-3">
            <div>
                <label>Escolha o assunto</label>
                <select name="assunto" class="form-select">
                    <option value="">Selecione...</option>
                    ${opts}
                </select>
            </div>
            <button class="btn btn-dark">Filtrar</button>
        </form>`);

    if (assuntoEscolhido) {
        const msgs = mensagens.filter(m => m.assunto == assuntoEscolhido);
        const usrs = usuarios.filter(u => u.assunto == assuntoEscolhido);
        const optsUsuarios = usrs.map(u => `<option value="${u.nick}">${u.nick}</option>`).join('');

        res.write(`<hr><h5>Mensagens - ${assuntoEscolhido}</h5>`);

        if (msgs.length == 0) {
            res.write(`<p class="text-muted">Nenhuma mensagem ainda.</p>`);
        } else {
            for (let i = 0; i < msgs.length; i++) {
                const m = msgs[i];
                res.write(`
                <div class="border rounded p-3 mb-2" style="max-width:600px; background:#f9f9f9">
                    <p class="mb-1">${m.mensagem}</p>
                    <small class="text-danger">postado em: ${m.dataHora}</small>
                    <br><strong>${m.usuario}</strong>
                </div>`);
            }
        }

        res.write(`
        <div class="border p-3 mt-3" style="max-width:600px">
            <strong>Enviar Mensagem:</strong>
            <form method="POST" action="/postarMensagem" class="mt-2">
                <input type="hidden" name="assunto" value="${assuntoEscolhido}">
                <div class="row g-2">
                    <div class="col-md-4">
                        <label>Usuario</label>
                        <select name="usuario" class="form-select">
                            <option value="">Selecione...</option>
                            ${optsUsuarios}
                        </select>
                    </div>
                    <div class="col-md-6">
                        <label>Mensagem</label>
                        <input type="text" name="mensagem" class="form-control">
                    </div>
                    <div class="col-md-2 d-flex align-items-end">
                        <button class="btn btn-dark w-100">Enviar</button>
                    </div>
                </div>
            </form>
        </div>`);
    }

    res.write(`</div>`);
    res.write(rodape);
    res.end();
});

app.post('/postarMensagem', checarLogin, (req, res) => {
    const { usuario, mensagem, assunto } = req.body;
    const nome = req.session.nomeUsuario;
    const ultimo = req.cookies.ultimoAcesso || '';

    const semUsuario = !usuario || usuario.trim() == '';
    const semMensagem = !mensagem || mensagem.trim() == '';

    const msgs = mensagens.filter(m => m.assunto == assunto);
    const usrs = usuarios.filter(u => u.assunto == assunto);
    const optsUsuarios = usrs.map(u =>
        `<option value="${u.nick}" ${u.nick == usuario ? 'selected' : ''}>${u.nick}</option>`
    ).join('');

    if (semUsuario || semMensagem) {
        res.write(cabecalho('Bate-papo'));
        res.write(menu(nome, ultimo));
        res.write(`<div class="container mt-4">
            <h4>Bate-papo - ${assunto}</h4>`);

        if (msgs.length == 0) {
            res.write(`<p class="text-muted">Nenhuma mensagem ainda.</p>`);
        } else {
            for (let i = 0; i < msgs.length; i++) {
                const m = msgs[i];
                res.write(`
                <div class="border rounded p-3 mb-2" style="max-width:600px; background:#f9f9f9">
                    <p class="mb-1">${m.mensagem}</p>
                    <small class="text-danger">postado em: ${m.dataHora}</small>
                    <br><strong>${m.usuario}</strong>
                </div>`);
            }
        }

        res.write(`
        <div class="border p-3 mt-3" style="max-width:600px">
            <strong>Enviar Mensagem:</strong>
            <div class="alert alert-danger mt-2 mb-2">
                ${semUsuario ? '<div>Selecione um usuario</div>' : ''}
                ${semMensagem ? '<div>Preencha a mensagem</div>' : ''}
            </div>
            <form method="POST" action="/postarMensagem">
                <input type="hidden" name="assunto" value="${assunto}">
                <div class="row g-2">
                    <div class="col-md-4">
                        <label>Usuario</label>
                        <select name="usuario" class="form-select ${semUsuario ? 'is-invalid' : ''}">
                            <option value="">Selecione...</option>
                            ${optsUsuarios}
                        </select>
                    </div>
                    <div class="col-md-6">
                        <label>Mensagem</label>
                        <input type="text" name="mensagem" class="form-control ${semMensagem ? 'is-invalid' : ''}" value="${mensagem || ''}">
                    </div>
                    <div class="col-md-2 d-flex align-items-end">
                        <button class="btn btn-dark w-100">Enviar</button>
                    </div>
                </div>
            </form>
        </div>
        <a href="/batepapo" class="btn btn-outline-secondary btn-sm mt-3">Voltar</a>
        </div>`);
        res.write(rodape);
        res.end();
    } else {
        const dataHora = new Date().toLocaleString('pt-BR');
        mensagens.push({ usuario: usuario.trim(), mensagem: mensagem.trim(), assunto, dataHora });
        res.redirect('/batepapo?assunto=' + encodeURIComponent(assunto));
    }
});
// start - OK
app.listen(porta, () => {
    console.log('servidor rodando na porta ' + porta);
});
