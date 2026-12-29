import { describe, expect, it } from "vitest";
import { parseSatCsv } from "./sat.csv";
import { SAT_IMPORT_SOURCES } from "./sat.import.sources";

const source = (listType: string | null, article: string) =>
  SAT_IMPORT_SOURCES.find((s) => s.article === article && s.listType === listType)!;

describe("parseSatCsv", () => {
  it("clasifica el 69-B por situación y omite el RFC suprimido", () => {
    const csv = [
      '"Información actualizada al 30 de noviembre de 2026; texto, con comas",,,',
      "Listado completo de contribuyentes (Artículo 69-B del CFF),,,",
      "No,RFC,Nombre del Contribuyente,Situación del contribuyente",
      '1,AAA080808HL8,"ASESORES EN AVALÚOS, S.A. DE C.V.",Sentencia Favorable',
      "2,AABL9902181Q7,ALCARAZ BARRERA LIZBETH,Presunto",
      '3,ZZT160801AR0,"ZIG ""ZAG"" TRANS",Definitivo',
      "4,XXXXXXXXXXXX,Información suprimida,Definitivo",
      "",
    ].join("\r\n");
    const entries = parseSatCsv(source(null, "69-B"), csv);

    expect(entries.map((e) => [e.rfc, e.legalName, e.listType, e.rawData.nivel_riesgo_kyb])).toEqual([
      ["AAA080808HL8", "ASESORES EN AVALÚOS, S.A. DE C.V.", "sentencias_favorables", "review"],
      ["AABL9902181Q7", "ALCARAZ BARRERA LIZBETH", "presuntos", "review"],
      ["ZZT160801AR0", 'ZIG "ZAG" TRANS', "definitivos", "critical"],
    ]);
  });

  it("lee nombres con salto de línea en el 69-B Bis", () => {
    const csv =
      'Información,,,\nNo.,RFC,Nombre,Situación del contribuyente\n1,CPH061010RB7,"CONSTRUCTORA, \nS.A. DE C.V.",Definitivo';

    expect(parseSatCsv(source("definitivos", "69-B Bis"), csv)).toMatchObject([
      { rfc: "CPH061010RB7", legalName: "CONSTRUCTORA, S.A. DE C.V.", listType: "definitivos" },
    ]);
  });

  it("del artículo 69 toma personas morales, una vez por RFC, con su fecha", () => {
    const csv = [
      "RFC,RAZON SOCIAL,TIPO PERSONA,SUPUESTO,FECHA DE PRIMERA PUBLICACION,ENTIDAD FEDERATIVA",
      "&ME060209E41,Y & Y MEXICO SA DE CV,M,FIRMES,28/05/2019,MEXICO",
      "&ME060209E41,Y & Y MEXICO SA DE CV,M,FIRMES,28/05/2019,MEXICO",
      "AAGL5405077Y7,PERSONA FISICA,F,FIRMES,01/01/2014,NUEVO LEON",
    ].join("\n");
    const entries = parseSatCsv(source("firmes", "69"), csv);

    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ rfc: "&ME060209E41", publishedAt: "2019-05-28" });
  });

  it("falla si la respuesta no trae contribuyentes", () => {
    expect(() => parseSatCsv(source("firmes", "69"), "<html><body>Aviso</body></html>")).toThrow(/RFC/);
  });

  it("falla ante una situación desconocida en vez de perderla", () => {
    const csv = "No,RFC,Nombre,Situación del contribuyente\n1,AAA080808HL8,X,Otra";
    expect(() => parseSatCsv(source(null, "69-B"), csv)).toThrow(/Otra/);
  });
});
