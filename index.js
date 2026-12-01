const express = require('express');
const mysql = require('mysql2');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(__dirname));

app.get('/formulario.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'formulario.html'));
});

// Conexão com o banco de dados na nuvem (Aiven) ou local
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'ifsp',
  database: process.env.DB_NAME || 'catalogo_coquette',
  port: process.env.DB_PORT || 3306,
  ssl: { rejectUnauthorized: false },
  multipleStatements: true
});

function inicializarBancoNaNuvem() {
  const sqlSetup = `
    CREATE TABLE IF NOT EXISTS obra (
      id_obra INT AUTO_INCREMENT PRIMARY KEY,
      nome_obra VARCHAR(100) NOT NULL UNIQUE,
      tipo_midia VARCHAR(50) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS personagem (
      id_personagem BIGINT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(100) NOT NULL,
      resumo_capa VARCHAR(255) NOT NULL,
      imagem_capa VARCHAR(500) NOT NULL,
      detalhes TEXT NOT NULL,
      estilo_caderno VARCHAR(20) DEFAULT 'cream' NOT NULL,
      id_obra INT NOT NULL,
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_personagem_obra FOREIGN KEY (id_obra) REFERENCES obra(id_obra) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS galeria_imagem (
      id_imagem INT AUTO_INCREMENT PRIMARY KEY,
      id_personagem BIGINT NOT NULL,
      url_imagem VARCHAR(500) NOT NULL,
      CONSTRAINT fk_galeria_personagem FOREIGN KEY (id_personagem) REFERENCES personagem(id_personagem) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tag (
      id_tag INT AUTO_INCREMENT PRIMARY KEY,
      nome_tag VARCHAR(50) NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS personagem_tag (
      id_personagem BIGINT NOT NULL,
      id_tag INT NOT NULL,
      PRIMARY KEY (id_personagem, id_tag),
      CONSTRAINT fk_pt_personagem FOREIGN KEY (id_personagem) REFERENCES personagem(id_personagem) ON DELETE CASCADE,
      CONSTRAINT fk_pt_tag FOREIGN KEY (id_tag) REFERENCES tag(id_tag) ON DELETE CASCADE
    );

    INSERT IGNORE INTO obra (id_obra, nome_obra, tipo_midia) VALUES
    (1, 'DC Comics / Batman', 'Quadrinhos'),
    (2, 'One Piece', 'Mangá / Anime'),
    (3, 'LEGO Ninjago', 'Animação'),
    (4, 'Resident Evil', 'Jogo Eletrônico'),
    (5, 'Percy Jackson', 'Literatura'),
    (6, 'Hades', 'Jogo Eletrônico'),
    (7, 'Marvel Comics', 'Quadrinhos'),
    (8, 'Alien Stage', 'Animação Web'),
    (9, 'Sanrio Universe', 'Franquia'),
    (10, 'Kingdom Hearts', 'Jogo Eletrônico'),
    (11, 'Persona 5', 'Jogo Eletrônico'),
    (12, 'Red Dead Redemption 2', 'Jogo Eletrônico'),
    (13, 'Devil May Cry', 'Jogo Eletrônico'),
    (14, 'Bayonetta', 'Jogo Eletrônico'),
    (15, 'Final Fantasy XV', 'Jogo Eletrônico');

    INSERT IGNORE INTO personagem (id_personagem, nome, resumo_capa, imagem_capa, detalhes, estilo_caderno, id_obra) VALUES
    (1, 'Jason Todd', 'o vigilante Red Hood com forte senso de justiça implacável', 'https://i.pinimg.com/736x/8a/1b/2c/8a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d.jpg', 'Ex-Robin com estética marcante em tons escuros e jaqueta de couro.', 'latte', 1),
    (2, 'Trafalgar D. Water Law', 'o Cirurgião da Morte e capitão dos Piratas Heart', 'https://i.pinimg.com/736x/1f/2e/3d/1f2e3d4c5b6a79887766554433221100.jpg', 'Estrategista frio com estética em preto, dourado e marrom café.', 'latte', 2),
    (3, 'Cole', 'o Mestre Elemental da Terra e pilar da equipe ninja', 'https://i.pinimg.com/736x/2a/3b/4c/2a3b4c5d6e7f8091a2b3c4d5e6f70819.jpg', 'Forte, leal e apaixonado por bolo de chocolate.', 'chocolate', 3),
    (4, 'Leon S. Kennedy', 'agente especial sobrevivente de Raccoon City', 'https://i.pinimg.com/736x/3b/4c/5d/3b4c5d6e7f8091a2b3c4d5e6f708192a.jpg', 'Visual editorial clássico com jaqueta de couro marrom e postura impecável.', 'latte', 4),
    (5, 'Annabeth Chase', 'filha de Atena, arquiteta brilhante e estrategista', 'https://i.pinimg.com/736x/4c/5d/6e/4c5d6e7f8091a2b3c4d5e6f708192a3b.jpg', 'Inteligente e determinada, traz charme clássico literário em tons creme.', 'cream', 5),
    (6, 'Zagreus', 'príncipe rebelde do Submundo em busca da verdade', 'https://i.pinimg.com/736x/5d/6e/7f/5d6e7f8091a2b3c4d5e6f708192a3b4c.jpg', 'Carismático e persistente, com detalhes em vermelho escuro e dourado.', 'chocolate', 6),
    (7, 'Feiticeira Escarlate', 'Wanda Maximoff, mestra da Magia do Caos', 'https://i.pinimg.com/736x/6e/7f/80/6e7f8091a2b3c4d5e6f708192a3b4c5d.jpg', 'Poderosa e melancólica, com estética vintage e tons profundos.', 'chocolate', 7),
    (8, 'Luka', 'artista impecável e campeão do palco Alien Stage', 'https://i.pinimg.com/736x/7f/80/91/7f8091a2b3c4d5e6f708192a3b4c5d6e.jpg', 'Estética dourada e marfim com aura editorial refinada.', 'cream', 8),
    (9, 'Kuromi', 'a travessa e estilosa coelhinha com capuz de caveira', 'https://i.pinimg.com/736x/80/91/a2/8091a2b3c4d5e6f708192a3b4c5d6e7f.jpg', 'A combinação perfeita de fofura com um toque gótico e rebelde.', 'chocolate', 9),
    (10, 'Sora', 'portador da Keyblade com coração luminoso', 'https://i.pinimg.com/736x/91/a2/b3/91a2b3c4d5e6f708192a3b4c5d6e7f80.jpg', 'Aventureiro otimista que conecta mundos com laços de amizade.', 'latte', 10),
    (11, 'Ann Takamaki', 'a Pantera dos Phantom Thieves com estilo fashion', 'https://i.pinimg.com/736x/a2/b3/c4/a2b3c4d5e6f708192a3b4c5d6e7f8091.jpg', 'Modelo apaixonada por doces e crepes, com toque editorial Vogue.', 'cream', 11),
    (12, 'Arthur Morgan', 'fora-da-lei honrado da gangue Van der Linde', 'https://i.pinimg.com/736x/b3/c4/d5/b3c4d5e6f708192a3b4c5d6e7f8091a2.jpg', 'Diário desenhado à mão, chapéu de couro e estética outonal rústica.', 'latte', 12),
    (13, 'Vergil', 'o filho sombrio de Sparda e mestre da Yamato', 'https://i.pinimg.com/736x/c4/d5/e6/c4d5e6f708192a3b4c5d6e7f8091a2b3.jpg', 'Elegância fria, postura aristocrática e busca incessante por poder.', 'cream', 13),
    (14, 'Bayonetta', 'bruxa Umbra sofisticada com laços e óculos', 'https://i.pinimg.com/736x/d5/e6/f7/d5e6f708192a3b4c5d6e7f8091a2b3c4.jpg', 'Ícone de alta-costura gótica com fitas de cetim e charme retrô.', 'chocolate', 14),
    (15, 'Noctis Lucis Caelum', 'príncipe herdeiro de Lucis com estilo urbano', 'https://i.pinimg.com/736x/e6/f7/08/e6f708192a3b4c5d6e7f8091a2b3c4.jpg', 'Visual minimalista em tons escuros que harmoniza com o tema Café.', 'latte', 15);

    INSERT IGNORE INTO galeria_imagem (id_imagem, id_personagem, url_imagem) VALUES
    (1, 1, 'https://i.pinimg.com/736x/8a/1b/2c/8a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d.jpg'),
    (2, 2, 'https://i.pinimg.com/736x/1f/2e/3d/1f2e3d4c5b6a79887766554433221100.jpg'),
    (3, 3, 'https://i.pinimg.com/736x/2a/3b/4c/2a3b4c5d6e7f8091a2b3c4d5e6f70819.jpg'),
    (4, 4, 'https://i.pinimg.com/736x/3b/4c/5d/3b4c5d6e7f8091a2b3c4d5e6f708192a.jpg'),
    (5, 5, 'https://i.pinimg.com/736x/4c/5d/6e/4c5d6e7f8091a2b3c4d5e6f708192a3b.jpg'),
    (6, 6, 'https://i.pinimg.com/736x/5d/6e/7f/5d6e7f8091a2b3c4d5e6f708192a3b4c.jpg'),
    (7, 7, 'https://i.pinimg.com/736x/6e/7f/80/6e7f8091a2b3c4d5e6f708192a3b4c5d.jpg'),
    (8, 8, 'https://i.pinimg.com/736x/7f/80/91/7f8091a2b3c4d5e6f708192a3b4c5d6e.jpg'),
    (9, 9, 'https://i.pinimg.com/736x/80/91/a2/8091a2b3c4d5e6f708192a3b4c5d6e7f.jpg'),
    (10, 10, 'https://i.pinimg.com/736x/91/a2/b3/91a2b3c4d5e6f708192a3b4c5d6e7f80.jpg'),
    (11, 11, 'https://i.pinimg.com/736x/a2/b3/c4/a2b3c4d5e6f708192a3b4c5d6e7f8091.jpg'),
    (12, 12, 'https://i.pinimg.com/736x/b3/c4/d5/b3c4d5e6f708192a3b4c5d6e7f8091a2.jpg'),
    (13, 13, 'https://i.pinimg.com/736x/c4/d5/e6/c4d5e6f708192a3b4c5d6e7f8091a2b3.jpg'),
    (14, 14, 'https://i.pinimg.com/736x/d5/e6/f7/d5e6f708192a3b4c5d6e7f8091a2b3c4.jpg'),
    (15, 15, 'https://i.pinimg.com/736x/e6/f7/08/e6f708192a3b4c5d6e7f8091a2b3c4.jpg');

    INSERT IGNORE INTO tag (id_tag, nome_tag) VALUES
    (1, 'Café Latte'), (2, 'Chocolate'), (3, 'Editorial'), (4, 'Outono'), (5, 'Estrategista'),
    (6, 'Clássico'), (7, 'Vintage'), (8, 'Magia'), (9, 'Aventura'), (10, 'Elegante'),
    (11, 'Sombrio'), (12, 'Doce'), (13, 'Fofo'), (14, 'Heroico'), (15, 'Nostálgico');

    INSERT IGNORE INTO personagem_tag (id_personagem, id_tag) VALUES
    (1, 1), (1, 5), (2, 1), (2, 5), (3, 2), (3, 12), (4, 3), (4, 4),
    (5, 5), (5, 6), (6, 8), (6, 14), (7, 7), (7, 8), (8, 3), (8, 10),
    (9, 2), (9, 13), (10, 9), (10, 14), (11, 3), (11, 12), (12, 4), (12, 15),
    (13, 10), (13, 11), (14, 7), (14, 10), (15, 1), (15, 11);
  `;

  db.query(sqlSetup, (err) => {
    if (err) console.error('Erro ao popular tabelas na nuvem:', err);
    else console.log('Tabelas e registros prontos!');
  });
}

