import z from "zod";
import { FinalTestSchema } from "./testSchema";
import { TrainingModuleSchema } from "./moduleSchema";
import { ProgramOverviewSchema, SyllabusDaySchema, TimetableSessionSchema, FacilitatorSuggestionsSchema, CustomizationGuideSchema } from "./extraSchema";

export const TrainingDocumentSchema = z.strictObject({
  title: z.string(),

  programOverview: ProgramOverviewSchema,

  syllabus: z.array(
    SyllabusDaySchema
  ).min(1),

  timetable: z.array(
    TimetableSessionSchema
  ).min(1),

  modules: z.array(
    TrainingModuleSchema
  ).min(1),

  finalTest: FinalTestSchema,

  futurePlans: z.array(z.string()),

  closing: z.strictObject({
    summary: z.string(),

    congratulationsMessage: z.string()
  }),

  facilitatorSuggestions: FacilitatorSuggestionsSchema,

  customizationGuide: CustomizationGuideSchema
});

export type TrainingDocument = z.infer<
  typeof TrainingDocumentSchema
>;