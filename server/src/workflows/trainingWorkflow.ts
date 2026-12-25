import { END, START, StateGraph, type GraphNode } from "@langchain/langgraph";

import { TrainingWorkflowState } from "./workflowState";
import {
  calculateSessionPlan,
  searchTrainingResources,
} from "../tools/trainingTools";
import { chatModel } from "../config/model";
import { HumanMessage, SystemMessage } from "langchain";
import { buildDraftPrompt, TRAINING_SYSTEM_PROMPT } from "../config/prompt";
import z from "zod";
import { routeAfterReview } from "./routing";
import {
  instructionalDesignerAgent,
  researchAgent,
} from "../agents/trainingAgent";

export const validateBrief: GraphNode<typeof TrainingWorkflowState> = async (
  state,
) => {
  const brief = state.brief.trim();

  if (brief.length < 20) {
    throw new Error("Training brief is too short.");
  }

  if (state.breakMinutes >= state.totalMinutes) {
    throw new Error("Break duration must be shorter than total duration.");
  }

  console.log("[validateBrief] Brief validated.");

  return {
    brief,
    status: "running",
  };
};

export const researchResources = async (
  state: typeof TrainingWorkflowState.State,
) => {
  const result = await researchAgent.invoke({
    messages: [
      {
        role: "user",
        content: `
          Research relevant information for this training brief:

          ${state.brief}

          Focus on information that can support the
          development of a practical training curriculum.
        `,
      },
    ],
  });

  const lastMessage = result.messages.at(-1);

  return {
    researchNotes: contentToText(lastMessage?.content),
  };
};

export const calculateSchedule: GraphNode<
  typeof TrainingWorkflowState
> = async (state) => {
  console.log("[calculateSchedule] Calculating schedule...");

  const result = await calculateSessionPlan.invoke({
    totalMinutes: state.totalMinutes,
    breakMinutes: state.breakMinutes,
    moduleCount: state.moduleCount,
  });

  return {
    scheduleCalculation: result,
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

  const lastMessage = result.messages.at(-1);

  return {
    draft: contentToText(lastMessage?.content),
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
  console.log("[reviewDraft] Reviewing draft...");

  const review = await structuredReviewer.invoke([
    new SystemMessage(TRAINING_SYSTEM_PROMPT),

    new HumanMessage(`
      ORIGINAL BRIEF:

      ${state.brief}

      RESEARCH NOTES:

      ${state.researchNotes}

      EXPECTED SCHEDULE:

      ${state.scheduleCalculation}

      GENERATED DRAFT:

      ${state.draft}
    `),
  ]);

  const approved =
    review.approved && review.score >= 4 && review.issues.length === 0;

  console.log(`[reviewDraft] Score: ${review.score}/5`);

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
  .addNode("validateBrief", validateBrief)
  .addNode("researchResources", researchResources)
  .addNode("generateDraft", generateDraft)
  .addNode("reviewDraft", reviewDraft)
  .addNode("reviseDraft", reviseDraft)
  .addNode("finalizeDraft", finalizeDraft)
  .addNode("flagForHumanReview", flagForHumanReview)

  // Main workflow
  .addEdge(START, "validateBrief")
  .addEdge("validateBrief", "researchResources")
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