db.connect((err) => {
  if (err) {
    console.error('Erro ao conectar ao MySQL:', err);
    return;
  }
  console.log('Conectado ao MySQL com sucesso!');
  inicializarBancoNaNuvem();
});

// Rotas da API
app.get('/api/lista', (req, res) => {
  db.query('SELECT * FROM personagem', (erro, resultado) => {
    if (erro) return res.status(500).json({ erro: "Erro no banco" });
    res.json(resultado.map(item => ({
      id: item.id_personagem,
      nome: item.nome,
      resumo: item.resumo_capa,
      imagem: item.imagem_capa,
      detalhes: item.detalhes,
      estilo: item.estilo_caderno,
      galeria: [item.imagem_capa]
    })));
  });
});

// POST ajustado para receber nome de obra livre e cadastrar automaticamente se não existir
app.post('/api/lista', (req, res) => {
  const { nome, resumo, imagem, nome_obra = 'Outros' } = req.body;
  
  // Verifica ou insere a obra livremente digitada
  const sqlObra = 'INSERT IGNORE INTO obra (nome_obra, tipo_midia) VALUES (?, ?)';
  db.query(sqlObra, [nome_obra, 'Personalizado'], (err, resultObra) => {
    
    // Busca o ID da obra
    db.query('SELECT id_obra FROM obra WHERE nome_obra = ?', [nome_obra], (err2, rowsObra) => {
      const id_obra = rowsObra[0] ? rowsObra[0].id_obra : 1;
      
      const sqlPers = 'INSERT INTO personagem (nome, resumo_capa, imagem_capa, detalhes, estilo_caderno, id_obra) VALUES (?, ?, ?, ?, ?, ?)';
      db.query(sqlPers, [nome, resumo, imagem, resumo, 'cream', id_obra], (err3, resultPers) => {
        if (err3) return res.status(500).json({ erro: 'Erro ao salvar personagem' });
        res.json({ status: 'sucesso', id: resultPers.insertId });
      });
    });
  });
});

