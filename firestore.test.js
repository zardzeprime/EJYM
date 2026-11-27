const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const ALICE_UID = "alice_123";
const BOB_UID = "bob_456";

const [emulatorHost, emulatorPortStr] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085").split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

// --- SECURITY BOUNDS TESTS ---

test("Unauthenticated user: cannot read workouts, progress_entries, or posts", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  await assertFails(unauthDb.collection("workouts").get());
  await assertFails(unauthDb.collection("progress_entries").get());
  await assertFails(unauthDb.collection("posts").get());
});

test("Authenticated user: cannot read another user's workout or progress entry", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await db.collection("workouts").doc("bob_workout").set({
      userId: BOB_UID,
      title: "Treino B",
      category: "Hipertrofia",
      targetStudentName: "",
      authorRole: "ALUNO",
      exercisesSummary: "Agachamento 4x10",
      estimatedMinutes: 60,
      caloriesBurned: 450,
    });
    await db.collection("progress_entries").doc("bob_entry").set({
      userId: BOB_UID,
      entryType: "WEIGHT_LOG",
      dateIso: "2026-10-30",
      weightKg: 82.5,
      heightCm: 178,
      photoUri: "",
      caption: "Foco total",
      isPrivate: true,
      workoutFocus: "Pernas",
      durationMinutes: 55,
    });
  });

  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  await assertFails(aliceDb.collection("workouts").doc("bob_workout").get());
  await assertFails(aliceDb.collection("progress_entries").doc("bob_entry").get());
});

test("Authenticated user: can query their own workouts and progress entries (matching filter)", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await db.collection("workouts").doc("alice_workout").set({
      userId: ALICE_UID,
      title: "Treino A",
      category: "Forca",
      targetStudentName: "",
      authorRole: "ALUNO",
      exercisesSummary: "Supino 4x8",
      estimatedMinutes: 50,
      caloriesBurned: 380,
    });
    await db.collection("progress_entries").doc("alice_entry").set({
      userId: ALICE_UID,
      entryType: "WEIGHT_LOG",
      dateIso: "2026-10-30",
      weightKg: 65.0,
      heightCm: 165,
      photoUri: "",
      caption: "Meta batida",
      isPrivate: true,
      workoutFocus: "Superiores",
      durationMinutes: 45,
    });
  });

  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  await assertSucceeds(
    aliceDb.collection("workouts").where("userId", "==", ALICE_UID).get()
  );
  await assertSucceeds(
    aliceDb.collection("progress_entries").where("userId", "==", ALICE_UID).get()
  );
});

test("Authenticated user: fails query on workouts without userId filter", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  await assertFails(aliceDb.collection("workouts").get());
});

test("Authenticated user: can query public posts with visibility == PUBLIC filter", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await context.firestore().collection("posts").doc("post_1").set({
      userId: BOB_UID,
      authorName: "Prof. Marcos",
      authorRole: "PROFISSIONAL",
      authorSpecialty: "Personal CREF",
      postCategory: "DICA_PRO",
      title: "Descanso entre séries",
      content: "Respeite 90s a 120s nos exercícios compostos.",
      photoUri: "",
      dateLabel: "30 Out 2026",
      weightBadgeKg: 0,
      likesCount: 5,
      visibility: "PUBLIC",
    });
  });

  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  await assertSucceeds(
    aliceDb.collection("posts").where("visibility", "==", "PUBLIC").get()
  );
  await assertFails(aliceDb.collection("posts").get());
});
