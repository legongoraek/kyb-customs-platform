import { describe, expect, it } from "vitest";
import { createKybCaseSchema } from "./kyb.schemas";

const rfcResult = (rfc: string) =>
  createKybCaseSchema.safeParse({
    rfc,
    legalName: "Empresa de prueba SA de CV",
    address: "Calle 1, Mérida",
    legalRepresentativeName: "Persona Ficticia",
  });

describe("createKybCaseSchema", () => {
  it("acepta RFC de persona moral y lo normaliza", () => {
    expect(rfcResult(" abc010101ab1 ").data?.rfc).toBe("ABC010101AB1");
    expect(rfcResult("Ñ&A010101AB1").success).toBe(true);
  });

  it("rechaza persona física y texto que no es RFC", () => {
    for (const rfc of ["ABCD010101AB1", "ABCDEFGHIJKL", "ABC010101AB", ""]) {
      expect(rfcResult(rfc).success).toBe(false);
    }
  });
});