app.delete('/api/lista/:id', (req, res) => {
  db.query('DELETE FROM personagem WHERE id_personagem = ?', [req.params.id], (erro) => {
    if (erro) return res.status(500).json({ erro: "Erro ao apagar" });
    res.json({ status: "sucesso" });
  });
});

// Rota de JOIN 1
app.get('/api/personagens-obras', (req, res) => {
  const sql = `
    SELECT p.id_personagem, p.nome AS personagem, p.resumo_capa, p.imagem_capa, 
           o.nome_obra, o.tipo_midia
    FROM personagem p
    INNER JOIN obra o ON p.id_obra = o.id_obra;
  `;
  db.query(sql, (erro, resultado) => {
    if (erro) return res.status(500).json({ erro: "Erro no JOIN" });
    res.json(resultado);
  });
});

// Rota de JOIN 2
app.get('/api/personagens-tags', (req, res) => {
  const sql = `
    SELECT p.id_personagem, p.nome AS personagem, t.nome_tag
    FROM personagem p
    INNER JOIN personagem_tag pt ON p.id_personagem = pt.id_personagem
    INNER JOIN tag t ON pt.id_tag = t.id_tag;
  `;
  db.query(sql, (erro, resultado) => {
    if (erro) return res.status(500).json({ erro: "Erro no JOIN" });
    res.json(resultado);
  });
});

// Rota de JOIN 3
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
    if (erro) return res.status(500).json({ erro: "Erro no JOIN" });
    res.json(resultado);
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
