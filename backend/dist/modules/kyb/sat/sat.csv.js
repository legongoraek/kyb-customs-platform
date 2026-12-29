"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseSatCsv = void 0;
const sat_constants_1 = require("./sat.constants");
const sat_import_sources_1 = require("./sat.import.sources");
const RFC_REGEX = /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/;
const LIST_TYPE_BY_SITUATION = {
    PRESUNTO: sat_constants_1.SAT_LIST_TYPES.PRESUNTOS,
    DEFINITIVO: sat_constants_1.SAT_LIST_TYPES.DEFINITIVOS,
    DESVIRTUADO: sat_constants_1.SAT_LIST_TYPES.DESVIRTUADOS,
    "SENTENCIA FAVORABLE": sat_constants_1.SAT_LIST_TYPES.SENTENCIAS_FAVORABLES,
};
const clean = (value = "") => value.replace(/\s+/g, " ").trim();
function* readCsvRows(text) {
    const cell = /(?:"([^"]*(?:""[^"]*)*)"|([^,\r\n]*))(,|\r?\n|$)/y;
    let row = [];
    while (cell.lastIndex < text.length) {
        const match = cell.exec(text);
        if (!match)
            throw new Error("El CSV del SAT tiene un formato inesperado");
        row.push(clean(match[1]?.replace(/""/g, '"') ?? match[2]));
        if (match[3] !== ",") {
            yield row;
            row = [];
        }
    }
    if (row.length)
        yield row;
}
const toIsoDate = (value) => {
    const match = value?.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    return match ? `${match[3]}-${match[2]}-${match[1]}` : undefined;
};
const parseSatCsv = (source, text) => {
    const entries = new Map();
    let header;
    let rfcColumn = -1;
    let situationColumn = -1;
    let dateColumn = -1;
    for (const row of readCsvRows(text)) {
        if (!header) {
            rfcColumn = row.findIndex((name) => name.toUpperCase() === "RFC");
            if (rfcColumn < 0)
                continue;
            header = row;
            situationColumn = row.findIndex((name) => /^(situaci|supuesto)/i.test(name));
            dateColumn = row.findIndex((name) => /^fechas? de (primera )?publicacion$/i.test(name));
            continue;
        }
        const rfc = (row[rfcColumn] || "").toUpperCase();
        // El SAT escribe XXXXXXXXXXXX cuando un tribunal ordena suprimir el dato.
        if (!RFC_REGEX.test(rfc) || (source.companiesOnly && rfc.length === 13))
            continue;
        const situation = row[situationColumn] || "";
        const listType = source.listType ?? LIST_TYPE_BY_SITUATION[situation.toUpperCase()];
        if (!listType)
            throw new Error(`Situación desconocida en el listado del SAT: "${situation}"`);
        const critical = source.article === "69-B Bis" ||
            (source.article === "69-B" && listType === sat_constants_1.SAT_LIST_TYPES.DEFINITIVOS);
        entries.set(`${rfc}|${listType}`, {
            rfc,
            legalName: row[rfcColumn + 1],
            source: source.source,
            listType,
            situation: `Publicado por el SAT como "${situation}" (artículo ${source.article} del CFF).`,
            referenceUrl: sat_import_sources_1.SAT_OPEN_DATA_URL,
            publishedAt: toIsoDate(row[dateColumn]),
            rawData: {
                tipo_registro: "entrada_importada_sat",
                url_importada: source.sourceUrl,
                nivel_riesgo_kyb: critical ? "critical" : "review",
                datos_sat: Object.fromEntries(header.map((name, i) => [name, row[i]]).filter(([, value]) => value)),
            },
        });
    }
    if (!entries.size)
        throw new Error("La fuente del SAT no trae ningún RFC");
    return [...entries.values()];
};
exports.parseSatCsv = parseSatCsv;
