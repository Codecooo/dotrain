import { createAgent } from "langchain";

import { chatModel } from "../config/model";

import {
  searchTrainingResources,
  calculateSessionPlan,
} from "../tools/trainingTools";
import {
  INSTRUCTION_SYSTEM_PROMPT,
  RESEARCH_SYSTEM_PROMPT,
} from "../config/prompt";

export const researchAgent = createAgent({
  model: chatModel,
  tools: [searchTrainingResources],
  systemPrompt: RESEARCH_SYSTEM_PROMPT,
});

export const instructionalDesignerAgent = createAgent({
  model: chatModel,
  tools: [calculateSessionPlan],
  systemPrompt: INSTRUCTION_SYSTEM_PROMPT,
});
