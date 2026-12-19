-- Se ruleaza in baza de date "librarie" (creata in prealabil in pgAdmin)

CREATE USER user_librarie WITH ENCRYPTED PASSWORD 'parola_librarie';

CREATE TYPE categ_carte AS ENUM (
    'beletristica',
    'stiinta',
    'istorie',
    'dezvoltare_personala',
    'copii'
);

CREATE TYPE subcateg_carte AS ENUM (
    'cartonata',
    'brosata',
    'buzunar',
    'ilustrata'
);

CREATE TABLE carti (
    id SERIAL PRIMARY KEY,
    nume VARCHAR(120) UNIQUE NOT NULL,
    descriere TEXT NOT NULL,
    imagine VARCHAR(300) NOT NULL,
    categorie categ_carte NOT NULL,
    subcategorie subcateg_carte NOT NULL,
    pret NUMERIC(8,2) NOT NULL,
    nr_pagini INT NOT NULL,
    data_adaugare DATE NOT NULL,
    limba VARCHAR(30) NOT NULL,
    editura VARCHAR(60) NOT NULL,
    teme VARCHAR(250) NOT NULL,
    semn_carte_inclus BOOLEAN NOT NULL DEFAULT FALSE,
    autor VARCHAR(100) NOT NULL,
    an_aparitie INT NOT NULL,
    isbn VARCHAR(25) NOT NULL
);

