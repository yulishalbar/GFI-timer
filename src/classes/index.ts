import { matPilatesBall01, matPilatesBall01Catalog } from "./mat-pilates-ball-01";
import { compileClass } from "../domain/compile-class";
import type { CompiledClass } from "../domain/timeline";
import { matPilates0724, matPilates0724Catalog } from "./mat-pilates-07-24";
import { matPilates0731, matPilates0731Catalog } from "./mat-pilates-07-31";
import { hiitPilatesSliders, hiitPilatesSlidersCatalog } from "./hiit-pilates-sliders";
import { slidersClass02, slidersClass02Catalog } from "./sliders-class-02";
import { matPilatesBand, matPilatesBandCatalog } from "./mat-pilates-band";
import { matPilatesBandWeights, matPilatesBandWeightsCatalog } from "./mat-pilates-band-weights";
import { matPilatesRing, matPilatesRingCatalog } from "./mat-pilates-ring";
import { matPilatesWeightsBlock, matPilatesWeightsBlockCatalog } from "./mat-pilates-weights-block";
import { matPilatesWeightsBlock03, matPilatesWeightsBlock03Catalog } from "./mat-pilates-weights-block-03";
import { matPilatesBall } from "./mat-pilates-ball";
import { matPilatesWeightsBlockPlank, matPilatesWeightsBlockPlankCatalog } from "./mat-pilates-weights-block-plank";
import { mergeExerciseCatalogs } from "../catalog/merge-catalogs";
import { matPilatesWeights, matPilatesWeightsCatalog } from "./mat-pilates-weights";
import { matPilatesWeights02, matPilatesWeights02Catalog } from "./mat-pilates-weights-02";
import { noEquipmentMatPilates, noEquipmentMatPilatesCatalog } from "./no-equipment-mat-pilates";

/**
 * Every course here is catalog-backed. The V1 definitions are not listed: they
 * are the hand-authored originals their replacements were built from, and each
 * now compiles to the same timeline. They stay in the repository because the
 * catalog is derived from them and the equivalence tests compare against them,
 * but showing both would just be the same class twice.
 */
const classDefinitions: readonly unknown[] = [
  matPilatesWeightsBlock03,
  noEquipmentMatPilates,
  matPilatesBandWeights,
  slidersClass02,
  matPilatesWeights02,
  matPilatesBall01,
  matPilatesWeights,
  matPilatesBall,
  matPilatesWeightsBlockPlank,
  matPilatesWeightsBlock,
  matPilatesBand,
  matPilatesRing,
  hiitPilatesSliders,
  matPilates0731,
  matPilates0724
];

export const availableClasses: readonly CompiledClass[] = classDefinitions.map(compileClass);

export const availableExerciseCatalog = mergeExerciseCatalogs(
  matPilatesWeightsBlock03Catalog.catalog,
  noEquipmentMatPilatesCatalog.catalog,
  matPilatesBandWeightsCatalog.catalog,
  slidersClass02Catalog.catalog,
  matPilatesWeights02Catalog.catalog,
  matPilatesWeightsCatalog.catalog,
  matPilatesWeightsBlockPlankCatalog.catalog,
  matPilatesWeightsBlockCatalog.catalog,
  hiitPilatesSlidersCatalog.catalog,
  matPilatesBandCatalog.catalog,
  matPilatesRingCatalog.catalog,
  matPilates0731Catalog.catalog,
  matPilates0724Catalog.catalog
);

export const courseTagsById: Readonly<Record<string, readonly string[]>> = {
  "mat-pilates-weights-block-03": matPilatesWeightsBlock03Catalog.course.tags,
  "no-equipment-mat-pilates": noEquipmentMatPilatesCatalog.course.tags,
  "mat-pilates-band-weights": matPilatesBandWeightsCatalog.course.tags,
  "sliders-class-02": slidersClass02Catalog.course.tags,
  "mat-pilates-weights-02": matPilatesWeights02Catalog.course.tags,
  "mat-pilates-ball-01": matPilatesBall01Catalog.course.tags,
  "mat-pilates-weights": matPilatesWeightsCatalog.course.tags,
  "mat-pilates-weights-block-plank": ["mat-pilates", "mat", "block", "weights", "full-body"],
  "mat-pilates-ball": ["mat-pilates", "mat", "ball", "full-body"],
  "mat-pilates-weights-block": ["mat-pilates", "mat", "block", "weights", "full-body"],
  "mat-pilates-band": ["mat-pilates", "mat", "band", "full-body"],
  "mat-pilates-ring": ["mat-pilates", "mat", "ring", "full-body"],
  "hiit-pilates-sliders": ["mat-pilates", "mat", "sliders", "full-body"],
  "mat-pilates-07-31": ["mat-pilates", "mat", "full-body"],
  "mat-pilates-07-24": ["mat-pilates", "mat", "full-body"]
};
