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

// Função que cria as 5 tabelas e insere os 15 personagens automaticamente na nuvem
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
    (1, 'Twisted Wonderland', 'Jogo Eletrônico'),
    (2, 'One Piece', 'Mangá / Anime'),
    (3, 'LEGO Ninjago', 'Animação'),
    (4, 'Resident Evil', 'Jogo Eletrônico'),
    (5, 'Percy Jackson e os Olimpianos', 'Literatura / Série'),
    (6, 'Hades', 'Jogo Eletrônico'),
    (7, 'Marvel Comics / MCU', 'Quadrinhos / Cinema'),
    (8, 'Alien Stage', 'Animação Web'),
    (9, 'Sanrio Universe', 'Franquia / Mídia'),
    (10, 'Kingdom Hearts', 'Jogo Eletrônico'),
    (11, 'Persona 5', 'Jogo Eletrônico'),
    (12, 'Red Dead Redemption 2', 'Jogo Eletrônico'),
    (13, 'Devil May Cry', 'Jogo Eletrônico'),
    (14, 'Bayonetta', 'Jogo Eletrônico'),
    (15, 'Final Fantasy XV', 'Jogo Eletrônico');

    INSERT IGNORE INTO personagem (id_personagem, nome, resumo_capa, imagem_capa, detalhes, estilo_caderno, id_obra) VALUES
    (1, 'Ruggie Bucchi', 'estudante astuto da Savanaclaw com sorriso de hiena', 'https://i.pinimg.com/736x/ae/94/00/ae9400f24938df3f1cb0d2fddb8fb4a5.jpg', 'Sobrevivente nato com estética em tons terrosos e caramelo.', 'cream', 1),
    (2, 'Trafalgar D. Water Law', 'o Cirurgião da Morte e capitão dos Piratas Heart', 'https://i.pinimg.com/736x/c6/ff/f5/c6fff56401c910aacc8bcdbafc57713b.jpg', 'Estrategista frio com estética marcante em preto, dourado e café.', 'latte', 2),
    (3, 'Cole', 'o Mestre Elemental da Terra e pilar da equipe ninja', 'https://i.pinimg.com/1200x/48/6b/ce/486bcee14ff31692d1129a6d1894de81.jpg', 'Apaixonado por bolo de chocolate — a alma do tema Chocolate Feast.', 'chocolate', 3),
    (4, 'Leon S. Kennedy', 'agente especial sobrevivente de Raccoon City', 'https://i.pinimg.com/1200x/7c/50/19/7c5019ee33b2ed946e473ac7960fdb92.jpg', 'Visual editorial clássico com jaqueta de couro marrom.', 'latte', 4),
    (5, 'Annabeth Chase', 'filha de Atena, arquiteta brilhante e estrategista', 'https://i.pinimg.com/736x/42/8c/44/428c44aa7aaae1acfece3b05027e6094.jpg', 'Inteligente e determinada, traz o charme clássico literário.', 'cream', 5),
    (6, 'Zagreus', 'príncipe rebelde do Submundo em busca da verdade', 'https://i.pinimg.com/736x/07/cd/3a/07cd3a0582fb6354720555471b8e1870.jpg', 'Carismático e persistente, com detalhes em vermelho escuro e dourado.', 'chocolate', 6),
    (7, 'Feiticeira Escarlate', 'Wanda Maximoff, mestra da Magia do Caos', 'https://i.pinimg.com/736x/a6/e8/8f/a6e88f76c92fab63f7c1e3ff0a1ce9d0.jpg', 'Poderosa e melancólica, com estética vintage.', 'chocolate', 7),
    (8, 'Luka', 'artista impecável e campeão do palco Alien Stage', 'https://i.pinimg.com/736x/13/6f/a5/136fa55b3577b7bce54a3d47224c505c.jpg', 'Estética dourada e marfim com aura editorial refinada.', 'cream', 8),
    (9, 'Chococat', 'gatinho preto curioso com focinho cor de chocolate', 'https://i.pinimg.com/736x/82/2a/5e/822a5ecebbb26387e5f5e55bb3d7bdc2.jpg', 'O mascote oficial da estética Chocolate & Café Latte.', 'chocolate', 9),
    (10, 'Sora', 'portador da Keyblade com coração luminoso', 'https://i.pinimg.com/736x/cc/2a/53/cc2a53ade920c173abcc255ba457f83c.jpg', 'Aventureiro otimista que conecta mundos.', 'latte', 10),
    (11, 'Ann Takamaki', 'a Pantera dos Phantom Thieves com estilo fashion', 'https://i.pinimg.com/1200x/e4/7e/34/e47e34d350738540e619e2783158059f.jpg', 'Modelo apaixonada por doces e crepes.', 'cream', 11),
    (12, 'Arthur Morgan', 'fora-da-lei honrado da gangue Van der Linde', 'https://i.pinimg.com/736x/7a/c4/ed/7ac4edde32ab5275c7babe84b4fdc881.jpg', 'Diário desenhado à mão e estética outonal rústica.', 'latte', 12),
    (13, 'Vergil', 'o filho sombrio de Sparda e mestre da Yamato', 'https://i.pinimg.com/736x/18/46/18/18461810f4bdff255edc18d37826f8fa.jpg', 'Elegância fria e postura aristocrática.', 'cream', 13),
    (14, 'Bayonetta', 'bruxa Umbra sofisticada com laços e óculos', 'https://i.pinimg.com/736x/56/d1/9c/56d19c7a312d79cd2d51a371d7309305.jpg', 'Ícone de alta-costura gótica com fitas de cetim.', 'chocolate', 14),
    (15, 'Noctis Lucis Caelum', 'príncipe herdeiro de Lucis com estilo urbano', 'https://i.pinimg.com/736x/3d/96/66/3d9666d3ea21c1018c1229456b4d2c6a.jpg', 'Visual minimalista em tons escuros.', 'latte', 15);

    INSERT IGNORE INTO galeria_imagem (id_imagem, id_personagem, url_imagem) VALUES
    (1, 1, 'https://i.pinimg.com/736x/21/8b/18/218b18c06706716a703f039234406150.jpg'),
    (2, 2, 'https://i.pinimg.com/736x/64/46/7d/64467d57713e88f39268a4408866495c.jpg'),
    (3, 3, 'https://i.pinimg.com/736x/0d/3a/79/0d3a79c3f186360448085869713f0945.jpg'),
    (4, 4, 'https://i.pinimg.com/736x/13/78/42/137842e8127082714746364461588910.jpg'),
    (5, 5, 'https://i.pinimg.com/736x/56/9c/89/569c89f1148421737126498071608377.jpg'),
    (6, 6, 'https://i.pinimg.com/736x/78/5c/94/785c9487872655147720256145364266.jpg'),
    (7, 7, 'https://i.pinimg.com/736x/91/0d/40/910d409876543210fedcba9876543210.jpg'),
    (8, 8, 'https://i.pinimg.com/736x/35/42/88/3542886452109876543210fedcba9876.jpg'),
    (9, 9, 'https://i.pinimg.com/736x/48/91/22/489122765432109876543210fedcba98.jpg'),
    (10, 10, 'https://i.pinimg.com/736x/82/14/55/8214559876543210fedcba9876543210.jpg'),
    (11, 11, 'https://i.pinimg.com/736x/66/33/99/6633998765432109876543210fedcba9.jpg'),
    (12, 12, 'https://i.pinimg.com/736x/11/22/33/1122339876543210fedcba9876543210.jpg'),
    (13, 13, 'https://i.pinimg.com/736x/44/55/66/4455668765432109876543210fedcba9.jpg'),
    (14, 14, 'https://i.pinimg.com/736x/77/88/99/7788999876543210fedcba9876543210.jpg'),
    (15, 15, 'https://i.pinimg.com/736x/aa/bb/cc/aabbcc8765432109876543210fedcba9.jpg');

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
    if (err) {
      console.error('Erro ao popular tabelas na nuvem:', err);
    } else {
      console.log('Tabelas e 15 personagens verificados/inseridos na nuvem com sucesso!');
    }
  });
}

