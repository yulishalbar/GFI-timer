import type { CourseCircuitChild, CourseDefinition, CourseItem, CoursePhaseDefinition, ExerciseDefinition, ExerciseSide } from "../domain/catalog-definition";
import { mergeExerciseCatalogs } from "../catalog/merge-catalogs";
import { resolveCourseDefinition } from "../domain/resolve-course";
import { matPilatesWeightsBlockCatalog } from "./mat-pilates-weights-block";
import { matPilates0724Catalog } from "./mat-pilates-07-24";
import { matPilatesWeightsCatalog } from "./mat-pilates-weights";

const newExercises: ExerciseDefinition[] = [
  {
    schemaVersion: 1, id: "childs-pose-to-cobra", version: 1,
    name: "Child's pose to cobra", sideSupport: "none", tags: ["mat-pilates", "mat"],
    shortDescription: "Start in child's pose with arms reaching forward.",
    longDescription: "Shift forward through tabletop, lower onto your stomach, and place hands beneath shoulders. Gently lift the chest into a low cobra with elbows soft and shoulders relaxed. Lower, then press back through tabletop to child's pose and repeat slowly within a comfortable range."
  },
  {
    schemaVersion: 1, id: "cobra-twists", version: 1,
    name: "Cobra twists", sideSupport: "none", tags: ["mat-pilates", "mat"],
    shortDescription: "Lie on your stomach with hands beneath shoulders and elbows softly bent.",
    longDescription: "Lift into a low cobra, keeping the pelvis resting on the mat. Gently turn the chest and gaze toward one side, return to center, then alternate sides. Keep the rotation small and comfortable without forcing the neck or lower back. Lower the chest whenever needed."
  }
];

const coreMovements = [
  ["tabletop-arm-sweep-crunch", "Tabletop arm sweep crunch", "Keep both legs in tabletop. Sweep the working arm as you curl the head and shoulders up, then lower with control."],
  ["tabletop-arm-sweep-crunch-leg-extension", "Tabletop arm sweep crunch + opposite leg extension", "Continue the working-arm sweep and crunch, adding an extension of the opposite leg as you curl up. Return the leg to tabletop as you lower. Shorten the reach if the lower back arches."],
  ["tabletop-rainbow-arm-crunch", "Tabletop crunch + rainbow arm", "Keep the opposite-leg extension from the previous movement. Add a controlled rainbow arc with the working arm during each crunch; return to tabletop between repetitions."],
  ["tabletop-crunch-hold-rainbow-arm", "Tabletop crunch hold + rainbow arm", "Hold the upper-body curl and opposite-leg extension while the working arm traces a small rainbow arc. Keep the ribs controlled; bend the extended leg or lower the head whenever needed."]
] as const;
newExercises.push(...coreMovements.map(([id, name, longDescription]): ExerciseDefinition => ({
  schemaVersion: 1, id, version: 1, name, sideSupport: "left-right",
  tags: ["mat-pilates", "mat"],
  shortDescription: "Lie on your back with hips and knees bent to tabletop. The side badge identifies the working arm; the opposite leg extends when cued.",
  longDescription
})), {
  schemaVersion: 1, id: "bicycles-weight-pass", version: 1,
  name: "Bicycles passing weight between legs", sideSupport: "none",
  tags: ["mat-pilates", "mat", "weights"],
  shortDescription: "Lie on your back and bring the legs to tabletop. Hold one light weight securely.",
  longDescription: "Alternate bending one knee toward the chest and extending the other leg while passing the weight from hand to hand through the space between the legs. Keep the pass slow and controlled, away from the face. Keep the head down or omit the weight if needed."
});

function coreSide(side: ExerciseSide): CourseItem[] {
  const opposite = side === "left" ? "right" : "left";
  return [
    ...coreMovements.map(([id]): CourseItem => ({
      type: "exercise", id: `${id}-${side}`, exerciseId: id, exerciseVersion: 1,
      side, durationSeconds: 40,
      shortDescription: `Lie on your back, legs in tabletop. Work the ${side} arm; extend the ${opposite} leg when cued. Use no weight for this arm sequence.`
    })),
    { type: "exercise", id: `bicycles-weight-pass-${side}`, exerciseId: "bicycles-weight-pass", exerciseVersion: 1, durationSeconds: 20 }
  ];
}

