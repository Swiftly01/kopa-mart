import { describe, expect, it } from "vitest";
import {
  buildIconValue,
  buildImageValue,
  getCategoryIconLabel,
  getIconPackId,
  humanizeIconName,
  normalizeIconValue,
  parseCategoryIcon,
} from "./index";

describe("parseCategoryIcon", () => {
  it("reads a prefixed library icon", () => {
    expect(parseCategoryIcon("md:MdDirectionsCar")).toEqual({
      kind: "icon",
      packId: "md",
      name: "MdDirectionsCar",
    });
  });

  it("treats an old bare key as a Font Awesome icon", () => {
    expect(parseCategoryIcon("FaCar")).toEqual({
      kind: "icon",
      packId: "fa6",
      name: "FaCar",
    });
  });

  it("treats an emoji as plain text", () => {
    expect(parseCategoryIcon("🚗")).toEqual({ kind: "text", text: "🚗" });
  });

  it("reads an image url that contains colons", () => {
    const url = "https://res.cloudinary.com/demo/image/upload/car.png";
    expect(parseCategoryIcon(`image:${url}`)).toEqual({ kind: "image", url });
  });

  it("rejects image values that are not web urls", () => {
    expect(parseCategoryIcon("image:javascript:alert(1)")).toEqual({
      kind: "empty",
    });
  });

  it("returns empty for blank values and unknown libraries", () => {
    expect(parseCategoryIcon(null)).toEqual({ kind: "empty" });
    expect(parseCategoryIcon("   ")).toEqual({ kind: "empty" });
    expect(parseCategoryIcon("zz:Thing")).toEqual({ kind: "empty" });
  });
});

describe("value helpers", () => {
  it("builds values that parse back to the same icon", () => {
    const value = buildIconValue("tb", "TbCar");
    expect(value).toBe("tb:TbCar");
    expect(parseCategoryIcon(value)).toMatchObject({
      packId: "tb",
      name: "TbCar",
    });
    expect(buildImageValue("https://x.test/a.png")).toBe(
      "image:https://x.test/a.png",
    );
  });

  it("normalizes old keys and leaves other values alone", () => {
    expect(normalizeIconValue("FaCar")).toBe("fa6:FaCar");
    expect(normalizeIconValue("pi:PiCar")).toBe("pi:PiCar");
    expect(normalizeIconValue("🚗")).toBe("🚗");
    expect(normalizeIconValue(undefined)).toBe("");
  });

  it("picks the pack tab to open first", () => {
    expect(getIconPackId("lu:LuCar")).toBe("lu");
    expect(getIconPackId("🚗")).toBe("fa6");
    expect(getIconPackId(null)).toBe("fa6");
  });
});

describe("icon names", () => {
  it("humanizes export names", () => {
    expect(humanizeIconName("FaMapLocationDot", "Fa")).toBe("Map Location Dot");
    expect(humanizeIconName("LuGamepad2", "Lu")).toBe("Gamepad 2");
  });

  it("describes a stored value for the picker button", () => {
    expect(getCategoryIconLabel("md:MdLocalTaxi")).toBe("Local Taxi");
    expect(getCategoryIconLabel("image:https://x.test/a.png")).toBe(
      "Custom image",
    );
    expect(getCategoryIconLabel("🚗")).toBe("🚗");
    expect(getCategoryIconLabel("")).toBeNull();
  });
});
