const express = require("express");
const path = require("path");
const fs = require("fs");
const sharp = require("sharp");
const { Pool } = require("pg");

const app = express();
const PORT = 8080;
const pool = new Pool({
    database: "librarie",
    user: "user_librarie",
    password: "parola_librarie",
    host: "localhost",
    port: 5432
});
app.locals.categorii = [];

async function incarcaCategorii() {
    try {
        const rezultat = await pool.query(
            "SELECT unnest(enum_range(NULL::categ_carte))::text AS categorie"
        );
        app.locals.categorii = rezultat.rows.map((r) => r.categorie);
        console.log("Categorii încărcate:", app.locals.categorii);
    } catch (err) {
        console.error("Eroare la încărcarea categoriilor din baza de date:", err);
    }
}

incarcaCategorii();

console.log("Calea folderului (__dirname):", __dirname);
console.log("Calea fisierului (__filename):", __filename);
console.log("Folderul curent de lucru (process.cwd()):", process.cwd());

const vect_foldere = ["temp", "logs", "backup", "fisiere_uploadate"];
vect_foldere.forEach((folder) => {
    const caleFolder = path.join(__dirname, folder);
    if (!fs.existsSync(caleFolder)) {
        fs.mkdirSync(caleFolder, { recursive: true });
    }
});

let obGlobal = {
    obErori: null
};

function initErori() {
    const caleJson = path.join(__dirname, "erori.json");
    const continutJson = fs.readFileSync(caleJson, "utf8");
    const dateErori = JSON.parse(continutJson);

    const caleBaza = (dateErori.cale_baza || "").replace(/\/+$/, "");

    if (dateErori.eroare_default && dateErori.eroare_default.imagine) {
        const imgDefault = dateErori.eroare_default.imagine.replace(/^\/+/, "");
        dateErori.eroare_default.imagine = path.posix.join(caleBaza, imgDefault);
    }

    if (Array.isArray(dateErori.info_erori)) {
        dateErori.info_erori.forEach((err) => {
            if (err.imagine) {
                const imgErr = err.imagine.replace(/^\/+/, "");
                err.imagine = path.posix.join(caleBaza, imgErr);
            }
        });
    }

    obGlobal.obErori = dateErori;
}

function afisareEroare(res, identificator, titlu, text, imagine) {
    if (!obGlobal.obErori) {
        initErori();
    }

    const eroriDate = obGlobal.obErori;
    const defaultErr = eroriDate.eroare_default || {
        titlu: "Eroare",
        text: "A apărut o eroare.",
        imagine: ""
    };

    let eroareGasita = null;
    if (typeof identificator !== "undefined" && identificator !== null && Array.isArray(eroriDate.info_erori)) {
        eroareGasita = eroriDate.info_erori.find((e) => e.identificator === identificator) || null;
    }

    const sursa = eroareGasita || defaultErr;
    const titluFinal = titlu !== undefined ? titlu : sursa.titlu;
    const textFinal = text !== undefined ? text : sursa.text;
    const imagineFinala = imagine !== undefined ? imagine : sursa.imagine;

    let codStatus = 200;
    if (eroareGasita) {
        if (eroareGasita.status) {
            codStatus = typeof eroareGasita.identificator === "number" ? eroareGasita.identificator : 500;
        }
    } else if (typeof identificator === "number") {
        codStatus = identificator;
    }

    res.status(codStatus).render("pagini/eroare", {
        titlu: titluFinal,
        text: textFinal,
        imagine: imagineFinala,
        ipUtilizator: res.locals.ipUtilizator || ""
    });
}

initErori();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use((req, res, next) => {
    res.locals.ipUtilizator = req.ip;
    next();
});

app.use("/resurse", (req, res, next) => {
    const caleRelativa = decodeURIComponent(req.path).replace(/^\/+/, "");
    const caleCompleta = path.join(__dirname, "resurse", caleRelativa);

    if (fs.existsSync(caleCompleta) && fs.statSync(caleCompleta).isDirectory()) {
        return afisareEroare(res, 403);
    }

    next();
});

app.use("/resurse", express.static(path.join(__dirname, "resurse")));

