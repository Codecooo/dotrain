import { ChatOllama } from "@langchain/ollama";

const model = process.env.LOCAL_MODEL ?? "granite4.2:3b";

export const chatModel = new ChatOllama({
  model,
});
