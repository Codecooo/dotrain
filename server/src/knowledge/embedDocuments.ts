import { OllamaEmbeddings } from "@langchain/ollama";
import type { Document } from "@langchain/core/documents";

const embeddings = new OllamaEmbeddings({
  model: process.env.EMBEDDINGS_MODEL,
  baseUrl: process.env.OLLAMA_BASE_URL
    ?? "http://127.0.0.1:11434",
});

const BATCH_SIZE = 8;

export type EmbeddedChunk = {
  document: Document;
  embedding: number[];
};

export async function embedDocuments(
  documents: Document[],
): Promise<EmbeddedChunk[]> {
  if (documents.length === 0) {
    return [];
  }

  const embeddedChunks: EmbeddedChunk[] = [];

  for (let i = 0; i < documents.length; i += BATCH_SIZE) {
    const batch = documents.slice(i, i + BATCH_SIZE);

    const inputs = batch.map((document) => {
      const title = String(document.metadata.title ?? "none");

      return `title: ${title} | text: ${document.pageContent}`;
    });

    const batchVectors = await embeddings.embedDocuments(inputs);

    if (batchVectors.length !== batch.length) {
      throw new Error(
        `Batch embedding count (${batchVectors.length}) does not match batch size (${batch.length}).`,
      );
    }

    batch.forEach((document, index) => {
      const embedding = batchVectors[index];

      if (!embedding) {
        throw new Error(`Missing embedding for document at index ${i + index}.`);
      }

      embeddedChunks.push({ document, embedding });
    });
  }

  if (embeddedChunks.length !== documents.length) {
    throw new Error("Embedding count does not match document count.");
  }

  const dimensions = new Set(
    embeddedChunks.map((chunk) => chunk.embedding.length),
  );

  if (dimensions.size !== 1) {
    throw new Error("Embedding dimensions are inconsistent.");
  }

  if (
    embeddedChunks.some((chunk) =>
      chunk.embedding.some((value) => !Number.isFinite(value))
    )
  ) {
    throw new Error("Embedding contains invalid numerical values.");
  }

  return embeddedChunks;
}

export async function embedQuery(query: string): Promise<number[]> {
  return embeddings.embedQuery(
    `task: search result | query: ${query}`,
  );
}