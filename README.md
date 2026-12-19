# 🚗 DetranFácil — Redesign do Portal DETRAN-PE

> Proposta de redesign de interface (UI/UX) do portal de serviços do DETRAN-PE.
> **Projeto acadêmico** · Ciência da Computação · Uninassau · Pernambuco

Interface moderna, responsiva e acessível, com **front-end em HTML, CSS e JavaScript**, uma **API em Node.js** e **validações em Python**. O site também funciona sozinho: basta abrir o HTML no navegador.

---

## 📌 Sobre o projeto

O objetivo é propor um portal mais claro e fácil de usar para o cidadão pernambucano, mantendo a identidade visual do DETRAN-PE (cabeçalho azul, banner rotativo, faixa de quatro cores, seções "Sempre alerta" e "Notícias").

### Problemas observados no portal atual

- Excesso de informação, sem hierarquia visual clara
- Menus e rodapé com muitos links, difíceis de percorrer
- Pouca atenção à acessibilidade (contraste, tamanho de fonte, teclado)
- Experiência ruim no celular
- Pouco retorno visual durante as ações do usuário

### O que a proposta muda

- Serviços agrupados por categoria, com busca e filtros
- Acesso rápido aos serviços mais usados
- Formulários com validação por campo e mensagens que dizem como corrigir
- Layout adaptado para celular, tablet e computador
- Ferramentas de acessibilidade sempre visíveis

---

## ✨ Funcionalidades

| Área | O que tem |
|---|---|
| **Topo** | Faixa de acessibilidade (alto contraste, aumentar e diminuir fonte) |
| **Cabeçalho** | Logo, menu com submenus, busca com sugestões em tempo real e botão de login |
| **Banner** | Carrossel com 3 destaques, setas, bolinhas, botão de pausa e pausa ao passar o mouse ou focar com o teclado |
| **Protocolo Digital e Portal de Serviços** | Atalhos para os dois principais canais do órgão |
| **Serviços mais acessados** | Cartões de acesso rápido |
| **Todos os serviços** | Filtro por categoria (Documentação, Transferência, Consultas, Habilitação) |
| **Janelas de serviço** | Passo a passo, formulário com máscara e validação (placa, RENAVAM e CPF) |
| **Solicitações e acompanhamento** | Protocolo gerado ao enviar um serviço e linha do tempo com andamento simulado |
| **Notícias** e **Sempre alerta** | Cartões com imagem e listas por área |
| **Perguntas frequentes** | Sanfona e quadro de prazos do CRLV |
| **Assistente** | Chat simples com respostas por palavra-chave |
| **Rodapé** | Faixa de quatro cores, atendimento, links úteis e identificação do governo |

### ♿ Acessibilidade

- Alto contraste e ajuste do tamanho da fonte
- Foco do teclado sempre visível
- Janelas com foco preso e retorno do foco ao fechar (tecla `Esc` fecha)
- Erros de formulário ligados ao campo (`aria-describedby`, `aria-invalid`)
- Respeita `prefers-reduced-motion` (o carrossel não avança sozinho)
- Botões de carrossel com área de toque maior

---

### 🎨 Design e movimento

- Ícones em **SVG** com traço único, no lugar de emojis
- Animações curtas com curva `ease-out` própria, apenas em `transform` e `opacity`; botões e cartões respondem ao clique
- Entrada do banner uma única vez, abertura da janela e dos menus em menos de 250 ms, FAQ com abertura suave
- Cores revisadas para contraste de texto (mínimo 4,5:1), sem faixas coloridas laterais nos cartões
- Seleção de texto, cursor e barra de rolagem com as cores do portal

---

## 🛠️ Tecnologias

| Tecnologia | Uso |
|---|---|
| `HTML5`, `CSS3`, `JavaScript` | Front-end, sem bibliotecas |
| `Node.js` + `Express` | Servidor de arquivos e API |
| `Python 3` | Validação de placa, RENAVAM e CPF (só biblioteca padrão) |
| `SQLite` (`node:sqlite`) | Banco das solicitações (Node 22.13+; sem isso, usa a memória) |
| `unittest` e `node:test` | Testes do validador e da API |
| `Google Fonts` | Tipografia (Public Sans) |

As imagens estão **embutidas no próprio HTML** (base64).

### Como as partes conversam

```
Navegador ──► Node.js (Express) ──► Python (validador.py)
 (public/)      /api/solicitacoes     dígitos verificadores
                /api/protocolo
                      │
                      └──► SQLite (data/detran.db)
```

Quando o servidor não está rodando (por exemplo, ao abrir o HTML com duplo clique), o site continua funcionando e confere apenas o tamanho dos campos.

---

## 📁 Estrutura

