BEGIN TRANSACTION;

CREATE TABLE IF NOT EXISTS "website" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT,
    "name" TEXT
);

CREATE TABLE IF NOT EXISTS "users" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT,
    "name" TEXT,
    "email" TEXT,
    "salt" TEXT,
    "password" TEXT,
    "admin" BOOLEAN
);

CREATE TABLE IF NOT EXISTS "pages" (
    "id_page" INTEGER PRIMARY KEY AUTOINCREMENT,
    "title" TEXT,
    "id_user" INTEGER,
    "data_creation" DATE,
    "data_published" DATE
);

CREATE TABLE IF NOT EXISTS "blocks" (
    "id_block" INTEGER PRIMARY KEY AUTOINCREMENT,
    "type" TEXT,
    "description" TEXT,
    "code_page" INTEGER
);

INSERT INTO "website" VALUES(1, "Il Signore degli anelli");

INSERT INTO "users" VALUES (1, "Frodo", "frodo@ring.it", "1212121212121212", "bcf7b6c0e1c2140742561dd06f3ebeef470e951d058dfe5f77bee968e96ce2df", 0);
INSERT INTO "users" VALUES (2, "Gollum", "gollum@ring.it", "abababababababab", "93cd408fadb4a2291d21ab57cbf67b9576cd60f51b3c7e808af3da9ac4b6d337", 0);
INSERT INTO "users" VALUES (3, "Aragorn", "aragorn@ring.it", "9090909090909090", "4b69235602ae50d9f89fa1548111c8614e061cbfac56af5130d35f51dc37ef92", 0);
INSERT INTO "users" VALUES (4, "Sauron", "sauron@ring.it", "sasasasasasasasa", "9c40c7e9f4fcc7c01c23328969168fa244ee6556d945034bc2f59e5f5107b017", 1);

INSERT INTO "pages" VALUES (1, "Contea", 1, '2023-06-09', '2023-06-09');
INSERT INTO "pages" VALUES (2, "Amici", 1, '2023-06-09', '2023-06-09');
INSERT INTO "pages" VALUES (3, "Tessoroo", 2, '2012-12-21', NULL);
INSERT INTO "pages" VALUES (4, "Rubato", 2, '2012-12-21', NULL);
INSERT INTO "pages" VALUES (5, "Elfi", 1, '2023-06-09', '2025-06-09');
INSERT INTO "pages" VALUES (6, "Mordor", 1, '2023-06-09', '2026-06-09');

INSERT INTO "blocks" VALUES (1, "h", "Per Frodo", 1);
INSERT INTO "blocks" VALUES (2, "p", "Beggins", 1);
INSERT INTO "blocks" VALUES (3, "i", "frodo.jpg", 1);
INSERT INTO "blocks" VALUES (4, "h", "Smeagol", 3);
INSERT INTO "blocks" VALUES (5, "p", "Hobbit", 3);
INSERT INTO "blocks" VALUES (6, "h", "Lo stregone grigio", 2);
INSERT INTO "blocks" VALUES (7, "p", "fuggite sciocchi", 2);
INSERT INTO "blocks" VALUES (8, "h", "Legolas", 5);
INSERT INTO "blocks" VALUES (9, "i", "elfi.jpg", 5);

COMMIT;
