import { z } from 'zod';
import { ReferenceSchema } from './referenceSchema';
import { ModuleAssessmentSchema } from './testSchema';

const ContentSectionSchema = z.strictObject({
  heading: z.string().min(1),

  contentMarkdown: z.string().min(1),

  editable: z.boolean(),

  editableTag: z.string()
    .regex(/^editable-[a-z0-9-]+$/)
    .nullable()
});

const ActivitySchema = z.strictObject({
  title: z.string().min(2),

  instructions: z.string().min(10),

  durationMinutes: z.number()
    .int()
    .positive()
});


const ImageBriefSchema = z.strictObject({
  description: z.string().min(10),

  altText: z.string().min(5),

  placementHint: z.string().min(3)
});


export const SubModuleSchema = z.strictObject({
  title: z.string().min(3),

  durationMinutes: z.number()
    .int()
    .positive(),

  learningObjectives: z.array(
    z.string().min(5)
  ).min(1),

  contentSections: z.array(
    ContentSectionSchema
  ).min(1),

  activities: z.array(
    ActivitySchema
  ),

  imageBrief: ImageBriefSchema
});

export const TrainingModuleSchema = z.strictObject({
  moduleNumber: z.number().int().positive(),

  title: z.string().min(3),

  references: z.array(
    ReferenceSchema
  ),

  subModules: z.array(
    SubModuleSchema
  ).min(1),

  assessment: ModuleAssessmentSchema
});