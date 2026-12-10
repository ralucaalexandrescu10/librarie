const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 8080;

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

app.get("/favicon.ico", (req, res) => {
    res.sendFile(path.join(__dirname, "resurse", "imagini", "favicon.ico"));
});

app.get(["/", "/index", "/home"], (req, res) => {
    res.render("pagini/index");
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