const windshieldWipers = matPilatesWeightsBlockCatalog.catalog.exercises.find((exercise) => exercise.name === "Windshield wipers");
if (!windshieldWipers) throw new Error("Missing Windshield wipers exercise");

const corePhase: CoursePhaseDefinition = {
  id: "core", name: "Circuit #1: core",
  items: [
    ...coreSide("left"),
    ...coreSide("right"),
    { type: "exercise", id: "core-windshield-wipers", exerciseId: windshieldWipers.id, exerciseVersion: windshieldWipers.version, durationSeconds: 10, shortDescription: "Set the weight down. Lie on your back with knees bent and feet on the mat; gently lower both knees from side to side, keeping shoulders relaxed." },
    { type: "rest", id: "core-end-rest", name: "REST", durationSeconds: 60, shortDescription: "Come to kneeling with knees on the mat and hips hovering just above the heels. Pick up light hand weights and prepare for the upper-body circuit. Keep the knees grounded throughout." }
  ]
};

const kneelingCue = "Kneel with knees grounded and hips hovering just above the heels. Hold light weights and keep a long spine; sit onto the heels for support when needed.";
const armCombinations = [
  ["hinged-reverse-fly-row", "Hinged reverse fly + hinged row", "Stay hinged from the hips. Open the softly bent arms into a reverse fly and lower. Flip the palms to face the knees, row the elbows back beside the ribs, then lower and repeat the combination."],
  ["hinged-row", "Hinged row", "Keep the torso hinged with a long spine and palms facing the knees. Draw both elbows back beside the ribs, then lower the weights with control."],
  ["hinged-row-upright-front-raise", "Hinged row to upright front arm raise", "Perform a hinged row with palms facing the knees, then lower the weights. Lift the torso out of the hinge while maintaining the kneeling hover and raise the arms forward to shoulder height. Lower the arms and hinge again to repeat."],
  ["front-to-lateral-raise", "Front raise to lateral raise", "Keep the torso upright in the kneeling hover. Raise the arms forward to shoulder height, open them out to the sides, then lower with control. Keep elbows soft and shoulders relaxed."],
  ["open-arms-to-sides", "Chest fly", "Stay upright in the kneeling hover. Reach the arms forward at shoulder height, then open them to the sides and return to the front with control. Keep a soft bend in the elbows and avoid lifting the shoulders."],
  ["hinged-to-upright-serve-platter", "Hinged to upright serve the platter", "At the bottom, hinge the torso forward with elbows bent beside the ribs and palms facing up. As the arms extend forward to offer the platter, lift the torso out of the hinge into upright kneeling, maintaining the hover above the heels. Bend the elbows and hinge back to the bottom to repeat."],
  ["hinged-triceps-upright-serve-platter", "Hinged triceps extensions to upright serve the platter", "Hinge forward with a long spine, elbows bent beside the ribs and upper arms held close to the torso. Extend the elbows to reach the weights back, then bend the elbows. Turn palms up and lift the torso out of the hinge as the arms extend forward to serve the platter. Return to the hinge with bent elbows and repeat, keeping the kneeling hover."],
  ["hinged-triceps-to-biceps-curls", "Hinged triceps extensions to biceps curls", "Hinge forward in the kneeling hover with elbows beside the ribs. Extend the elbows to reach the weights back, then bend them. Lift the torso upright, turn palms forward, and curl the weights toward the shoulders with elbows close to the ribs. Lower the weights, return to the hinge, and repeat without swinging."]
] as const;
const armExercises = armCombinations.map(([id, name, longDescription]): ExerciseDefinition => ({
  schemaVersion: 1, id, version: 1, name, sideSupport: "none",
  tags: ["mat-pilates", "mat", "weights"], shortDescription: kneelingCue, longDescription
}));
newExercises.push(...armExercises);

