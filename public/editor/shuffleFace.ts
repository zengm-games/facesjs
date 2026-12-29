import { FaceConfig, Overrides } from "../../src/common";
import { generate } from "../../src/generate";
import { CombinedState, GallerySectionConfig } from "./types";
import { deleteFromDict, pickRandom } from "./utils";
import { jerseyColorOptions } from "./defaultColors";
import { deepCopy } from "../../src/utils";

const HAT_ACCESSORY_IDS = ["hat", "hat2", "hat3", "santa-hat"];

type GenerateOptions = Parameters<typeof generate>[1];

export const shuffleEntireFace = (
  faceConfig: FaceConfig,
  gallerySectionConfigList: GallerySectionConfig[],
  stateStore: CombinedState,
) => {
  const {
    setFaceStore,
    shuffleGenderSettingObject,
    shuffleRaceSettingObject,
    shuffleOtherSettingObject,
  } = stateStore;

  const faceConfigCopy: Overrides = deepCopy(faceConfig);

  const options: GenerateOptions = {};

  for (const gallerySectionConfig of gallerySectionConfigList) {
    if (gallerySectionConfig.randomizeEnabled) {
      deleteFromDict(faceConfigCopy, gallerySectionConfig.key);

      if (
        gallerySectionConfig.selectionType === "svgs" &&
        gallerySectionConfig.flip
      ) {
        deleteFromDict(faceConfigCopy, gallerySectionConfig.flip.key);
      }
    }
  }

  for (const [featureName, featureVal] of Object.entries(faceConfigCopy)) {
    if (
      featureVal === undefined ||
      (typeof featureVal == "object" && Object.keys(featureVal).length === 0)
    ) {
      delete faceConfigCopy[featureName];
    }
  }

  if (shuffleGenderSettingObject.length > 0) {
    options.gender = pickRandom(shuffleGenderSettingObject);
  }

  const relative = shuffleOtherSettingObject.includes("relative");

  // Randomizing race when relative is selected is not great UI
  if (
    shuffleRaceSettingObject.length > 0 &&
    (!relative || shuffleRaceSettingObject.length === 1)
  ) {
    options.race = pickRandom(shuffleRaceSettingObject);
  }

  if (relative) {
    options.relative = faceConfig;
  }

  // Special case for team colors
  if (!(faceConfigCopy as any).teamColors) {
    (faceConfigCopy as any).teamColors = pickRandom(jerseyColorOptions);
  }

  const hairIdLocked = Boolean(
    (faceConfigCopy["hair"] as Overrides | undefined)?.["id"],
  );
  const accessoriesIdUnlocked = !(
    faceConfigCopy["accessories"] as Overrides | undefined
  )?.["id"];

  const newFace = generate(faceConfigCopy, options);

  if (
    hairIdLocked &&
    accessoriesIdUnlocked &&
    HAT_ACCESSORY_IDS.includes(newFace.accessories.id)
  ) {
    newFace.accessories.id = "none";
  }

  setFaceStore(newFace);
};

export const shuffleFeature = (
  gallerySectionConfig: GallerySectionConfig,
  stateStore: CombinedState,
  faceConfig: FaceConfig,
) => {
  const { setFaceStore, shuffleGenderSettingObject, shuffleRaceSettingObject } =
    stateStore;

  // Special case for team colors
  if (gallerySectionConfig.key === "teamColors") {
    const newFace = {
      ...faceConfig,
      teamColors: pickRandom(jerseyColorOptions),
    };
    setFaceStore(newFace);
  } else {
    const overrides = deleteFromDict(
      deepCopy(faceConfig),
      gallerySectionConfig.key,
    );

    if (
      gallerySectionConfig.selectionType === "svgs" &&
      gallerySectionConfig.flip
    ) {
      deleteFromDict(overrides, gallerySectionConfig.flip.key);
    }

    const options: GenerateOptions = {};
    if (shuffleGenderSettingObject.length > 0) {
      options.gender = pickRandom(shuffleGenderSettingObject);
    }
    if (shuffleRaceSettingObject.length > 0) {
      options.race = pickRandom(shuffleRaceSettingObject);
    }

    const newFace = generate(overrides, options);
    setFaceStore(newFace);
  }
};
