const express = require('express');
const mysql = require('mysql2');
const path = require('path');
const app = express();

app.use(express.json());

// Serve os arquivos estáticos (index.html, formulario.html, style.css)
app.use(express.static(__dirname));

// Rota explícita para o formulário
app.get('/formulario.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'formulario.html'));
});

// Configuração compatível com servidor local ou nuvem
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'ifsp',
  database: process.env.DB_NAME || 'catalogo_coquette',
  port: process.env.DB_PORT || 3306,
  ssl: { rejectUnauthorized: false }
});

db.connect((err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados MySQL:', err);
    return;
  }
  console.log('Conectado ao MySQL com sucesso!');
});

// ==========================================
// ROTAS DO PROJETO E COMANDOS JOIN
// ==========================================

// Rota padrão (Lista simples para o formulário)
app.get('/api/lista', (req, res) => {
  db.query('SELECT * FROM personagem', (erro, resultado) => {
    if (erro) return res.status(500).json({ erro: "Erro ao buscar dados do banco" });
    
    const listaFormatada = resultado.map(item => ({
      id: item.id_personagem,
      nome: item.nome,
      resumo: item.resumo_capa,
      imagem: item.imagem_capa,
      detalhes: item.detalhes,
      estilo: item.estilo_caderno,
      galeria: [item.imagem_capa]
    }));
    res.json(listaFormatada);
  });
});

// Inserir novo personagem (POST)
app.post('/api/lista', (req, res) => {
  const { nome, resumo, imagem, detalhes = resumo, estilo = 'white', id_obra = 1 } = req.body;
  const sql = 'INSERT INTO personagem (nome, resumo_capa, imagem_capa, detalhes, estilo_caderno, id_obra) VALUES (?, ?, ?, ?, ?, ?)';
  
  db.query(sql, [nome, resumo, imagem, detalhes, estilo, id_obra], (erro, resultado) => {
    if (erro) return res.status(500).json({ erro: 'Erro ao salvar no banco' });
    res.json({ status: 'sucesso', id: resultado.insertId });
  });
});

// Deletar personagem (DELETE)
app.delete('/api/lista/:id', (req, res) => {
  db.query('DELETE FROM personagem WHERE id_personagem = ?', [req.params.id], (erro) => {
    if (erro) return res.status(500).json({ erro: "Erro ao apagar registo" });
    res.json({ status: "sucesso" });
  });
});

// ROTA 1: INNER JOIN (Personagens e suas Obras) - Usada no index.html
app.get('/api/personagens-obras', (req, res) => {
  const sql = `
    SELECT p.id_personagem, p.nome AS personagem, p.resumo_capa, p.imagem_capa, 
           o.nome_obra, o.tipo_midia
    FROM personagem p
    INNER JOIN obra o ON p.id_obra = o.id_obra;
  `;
  db.query(sql, (erro, resultado) => {
    if (erro) return res.status(500).json({ erro: "Erro no JOIN de obras" });
    res.json(resultado);
  });
});

// ROTA 2: Múltiplos JOINs (Personagens e Tags - Relação N:N)
app.get('/api/personagens-tags', (req, res) => {
  const sql = `
    SELECT p.id_personagem, p.nome AS personagem, t.nome_tag
    FROM personagem p
    INNER JOIN personagem_tag pt ON p.id_personagem = pt.id_personagem
    INNER JOIN tag t ON pt.id_tag = t.id_tag;
  `;
  db.query(sql, (erro, resultado) => {
    if (erro) return res.status(500).json({ erro: "Erro no JOIN de tags" });
    res.json(resultado);
  });
});

// ROTA 3: JOIN Completo com Obra e Galeria
app.get('/api/detalhes-completo/:id', (req, res) => {
  const sql = `
    SELECT p.id_personagem, p.nome AS personagem, p.resumo_capa, p.detalhes, 
           o.nome_obra, o.tipo_midia, g.url_imagem
    FROM personagem p
    INNER JOIN obra o ON p.id_obra = o.id_obra
    LEFT JOIN galeria_imagem g ON p.id_personagem = g.id_personagem
    WHERE p.id_personagem = ?;
  `;
  db.query(sql, [req.params.id], (erro, resultado) => {
    if (erro) return res.status(500).json({ erro: "Erro no JOIN completo" });
    res.json(resultado);
  });
});

// Porta dinâmica para nuvem (Render, etc.) ou local (3000)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor escutando na porta ${PORT}`);
});

// Cria as tabelas automaticamente na nuvem se elas não existirem
const criarTabelasAutomaticamente = () => {
  const sqlObra = `CREATE TABLE IF NOT EXISTS obra (
    id_obra INT AUTO_INCREMENT PRIMARY KEY,
    nome_obra VARCHAR(100) NOT NULL UNIQUE,
    tipo_midia VARCHAR(50) NOT NULL
  );`;

  const sqlPersonagem = `CREATE TABLE IF NOT EXISTS personagem (
    id_personagem BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    resumo_capa VARCHAR(255) NOT NULL,
    imagem_capa VARCHAR(500) NOT NULL,
    detalhes TEXT NOT NULL,
    estilo_caderno VARCHAR(20) DEFAULT 'cream' NOT NULL,
    id_obra INT NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );`;

  db.query(sqlObra, (err) => { if (!err) console.log("Tabela 'obra' pronta!"); });
  db.query(sqlPersonagem, (err) => { if (!err) console.log("Tabela 'personagem' pronta!"); });
};

// Chame esta função dentro do db.connect:
db.connect((err) => {
  if (err) {
    console.error('Erro ao conectar ao MySQL:', err);
    return;
  }
  console.log('Conectado ao MySQL com sucesso!');
  criarTabelasAutomaticamente();
});