function sharedArm(name: string): ExerciseDefinition {
  const exercise = [...matPilatesWeightsBlockCatalog.catalog.exercises, ...matPilatesWeightsCatalog.catalog.exercises].find((entry) => entry.name === name);
  if (!exercise) throw new Error(`Missing upper-body exercise: ${name}`);
  return exercise;
}
const bicepsCurls = sharedArm("Biceps curls");
const birdDogCrunch = matPilates0724Catalog.catalog.exercises.find((exercise) => exercise.name === "Bird-dog extension and crunch");
if (!birdDogCrunch) throw new Error("Missing shared Bird-dog extension and crunch exercise");
const armSequence = [
  { exercise: sharedArm("Bent Over Dumbbell Reverse Fly"), cue: "Hinge forward from the hips. Open the arms to the sides with soft elbows, then lower with control." },
  ...armExercises.slice(0, 3).map((exercise) => ({ exercise, cue: undefined })),
  { exercise: sharedArm("Front arm raises"), cue: "Lift the torso out of the hinge and stay upright in the kneeling hover. Raise arms forward to shoulder height, then lower with control." },
  ...armExercises.slice(3).map((exercise) => ({ exercise, cue: undefined })),
  { exercise: bicepsCurls, cue: "Stay upright in the kneeling hover. Keep elbows beside the ribs and palms facing forward; curl the weights toward the shoulders, then lower with control." }
];
const upperBodyPhase: CoursePhaseDefinition = {
  id: "upper-body", name: "Circuit #2: upper body",
  items: armSequence.map(({ exercise, cue }): CourseItem => ({
    type: "exercise", id: `upper-body-${exercise.id}`, exerciseId: exercise.id,
    exerciseVersion: exercise.version, durationSeconds: 20,
    shortDescription: [kneelingCue, cue].filter(Boolean).join(" ")
  }))
};

const lowerBodyMovements = [
  ["block-sumo-squat", "Sumo squat with foot on block", "Start in a wide stance with toes turned out comfortably and one foot fully supported on a stable block. Bend both knees in line with the toes to lower into a sumo squat, then press through both feet to rise. Keep the weight beside the leg off the block."],
  ["block-sumo-to-lateral-lunge", "Sumo squat to lateral lunge", "Lower into a sumo squat, then shift toward the foot off the block, bending that knee while lengthening the leg on the block. Return through center and repeat. Keep both feet supported and the bent knee aligned with the toes."],
  ["block-lateral-lunge", "Lateral lunge with foot on block", "Keep one foot supported on the block. Shift the hips back toward the leg off the block, bending that knee while lengthening the elevated leg. Press through the floor foot to return, keeping the weight in the hand on that same side."],
  ["block-lateral-lunge-pulses", "Lateral lunge pulses with foot on block", "Keep one foot supported on the block and hold the lateral lunge toward the leg off the block. Pulse gently through the bent knee with hips back, keeping that knee aligned with the toes and the weight in the hand on the floor-foot side."],
  ["close-squat-on-block", "Close squat on block", "Set the weight down briefly if needed to step onto a stable block with both feet close together and fully supported. Pick up the weight in the same hand. Sit the hips back into a narrow squat, then rise with control. Use the floor if the block cannot securely support both feet."],
  ["close-squat-on-block-pulses", "Close squat pulses on block", "Keep both feet close together and fully supported on the block. Hold a shallow squat and pulse gently up and down without locking the knees. Keep the weight in the same hand and use the floor if the block cannot support the stance securely."]
] as const;
newExercises.push(...lowerBodyMovements.map(([id, name, longDescription]): ExerciseDefinition => ({
  schemaVersion: 1, id, version: 1, name, sideSupport: "left-right",
  tags: ["mat-pilates", "mat", "block", "weights"],
  shortDescription: "The side badge identifies the foot off the block and the hand holding the weight. Keep that hand for the close squat and pulses.",
  longDescription
})));

function lowerBodySide(side: ExerciseSide): CourseItem[] {
  const blockSide = side === "left" ? "right" : "left";
  const sequence = [0, 1, 2, 3, 4, 5] as const;
  return sequence.map((movementIndex, index): CourseItem => {
    const [exerciseId] = lowerBodyMovements[movementIndex];
    return {
      type: "exercise", id: `${exerciseId}-${side}-${index + 1}`,
      exerciseId, exerciseVersion: 1, side, durationSeconds: 30,
      shortDescription: movementIndex < 4
        ? `${blockSide[0]?.toUpperCase()}${blockSide.slice(1)} foot on block; ${side} foot on floor. Hold the weight in the ${side} hand, on the same side as the foot off the block.`
        : `Bring both feet close together onto the block, fully supported. Keep the weight in the ${side} hand. Use the floor if both feet do not fit securely.`
    };
  });
}

