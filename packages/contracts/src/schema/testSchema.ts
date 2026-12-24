import { z } from 'zod';

const MultipleChoiceQuestionSchema = z.strictObject({
  type: z.literal("multiple_choice"),

  question: z.string().min(5),

  options: z.array(z.string())
    .length(4),

  correctOptionIndex: z.number()
    .int()
    .min(0)
    .max(3),

  explanation: z.string().min(5)
});

const FillBlankQuestionSchema = z.strictObject({
  type: z.literal("fill_blank"),

  question: z.string().min(5),

  acceptedAnswers: z.array(z.string())
    .min(1),

  explanation: z.string().min(5)
});

const MatchingQuestionSchema = z.strictObject({
  type: z.literal("matching"),

  question: z.string().min(5),

  leftItems: z.array(z.string())
    .min(2),

  rightItems: z.array(z.string())
    .min(2),

  answerPairs: z.array(
    z.strictObject({
      leftItem: z.string(),
      rightItem: z.string()
    })
  ),

  explanation: z.string().min(5)
});


const AssessmentQuestionSchema = z.discriminatedUnion(
  "type",
  [
    MultipleChoiceQuestionSchema,
    FillBlankQuestionSchema,
    MatchingQuestionSchema
  ]
);

export const ModuleAssessmentSchema = z.object({
  questions: z.array(
    AssessmentQuestionSchema
  ).length(8)
}).refine(
  (data) => {
    const types = new Set(
      data.questions.map((question) => question.type)
    );

    return types.size === 3;
  },
  {
    message: "The assessment must include all three question types."
  }
);

export const FinalTestSchema = z.strictObject({
  assignmentTitle: z.string(),

  scenario: z.string(),

  instructions: z.array(z.string()),

  deliverables: z.array(z.string()),

  assessmentCriteria: z.array(z.string())
});