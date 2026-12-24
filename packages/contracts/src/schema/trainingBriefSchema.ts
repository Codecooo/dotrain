import { z } from "zod";

export const TrainingBriefSchema = z.strictObject({
  trainingTitle: z.string()
    .trim()
    .min(3)
    .max(160),

  targetAudience: z.string()
    .trim()
    .min(3)
    .max(200),

  duration: z.string()
    .trim()
    .min(2)
    .max(1000),

  objectives: z.string()
    .trim()
    .min(10),

  deliveryMethod: z.string()
    .trim()
    .min(2)
    .max(150),

  participants: z.number()
    .int()
    .positive()
    .max(1000)
    .default(30),

  preferredTone: z.string()
    .trim()
    .default(
      "professional, insightful, interactive, and friendly"
    ),

  additionalRequirements: z.string()
    .trim()
    .default("No additional requirements")
});

export type TrainingBriefInput =
  z.input<typeof TrainingBriefSchema>;

export type TrainingBrief =
  z.output<typeof TrainingBriefSchema>;