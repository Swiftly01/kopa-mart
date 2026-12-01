import { describe, expect, it } from "vitest";
import { ICON_GROUP } from "../groups";
import { ICON_PACKS } from "./index";
import { loadIconPack } from "../packLoader";

// icon keys saved on categories before libraries existed, they must stay in the Font Awesome pack
const LEGACY_FONT_AWESOME_KEYS = [
  "FaMobileScreenButton",
  "FaMobile",
  "FaTabletScreenButton",
  "FaLaptop",
  "FaLaptopCode",
  "FaTv",
  "FaCamera",
  "FaHeadphones",
  "FaGamepad",
  "FaKeyboard",
  "FaComputerMouse",
  "FaPlug",
  "FaWifi",
  "FaSimCard",
  "FaBatteryFull",
  "FaChargingStation",
  "FaMicrochip",
  "FaRobot",
  "FaDatabase",
  "FaCloud",
  "FaShirt",
  "FaShoePrints",
  "FaBagShopping",
  "FaGem",
  "FaGlasses",
  "FaPersonDress",
  "FaRing",
  "FaBaby",
  "FaChild",
  "FaCouch",
  "FaKitchenSet",
  "FaBlender",
  "FaBed",
  "FaLightbulb",
  "FaBroom",
  "FaHouse",
  "FaBuilding",
  "FaWarehouse",
  "FaFan",
  "FaShower",
  "FaFaucet",
  "FaToilet",
  "FaSolarPanel",
  "FaFire",
  "FaSnowflake",
  "FaCar",
  "FaMotorcycle",
  "FaBicycle",
  "FaGasPump",
  "FaToolbox",
  "FaScrewdriverWrench",
  "FaHammer",
  "FaPaintRoller",
  "FaSeedling",
  "FaTree",
  "FaLeaf",
  "FaDog",
  "FaCat",
  "FaPaw",
  "FaFish",
  "FaHorse",
  "FaFutbol",
  "FaDumbbell",
  "FaBasketball",
  "FaBook",
  "FaGraduationCap",
  "FaPencil",
  "FaSchool",
  "FaChalkboard",
  "FaCalculator",
  "FaFilePen",
  "FaNewspaper",
  "FaPalette",
  "FaMusic",
  "FaGuitar",
  "FaFilm",
  "FaCakeCandles",
  "FaUtensils",
  "FaMugHot",
  "FaWineBottle",
  "FaAppleWhole",
  "FaCarrot",
  "FaBreadSlice",
  "FaBriefcase",
  "FaHandshake",
  "FaTruck",
  "FaBoxOpen",
  "FaTag",
  "FaTags",
  "FaStore",
  "FaSpa",
  "FaHandsBubbles",
  "FaScissors",
  "FaStethoscope",
  "FaPills",
  "FaTooth",
  "FaHeart",
  "FaStar",
  "FaGift",
  "FaCalendarDays",
  "FaTicket",
  "FaPlane",
  "FaSuitcaseRolling",
  "FaMapLocationDot",
  "FaUmbrellaBeach",
  "FaEllipsis",
];

describe.each(ICON_PACKS)("$label pack", (meta) => {
  it("has renderable icons, unique names and known topics", async () => {
    const pack = await loadIconPack(meta.id);
    const names = pack.groups.flatMap((group) => Object.keys(group.icons));

    expect(names.length).toBeGreaterThan(100);
    expect(new Set(names).size).toBe(names.length);

    for (const name of names) {
      expect(name.startsWith(meta.namePrefix)).toBe(true);
      expect(pack.icons[name]).toBeTypeOf("function");
    }

    const knownTopics: string[] = Object.values(ICON_GROUP);
    for (const group of pack.groups) {
      expect(knownTopics).toContain(group.label);
    }
  });
});

describe("legacy icons", () => {
  it("are all still available in the Font Awesome pack", async () => {
    const pack = await loadIconPack("fa6");
    const missing = LEGACY_FONT_AWESOME_KEYS.filter(
      (key) => !(key in pack.icons),
    );
    expect(missing).toEqual([]);
  });
});
