const express = require('express');
const mysql = require('mysql2');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(__dirname));

app.get('/formulario.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'formulario.html'));
});

const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'ifsp',
  database: process.env.DB_NAME || 'catalogo_coquette',
  port: process.env.DB_PORT || 3306,
  ssl: { rejectUnauthorized: false },
  multipleStatements: true
});

function atualizarBancoNaNuvem() {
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

    -- Limpa para garantir a atualização correta com Ruggie e Chococat
    SET FOREIGN_KEY_CHECKS = 0;
    TRUNCATE TABLE personagem_tag;
    TRUNCATE TABLE galeria_imagem;
    TRUNCATE TABLE personagem;
    TRUNCATE TABLE obra;
    TRUNCATE TABLE tag;
    SET FOREIGN_KEY_CHECKS = 1;

    INSERT INTO obra (id_obra, nome_obra, tipo_midia) VALUES
    (1, 'Twisted Wonderland', 'Jogo Eletrônico'),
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

    INSERT INTO personagem (id_personagem, nome, resumo_capa, imagem_capa, detalhes, estilo_caderno, id_obra) VALUES
    (1, 'Ruggie Bucchi', 'estudante astuto da Savanaclaw com sorriso de hiena', 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80', 'Conhecido por sua sobrevivência nas ruas e habilidade mágica. Combina com tons terrosos.', 'cream', 1),
    (2, 'Trafalgar D. Water Law', 'o Cirurgião da Morte e capitão dos Piratas Heart', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', 'Estrategista frio com estética em preto, dourado e marrom café.', 'latte', 2),
    (3, 'Cole', 'o Mestre Elemental da Terra e pilar da equipe ninja', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80', 'Forte, leal e apaixonado por bolo de chocolate.', 'chocolate', 3),
    (4, 'Leon S. Kennedy', 'agente especial sobrevivente de Raccoon City', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80', 'Visual editorial clássico com jaqueta de couro marrom e postura impecável.', 'latte', 4),
    (5, 'Annabeth Chase', 'filha de Atena, arquiteta brilhante e estrategista', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80', 'Inteligente e determinada, traz charme clássico literário em tons creme.', 'cream', 5),
    (6, 'Zagreus', 'príncipe rebelde do Submundo em busca da verdade', 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=600&q=80', 'Carismático e persistente, com detalhes em vermelho escuro e dourado.', 'chocolate', 6),
    (7, 'Feiticeira Escarlate', 'Wanda Maximoff, mestra da Magia do Caos', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80', 'Poderosa e melancólica, com estética vintage e tons profundos.', 'chocolate', 7),
    (8, 'Luka', 'artista impecável e campeão do palco Alien Stage', 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=600&q=80', 'Estética dourada e marfim com aura editorial refinada.', 'cream', 8),
    (9, 'Chococat', 'gatinho preto curioso com focinho cor de chocolate', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80', 'O mascote oficial da estética Chocolate & Café Latte.', 'chocolate', 9),
    (10, 'Sora', 'portador da Keyblade com coração luminoso', 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=600&q=80', 'Aventureiro otimista que conecta mundos com laços de amizade.', 'latte', 10),
    (11, 'Ann Takamaki', 'a Pantera dos Phantom Thieves com estilo fashion', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80', 'Modelo apaixonada por doces e crepes, com toque editorial Vogue.', 'cream', 11),
    (12, 'Arthur Morgan', 'fora-da-lei honrado da gangue Van der Linde', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80', 'Diário desenhado à mão, chapéu de couro e estética outonal rústica.', 'latte', 12),
    (13, 'Vergil', 'o filho sombrio de Sparda e mestre da Yamato', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80', 'Elegância fria, postura aristocrática e busca incessante por poder.', 'cream', 13),
    (14, 'Bayonetta', 'bruxa Umbra sofisticada com laços e óculos', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80', 'Ícone de alta-costura gótica com fitas de cetim e charme retrô.', 'chocolate', 14),
    (15, 'Noctis Lucis Caelum', 'príncipe herdeiro de Lucis com estilo urbano', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80', 'Visual minimalista em tons escuros que harmoniza com o tema Café.', 'latte', 15);

    INSERT INTO galeria_imagem (id_imagem, id_personagem, url_imagem) VALUES
    (1, 1, 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80'),
    (2, 2, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80'),
    (3, 3, 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80'),
    (4, 4, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80'),
    (5, 5, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'),
    (6, 6, 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=600&q=80'),
    (7, 7, 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80'),
    (8, 8, 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=600&q=80'),
    (9, 9, 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80'),
    (10, 10, 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=600&q=80'),
    (11, 11, 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80'),
    (12, 12, 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80'),
    (13, 13, 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80'),
    (14, 14, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'),
    (15, 15, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80');

    INSERT INTO tag (id_tag, nome_tag) VALUES
    (1, 'Café Latte'), (2, 'Chocolate'), (3, 'Editorial'), (4, 'Outono'), (5, 'Estrategista'),
    (6, 'Clássico'), (7, 'Vintage'), (8, 'Magia'), (9, 'Aventura'), (10, 'Elegante'),
    (11, 'Sombrio'), (12, 'Doce'), (13, 'Fofo'), (14, 'Heroico'), (15, 'Nostálgico');

    INSERT INTO personagem_tag (id_personagem, id_tag) VALUES
    (1, 1), (1, 5), (2, 1), (2, 5), (3, 2), (3, 12), (4, 3), (4, 4),
    (5, 5), (5, 6), (6, 8), (6, 14), (7, 7), (7, 8), (8, 3), (8, 10),
    (9, 2), (9, 13), (10, 9), (10, 14), (11, 3), (11, 12), (12, 4), (12, 15),
    (13, 10), (13, 11), (14, 7), (14, 10), (15, 1), (15, 11);
  `;

  db.query(sqlSetup, (err) => {
    if (err) console.error('Erro ao popular tabelas:', err);
    else console.log('Banco atualizado com Ruggie e Chococat!');
  });
}

db.connect((err) => {
  if (err) {
    console.error('Erro ao conectar:', err);
    return;
  }
  console.log('Conectado ao MySQL com sucesso!');
  atualizarBancoNaNuvem();
});

// Rotas da API
app.get('/api/lista', (req, res) => {
  db.query('SELECT * FROM personagem', (erro, resultado) => {
    if (erro) return res.status(500).json({ erro: "Erro" });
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

app.post('/api/lista', (req, res) => {
  const { nome, resumo, imagem, nome_obra = 'Outros' } = req.body;
  
  db.query('INSERT IGNORE INTO obra (nome_obra, tipo_midia) VALUES (?, ?)', [nome_obra, 'Personalizado'], () => {
    db.query('SELECT id_obra FROM obra WHERE nome_obra = ?', [nome_obra], (err2, rowsObra) => {
      const id_obra = rowsObra[0] ? rowsObra[0].id_obra : 1;
      
      const sqlPers = 'INSERT INTO personagem (nome, resumo_capa, imagem_capa, detalhes, estilo_caderno, id_obra) VALUES (?, ?, ?, ?, ?, ?)';
      db.query(sqlPers, [nome, resumo, imagem, resumo, 'cream', id_obra], (err3, resultPers) => {
        if (err3) return res.status(500).json({ erro: 'Erro' });
        res.json({ status: 'sucesso', id: resultPers.insertId });
      });
    });
  });
});

app.delete('/api/lista/:id', (req, res) => {
  db.query('DELETE FROM personagem WHERE id_personagem = ?', [req.params.id], () => {
    res.json({ status: "sucesso" });
  });
});

// Rotas JOIN
app.get('/api/personagens-obras', (req, res) => {
  const sql = `
    SELECT p.id_personagem, p.nome AS personagem, p.resumo_capa, p.imagem_capa, 
           o.nome_obra, o.tipo_midia
    FROM personagem p
    INNER JOIN obra o ON p.id_obra = o.id_obra;
  `;
  db.query(sql, (erro, resultado) => {
    if (erro) return res.status(500).json({ erro: "Erro" });
    res.json(resultado);
  });
});

app.get('/api/personagens-tags', (req, res) => {
  const sql = `
    SELECT p.id_personagem, p.nome AS personagem, t.nome_tag
    FROM personagem p
    INNER JOIN personagem_tag pt ON p.id_personagem = pt.id_personagem
    INNER JOIN tag t ON pt.id_tag = t.id_tag;
  `;
  db.query(sql, (erro, resultado) => {
    if (erro) return res.status(500).json({ erro: "Erro" });
    res.json(resultado);
  });
});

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
    if (erro) return res.status(500).json({ erro: "Erro" });
    res.json(resultado);
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor na porta ${PORT}`);
});
