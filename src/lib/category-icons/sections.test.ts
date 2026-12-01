import { describe, expect, it } from "vitest";
import { buildPackSections, searchPacks, type LoadedIconPack } from "./index";

const Icon = () => null;

const makePack = (
  id: LoadedIconPack["id"],
  namePrefix: string,
  names: string[],
): LoadedIconPack => ({
  id,
  label: id.toUpperCase(),
  namePrefix,
  groups: [
    {
      label: "Vehicles",
      icons: Object.fromEntries(names.map((n) => [n, Icon])),
    },
  ],
  icons: Object.fromEntries(names.map((n) => [n, Icon])),
});

const fa = makePack("fa6", "Fa", ["FaCar", "FaCarrot", "FaBus"]);
const md = makePack("md", "Md", ["MdDirectionsCar", "MdLocalTaxi"]);

describe("buildPackSections", () => {
  it("makes one section per group with prefixed values", () => {
    const [section] = buildPackSections(fa);
    expect(section.title).toBe("Vehicles");
    expect(section.entries.map((e) => e.value)).toEqual([
      "fa6:FaCar",
      "fa6:FaCarrot",
      "fa6:FaBus",
    ]);
  });
});

describe("searchPacks", () => {
  it("searches across packs and groups results by pack", () => {
    const result = searchPacks([fa, md], "car");
    expect(result.map((s) => s.title)).toEqual(["FA6", "MD"]);
    expect(result[1].entries.map((e) => e.label)).toEqual(["Directions Car"]);
  });

  it("requires every word to match", () => {
    expect(searchPacks([fa, md], "car bus")).toEqual([]);
    expect(searchPacks([fa, md], "local taxi")[0].entries).toHaveLength(1);
  });

  it("matches the topic label too", () => {
    expect(searchPacks([md], "vehicles")[0].entries).toHaveLength(2);
  });

  it("caps the number of results", () => {
    const entries = searchPacks([fa, md], "", 10);
    expect(entries).toEqual([]);
    const limited = searchPacks([fa, md], "a", 2);
    expect(limited.flatMap((s) => s.entries)).toHaveLength(2);
  });
});
