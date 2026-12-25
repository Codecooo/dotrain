import * as z from "zod/v4";

import { StateSchema } from "@langchain/langgraph";

export const TrainingWorkflowState = new StateSchema({
  // User input
  brief: z.string().min(20),

  // Additional scheduling inputs
  totalMinutes: z.number().int().positive(),
  breakMinutes: z.number().int().nonnegative(),
  moduleCount: z.number().int().positive(),

  // Intermediate workflow results
  researchNotes: z.string().default(""),
  scheduleCalculation: z.string().default(""),

  // Generated content
  draft: z.string().default(""),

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
