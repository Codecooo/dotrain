import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { z } from "zod";

import {
  TrainingModuleSchema,
  type TrainingBrief,
} from "dotrain-contracts";

import { chatModel } from "../config/model";
import { formatTrainingBrief } from "../config/prompt";

import type { EmbeddedChunk } from "../knowledge/embedDocuments";
import { retrieveRelevantChunks } from "../knowledge/retrieveRelevantChunks";

import { CurriculumOutlineSchema } from "./curriculum";

// Structured generation for the curriculum outline.
const outlineGenerator = chatModel.withStructuredOutput(
  CurriculumOutlineSchema,
);

// Structured generation for an individual module.
const moduleGenerator = chatModel.withStructuredOutput(
  TrainingModuleSchema,
);

function formatRetrievedContext(
  retrieved: Awaited<ReturnType<typeof retrieveRelevantChunks>>,
): string {
  if (retrieved.length === 0) {
    return "No relevant uploaded training materials were retrieved.";
  }

  return retrieved.map(({ document }, index) => {
    return `
[SOURCE ${index + 1}]

Title: ${document.metadata.title ?? "Untitled"}
Source: ${document.metadata.source ?? "Unknown"}
Chunk: ${document.metadata.chunkIndex ?? "Unknown"}

${document.pageContent}
    `.trim();
  }).join("\n\n---\n\n");
}

function getSourceMetadata(
  retrieved: Awaited<ReturnType<typeof retrieveRelevantChunks>>,
) {
  return retrieved.map(({ document, score }) => ({
    title: String(document.metadata.title ?? "Untitled"),
    source: String(document.metadata.source ?? "Unknown"),
    chunkIndex: document.metadata.chunkIndex ?? null,
    similarity: Number(score.toFixed(4)),
  }));
}

export async function generateRagCurriculum(
  brief: TrainingBrief,
  embeddedChunks: EmbeddedChunk[],
) {
  // ==========================================
  // STAGE 1: RETRIEVE GENERAL TRAINING KNOWLEDGE
  // ==========================================

  const generalQuery = `
    Training subject: ${brief.trainingTitle}
    Target audience: ${brief.targetAudience}
    Learning objectives: ${brief.objectives}
  `;

  const generalKnowledge = await retrieveRelevantChunks(
    generalQuery,
    embeddedChunks,
    3,
  );

  const generalContext = formatRetrievedContext(generalKnowledge);

  // ==========================================
  // STAGE 2: GENERATE CURRICULUM OUTLINE
  // ==========================================

  const outlineResult = await outlineGenerator.invoke([
    new SystemMessage(`
You are a professional corporate curriculum architect.

Your responsibility is to design a logical training curriculum outline.

Requirements:
- Follow the supplied training brief.
- Use the uploaded reference material when relevant.
- Create a logical learning progression.
- Ensure modules collectively address the learning objectives.
- Avoid repeating the same topics across modules.
- Do not generate detailed lesson content yet.
- Do not invent published references.

Return only the structure defined by the supplied schema.
    `),

    new HumanMessage(`
TRAINING BRIEF:

${formatTrainingBrief(brief)}

OVERALL TRAINING GOAL:

Use the brief to determine the intended learning outcome.

PREFERRED MODULE COUNT:

${brief.preferredModuleCount ?? "Choose an appropriate number."}

REFERENCE MATERIAL:

${generalContext}

Create the curriculum outline.
    `),
  ]);

  const parsedOutline = CurriculumOutlineSchema.safeParse(
    outlineResult,
  );

  if (!parsedOutline.success) {
    throw new Error(
      `Invalid curriculum outline: ${parsedOutline.error.message}`,
    );
  }

  const outline = parsedOutline.data;

  // Validate the module count when the user specified one.
  if (
    brief.preferredModuleCount !== null &&
    outline.modules.length !== brief.preferredModuleCount
  ) {
    throw new Error(
      `Expected ${brief.preferredModuleCount} modules, ` +
      `but the model generated ${outline.modules.length}.`,
    );
  }

  // Ensure module numbers are sequential.
  outline.modules.forEach((module, index) => {
    if (module.moduleNumber !== index + 1) {
      throw new Error(
        `Invalid module number at position ${index + 1}.`,
      );
    }
  });

  // ==========================================
  // STAGE 3: GENERATE INDIVIDUAL MODULES
  // ==========================================

  const generatedModules = [];

  for (const outlineModule of outline.modules) {
    console.log(
      `Generating module ${outlineModule.moduleNumber}: ${outlineModule.title}`,
    );

    // Retrieve knowledge specifically for this module.
    const moduleQuery = `
      ${brief.trainingTitle}

      Module: ${outlineModule.title}

      Purpose: ${outlineModule.purpose}

      Topics: ${outlineModule.keyTopics.join(", ")}

      Learning objectives:
      ${outlineModule.learningObjectives.join("\n")}
    `;

    const moduleKnowledge = await retrieveRelevantChunks(
      moduleQuery,
      embeddedChunks,
      2,
    );

    const moduleContext = formatRetrievedContext(moduleKnowledge);

    // Generate one complete TrainingModule.
    const moduleResult = await moduleGenerator.invoke([
      new SystemMessage(`
You are a professional corporate instructional designer.

Create ONE complete training module.

Requirements:
- Follow the training brief and approved module outline.
- Use the supplied reference material when relevant.
- Maintain a logical progression between submodules.
- Include practical learning activities.
- Write useful, detailed content sections.
- Keep contentSection.heading separate from contentMarkdown.
- Preserve editable and editableTag fields.
- Every editable section must have a unique editable tag.
- Use editable tags in the format editable-{module-number}-{description}.
- Non-editable sections must use editable: false and editableTag: null.
- Do not invent published references.
- If the uploaded document is not a published reference,
  do not fabricate authors, publishers, URLs, or publication years.
- The assessment must contain exactly eight questions.
- Include multiple-choice, fill-in-the-blank, and matching questions.
- Ensure all questions and answers are consistent with the module.

Return the complete object matching TrainingModuleSchema.
      `),

      new HumanMessage(`
TRAINING BRIEF:

${formatTrainingBrief(brief)}

APPROVED MODULE OUTLINE:

${JSON.stringify(outlineModule, null, 2)}

REFERENCE MATERIAL:

${moduleContext}

Generate this module now.

The moduleNumber must be ${outlineModule.moduleNumber}.
      `),
    ]);

    const parsedModule = TrainingModuleSchema.safeParse(moduleResult);

    if (!parsedModule.success) {
      throw new Error(
        `Invalid module ${outlineModule.moduleNumber}: ` +
        parsedModule.error.message,
      );
    }

    if (parsedModule.data.moduleNumber !== outlineModule.moduleNumber) {
      throw new Error(
        `Generated module number does not match outline.`,
      );
    }

    generatedModules.push({
      module: parsedModule.data,
      sources: getSourceMetadata(moduleKnowledge),
    });
  }

  // ==========================================
  // STAGE 4: RETURN GENERATED CURRICULUM
  // ==========================================

  return {
    outline,
    modules: generatedModules,
    overallSources: getSourceMetadata(generalKnowledge),
  };
}