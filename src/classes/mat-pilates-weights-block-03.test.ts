import { expect, it } from "vitest";
import { compileClass } from "../domain/compile-class";
import { availableClasses, courseTagsById } from "./index";
import { matPilatesWeightsBlock, matPilatesWeightsBlockCatalog } from "./mat-pilates-weights-block";
import { matPilatesWeightsBlock03, matPilatesWeightsBlock03Catalog } from "./mat-pilates-weights-block-03";

it("registers class #3 with core first while preserving the other exercise schedules", () => {
  expect(matPilatesWeightsBlock03.version).toBe(12);
  expect(matPilatesWeightsBlock03.phases.map((phase) => phase.id)).toEqual([
    "introduction", "warmup", "core", "upper-body", "side-body", "lower-body", "core-glutes-upper-body", "cooldown"
  ]);
  for (const id of ["introduction", "side-body"]) {
    expect(matPilatesWeightsBlock03.phases.find((phase) => phase.id === id)?.items)
      .toEqual(matPilatesWeightsBlock.phases.find((phase) => phase.id === id)?.items);
  }
  expect(matPilatesWeightsBlock03.phases.filter((phase) => phase.name.startsWith("Circuit")).map((phase) => phase.name))
    .toEqual(["Circuit #1: core", "Circuit #2: upper body", "Circuit #3: side body", "Circuit #4: lower body", "Circuit #5: Core + glutes + upper body"]);
  expect(matPilatesWeightsBlock03Catalog.course.phases).not.toBe(matPilatesWeightsBlockCatalog.course.phases);
  expect(compileClass(matPilatesWeightsBlock03).totalDurationMs).toBe(3_480_000);
  expect(compileClass(matPilatesWeightsBlock).totalDurationMs).toBe(3_500_000);
  expect(availableClasses.some((item) => item.definition.id === matPilatesWeightsBlock03.id)).toBe(true);
  expect(availableClasses.some((item) => item.definition.id === matPilatesWeightsBlock.id)).toBe(true);
  expect(courseTagsById[matPilatesWeightsBlock03.id]).toEqual(matPilatesWeightsBlockCatalog.course.tags);
});

it("ends with the revised standing-to-reclining cooldown and preserves the final three timings", () => {
  const steps = compileClass(matPilatesWeightsBlock03).steps.filter((step) => step.phase.id === "cooldown");
  expect(steps.map((step) => [step.sourceId, step.durationMs, step.exerciseReference?.side])).toEqual([
    ["calf-stretch-left", 30_000, "left"],
    ["calf-stretch-right", 30_000, "right"],
    ["cooldown-forward-fold", 60_000, undefined],
    ["cooldown-downward-facing-dog", 30_000, undefined],
    ["cooldown-childs-pose-side-stretches", 60_000, undefined],
    ["cooldown-seated-twist-left", 30_000, "left"],
    ["cooldown-seated-twist-right", 30_000, "right"],
    ["reclined-butterfly", 30_000, undefined],
    ["sleeping-tiger", 60_000, undefined],
    ["shavasana", 180_000, undefined]
  ]);
  expect(steps[0]?.name).toBe("Straight-Knee Calf Stretch");
  expect(steps[2]?.name).toBe("Standing forward fold");
  expect(steps[4]?.name).toBe("Child's pose with side stretches");
  expect(steps.at(-1)?.name).toBe("Shavasana");
});

it("replaces both Circuit 5 pikes with bird-dog crunches and removes between-movement rests", () => {
  const compiled = compileClass(matPilatesWeightsBlock03);
  const steps = compiled.steps.filter((step) => step.phase.id === "core-glutes-upper-body");
  expect(steps.filter((step) => step.kind === "rest").map((step) => [step.sourceId, step.durationMs])).toEqual([
    ["core-glutes-setup", 60_000], ["core-glutes-side-switch", 30_000]
  ]);
  for (const side of ["left", "right"] as const) {
    const crunch = steps.find((step) => step.sourceId === `single-leg-pike-${side === "left" ? "l" : "r"}`);
    expect(crunch).toMatchObject({ name: "Bird-dog extension and crunch", durationMs: 40_000 });
    expect(crunch?.exerciseReference?.side).toBe(side);
    expect(crunch?.shortDescription).toContain(`Extend the ${side} leg and opposite arm`);
    const index = steps.findIndex((step) => step === crunch);
    expect(steps[index - 1]?.sourceId).toBe(`bird-dogs-${side === "left" ? "l" : "r"}`);
    expect(steps[index + 1]?.sourceId).toBe(`ninety-ninety-lunge-${side === "left" ? "l" : "r"}`);
  }
  const original = compileClass(matPilatesWeightsBlock).steps.filter((step) => step.phase.id === "core-glutes-upper-body");
  expect(steps.filter((step) => step.kind === "exercise").map((step) => [step.sourceId, step.durationMs]))
    .toEqual(original.filter((step) => step.kind === "exercise").map((step) => [step.sourceId, step.durationMs]));
});

