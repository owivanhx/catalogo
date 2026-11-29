-- =============================================
-- CRIAÇÃO DO BANCO DE DADOS E TABELAS (MySQL)
-- Projeto Catálogo Café Latte & Chocolate - IFSP Salto
-- =============================================

CREATE DATABASE IF NOT EXISTS catalogo_coquette;
USE catalogo_coquette;

-- 1. Tabela OBRAS
CREATE TABLE IF NOT EXISTS obra (
    id_obra INT AUTO_INCREMENT PRIMARY KEY,
    nome_obra VARCHAR(100) NOT NULL UNIQUE,
    tipo_midia VARCHAR(50) NOT NULL
);

-- 2. Tabela PERSONAGENS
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

-- 3. Tabela GALERIA_IMAGEM
CREATE TABLE IF NOT EXISTS galeria_imagem (
    id_imagem INT AUTO_INCREMENT PRIMARY KEY,
    id_personagem BIGINT NOT NULL,
    url_imagem VARCHAR(500) NOT NULL,
    CONSTRAINT fk_galeria_personagem FOREIGN KEY (id_personagem) REFERENCES personagem(id_personagem) ON DELETE CASCADE
);

-- 4. Tabela TAGS
CREATE TABLE IF NOT EXISTS tag (
    id_tag INT AUTO_INCREMENT PRIMARY KEY,
    nome_tag VARCHAR(50) NOT NULL UNIQUE
);

-- 5. Tabela Associativa PERSONAGEM_TAG (Relação N:N)
CREATE TABLE IF NOT EXISTS personagem_tag (
    id_personagem BIGINT NOT NULL,
    id_tag INT NOT NULL,
    PRIMARY KEY (id_personagem, id_tag),
    CONSTRAINT fk_pt_personagem FOREIGN KEY (id_personagem) REFERENCES personagem(id_personagem) ON DELETE CASCADE,
    CONSTRAINT fk_pt_tag FOREIGN KEY (id_tag) REFERENCES tag(id_tag) ON DELETE CASCADE
);

-- =============================================
-- LIMPEZA DE DADOS ANTIGOS (Para evitar duplicidade)
-- =============================================
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE personagem_tag;
TRUNCATE TABLE galeria_imagem;
TRUNCATE TABLE personagem;
TRUNCATE TABLE obra;
TRUNCATE TABLE tag;
SET FOREIGN_KEY_CHECKS = 1;

-- =============================================
-- INSERÇÃO DOS DADOS (15 REGISTOS POR TABELA)
-- =============================================

-- 1. OBRAS (15 registos)
INSERT INTO obra (id_obra, nome_obra, tipo_midia) VALUES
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

-- 2. PERSONAGENS (15 registos - Os seus 14 escolhidos + 1 bônus temático)
INSERT INTO personagem (id_personagem, nome, resumo_capa, imagem_capa, detalhes, estilo_caderno, id_obra) VALUES
(1, 'Ruggie Bucchi', 'estudante astuto da Savanaclaw com sorriso de hiena', 'https://i.pinimg.com/736x/8a/1b/2c/8a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d.jpg', 'Conhecido por sua sobrevivência nas ruas e habilidade mágica Laugh With Me. Combina com tons terrosos e caramelo.', 'cream', 1),
(2, 'Trafalgar D. Water Law', 'o Cirurgião da Morte e capitão dos Piratas Heart', 'https://i.pinimg.com/736x/1f/2e/3d/1f2e3d4c5b6a79887766554433221100.jpg', 'Estrategista frio com estética marcante em preto, dourado e marrom café.', 'latte', 2),
(3, 'Cole', 'o Mestre Elemental da Terra e pilar da equipe ninja', 'https://i.pinimg.com/736x/2a/3b/4c/2a3b4c5d6e7f8091a2b3c4d5e6f70819.jpg', 'Forte, leal e apaixonado por bolo de chocolate — a alma do tema Chocolate Feast.', 'chocolate', 3),
(4, 'Leon S. Kennedy', 'agente especial sobrevivente de Raccoon City', 'https://i.pinimg.com/736x/3b/4c/5d/3b4c5d6e7f8091a2b3c4d5e6f708192a.jpg', 'Visual editorial clássico com jaqueta de couro marrom e postura impecável.', 'latte', 4),
(5, 'Annabeth Chase', 'filha de Atena, arquiteta brilhante e estrategista', 'https://i.pinimg.com/736x/4c/5d/6e/4c5d6e7f8091a2b3c4d5e6f708192a3b.jpg', 'Inteligente e determinada, traz o charme clássico literário em tons creme.', 'cream', 5),
(6, 'Zagreus', 'príncipe rebelde do Submundo em busca da verdade', 'https://i.pinimg.com/736x/5d/6e/7f/5d6e7f8091a2b3c4d5e6f708192a3b4c.jpg', 'Carismático e persistente, com detalhes em vermelho escuro e dourado.', 'chocolate', 6),
(7, 'Feiticeira Escarlate', 'Wanda Maximoff, mestra da Magia do Caos', 'https://i.pinimg.com/736x/6e/7f/80/6e7f8091a2b3c4d5e6f708192a3b4c5d.jpg', 'Poderosa e melancólica, com estética vintage e tons profundos.', 'chocolate', 7),
(8, 'Luka', 'artista impecável e campeão do palco Alien Stage', 'https://i.pinimg.com/736x/7f/80/91/7f8091a2b3c4d5e6f708192a3b4c5d6e.jpg', 'Estética dourada e marfim com aura editorial refinada e misteriosa.', 'cream', 8),
(9, 'Chococat', 'gatinho preto curioso com focinho cor de chocolate', 'https://i.pinimg.com/736x/80/91/a2/8091a2b3c4d5e6f708192a3b4c5d6e7f.jpg', 'O mascote oficial da estética Chocolate & Café Latte.', 'chocolate', 9),
(10, 'Sora', 'portador da Keyblade com coração luminoso', 'https://i.pinimg.com/736x/91/a2/b3/91a2b3c4d5e6f708192a3b4c5d6e7f80.jpg', 'Aventureiro otimista que conecta mundos com laços de amizade.', 'latte', 10),
(11, 'Ann Takamaki', 'a Pantera dos Phantom Thieves com estilo fashion', 'https://i.pinimg.com/736x/a2/b3/c4/a2b3c4d5e6f708192a3b4c5d6e7f8091.jpg', 'Modelo apaixonada por doces e crepes, trazendo o toque editorial Vogue.', 'cream', 11),
(12, 'Arthur Morgan', 'fora-da-lei honrado da gangue Van der Linde', 'https://i.pinimg.com/736x/b3/c4/d5/b3c4d5e6f708192a3b4c5d6e7f8091a2.jpg', 'Diário desenhado à mão, chapéu de couro e estética outonal rústica.', 'latte', 12),
(13, 'Vergil', 'o filho sombrio de Sparda e mestre da Yamato', 'https://i.pinimg.com/736x/c4/d5/e6/c4d5e6f708192a3b4c5d6e7f8091a2b3.jpg', 'Elegância fria, postura aristocrática e busca incessante por poder.', 'cream', 13),
(14, 'Bayonetta', 'bruxa Umbra sofisticada com laços e óculos', 'https://i.pinimg.com/736x/d5/e6/f7/d5e6f708192a3b4c5d6e7f8091a2b3c4.jpg', 'Ícone de alta-costura gótica com fitas de cetim e charme retrô.', 'chocolate', 14),
(15, 'Noctis Lucis Caelum', 'príncipe herdeiro de Lucis com estilo urbano', 'https://i.pinimg.com/736x/e6/f7/08/e6f708192a3b4c5d6e7f8091a2b3c4d5.jpg', 'Visual minimalista em tons escuros que harmoniza com o tema Café.', 'latte', 15);

