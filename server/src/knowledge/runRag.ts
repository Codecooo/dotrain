import { loadMarkdownDocument } from "./loadDocuments";
import { chunkDocuments } from "./chunkDocuments";
import { embedDocuments } from "./embedDocuments";
import { answerWithKnowledge } from "./answerWithKnowledge";

async function main() {
  const documents = await loadMarkdownDocument(
    "./data/knowledge/leadership-handbook.md",
    "Leadership Communication Handbook",
  );

  const chunks = await chunkDocuments(documents);

  console.log("Loaded documents:", documents.length);
  console.log("Generated chunks:", chunks.length);

  const embeddedChunks = await embedDocuments(chunks);

  console.log("Embedded chunks:", embeddedChunks.length);

  const query =
    "How should managers provide constructive feedback?";

  console.log("\nQuestion:", query);

  const result = await answerWithKnowledge(
    query,
    embeddedChunks,
  );

  console.log("\nRetrieved sources:");

  for (const source of result.sources) {
    console.log(source);
  }

  console.log("\nGenerated answer:");
  console.log(result.answer);
}

main().catch((error) => {
  console.error("RAG execution failed:", error);
  process.exitCode = 1;
});