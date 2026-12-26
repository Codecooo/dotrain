import { END, START, StateGraph, type GraphNode } from "@langchain/langgraph";

import { TrainingWorkflowState } from "./workflowState";
import { chatModel } from "../config/model";
import { HumanMessage, SystemMessage } from "langchain";
import {
  buildDraftPrompt,
  REVIEW_SYSTEM_PROMPT,
  TRAINING_SYSTEM_PROMPT,
} from "../config/prompt";
import z from "zod";
import { routeAfterReview } from "./routing";
import {
  instructionalDesignerAgent,
  researchAgent,
} from "../agents/trainingAgent";
import { TrainingDocumentSchema } from "dotrain-contracts";

import type { TrainingBrief } from "dotrain-contracts";

export function formatTrainingBrief(brief: TrainingBrief) {
  return `
Training Title: ${brief.trainingTitle}

Target Audience: ${brief.targetAudience}

Duration: ${brief.duration}

Learning Objectives:
${brief.objectives}

Delivery Method: ${brief.deliveryMethod}

Participants: ${brief.participants}

Preferred Tone: ${brief.preferredTone}

Additional Requirements:
${brief.additionalRequirements}
  `.trim();
}

export const researchResources = async (
  state: typeof TrainingWorkflowState.State,
) => {
  const result = await researchAgent.invoke({
    messages: [
      {
        role: "user",
        content: `
          Research relevant information for this training brief:

          ${formatTrainingBrief(state.brief)}

          Focus on information that can support the
          development of a practical training curriculum. If the preferred module count is empty or null,
          you can decide freely on the module count based on your research, duration of the training,objectives and the audience.
          The preferred module count should be taken as a baseline not a strict requirement. You should as much as possible
          stick to the users preferred module count, however you can go beyond or below it if you feel necessary accounting for
          the audience, duration of the program, objectives, and delivery method. Inside your finding, insert this
          MODULE COUNT: {count}, if the module count is different from user preferred count, include your reasoning why.
        `,
      },
    ],
  });

  const lastMessage = result.messages.at(-1);

  return {
    researchNotes: contentToText(lastMessage?.content),
  };
};

export const generateDraft = async (
  state: typeof TrainingWorkflowState.State,
) => {
  const result = await instructionalDesignerAgent.invoke({
    messages: [
      {
        role: "user",
        content: buildDraftPrompt(state),
      },
    ],
  });

  const parsed = TrainingDocumentSchema.safeParse(result.structuredResponse);

  if (!parsed.success) {
    throw new Error(`Invalid training document: ${parsed.error.message}`);
  }

  return {
    draft: parsed.data,
    status: "running" as const,
  };
};

const ReviewSchema = z.object({
  approved: z.boolean(),

  score: z.number().int().min(1).max(5),

  feedback: z.string(),

  issues: z.array(z.string()),
});

const structuredReviewer = chatModel.withStructuredOutput(ReviewSchema);

export const reviewDraft: GraphNode<typeof TrainingWorkflowState> = async (
  state,
) => {
  if (!state.draft) {
    throw new Error("Cannot review an empty training document.");
  }

  const review = await structuredReviewer.invoke([
    new SystemMessage(REVIEW_SYSTEM_PROMPT),

    new HumanMessage(`
ORIGINAL BRIEF:

${formatTrainingBrief(state.brief)}

RESEARCH NOTES:

${state.researchNotes}

GENERATED TRAINING DOCUMENT:

${JSON.stringify(state.draft, null, 2)}
    `),
  ]);

  const approved =
    review.approved && review.score >= 4 && review.issues.length === 0;

  return {
    reviewApproved: approved,
    reviewScore: review.score,
    reviewFeedback: [review.feedback, ...review.issues].join("\n"),
  };
};

export const reviseDraft: GraphNode<typeof TrainingWorkflowState> = async (
  state,
) => {
  console.log(`[reviseDraft] Preparing revision ${state.revisionCount + 1}`);

  return {
    revisionCount: state.revisionCount + 1,
    reviewApproved: false,
    status: "running",
  };
};

export const finalizeDraft: GraphNode<
  typeof TrainingWorkflowState
> = async () => {
  console.log("[finalizeDraft] Training document approved.");

  return {
    status: "approved",
  };
};

export const flagForHumanReview: GraphNode<
  typeof TrainingWorkflowState
> = async () => {
  console.log("[flagForHumanReview] Human review required.");

  return {
    status: "needs_human_review",
  };
};

export const trainingWorkflow = new StateGraph(TrainingWorkflowState)
  .addNode("researchResources", researchResources)
  .addNode("generateDraft", generateDraft)
  .addNode("reviewDraft", reviewDraft)
  .addNode("reviseDraft", reviseDraft)
  .addNode("finalizeDraft", finalizeDraft)
  .addNode("flagForHumanReview", flagForHumanReview)

  // Main workflow
  .addEdge(START, "researchResources")
  .addEdge("researchResources", "generateDraft")
  .addEdge("generateDraft", "reviewDraft")

  // Conditional routing
  .addConditionalEdges("reviewDraft", routeAfterReview, {
    finalize: "finalizeDraft",
    revise: "reviseDraft",
    needsHumanReview: "flagForHumanReview",
  })

  // Revision loop
  .addEdge("reviseDraft", "generateDraft")

  // Terminal paths
  .addEdge("finalizeDraft", END)
  .addEdge("flagForHumanReview", END)

  .compile();

function contentToText(content: unknown): string {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((part: unknown) => {
        if (typeof part === "string") {
          return part;
        }

        if (typeof part === "object" && part !== null && "text" in part) {
          const text = (part as { text?: unknown }).text;
          return typeof text === "string" ? text : "";
        }

        return "";
      })
      .filter(Boolean)
      .join("\n");
  }

  return "";
}