const lowerBodyPhase: CoursePhaseDefinition = {
  id: "lower-body", name: "Circuit #4: lower body",
  items: [
    { type: "rest", id: "lower-body-setup", name: "REST", durationSeconds: 120, shortDescription: "Prepare a stable block and one weight. Start with right foot on block, left foot on the floor, and weight in the left hand. Preview the close squat with both feet fully supported on the block, or use the floor." },
    ...lowerBodySide("left"),
    { type: "rest", id: "lower-body-side-switch", name: "REST", durationSeconds: 30, shortDescription: "Set the weight down to switch. Place left foot on block and right foot on the floor; hold the weight in the right hand." },
    ...lowerBodySide("right")
  ]
};

const sourceWarmup = matPilatesWeightsBlockCatalog.course.phases.find((phase) => phase.id === "warmup");
const threadWarmup = matPilates0724Catalog.course.phases.find((phase) => phase.id === "warmup");
function sourceItem(items: CourseItem[] | undefined, id: string): CourseCircuitChild {
  const item = items?.find((entry) => entry.id === id);
  if (!item || item.type === "circuit") throw new Error(`Missing warm-up exercise: ${id}`);
  return structuredClone(item);
}
const warmupItems: CourseItem[] = [
  { ...sourceItem(threadWarmup?.items, "thread-needle-left"), shortDescription: "Begin in tabletop. Thread the left arm beneath the right, then return to tabletop." },
  { ...sourceItem(threadWarmup?.items, "thread-needle-right"), shortDescription: "Stay in tabletop. Thread the right arm beneath the left, then return to tabletop for cat and cows." },
  sourceItem(sourceWarmup?.items, "tabletop-cat-cows"),
  { type: "exercise", id: "childs-pose-to-cobra", exerciseId: "childs-pose-to-cobra", exerciseVersion: 1, durationSeconds: 60 },
  { type: "exercise", id: "cobra-twists", exerciseId: "cobra-twists", exerciseVersion: 1, durationSeconds: 30 },
  { ...sourceItem(sourceWarmup?.items, "downward-facing-dog"), durationSeconds: 30 },
  { ...sourceItem(sourceWarmup?.items, "warmup-circuit-preview"), shortDescription: "Prepare for Circuit #1: core. Lie on your back with legs in tabletop. Keep one light weight within reach for the bicycle passes; the arm-sweep sequence starts on the left, then mirrors on the right." }
];

const course: CourseDefinition = {
  ...structuredClone(matPilatesWeightsBlockCatalog.course),
  id: "mat-pilates-weights-block-03",
  version: 9,
  title: "Block + Weights Mat Pilates #3",
  phases: matPilatesWeightsBlockCatalog.course.phases.flatMap((phase): CoursePhaseDefinition[] => {
    if (phase.id === "core" || phase.id === "upper-body") return [];
    if (phase.id === "warmup") return [{ ...phase, items: warmupItems }, corePhase, upperBodyPhase];
    if (phase.id === "lower-body") return [lowerBodyPhase];
    const names: Readonly<Record<string, string>> = {
      "side-body": "Circuit #3: side body",
      "lower-body": "Circuit #4: lower body",
      "core-glutes-upper-body": "Circuit #5: Core + glutes + upper body"
    };
    const copy = structuredClone(phase);
    if (copy.id === "core-glutes-upper-body") {
      copy.items = copy.items.filter((item) => item.type !== "rest"
        || item.id === "core-glutes-setup" || item.id === "core-glutes-side-switch")
        .map((item) => item.type === "exercise" && item.id.startsWith("single-leg-pike-")
          ? { ...item, exerciseId: birdDogCrunch.id, exerciseVersion: birdDogCrunch.version,
            shortDescription: `Stay in tabletop. Extend the ${item.side === "left" ? "left" : "right"} leg and opposite arm, then draw elbow and knee together under the body. Repeat with control on the same side.` }
          : item);
    }
    return [{ ...copy, name: names[copy.id] ?? copy.name }];
  })
};

export const matPilatesWeightsBlock03Catalog = {
  catalog: mergeExerciseCatalogs(matPilatesWeightsBlockCatalog.catalog, matPilates0724Catalog.catalog, {
    schemaVersion: 1, tags: matPilatesWeightsBlockCatalog.catalog.tags, exercises: [...newExercises, bicepsCurls]
  }),
  course
};

export const matPilatesWeightsBlock03 = {
  ...resolveCourseDefinition(matPilatesWeightsBlock03Catalog.catalog, course),
  visualsDisabled: true
};
