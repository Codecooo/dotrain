import { z } from "zod";

export const CurriculumOutlineSchema = z.strictObject({
  overallGoal: z.string().min(10),

  modules: z.array(
    z.strictObject({
      moduleNumber: z.number().int().positive(),

      title: z.string().min(3),

      purpose: z.string().min(10),

      learningObjectives: z.array(
        z.string().min(5),
      ).min(1),

      keyTopics: z.array(
        z.string().min(3),
      ).min(1),
    }),
  ).min(1).max(20),
});

export type CurriculumOutline =
  z.infer<typeof CurriculumOutlineSchema>;