import * as z from "zod/v4";
import { StateSchema } from "@langchain/langgraph";

import { TrainingBriefSchema, TrainingDocumentSchema } from "dotrain-contracts";

export const TrainingWorkflowState = new StateSchema({
  // User input
  brief: TrainingBriefSchema,

  // Research output
  researchNotes: z.string().default(""),

  // Generated document
  draft: TrainingDocumentSchema.nullable().default(null),

  // Review results
  reviewApproved: z.boolean().default(false),
  reviewScore: z.number().int().min(1).max(5).nullable().default(null),
  reviewFeedback: z.string().default(""),

  // Workflow control
  revisionCount: z.number().int().nonnegative().default(0),

  status: z
    .enum(["running", "approved", "needs_human_review"])
    .default("running"),
});