INSERT INTO carti (
    nume, descriere, imagine, categorie, subcategorie, pret, nr_pagini,
    data_adaugare, limba, editura, teme, semn_carte_inclus, autor, an_aparitie, isbn
) VALUES
('Umbra vantului', 'Un roman plin de mister si aventura petrecut in Barcelona postbelica, despre o carte care schimba o viata intreaga.', '/resurse/imagini/produse/carte1.jpg', 'beletristica', 'brosata', 45.00, 480, '2025-11-12', 'romana', 'Polirom', 'mister, drama, Barcelona', true, 'Carlos Ruiz Zafon', 2001, '978-973-46-1234-1'),
('Micul print', 'O poveste poetica si filozofica despre prietenie, calatorie si sensul lucrurilor importante din viata.', '/resurse/imagini/produse/carte2.jpg', 'copii', 'cartonata', 28.00, 96, '2026-01-15', 'franceza', 'Art', 'clasic, aventura, filosofie', true, 'Antoine de Saint-Exupery', 1943, '978-606-710-201-2'),
('Sapiens', 'O sinteza accesibila de stiinta si istorie despre evolutia omenirii, de la primele comunitati la epoca moderna.', '/resurse/imagini/produse/carte3.jpg', 'stiinta', 'brosata', 68.00, 464, '2025-06-03', 'romana', 'Polirom', 'evolutie, istorie, societate', false, 'Yuval Noah Harari', 2011, '978-973-46-5678-3'),
('Ion', 'Roman clasic al literaturii romane despre familie, pamant si alegeri dificile in satul ardelean.', '/resurse/imagini/produse/carte4.jpg', 'beletristica', 'buzunar', 24.50, 420, '2024-09-20', 'romana', 'Corint', 'clasic, drama, familie', false, 'Liviu Rebreanu', 1920, '978-606-793-112-4'),
('Cosmos', 'O calatorie captivanta prin stiinta si astronomie, explicand originea stelelor, planetelor si a universului.', '/resurse/imagini/produse/carte5.jpg', 'stiinta', 'cartonata', 85.00, 396, '2025-08-19', 'engleza', 'Nemira', 'astronomie, spatiu, natura', true, 'Carl Sagan', 1980, '978-606-43-0912-5'),
('Atomic Habits', 'Ghid practic de psihologie si obiceiuri zilnice pentru schimbari mici care aduc rezultate durabile in viata.', '/resurse/imagini/produse/carte6.jpg', 'dezvoltare_personala', 'brosata', 55.00, 320, '2026-02-10', 'engleza', 'Art', 'obiceiuri, productivitate, psihologie', true, 'James Clear', 2018, '978-606-710-445-6'),
('Istoria romanilor', 'Lucrare ampla de istorie care parcurge marile etape ale formarii si dezvoltarii spatiului romanesc.', '/resurse/imagini/produse/carte7.jpg', 'istorie', 'cartonata', 125.00, 720, '2024-12-01', 'romana', 'Humanitas', 'patrimoniu, evul mediu, documentar', true, 'Neagu Djuvara', 2012, '978-973-50-3881-7'),
('Matilda', 'O poveste plina de umor si fantezie pentru copii despre o fetita curajoasa pasionata de lectura si descoperiri.', '/resurse/imagini/produse/carte8.jpg', 'copii', 'ilustrata', 35.00, 240, '2025-10-05', 'engleza', 'Art', 'aventura, umor, scoala', false, 'Roald Dahl', 1988, '978-606-710-332-8'),
('Jocul lui Ender', 'Un roman de actiune si strategie despre antrenamentul tinerilor pentru apararea pamantului in spatiu.', '/resurse/imagini/produse/carte9.jpg', 'beletristica', 'buzunar', 35.00, 352, '2025-04-14', 'germana', 'Nemira', 'actiune, spatiu, strategie', false, 'Orson Scott Card', 1985, '978-606-43-0551-9'),
('Scrisori catre Lucilius', 'Reflectii clasice de filosofie stoica despre echilibru interior, timp, prietenie si liniste in viata cotidiana.', '/resurse/imagini/produse/carte10.jpg', 'dezvoltare_personala', 'cartonata', 62.00, 410, '2024-05-22', 'franceza', 'Humanitas', 'filosofie, stoicism, echilibru', true, 'Seneca', 1965, '978-973-50-4110-0'),
('Homo Deus', 'Analiza de stiinta si societate despre viitorul tehnologiei, inteligenta artificiala si transformarile umane.', '/resurse/imagini/produse/carte11.jpg', 'stiinta', 'brosata', 72.00, 448, '2025-07-07', 'romana', 'Polirom', 'viitor, tehnologie, societate', false, 'Yuval Noah Harari', 2015, '978-973-46-6891-1'),
('Razboiul rece', 'Sinteza de istorie contemporana despre confruntarea politica si diplomatica a marilor puteri europene si globale.', '/resurse/imagini/produse/carte12.jpg', 'istorie', 'brosata', 94.00, 580, '2024-11-09', 'engleza', 'Corint', 'politica, Europa, secolul trecut', false, 'John Lewis Gaddis', 2005, '978-606-793-550-2'),
('Basmele romanilor', 'Editie ilustrata cu povesti populare de fantezie si aventura pentru copii, tradusa in limba germana.', '/resurse/imagini/produse/carte13.jpg', 'copii', 'ilustrata', 45.00, 260, '2026-03-01', 'germana', 'Corint', 'folclor, fantezie, aventura', true, 'Petre Ispirescu', 1882, '978-606-793-218-3'),
('Curajul de a fi vulnerabil', 'Carte de psihologie practica despre emotii autentice, relatii de familie si incredere in sine.', '/resurse/imagini/produse/carte14.jpg', 'dezvoltare_personala', 'brosata', 55.00, 288, '2025-09-18', 'romana', 'Humanitas', 'psihologie, emotii, echilibru', false, 'Brene Brown', 2012, '978-973-50-6114-4'),
('Pianistul', 'Memorii tulburatoare de istorie si supravietuire despre muzica si speranta intr-un oras devastat de razboi.', '/resurse/imagini/produse/carte15.jpg', 'istorie', 'buzunar', 29.00, 224, '2024-08-30', 'franceza', 'Humanitas', 'biografie, muzica, razboi', false, 'Wladyslaw Szpilman', 1946, '978-973-50-2910-5'),
('Aventurile lui Habarnam', 'Poveste plina de umor si imaginatie despre calatorie, inventii si prietenie dedicata celor mici.', '/resurse/imagini/produse/carte16.jpg', 'copii', 'cartonata', 52.00, 192, '2025-12-11', 'romana', 'Art', 'umor, prietenie, aventura', true, 'Nikolai Nosov', 1954, '978-606-710-812-6'),
('O scurta istorie a timpului', 'Lucrare fundamentala de stiinta si fizica despre gauri negre, origine si structura universului.', '/resurse/imagini/produse/carte17.jpg', 'stiinta', 'buzunar', 45.00, 256, '2025-03-25', 'franceza', 'Nemira', 'fizica, spatiu, univers', false, 'Stephen Hawking', 1988, '978-606-43-0719-7'),
('Secretele mintii milionarului', 'Ghid de educatie financiara si obiceiuri sanatoase pentru planificare si decizii mai bune in viata.', '/resurse/imagini/produse/carte18.jpg', 'dezvoltare_personala', 'brosata', 42.00, 232, '2026-04-02', 'germana', 'Nemira', 'educatie, finante, obiceiuri', true, 'T. Harv Eker', 2005, '978-606-43-0991-8');

GRANT CONNECT ON DATABASE librarie TO user_librarie;
GRANT USAGE ON SCHEMA public TO user_librarie;
GRANT ALL PRIVILEGES ON TABLE carti TO user_librarie;
GRANT ALL PRIVILEGES ON SEQUENCE carti_id_seq TO user_librarie;