import { tool } from "langchain";
import * as z from "zod";

const trainingResources = [
  {
    id: "demo-001",
    title: "Coaching Conversations",
    tags: ["coaching", "leadership", "management"],
    content:
      "A coaching conversation helps an individual reflect on a challenge, explore possible approaches, and identify a concrete next action.",
  },
  {
    id: "demo-002",
    title: "Effective Feedback",
    tags: ["feedback", "communication", "management"],
    content:
      "Useful feedback describes observable behavior, explains its impact, and invites discussion about possible improvements.",
  },
  {
    id: "demo-003",
    title: "Facilitated Learning",
    tags: ["facilitation", "workshop", "learning"],
    content:
      "A practical learning session can combine explanation, demonstration, participant practice, discussion, and reflection.",
  },
] as const;

export const searchTrainingResources = tool(
  async ({ query }) => {
    const terms = query.toLowerCase().match(/[a-z0-9]+/g) ?? [];

    const matches = trainingResources
      .map((resource) => {
        const searchableText = [
          resource.title,
          resource.content,
          ...resource.tags,
        ]
          .join(" ")
          .toLowerCase();

        const score = terms.reduce(
          (total, term) => total + (searchableText.includes(term) ? 1 : 0),
          0,
        );

        return { resource, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((item) => item.resource);

    return JSON.stringify({
      source: "local_exercise_fixtures",
      warning:
        "These are illustrative internal demo notes, not published references.",
      matches,
    });
  },
  {
    name: "search_training_resources",
    description:
      "Search the internal training resource library for useful material about a topic. Use this when developing training content or when relevant resource material is requested. Do not treat the returned demo notes as published academic references.",
    schema: z.object({
      query: z
        .string()
        .min(2)
        .describe("The training subject or topic to search for."),
    }),
  },
);

export const calculateSessionPlan = tool(
  async ({ totalMinutes, breakMinutes, moduleCount }) => {
    const instructionalMinutes = totalMinutes - breakMinutes;

    if (instructionalMinutes <= 0) {
      return JSON.stringify({
        error: "Break time must be shorter than total duration.",
      });
    }

    const minutesPerModule = Math.floor(instructionalMinutes / moduleCount);

    const remainingMinutes = instructionalMinutes % moduleCount;

    return JSON.stringify({
      totalMinutes,
      breakMinutes,
      instructionalMinutes,
      moduleCount,
      minutesPerModule,
      remainingMinutes,
    });
  },
  {
    name: "calculate_session_plan",
    description:
      "Calculate how much instructional time is available and how it can be distributed between training modules. Use this whenever a training timetable or session allocation needs to be calculated.",
    schema: z.object({
      totalMinutes: z.number().int().positive(),
      breakMinutes: z.number().int().nonnegative(),
      moduleCount: z.number().int().positive(),
    }),
  },
);