it("mirrors the six block and weight lower-body movements with the correct weight hand", () => {
  const steps = compileClass(matPilatesWeightsBlock03).steps.filter((step) => step.phase.id === "lower-body");
  expect(steps.filter((step) => step.kind === "rest").map((step) => [step.sourceId, step.durationMs])).toEqual([
    ["lower-body-setup", 60_000], ["lower-body-side-switch", 30_000]
  ]);
  const movements = ["Sumo squat with foot on block", "Sumo squat to lateral lunge", "Lateral lunge with foot on block", "Close squat on block", "Close squat on block to sumo squat", "Close squat pulses on block"];
  for (const side of ["left", "right"] as const) {
    const exercises = steps.filter((step) => step.exerciseReference?.side === side);
    expect(exercises.map((step) => step.name)).toEqual(movements);
    expect(exercises.every((step) => step.durationMs === 30_000)).toBe(true);
    expect(exercises.every((step) => step.shortDescription?.includes(`weight in the ${side} hand`))).toBe(true);
    const blockSide = side === "left" ? "Right" : "Left";
    expect(exercises[0]?.shortDescription).toContain(`${blockSide} foot on block; ${side} foot on floor`);
    expect(exercises[3]?.shortDescription).toContain("both feet close together onto the block");
    expect(exercises[4]?.shortDescription).toContain(`step the ${side} foot onto the floor`);
  }
  expect(steps).toHaveLength(14);
});

it("runs the eleven kneeling upper-body movements for twenty seconds each after core", () => {
  const compiled = compileClass(matPilatesWeightsBlock03);
  const arms = compiled.steps.filter((step) => step.phase.id === "upper-body" && step.kind === "exercise");
  expect(arms.map((step) => [step.name, step.durationMs])).toEqual([
    ["Bent Over Dumbbell Reverse Fly", 20_000],
    ["Hinged reverse fly + hinged row", 20_000],
    ["Hinged row", 20_000],
    ["Hinged row to upright front arm raise", 20_000],
    ["Front arm raises", 20_000],
    ["Front raise to lateral raise", 20_000],
    ["Chest fly", 20_000],
    ["Hinged to upright serve the platter", 20_000],
    ["Hinged triceps extensions to upright serve the platter", 20_000],
    ["Hinged triceps extensions to biceps curls", 20_000],
    ["Biceps curls", 20_000]
  ]);
  expect(arms.every((step) => step.shortDescription?.includes("hips hovering just above the heels"))).toBe(true);
  expect(arms[1]?.longDescription).toContain("palms to face the knees");
  expect(arms[7]?.longDescription).toContain("As the arms extend forward");
  expect(arms[7]?.longDescription).toContain("lift the torso out of the hinge");
  expect(arms[8]?.longDescription).toContain("Extend the elbows to reach the weights back");
  expect(arms[9]?.longDescription).toContain("curl the weights toward the shoulders");
  const first = compiled.steps.findIndex((step) => step.phase.id === "upper-body");
  expect(compiled.steps[first - 1]).toMatchObject({ sourceId: "core-end-rest", durationMs: 60_000 });
  expect(compiled.steps[first - 1]?.shortDescription).toContain("upper-body circuit");
  expect(compiled.steps[first + arms.length]).toMatchObject({ sourceId: "upper-body-end-rest", kind: "rest", durationMs: 60_000 });
  expect(compiled.steps[first + arms.length + 1]?.phase.id).toBe("side-body");
  expect(compiled.steps.filter((step) => step.kind === "rest").every((step) => step.durationMs <= 60_000)).toBe(true);
});

it("flows through the mirrored supine core sequence with twenty-second bicycle passes", () => {
  const core = matPilatesWeightsBlock03.phases.find((phase) => phase.id === "core");
  expect(core?.items.map((item) => [item.id, item.type === "exercise" ? item.exerciseReference?.side : undefined, "durationSeconds" in item ? item.durationSeconds : undefined])).toEqual([
    ["tabletop-arm-sweep-crunch-left", "left", 40],
    ["tabletop-arm-sweep-crunch-leg-extension-left", "left", 40],
    ["tabletop-rainbow-arm-crunch-left", "left", 40],
    ["tabletop-crunch-hold-rainbow-arm-left", "left", 40],
    ["bicycles-weight-pass-left", undefined, 20],
    ["tabletop-arm-sweep-crunch-right", "right", 40],
    ["tabletop-arm-sweep-crunch-leg-extension-right", "right", 40],
    ["tabletop-rainbow-arm-crunch-right", "right", 40],
    ["tabletop-crunch-hold-rainbow-arm-right", "right", 40],
    ["bicycles-weight-pass-right", undefined, 20],
    ["core-windshield-wipers", undefined, 10],
    ["core-end-rest", undefined, 60]
  ]);
  const left = core?.items[0];
  const right = core?.items[5];
  expect(left?.type === "exercise" && left.shortDescription).toContain("extend the right leg");
  expect(right?.type === "exercise" && right.shortDescription).toContain("extend the left leg");
  const originalCore = matPilatesWeightsBlock.phases.find((phase) => phase.id === "core");
  expect(originalCore?.items.some((item) => item.id === "tabletop-toe-taps")).toBe(true);
});

it("orders and times the six warm-up movements before the existing rest", () => {
  const items = matPilatesWeightsBlock03.phases.find((phase) => phase.id === "warmup")?.items;
  expect(items?.map((item) => [item.id, item.type === "exercise" ? item.exerciseReference?.side : undefined, "durationSeconds" in item ? item.durationSeconds : undefined])).toEqual([
    ["thread-needle-left", "left", 30],
    ["thread-needle-right", "right", 30],
    ["tabletop-cat-cows", undefined, 60],
    ["childs-pose-to-cobra", undefined, 60],
    ["cobra-twists", undefined, 30],
    ["downward-facing-dog", undefined, 30],
    ["warmup-circuit-preview", undefined, 60]
  ]);
});
