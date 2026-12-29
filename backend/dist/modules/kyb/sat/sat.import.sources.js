"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SAT_IMPORT_SOURCES = exports.SAT_OPEN_DATA_URL = void 0;
exports.SAT_OPEN_DATA_URL = "https://www.sat.gob.mx/minisitio/DatosAbiertos/contribuyentes_publicados.html";
// Archivos enlazados desde SAT_OPEN_DATA_URL. Si alguno cambia de lugar, buscar ahí el enlace nuevo.
const FILES = "https://wu1agsprosta001.blob.core.windows.net/agsc-publicaciones/Datos_abiertos";
const article69 = (name, listType, file) => ({
    source: "SAT_ART_69",
    sourceName: `SAT Datos Abiertos - Artículo 69: ${name}`,
    sourceUrl: `${FILES}/Documents_AGR/${file}`,
    listType,
    article: "69",
    companiesOnly: true,
});
exports.SAT_IMPORT_SOURCES = [
    article69("Firmes", "firmes", "Firmes.csv"),
    article69("Exigibles", "exigibles", "Exigibles.csv"),
    article69("No localizados", "no_localizados", "No_localizados.csv"),
    article69("Cancelados", "cancelados", "Cancelados.csv"),
    article69("Sentencias", "sentencias", "Sentencias.csv"),
    {
        source: "SAT_ART_69B",
        sourceName: "SAT Datos Abiertos - Artículo 69-B: listado completo",
        sourceUrl: `${FILES}/Documents_AGAFF/Listado_completo_69-B.csv`,
        listType: null,
        article: "69-B",
    },
    {
        // Solo definitivos: toda coincidencia de esta fuente bloquea la aprobación.
        source: "SAT_ART_69B_BIS",
        sourceName: "SAT Datos Abiertos - Artículo 69-B Bis: definitivos",
        sourceUrl: `${FILES}/Documents_AGGC/Listado_69_B_Bis_Definitivo.csv`,
        listType: "definitivos",
        article: "69-B Bis",
    },
];
