import { parseSatCsv } from "./sat.csv";
import { satImportRepository } from "./sat.import.repository";
import { SAT_IMPORT_SOURCES, SAT_OPEN_DATA_URL, type SatImportSource } from "./sat.import.sources";

const importFromSource = async (source: SatImportSource) => {
  const importLog = await satImportRepository.createImportLog({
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
        "User-Agent":
          "KYB-Customs-Platform/1.0 (+https://kyb-customs-platform.vercel.app)",
        Accept: "text/csv,*/*",
      },
    });

    if (!response.ok) {
      throw new Error(`SAT source responded ${response.status}`);
    }

    const contentType = response.headers.get("content-type") || "";
    // Los CSV del SAT vienen en Windows-1252, no en UTF-8.
    const text = new TextDecoder("windows-1252").decode(await response.arrayBuffer());
    const entries = parseSatCsv(source, text);

    await satImportRepository.replaceSatEntries(source.sourceUrl, entries);

    await satImportRepository.finishImportLog({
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
      status: "success" as const,
      importedCount: entries.length,
      referenceUrl: SAT_OPEN_DATA_URL,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error desconocido";

    await satImportRepository.finishImportLog({
      id: importLog.id,
      status: "failed",
      importedCount: 0,
      errorMessage: message,
    });

    return {
      source: source.source,
      sourceName: source.sourceName,
      status: "failed" as const,
      importedCount: 0,
      referenceUrl: SAT_OPEN_DATA_URL,
      error: message,
    };
  }
};

const importEverySource = async () => {
  const results = [];

  for (const source of SAT_IMPORT_SOURCES) {
    results.push(await importFromSource(source));
  }

  return results;
};

let running: ReturnType<typeof importEverySource> | undefined;

export const satImportService = {
  // Son unos 50 MB de archivos: dos peticiones a la vez comparten la misma importación.
  importAllSources() {
    running ??= importEverySource().finally(() => {
      running = undefined;
    });

    return running;
  },

  async getImportLogs() {
    return satImportRepository.findImportLogs();
  },
};