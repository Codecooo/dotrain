import type { ConditionalEdgeRouter } from "@langchain/langgraph";
import type { TrainingWorkflowState } from "./workflowState";

const MAX_REVISIONS = 2;

export const routeAfterReview: ConditionalEdgeRouter<{
  InputSchema: typeof TrainingWorkflowState;
  Nodes: "finalize" | "revise" | "needsHumanReview";
}> = (state) => {
  if (state.reviewApproved) {
    return "finalize";
  }

  if (state.revisionCount < MAX_REVISIONS) {
    return "revise";
  }

  return "needsHumanReview";
};