db.connect((err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados MySQL:', err);
    return;
  }
  console.log('Conectado ao MySQL com sucesso!');
  inicializarBancoNaNuvem();
});

// ==========================================
// ROTAS DO PROJETO E COMANDOS JOIN
// ==========================================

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

app.post('/api/lista', (req, res) => {
  const { nome, resumo, imagem, detalhes = resumo, estilo = 'cream', id_obra = 1 } = req.body;
  const sql = 'INSERT INTO personagem (nome, resumo_capa, imagem_capa, detalhes, estilo_caderno, id_obra) VALUES (?, ?, ?, ?, ?, ?)';
  
  db.query(sql, [nome, resumo, imagem, detalhes, estilo, id_obra], (erro, resultado) => {
    if (erro) return res.status(500).json({ erro: 'Erro ao salvar no banco' });
    res.json({ status: 'sucesso', id: resultado.insertId });
  });
});

app.delete('/api/lista/:id', (req, res) => {
  db.query('DELETE FROM personagem WHERE id_personagem = ?', [req.params.id], (erro) => {
    if (erro) return res.status(500).json({ erro: "Erro ao apagar registo" });
    res.json({ status: "sucesso" });
  });
});

// ROTA 1: INNER JOIN (Personagens e suas Obras)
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

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor escutando na porta ${PORT}`);
});
