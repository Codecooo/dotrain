import type { EmbeddedChunk } from "./embedDocuments";
import { embedQuery } from "./embedDocuments";
import { cosineSimilarity } from "./similarity";
import type { Document } from "@langchain/core/documents";

export type RetrievedChunk = {
  document: Document;
  score: number;
};

export async function retrieveRelevantChunks(
  query: string,
  embeddedChunks: EmbeddedChunk[],
  topK = 3,
): Promise<RetrievedChunk[]> {
  if (!query.trim()) {
    throw new Error("Search query cannot be empty.");
  }

  if (!Number.isInteger(topK) || topK < 1) {
    throw new Error("topK must be a positive integer.");
  }

  if (embeddedChunks.length === 0) {
    return [];
  }

  const queryEmbedding = await embedQuery(query);

  const rankedChunks = embeddedChunks.map((chunk) => ({
    document: chunk.document,
    score: cosineSimilarity(
      queryEmbedding,
      chunk.embedding,
    ),
  }));

  rankedChunks.sort((a, b) => b.score - a.score);

  return rankedChunks.slice(0, topK);
}