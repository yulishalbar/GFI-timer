import { describe, expect, it } from "vitest";
import { availableClasses, availableExerciseCatalog } from "../classes";
import type { ExerciseDefinition } from "../domain/catalog-definition";
import type { RuntimeStep } from "../domain/timeline";
import { RIGS } from "../rig/rigs";
import { buildFrame } from "../rig/frame";
import { RIG_BY_EXERCISE_NAME } from "../rig/assignments";
import { IMAGE_PREFERRED } from "./rig-assignments";

const exercises = availableExerciseCatalog.exercises;
const steps = availableClasses.flatMap((fitnessClass) =>
  fitnessClass.definition.visualsDisabled ? [] : fitnessClass.steps
).filter((step) => step.kind === "exercise");

/** The movements drawn from pose data rather than a picture. */
const migrated = exercises.filter((exercise) => exercise.rig !== undefined);

/**
 * Spoken preambles, not movements. There is nothing to draw, so these are the
 * only catalog entries allowed to have no visual at all.
 */
// New source movements and conflicting warm-up rows awaiting accurate guides.
// Keep this explicit: unrelated missing artwork must still fail. See ARTWORK.md.
const UPDATED_SLIDERS_PENDING = [
  "Glute bridge single leg extensions",
  "Good morning + leg extension",
  "Side plank top leg slide knee to elbow", "Side plank hip lowers", "Side plank to teaser",
  "Opposite arm slides", "Opposite arm slides + leg crunch", "Leg + arm extension",
  "Single-leg bicycle", "Single-arm toe reach", "Supine cross-body crunch",
  "High runner's lunge leg in-and-out", "Straight leg lift",
  "Happy Baby", "Seated side stretch", "Seated Cow Pose Variation Arms Crossed On Knees",
  "Reclined butterfly", "Breathing with overhead arm sweeps", "Donkey kick pulses", "Bent-knee leg lift", "Breathing work", "Cross overs", "Double Leg Stretch",
  "Extended pulse infornt", "Extended pulse straight back", "Fire hydrant pulses",
  "Fire hydrants", "Kick knee to chest and extned", "Pulse bent knee",
  "Rotation knee and heel", "Seated cat cows", "Side to side crunch", "head circles",
  "seated cat cow to half roll down"
];

const NOT_A_MOVEMENT = ["Class introduction", "INTRODUCTION"];
// Class #3 stays text-only; these new combinations await dedicated guides.
const BLOCK_WEIGHTS_03_PENDING = ["Straight-Knee Calf Stretch", "Child's pose to cobra", "Cobra twists", "Tabletop arm sweep crunch", "Tabletop arm sweep crunch + opposite leg extension", "Tabletop crunch + rainbow arm", "Tabletop crunch hold + rainbow arm", "Bicycles passing weight between legs", "Hinged reverse fly + hinged row", "Hinged row", "Hinged row to upright front arm raise", "Front raise to lateral raise", "Chest fly", "Hinged to upright serve the platter", "Hinged triceps extensions to upright serve the platter", "Hinged triceps extensions to biceps curls", "Sumo squat with foot on block", "Sumo squat to lateral lunge", "Lateral lunge with foot on block", "Close squat on block to sumo squat", "Close squat on block", "Close squat pulses on block"];
const NO_EQUIPMENT_PENDING = ["Sphinx pose", "Eagle supine twist", "Cobra", "Suitcase crunch", "Single-leg knee push-up to pike", "Low plank alternating leg lifts", "Static leg hold", "Single-leg downward facing dog with hip circles", "Crescent Low Lunge → half split"];
const BAND_PENDING = ["Toe reaches", "Arms extended to sides biceps curl", "Standing biceps curl", "Overhead triceps extensions", "Standing shoulder press", "High plank with alternating leg lifts", "High plank alternating leg crunch", "Bear hold rotations", "Bent-knee crunches", "Single-leg extension crunch", "Deadbug with arm circles", "Russian twist", "Palm in with band", "Clamshell to teaser", "Book opens", "Hinged shoulder press to sides", "Around the worlds", "Bicep curl → front press (palms towards chest)", "Front raise + around the world", "Wide offering with rotation", "1/2 roll up", "Alternating arm rows", "Alternating arm rows + opposite knee drive", "Single-leg knee drive", "Hold leg sweeps to the side", "Pulse legs up and down", "Teaser to row arms"];
const WEIGHTED_COOLDOWN_PENDING = ["Cross-body cat+cows"];
const WEIGHTS_STRENGTH_PENDING = [
  "Donkey kick + regular crunch",
  "Slow squats",
  "Seated ab row with both arms",
  "Crunch knee in with weight behind knee",
  "Seated ab rows with weight",
  "Single arm toe reach with weight", "Crunch to sit up with weight",
  "Donkey kick pulses with weight behind knee", "Fire hydrant with weight behind knee", "Fire hydrant pulses with weight behind knee", "Bent-knee crossover with weight behind knee", "Donkey kick hold with weight behind knee",
  "Hundred prep with hand weights", "Half roll back with weight", "C-curve hold with weight",
  "Oblique roll back with weight", "Bridge heel raises with weight", "Bridge hold with weight"
];
const WEIGHTS_MOBILITY_PENDING = [
  "Figure four stretch",
  "Overhead side body stretch", "Back bend (hands behind ears)", "Standing forward fold", "Yogi squat", "Squat Twist & reach",
  "March in place", "Side steps with arm sweeps", "Standing open the gate",
  "Standing heel raises", "Bodyweight hip hinge", "Lateral weight shifts",
  "Side-lying open book", "Side-lying quadriceps stretch",
  "Seated cross-body shoulder stretch", "Supine hamstring stretch", "Constructive rest breathing"
];

