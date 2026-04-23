# AgendaFlow

# Manual do Usuário — AgendaFlow
### Sistema Web de Agendamento e Gestão

## Índice

1. [Introdução](#1-introdução)
2. [Requisitos do Sistema](#2-requisitos-do-sistema)
3. [Instalação e Configuração](#3-instalação-e-configuração)
4. [Primeiros Passos](#4-primeiros-passos)
5. [Funcionalidades](#5-funcionalidades)
   - 5.1 [Dashboard](#51-dashboard)
   - 5.2 [Agenda Visual](#52-agenda-visual)
   - 5.3 [Agendamentos](#53-agendamentos)
   - 5.4 [Clientes](#54-clientes)
   - 5.5 [Espaços](#55-espaços)
   - 5.6 [Integração com Google Agenda](#56-integração-com-google-agenda)
6. [Status e Cores](#6-status-e-cores)
7. [Perguntas Frequentes](#7-perguntas-frequentes)

---

## 1. Introdução

O **AgendaFlow** é um sistema web completo para agendamento e gestão de atendimentos. Ele foi desenvolvido para simplificar a organização de horários, espaços e compromissos, oferecendo uma interface visual intuitiva, lembretes automáticos por e-mail e integração com o Google Agenda.

**Principais benefícios:**
- Centralização de todos os agendamentos em um só lugar
- Visualização por status e cores em tempo real
- Lembretes automáticos para reduzir faltas e atrasos
- Sincronização bidirecional com o Google Agenda
- Controle de espaços físicos e disponibilidade
- Acesso por computador, tablet ou celular (interface responsiva)

---

## 2. Requisitos do Sistema

### Para rodar localmente:
| Componente | Versão mínima |
|---|---|
| Node.js | 18.x ou superior |
| MySQL | 8.0 ou superior |
| Navegador | Chrome 90+, Firefox 88+, Edge 90+ |

### Para usar online:
Apenas um navegador moderno é suficiente.

---

## 3. Instalação e Configuração

### 3.1 Banco de Dados

1. Acesse o MySQL e execute o script de criação:
```sql
SOURCE /caminho/agendaflow/database/schema.sql;
```

2. Verifique se as tabelas foram criadas:
```sql
USE agendaflow;
SHOW TABLES;
```

### 3.2 Backend

1. Acesse a pasta do backend:
```bash
cd agendaflow/backend
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```
Abra o arquivo `.env` e preencha:
- `DB_PASSWORD` — senha do seu MySQL
- `JWT_SECRET` — uma chave secreta aleatória (ex: use `openssl rand -hex 32`)
- `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` — ver seção 5.6
- `EMAIL_USER` e `EMAIL_PASS` — para envio de lembretes (opcional)

4. Inicie o servidor:
```bash
npm start
```
Você verá a mensagem: `🗓️ AgendaFlow — Backend rodando em: http://localhost:3001`

### 3.3 Frontend

O frontend é composto por arquivos HTML/CSS/JS estáticos. Você pode:

**Opção A — Direto no navegador:** Abra o arquivo `frontend/index.html` no navegador.

**Opção B — Via servidor Node (recomendado):** O backend já serve os arquivos estáticos automaticamente. Acesse `http://localhost:3001`.

---

## 4. Primeiros Passos

### 4.1 Criar uma conta

1. Acesse o sistema pelo navegador
2. Na tela de login, clique em **"Criar conta"**
3. Preencha nome, e-mail e senha (mínimo 6 caracteres)
4. Clique em **"Criar conta"**
5. Após o cadastro, faça login com seu e-mail e senha

### 4.2 Login

1. Insira seu e-mail e senha
2. Clique em **"Entrar"** (ou pressione Enter)
3. Você será redirecionado para o **Dashboard**

---

## 5. Funcionalidades

### 5.1 Dashboard

A tela inicial apresenta um resumo do dia e do sistema:

| Elemento | Descrição |
|---|---|
| **Total hoje** | Número de agendamentos do dia atual |
| **Confirmados** | Agendamentos confirmados hoje |
| **Pendentes** | Agendamentos aguardando confirmação |
| **Cancelados** | Agendamentos cancelados hoje |
| **Próximos agendamentos** | Lista dos próximos 10 compromissos |
| **Legenda de status** | Referência visual das cores |

---

### 5.2 Agenda Visual

Acesse pelo menu lateral em **"Agenda"**.

#### Visualização Semanal
- Exibe os 7 dias da semana atual
- Cada coluna representa um dia, dividido por horas (7h às 21h)
- Os agendamentos aparecem coloridos conforme o status
- **Clique em uma célula vazia** para criar um novo agendamento naquele horário

#### Visualização Mensal
- Exibe o mês completo em grade
- Cada dia mostra até 3 eventos
- **Clique em um dia** para criar novo agendamento

#### Navegação
- **‹ Anterior / Próximo ›** — avança ou recua semana/mês
- **Hoje** — retorna ao período atual
- **Semana / Mês** — alterna o modo de exibição

---

### 5.3 Agendamentos

Acesse pelo menu lateral em **"Agendamentos"** para ver a lista completa.

#### Criar um Agendamento

1. Clique no botão **"＋ Novo Agendamento"** (no topo ou na lista)
2. Preencha os campos:
   - **Título** *(obrigatório)* — nome do compromisso
   - **Data/Hora Início** e **Data/Hora Fim** *(obrigatórios)*
   - **Cliente** — selecione da lista cadastrada (opcional)
   - **Espaço** — selecione o local do atendimento (opcional)
   - **Status** — situação atual do agendamento
   - **Descrição** — observações adicionais
3. Clique em **"💾 Salvar"**

#### Editar um Agendamento

Na coluna de ações da tabela, clique em ✏️. O formulário será aberto com os dados preenchidos. Faça as alterações e clique em **"💾 Salvar"**.

#### Excluir um Agendamento

Clique em 🗑️ na coluna de ações e confirme a exclusão.

#### Filtrar por Status

Use o seletor **"Todos os status"** no topo da lista para filtrar agendamentos por situação.

#### Sincronizar com Google Agenda

Clique em 🔗 em qualquer agendamento da lista. O evento será criado/atualizado no seu Google Agenda (necessário ter conectado previamente — ver seção 5.6).

---

### 5.4 Clientes

Acesse pelo menu lateral em **"Clientes"**.

#### Cadastrar Cliente

1. Clique em **"＋ Novo"**
2. Preencha os dados:
   - **Nome** *(obrigatório)*
   - **E-mail** — usado para envio de lembretes automáticos
   - **Telefone**
   - **Observações**
3. Clique em **"💾 Salvar"**

#### Buscar Cliente

Use a barra de pesquisa para filtrar clientes por nome, e-mail ou telefone em tempo real.

#### Editar / Excluir

Use os botões ✏️ e 🗑️ na coluna de ações.

---

### 5.5 Espaços

Acesse pelo menu lateral em **"Espaços"**.

Espaços representam os locais físicos onde os atendimentos ocorrem (salas, consultórios, laboratórios, etc.).

#### Cadastrar Espaço

1. Clique em **"＋ Novo"**
2. Preencha:
   - **Nome** *(obrigatório)* — ex: "Sala 01", "Consultório A"
   - **Capacidade** — número de pessoas
   - **Ativo** — se o espaço está disponível para uso
   - **Descrição** — informações adicionais
3. Clique em **"💾 Salvar"**

> **Importante:** O sistema verifica automaticamente conflitos de horário ao criar um agendamento para um espaço. Se já houver outro agendamento ativo no mesmo horário, ele bloqueará a criação e exibirá um aviso.

---

### 5.6 Integração com Google Agenda

Acesse pelo menu lateral em **"Google Agenda"**.

#### Configurar a integração (passo a passo para o administrador)

1. Acesse o [Google Cloud Console](https://console.cloud.google.com)
2. Crie um novo projeto
3. Vá em **APIs e Serviços → Biblioteca** e ative a **Google Calendar API**
4. Vá em **APIs e Serviços → Credenciais** e clique em **"Criar credenciais → ID do cliente OAuth 2.0"**
5. Escolha **"Aplicativo da Web"**
6. Em **"URIs de redirecionamento autorizados"**, adicione:
   `http://localhost:3001/api/google/callback`
7. Copie o **Client ID** e o **Client Secret** para o arquivo `.env`

#### Conectar sua conta

1. Na página **Google Agenda**, clique em **"Conectar Google Agenda"**
2. Você será redirecionado para a tela de autorização do Google
3. Faça login com sua conta Google e conceda as permissões
4. Você será redirecionado de volta ao AgendaFlow com a mensagem de sucesso

#### Sincronizar agendamentos

Após conectar, na tela de **Agendamentos**, clique em 🔗 em qualquer linha para sincronizar aquele compromisso com o Google Agenda.

> **Lembretes automáticos:** O Google Agenda configurará automaticamente um lembrete por e-mail 24 horas antes e uma notificação pop-up 30 minutos antes de cada evento sincronizado.

---

## 6. Status e Cores

O sistema utiliza cores para identificar visualmente a situação de cada agendamento:

| Status | Cor | Significado |
|---|---|---|
| 🔵 **Agendado** | Azul `#2563EB` | Agendamento realizado, aguardando confirmação |
| 🟢 **Confirmado** | Verde `#10B981` | Cliente confirmou o agendamento |
| 🟡 **Pendente** | Amarelo `#F59E0B` | Aguardando resposta ou ação |
| 🔴 **Cancelado** | Vermelho `#EF4444` | Agendamento foi cancelado |
| 🟩 **Concluído** | Verde escuro `#059669` | Atendimento foi realizado |
| ⚫ **Bloqueado** | Cinza `#6B7280` | Horário indisponível |

---

## 7. Perguntas Frequentes

**P: O sistema envia lembretes automaticamente?**  
R: Sim. O sistema verifica a cada hora se há agendamentos nas próximas 24 horas e envia e-mail automático para o cliente cadastrado. Para isso, é necessário configurar as credenciais de e-mail no arquivo `.env`.

**P: Posso usar o sistema em celular?**  
R: Sim. A interface é responsiva e se adapta a diferentes tamanhos de tela.

**P: O que acontece se tentar agendar um espaço já ocupado?**  
R: O sistema detecta automaticamente o conflito e exibe um aviso, bloqueando a criação.

**P: Posso ter mais de um usuário no sistema?**  
R: Sim. Cada usuário tem sua própria conta, agenda e pode conectar seu próprio Google Agenda.

**P: Os dados são privados entre usuários?**  
R: Sim. Cada usuário só visualiza e gerencia seus próprios agendamentos.

---

*AgendaFlow — Sistema Web de Agendamento e Gestão*  
