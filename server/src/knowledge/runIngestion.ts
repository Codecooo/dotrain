import { loadMarkdownDocument } from "./loadDocuments";
import { chunkDocuments } from "./chunkDocuments";
import { embedDocuments, embedQuery } from "./embedDocuments";

async function main() {
  const sourceDocuments = await loadMarkdownDocument(
    "./data/knowledge/leadership-handbook.md",
    "Leadership Communication Handbook",
  );

  console.log("Loaded documents:", sourceDocuments.length);

  const chunks = await chunkDocuments(sourceDocuments);

  console.log("Generated chunks:", chunks.length);

  const vectors = await embedDocuments(chunks);

  console.log("Generated embeddings:", vectors.length);
  console.log("Vector dimensions:", vectors[0]?.embedding.length);

  const query = "How should managers provide constructive feedback?";

  const queryVector = await embedQuery(query);

  console.log("Query vector dimensions:", queryVector.length);

  console.log("\nSample chunk:");
  console.log(chunks[0]?.pageContent);

  console.log("\nSample vector:");
  console.log(vectors[0]?.embedding.slice(0, 5));
}

main().catch((error) => {
  console.error("Ingestion failed:", error);
  process.exitCode = 1;
});