// The plank copy retains the original course's text-only presentation.
const BLOCK_PLANK_PENDING = [
  "Regular squat pulses", "Crunch pulses",
  "Side plank bends (holding block) (L)", "Side plank bends (holding block) (R)",
  "Single leg pike knee drive", "Leg lowers (block between ankles)",
  "Bear plank side twists", "High plank Knee drive (L)",
  "Downward facing dog to side plank leg bend (holding block) (L)",
  "Downward facing dog to side plank leg bend (holding block) (R)",
  "Side plank twist (holding block) (L)",
  "Side plank twist (holding block) (R)",
  "Lying kneedrive (R) balance block on side of foot",
  "Lying leg lift (R) balance block on side of foot",
  "Lying kneedrive (L) balance block on side of foot",
  "Lying leg lift (L) balance block on side of foot"
];

const distinctNames = (records: readonly ExerciseDefinition[]): string[] =>
  [...new Set(records.map((record) => record.name))].sort();

const assetPaths = (item: ExerciseDefinition | RuntimeStep): string[] => [
  ...(item.illustration ? [item.illustration] : []),
  ...(item.motionIllustrations ?? [])
];

/** Every file sitting in public/exercises. Not eager, so nothing is loaded. */
const shippedAssets = new Set(
  Object.keys(import.meta.glob("../../public/exercises/*")).map((path) =>
    path.replace("../../public/", "")
  )
);