app.use((req, res, next) => {
    if (decodeURIComponent(req.path).toLowerCase().includes(".ejs")) {
        return afisareEroare(res, 400);
    }
    next();
});
async function pregatescGalerie() {
  const caleJson = path.join(__dirname, "resurse", "json", "galerie.json");
  const dateGalerie = JSON.parse(fs.readFileSync(caleJson, "utf8"));

  // Variabila de data/ora (usor de schimbat la prezentare pentru testare)
  const dataCurenta = new Date();
  // Exemplu de test:
  // const dataCurenta = new Date("2026-12-17T16:32:24");

  const oraCurenta = dataCurenta.getHours();

  // Filtrare pe interval inchis [start, end]
  let imaginiFiltrate = dateGalerie.imagini.filter((img) => {
    if (!Array.isArray(img.intervale_ore)) return false;
    return img.intervale_ore.some(([start, end]) => oraCurenta >= start && oraCurenta <= end);
  });

  // Trunchiere la numar par pentru pastrarea zig-zag-ului
  if (imaginiFiltrate.length % 2 !== 0) {
    imaginiFiltrate = imaginiFiltrate.slice(0, imaginiFiltrate.length - 1);
  }

  // Folderele pentru imaginile mari, medii si mici
  const caleRelativaGalerie = dateGalerie.cale_galerie.replace(/^\/+/, "");
  const folderMare = path.join(__dirname, caleRelativaGalerie);
  const folderMediu = path.join(folderMare, "mediu");
  const folderMic = path.join(folderMare, "mic");

  fs.mkdirSync(folderMediu, { recursive: true });
  fs.mkdirSync(folderMic, { recursive: true });

  // Generare automata cu sharp (doar daca fisierul nu exista deja)
  for (const img of imaginiFiltrate) {
    const caleSursa = path.join(folderMare, img.cale_relativa);
    if (!fs.existsSync(caleSursa)) continue;

    const caleMediu = path.join(folderMediu, img.cale_relativa);
    const caleMic = path.join(folderMic, img.cale_relativa);

    if (!fs.existsSync(caleMediu)) {
      await sharp(caleSursa).resize({ width: 300 }).toFile(caleMediu);
    }
    if (!fs.existsSync(caleMic)) {
      await sharp(caleSursa).resize({ width: 180 }).toFile(caleMic);
    }
  }

  return {
    caleGalerie: dateGalerie.cale_galerie,
    imaginiGalerie: imaginiFiltrate,
    oraAfisata: dataCurenta.toTimeString().slice(0, 8),
  };
}
app.get("/favicon.ico", (req, res) => {
    res.sendFile(path.join(__dirname, "resurse", "imagini", "favicon.ico"));
});

app.get(["/", "/index", "/home"], async (req, res) => {
  try {
    const galerie = await pregatescGalerie();
    res.render("pagini/index", {
      ip: req.ip,
      ...galerie,
    });
  } catch (err) {
    console.error("Eroare la incarcarea galeriei:", err);
    afisareEroare(res);
  }
});

app.get("/galerie", async (req, res) => {
  try {
    const galerie = await pregatescGalerie();
    res.render("pagini/galerie", {
      ip: req.ip,
      ...galerie,
    });
  } catch (err) {
    console.error("Eroare la incarcarea paginii galerie:", err);
    afisareEroare(res);
  }
}); 
app.get("/produse", async (req, res) => {
    try {
        if (app.locals.categorii.length === 0) {
            await incarcaCategorii();
        }

        const categorieCeruta = req.query.categorie;
        let rezultat;

        if (categorieCeruta && categorieCeruta !== "toate") {
            if (!app.locals.categorii.includes(categorieCeruta)) {
                return afisareEroare(res, 404);
            }

            rezultat = await pool.query(
                "SELECT * FROM carti WHERE categorie = $1 ORDER BY id ASC",
                [categorieCeruta]
            );
        } else {
            rezultat = await pool.query("SELECT * FROM carti ORDER BY id ASC");
        }

        res.render("pagini/produse", {
            produse: rezultat.rows,
            categorieSelectata: categorieCeruta || "toate"
        });
    } catch (err) {
        console.error("Eroare la citirea produselor din baza de date:", err);
        afisareEroare(res);
    }
});

app.get("/produs/:id", async (req, res) => {
    if (!/^\d+$/.test(req.params.id)) {
        return afisareEroare(res, 404);
    }

    const idCarte = Number(req.params.id);

    try {
        const rezultat = await pool.query("SELECT * FROM carti WHERE id = $1", [idCarte]);

        if (rezultat.rows.length === 0) {
            return afisareEroare(res, 404);
        }

        res.render("pagini/produs", {
            prod: rezultat.rows[0]
        });
    } catch (err) {
        console.error("Eroare la citirea produsului din baza de date:", err);
        afisareEroare(res);
    }
});
app.get("/{*splat}", (req, res) => {
    const rawParam = req.params.splat;
    const pagina = (Array.isArray(rawParam) ? rawParam.join("/") : (rawParam || ""))
        .replace(/^\/+/, "");

    res.render(`pagini/${pagina}`, (eroare, rezultatRandare) => {
        if (eroare) {
            if (eroare.message && eroare.message.startsWith("Failed to lookup view")) {
                afisareEroare(res, 404);
            } else {
                afisareEroare(res);
            }
        } else {
            res.send(rezultatRandare);
        }
    });
});

app.listen(PORT, () => {
    console.log(`Serverul ruleaza pe http://localhost:${PORT}`);
});