```
detran-redesign/
│
├── public/
│   └── detran_do_amor.html   # Front-end completo (HTML + CSS + JS + imagens)
├── server/
│   ├── index.js              # Servidor Express e rotas da API
│   ├── db.js                 # Banco SQLite (ou memória)
│   └── api.test.js           # Testes da API
├── python/
│   ├── validador.py          # Validação de placa, RENAVAM e CPF
│   └── test_validador.py     # Testes
├── data/                     # Banco criado automaticamente (não vai para o Git)
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

---

## 🚀 Como rodar

### Opção 1 — só o site

Abra `public/detran_do_amor.html` no navegador. Não precisa instalar nada.

### Opção 2 — site + API + Python

Requisitos: **Node.js 18+** (testado na versão 22) e **Python 3**.

```bash
git clone https://github.com/seu-usuario/detran-redesign.git
cd detran-redesign
npm install
npm start
```

Abra http://localhost:3000.

- No Windows o servidor chama `python`; no Linux e no Mac, `python3`. Para usar outro comando, defina a variável `PYTHON`.
- Variáveis opcionais: `PORT`, `PYTHON`, `DB_PATH` (arquivo do banco) e `ETAPA_SEGUNDOS` (velocidade da simulação do andamento, padrão 20).
- Se o seu Node for anterior ao 22.13, o servidor avisa e guarda as solicitações só na memória.

### Testes

```bash
npm test
```

No Windows, se `python3` não existir, use `python -m unittest discover -s python -v`.

---

## 🔌 API

| Método e rota | O que faz |
|---|---|
| `GET /api/saude` | Verifica se o servidor está no ar |
| `POST /api/validar` | Recebe `placa`, `renavam` e/ou `cpf` e devolve `{ ok, msg }` para cada campo |
| `POST /api/solicitacoes` | Recebe `servico` e, quando houver, `placa`, `renavam` e `cpf`. Valida com o Python, gera o protocolo (ex.: `PE2026123456`) e grava no banco. Responde `201`, ou `422` com os erros por campo |
| `GET /api/protocolo/:codigo` | Consulta por protocolo ou placa e devolve o andamento **simulado** pelo tempo desde o registro. Responde `404` se não existir |

Exemplo:

```bash
curl -X POST http://localhost:3000/api/validar \
  -H "Content-Type: application/json" \
  -d '{"placa":"BRA2E23","renavam":"12345678900","cpf":"529.982.247-25"}'
```

**Valores de teste válidos** (números fictícios, só para demonstração): placa `BRA2E23` ou `ABC1234`, RENAVAM `12345678900`, CPF `529.982.247-25`. Com o servidor ligado, RENAVAM e CPF com dígito verificador errado são recusados.

Cuidados da API: tamanho máximo do corpo da requisição, só os campos esperados são enviados ao Python, o Python roda sem shell e com tempo limite de 3 segundos. O banco guarda apenas protocolo, serviço, placa e data: **CPF e RENAVAM não são armazenados** (LGPD).

---

## 🧩 Como personalizar

No front-end (`public/detran_do_amor.html`):

- **Cores:** variáveis em `:root` no início do CSS (`--blue`, `--navy`, `--yellow` etc.)
- **Serviços:** lista `S` no JavaScript (título, descrição, categoria, campos e passos)
- **Perguntas frequentes:** lista `FAQ`
- **Blocos "Sempre alerta":** lista `SA`
- **Respostas do assistente:** objeto `BOT`
- **Slides do banner:** blocos `.sl` dentro de `#tr` (se mudar a quantidade, ajuste `N` no JavaScript)

---

## ⚠️ Limitações

- A validação confere o formato e os dígitos verificadores, mas **não consulta nenhuma base real**.
- O andamento dos protocolos é **simulado** pelo tempo e nenhum órgão real recebe as solicitações.
- Os dados de serviços e notícias são **ilustrativos**. Nenhuma informação é enviada a lugar nenhum.
- O login é simulado.
- Os menus levam a seções da própria página; não existem páginas internas.
- Os textos das notícias estão incompletos de propósito, apenas como exemplo.
- O quadro de prazos do CRLV foi copiado do portal oficial e deve ser conferido antes de qualquer uso real.

### Próximos passos

- Trocar fotos de outros países por imagens de Pernambuco
- Criar páginas internas para cada serviço
- Testar com leitor de tela e em dispositivos reais

---

## 👥 Equipe

| Nome | Função |
|---|---|
| [Eu] | Design & Desenvolvimento |
| [Eu] | Pesquisa & UX |
| [Eu] | Conteúdo & Apresentação |

> Projeto orientado por [Raíssa] — [UX/UI]

---

## 📚 Referências

- [Diretrizes de Acessibilidade WCAG 2.1](https://www.w3.org/TR/WCAG21/)
- [Nielsen Norman Group — Government UX](https://www.nngroup.com/articles/government-ux/)
- [Portal oficial DETRAN-PE](https://www.detran.pe.gov.br) *(objeto de estudo)*
- [Gov.br Design System](https://www.gov.br/ds/home)
- Princípios de design aplicados a partir de [Impeccable](https://github.com/pbakaus/impeccable), [Taste Skill](https://github.com/Leonxlnx/taste-skill) e [Emil Kowalski — skill](https://github.com/emilkowalski/skill) *(nenhum código foi copiado)*

---

## ⚖️ Aviso legal

Este projeto é **estritamente acadêmico** e não possui vínculo com o DETRAN-PE nem com o Governo do Estado de Pernambuco. Logos, marcas e fotos pertencem aos seus respectivos donos e foram usados apenas para fins educacionais e ilustrativos. A foto da caminhada ecológica traz o crédito de Antonio Andrade (alipertinho.com).

---

<p align="center">
  Feito com ☕ e indignação com UX ruim em Pernambuco 🦁
</p>