describe("exercise artwork", () => {
  it("points every assigned rig at pose data that exists", () => {
    [...exercises, ...steps].forEach((item) => {
      if (!item.rig) return;
      expect(RIGS[item.rig], `"${item.name}" is assigned unknown rig "${item.rig}"`).toBeDefined();
    });
  });

  it("gives a migrated exercise exactly one source of truth for its visual", () => {
    migrated.forEach((exercise) => {
      expect(exercise.illustration, `${exercise.name} still carries a legacy still`).toBeUndefined();
      expect(exercise.motionIllustrations, `${exercise.name} still carries legacy frames`).toBeUndefined();
    });
  });

  it("shows a Pilates ring in every Ring-class movement that uses one", () => {
    const ringClass = availableClasses.find((fitnessClass) => fitnessClass.definition.id === "mat-pilates-ring");
    expect(ringClass).toBeDefined();

    const equipmentFreeIds = new Set([
      "butterfly",
      "side-twist",
      "straight-leg-forward-fold"
    ]);
    const ringMovements = ringClass?.steps.filter((step) =>
      step.kind === "exercise"
      && step.phase.id !== "introduction"
      && step.phase.id !== "cooldown"
      && !equipmentFreeIds.has(step.sourceId)
    ) ?? [];

    ringMovements.forEach((step) => {
      const rig = step.rig ? RIGS[step.rig] : undefined;
      expect(rig, `${step.name} has no Ring-class rig`).toBeDefined();
      if (!rig) return;
      expect(
        buildFrame(rig, 0.25).some((shape) => shape.kind === "ring" && shape.role === "equipment"),
        `${step.name} does not show its Pilates ring`
      ).toBe(true);
    });
  });

  it("retains previous schedule guides outside the active catalog", () => {
    const used = new Set([...exercises, ...steps].flatMap((item) => (item.rig ? [item.rig] : [])));
    // The original push-up poses also supply the pike combination and ring variant.
    if (used.has("knee-push-ups-to-pike") || used.has("ring-assisted-knee-push-ups")) {
      used.add("knee-push-ups");
    }
    if (used.has("ring-double-leg-lift")) used.add("double-leg-lift");
    const unused = Object.keys(RIGS).filter((id) => !used.has(id)).sort();
    // Retain guides from previous sliders and ring schedules for future class reuse.
    expect(unused).toEqual([
      "bicycle-legs", "ring-crunch-legs-lifted", "ring-reverse-plank-l-sit", "standing-punch-outs"
    ]);
  });

  it("draws the same movement the same way wherever it appears", () => {
    const rigByName = new Map<string, string | undefined>();
    [...exercises, ...steps].forEach((item) => {
      if (!RIG_BY_EXERCISE_NAME[item.name]) return;
      const previous = rigByName.get(item.name);
      if (previous !== undefined) {
        expect(item.rig, `"${item.name}" resolves to two different guides`).toBe(previous);
      }
      rigByName.set(item.name, item.rig);
    });
  });

  it("resolves every name in the assignment map to a real rig", () => {
    Object.entries(RIG_BY_EXERCISE_NAME).forEach(([name, rig]) => {
      expect(RIGS[rig], `"${name}" maps to unknown rig "${rig}"`).toBeDefined();
    });
  });

  it("keeps every image the catalog still references on disk", () => {
    [...exercises, ...steps].forEach((item) => {
      assetPaths(item).forEach((path) => {
        expect(shippedAssets.has(path), `"${item.name}" references missing asset ${path}`).toBe(true);
      });
    });
  });

  it("ships no artwork the catalog no longer references", () => {
    const referenced = new Set([...exercises, ...steps].flatMap(assetPaths));
    const orphaned = [...shippedAssets].filter((path) => !referenced.has(path)).sort();

    expect(orphaned, `artwork left behind after a rig replaced it:\n${orphaned.join("\n")}`).toEqual([]);
  });

  it("never explains one movement with another movement's picture", () => {
    // This is the real invariant, and the reason the whole rig exists. An
    // exercise may be a picture; it may not be *someone else's* picture. One
    // file, one movement - including across the motion frame sets.
    const namesByAsset = new Map<string, Set<string>>();
    exercises.forEach((exercise) => {
      assetPaths(exercise).forEach((path) => {
        const names = namesByAsset.get(path) ?? new Set<string>();
        names.add(exercise.name);
        namesByAsset.set(path, names);
      });
    });

    const shared = [...namesByAsset.entries()]
      .filter(([, names]) => names.size > 1)
      .map(([path, names]) => `${path} -> ${[...names].join(", ")}`);

    expect(shared, "one picture used for more than one movement").toEqual([]);
  });

  it("gives every exercise in the catalog a visual", () => {
    // A rig, motion frames or a still - any of the three. Which one is an
    // editorial call per movement, not something the suite should force.
    const withoutMedia = exercises.filter(
      (exercise) => !exercise.rig && !exercise.illustration && !exercise.motionIllustrations
    );
    expect(distinctNames(withoutMedia)).toEqual([...NOT_A_MOVEMENT, ...BLOCK_WEIGHTS_03_PENDING, ...NO_EQUIPMENT_PENDING, ...UPDATED_SLIDERS_PENDING, ...BLOCK_PLANK_PENDING, ...BAND_PENDING, ...WEIGHTED_COOLDOWN_PENDING, ...WEIGHTS_MOBILITY_PENDING, ...WEIGHTS_STRENGTH_PENDING].sort());
  });

  it("keeps a picture only where it was chosen over the rig", () => {
    // Everything on a picture is either a movement with no rig authored yet or
    // one deliberately listed in IMAGE_PREFERRED. Nothing lands on a picture by
    // accident, which is what the assignment step would otherwise allow.
    const onPictures = exercises.filter((exercise) => !exercise.rig && assetPaths(exercise).length > 0);
    onPictures.forEach((exercise) => {
      const hasRig = RIG_BY_EXERCISE_NAME[exercise.name] !== undefined;
      expect(
        !hasRig || IMAGE_PREFERRED.has(exercise.name),
        `"${exercise.name}" has a rig but shows a picture without being listed in IMAGE_PREFERRED`
      ).toBe(true);
    });
  });
});