-- 3. GALERIA_IMAGEM (15 registos)
INSERT INTO galeria_imagem (id_personagem, url_imagem) VALUES
(1, 'https://i.pinimg.com/736x/8a/1b/2c/8a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d.jpg'),
(2, 'https://i.pinimg.com/736x/1f/2e/3d/1f2e3d4c5b6a79887766554433221100.jpg'),
(3, 'https://i.pinimg.com/736x/2a/3b/4c/2a3b4c5d6e7f8091a2b3c4d5e6f70819.jpg'),
(4, 'https://i.pinimg.com/736x/3b/4c/5d/3b4c5d6e7f8091a2b3c4d5e6f708192a.jpg'),
(5, 'https://i.pinimg.com/736x/4c/5d/6e/4c5d6e7f8091a2b3c4d5e6f708192a3b.jpg'),
(6, 'https://i.pinimg.com/736x/5d/6e/7f/5d6e7f8091a2b3c4d5e6f708192a3b4c.jpg'),
(7, 'https://i.pinimg.com/736x/6e/7f/80/6e7f8091a2b3c4d5e6f708192a3b4c5d.jpg'),
(8, 'https://i.pinimg.com/736x/7f/80/91/7f8091a2b3c4d5e6f708192a3b4c5d6e.jpg'),
(9, 'https://i.pinimg.com/736x/80/91/a2/8091a2b3c4d5e6f708192a3b4c5d6e7f.jpg'),
(10, 'https://i.pinimg.com/736x/91/a2/b3/91a2b3c4d5e6f708192a3b4c5d6e7f80.jpg'),
(11, 'https://i.pinimg.com/736x/a2/b3/c4/a2b3c4d5e6f708192a3b4c5d6e7f8091.jpg'),
(12, 'https://i.pinimg.com/736x/b3/c4/d5/b3c4d5e6f708192a3b4c5d6e7f8091a2.jpg'),
(13, 'https://i.pinimg.com/736x/c4/d5/e6/c4d5e6f708192a3b4c5d6e7f8091a2b3.jpg'),
(14, 'https://i.pinimg.com/736x/d5/e6/f7/d5e6f708192a3b4c5d6e7f8091a2b3c4.jpg'),
(15, 'https://i.pinimg.com/736x/e6/f7/08/e6f708192a3b4c5d6e7f8091a2b3c4d5.jpg');

-- 4. TAGS (15 registos)
INSERT INTO tag (id_tag, nome_tag) VALUES
(1, 'Café Latte'), (2, 'Chocolate'), (3, 'Editorial'), (4, 'Outono'), (5, 'Estrategista'),
(6, 'Clássico'), (7, 'Vintage'), (8, 'Magia'), (9, 'Aventura'), (10, 'Elegante'),
(11, 'Sombrio'), (12, 'Doce'), (13, 'Fofo'), (14, 'Heroico'), (15, 'Nostálgico');

-- 5. PERSONAGEM_TAG (30 registos associativos N:N)
INSERT INTO personagem_tag (id_personagem, id_tag) VALUES
(1, 1), (1, 5), (2, 1), (2, 5), (3, 2), (3, 12), (4, 3), (4, 4),
(5, 5), (5, 6), (6, 8), (6, 14), (7, 7), (7, 8), (8, 3), (8, 10),
(9, 2), (9, 13), (10, 9), (10, 14), (11, 3), (11, 12), (12, 4), (12, 15),
(13, 10), (13, 11), (14, 7), (14, 10), (15, 1), (15, 11);
