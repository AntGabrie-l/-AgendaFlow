-- ============================================
-- AgendaFlow - Schema do Banco de Dados MySQL
-- ============================================

CREATE DATABASE IF NOT EXISTS agendaflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE agendaflow;

-- Tabela de usuários (administradores do sistema)
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    google_refresh_token TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabela de clientes
CREATE TABLE clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150),
    telefone VARCHAR(20),
    observacoes TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabela de espaços (salas, consultórios, etc.)
CREATE TABLE espacos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    capacidade INT DEFAULT 1,
    ativo BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de status dos agendamentos
CREATE TABLE status_agendamento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(50) NOT NULL,
    cor VARCHAR(7) NOT NULL,
    descricao VARCHAR(100)
);

-- Inserir status padrão
INSERT INTO status_agendamento (nome, cor, descricao) VALUES
('Agendado',  '#2563EB', 'Agendamento realizado, aguardando confirmação'),
('Confirmado','#10B981', 'Agendamento confirmado pelo cliente'),
('Pendente',  '#F59E0B', 'Aguardando resposta ou ação'),
('Cancelado', '#EF4444', 'Agendamento cancelado'),
('Concluído', '#059669', 'Atendimento finalizado'),
('Bloqueado', '#6B7280', 'Horário indisponível');

-- Tabela de agendamentos
CREATE TABLE agendamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT,
    espaco_id INT,
    usuario_id INT NOT NULL,
    status_id INT NOT NULL DEFAULT 1,
    titulo VARCHAR(150) NOT NULL,
    descricao TEXT,
    data_inicio DATETIME NOT NULL,
    data_fim DATETIME NOT NULL,
    google_event_id VARCHAR(255),
    lembrete_enviado BOOLEAN DEFAULT FALSE,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE SET NULL,
    FOREIGN KEY (espaco_id) REFERENCES espacos(id) ON DELETE SET NULL,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (status_id) REFERENCES status_agendamento(id)
);

-- Tabela de bloqueios de horários
CREATE TABLE bloqueios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    espaco_id INT,
    motivo VARCHAR(200),
    data_inicio DATETIME NOT NULL,
    data_fim DATETIME NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (espaco_id) REFERENCES espacos(id) ON DELETE SET NULL
);

-- Tabela de lembretes
CREATE TABLE lembretes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    agendamento_id INT NOT NULL,
    tipo ENUM('email', 'sistema') NOT NULL DEFAULT 'email',
    enviado_em TIMESTAMP,
    status ENUM('pendente', 'enviado', 'falhou') DEFAULT 'pendente',
    FOREIGN KEY (agendamento_id) REFERENCES agendamentos(id) ON DELETE CASCADE
);

-- Tabela de configurações da agenda
CREATE TABLE configuracoes_agenda (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT UNIQUE NOT NULL,
    horario_inicio TIME DEFAULT '08:00:00',
    horario_fim TIME DEFAULT '18:00:00',
    duracao_padrao_minutos INT DEFAULT 60,
    dias_funcionamento JSON DEFAULT '["seg","ter","qua","qui","sex"]',
    antecedencia_lembrete_horas INT DEFAULT 24,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Índices para performance
CREATE INDEX idx_agendamentos_data ON agendamentos(data_inicio, data_fim);
CREATE INDEX idx_agendamentos_cliente ON agendamentos(cliente_id);
CREATE INDEX idx_agendamentos_espaco ON agendamentos(espaco_id);
CREATE INDEX idx_bloqueios_data ON bloqueios(data_inicio, data_fim);
