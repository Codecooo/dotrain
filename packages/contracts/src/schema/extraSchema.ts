import z from "zod";
import { ReferenceSchema } from "./referenceSchema";
import { SubModuleSchema } from "./moduleSchema";
import { ModuleAssessmentSchema } from "./testSchema";

export const ProgramOverviewSchema = z.strictObject({
  introduction: z.string().min(20),

  learningObjectives: z.array(
    z.string().min(5)
  ).min(1),

  learningApproach: z.string().min(10),

  requirements: z.array(z.string())
});

export const SyllabusDaySchema = z.strictObject({
  dayNumber: z.number().int().positive(),

  theme: z.string().min(3),

  mainSubModules: z.array(z.string()).min(1),

  keyOutputs: z.array(z.string()).min(1)
});

export const TimetableSessionSchema = z.strictObject({
  dayNumber: z.number().int().positive(),

  startTime: z.string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/),

  endTime: z.string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/),

  session: z.string().min(3),

  contentAndMethod: z.string().min(5)
});

export const FinalTestSchema = z.strictObject({
  assignmentTitle: z.string(),

  scenario: z.string(),

  instructions: z.array(z.string()),

  deliverables: z.array(z.string()),

  assessmentCriteria: z.array(z.string())
});

export const FacilitatorSuggestionsSchema = z.strictObject({
  preparationChecklist: z.array(z.string()),

  materialsToPrepare: z.array(z.string()),

  presentationGuidance: z.array(z.string())
});

export const CustomizationGuideSchema = z.strictObject({
  editableFields: z.array(
    z.strictObject({
      tag: z.string()
        .regex(/^editable-[a-z0-9-]+$/),

      description: z.string()
    })
  ),

  reviewGuidelines: z.array(z.string())
});