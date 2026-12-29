import { describe, expect, test } from "vitest";
import { faceToSvgString, generate, type FaceConfig } from "../../src";
import { shuffleEntireFace } from "./shuffleFace";
import { CombinedState, GallerySectionConfig } from "./types";

const HAT_ACCESSORY_IDS = ["hat", "hat2", "hat3", "santa-hat"];

const makeStateStore = (generatedFaces: FaceConfig[]): CombinedState =>
  ({
    setFaceStore: (newFace: FaceConfig) => {
      generatedFaces.push(newFace);
    },
    shuffleGenderSettingObject: [],
    shuffleRaceSettingObject: [],
    shuffleOtherSettingObject: [],
  }) as unknown as CombinedState;

const makeGallerySectionConfigList = (
  accessoriesRandomizeEnabled: boolean,
): GallerySectionConfig[] => [
  {
    key: "hair.id",
    text: "Hair Style",
    selectionType: "svgs",
    selectedValue: "afro",
    randomizeEnabled: false,
  },
  {
    key: "accessories.id",
    text: "Accessories Style",
    selectionType: "svgs",
    selectedValue: "none",
    randomizeEnabled: accessoriesRandomizeEnabled,
  },
];

describe("shuffleEntireFace", () => {
  test("keeps locked hair style and avoids hats when randomizing accessories", () => {
    const baseFace = generate({ hair: { id: "afro" } });
    const gallerySectionConfigList = makeGallerySectionConfigList(true);
    const generatedFaces: FaceConfig[] = [];
    const stateStore = makeStateStore(generatedFaces);

    for (let i = 0; i < 200; i++) {
      shuffleEntireFace(baseFace, gallerySectionConfigList, stateStore);
    }

    expect(generatedFaces).toHaveLength(200);
    for (const newFace of generatedFaces) {
      expect(newFace.hair.id).toBe("afro");
      expect(HAT_ACCESSORY_IDS).not.toContain(newFace.accessories.id);
    }
  });

  test("preserves explicitly locked hat even when hair style is also locked", () => {
    const baseFace = generate({
      hair: { id: "afro" },
      accessories: { id: "hat" },
    });
    const gallerySectionConfigList = makeGallerySectionConfigList(false);
    const generatedFaces: FaceConfig[] = [];
    const stateStore = makeStateStore(generatedFaces);

    shuffleEntireFace(baseFace, gallerySectionConfigList, stateStore);

    expect(generatedFaces).toHaveLength(1);
    expect(generatedFaces[0]?.hair.id).toBe("afro");
    expect(generatedFaces[0]?.accessories.id).toBe("hat");
  });
});

describe("display", () => {
  test("does not mutate face.hair.id when rendering a hat in display", () => {
    const face = generate({
      accessories: { id: "hat" },
      hair: { id: "afro" },
    });

    faceToSvgString(face);

    expect(face.hair.id).toBe("afro");
    expect(face.accessories.id).toBe("hat");
  });
});
