"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.satImportService = void 0;
const sat_csv_1 = require("./sat.csv");
const sat_import_repository_1 = require("./sat.import.repository");
const sat_import_sources_1 = require("./sat.import.sources");
const importFromSource = async (source) => {
    const importLog = await sat_import_repository_1.satImportRepository.createImportLog({
        source: source.source,
        sourceName: source.sourceName,
        sourceUrl: source.sourceUrl,
        metadata: {
            article: source.article,
            listType: source.listType,
        },
    });
    try {
        const response = await fetch(source.sourceUrl, {
            headers: {
                "User-Agent": "KYB-Customs-Platform/1.0 (+https://kyb-customs-platform.vercel.app)",
                Accept: "text/csv,*/*",
            },
        });
        if (!response.ok) {
            throw new Error(`SAT source responded ${response.status}`);
        }
        const contentType = response.headers.get("content-type") || "";
        // Los CSV del SAT vienen en Windows-1252, no en UTF-8.
        const text = new TextDecoder("windows-1252").decode(await response.arrayBuffer());
        const entries = (0, sat_csv_1.parseSatCsv)(source, text);
        await sat_import_repository_1.satImportRepository.replaceSatEntries(source.sourceUrl, entries);
        await sat_import_repository_1.satImportRepository.finishImportLog({
            id: importLog.id,
            status: "success",
            importedCount: entries.length,
            metadata: {
                contentType,
                detectedRfcs: entries.length,
            },
        });
        return {
            source: source.source,
            sourceName: source.sourceName,
            status: "success",
            importedCount: entries.length,
            referenceUrl: sat_import_sources_1.SAT_OPEN_DATA_URL,
        };
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Error desconocido";
        await sat_import_repository_1.satImportRepository.finishImportLog({
            id: importLog.id,
            status: "failed",
            importedCount: 0,
            errorMessage: message,
        });
        return {
            source: source.source,
            sourceName: source.sourceName,
            status: "failed",
            importedCount: 0,
            referenceUrl: sat_import_sources_1.SAT_OPEN_DATA_URL,
            error: message,
        };
    }
};
const importEverySource = async () => {
    const results = [];
    for (const source of sat_import_sources_1.SAT_IMPORT_SOURCES) {
        results.push(await importFromSource(source));
    }
    return results;
};
let running;
exports.satImportService = {
    // Son unos 50 MB de archivos: dos peticiones a la vez comparten la misma importación.
    importAllSources() {
        running ?? (running = importEverySource().finally(() => {
            running = undefined;
        }));
        return running;
    },
    async getImportLogs() {
        return sat_import_repository_1.satImportRepository.findImportLogs();
    },
};
