import { loadMarkdownDocument } from "../knowledge/loadDocuments";
import { chunkDocuments } from "../knowledge/chunkDocuments";
import { embedDocuments } from "../knowledge/embedDocuments";

import { generateRagCurriculum } from "./generateCurriculum";

import { TrainingBriefSchema } from "dotrain-contracts";

async function main() {
  // 1. Prepare the knowledge base.
  const documents = await loadMarkdownDocument(
    "./data/knowledge/leadership-handbook.md",
    "Leadership Communication Handbook",
  );

  const chunks = await chunkDocuments(documents);

  console.log("Loaded documents:", documents.length);
  console.log("Generated chunks:", chunks.length);

  // 2. Generate document embeddings.
  const embeddedChunks = await embedDocuments(chunks);

  console.log("Embedded chunks:", embeddedChunks.length);

  // 3. Prepare a training brief.
  const parsedBrief = TrainingBriefSchema.safeParse({
    trainingTitle: "Leadership Communication for New Managers",

    targetAudience: "New and first-time managers",

    duration: "1 day",

    objectives:
      "Develop practical skills in constructive feedback, " +
      "active listening, and workplace conflict resolution.",

    deliveryMethod: "In-person workshop",

    participants: 20,

    preferredModuleCount: 1,

    additionalRequirements:
      "Include interactive exercises, role-play, and reflection.",
  });

  if (!parsedBrief.success) {
    throw new Error(
      `Invalid training brief: ${parsedBrief.error.message}`,
    );
  }

  // 4. Generate the RAG-assisted curriculum.
  console.log("\nStarting curriculum generation...");

  const result = await generateRagCurriculum(
    parsedBrief.data,
    embeddedChunks,
  );

  // 5. Inspect the output.
  console.log("\n========== CURRICULUM OUTLINE ==========");

  console.dir(result.outline, { depth: null });

  console.log("\n========== GENERATED MODULES ==========");

  for (const generated of result.modules) {
    console.log("\nModule:", generated.module.title);

    console.log(
      "Submodules:",
      generated.module.subModules.length,
    );

    console.log(
      "Assessment questions:",
      generated.module.assessment.questions.length,
    );

    console.log("\nSupporting sources:");

    console.dir(generated.sources, { depth: null });

    console.log("\nGenerated content:");

    console.dir(generated.module.subModules, {
      depth: null,
    });
  }

  console.log("\n========== OVERALL SOURCES ==========");

  console.dir(result.overallSources, { depth: null });
}

main().catch((error) => {
  console.error("Curriculum generation failed:", error);
  process.exitCode = 1;
});