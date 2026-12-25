import { ChatGroq } from "@langchain/groq";

const apiKey = process.env.GROQ_API_KEY;

if (!apiKey) {
  throw new Error("GROQ_API_KEY is not configured.");
}

const model = process.env.GROQ_MODEL ?? "openai/gpt-oss-20b";

export const chatModel = new ChatGroq({
  model,
});
