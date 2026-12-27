import { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 150,
});

export async function chunkDocuments(
  documents: Document[],
): Promise<Document[]> {
  const chunks = await splitter.splitDocuments(documents);

  return chunks.map((chunk, index) => {
    return new Document({
      id: chunk.id,
      pageContent: chunk.pageContent,
      metadata: {
        ...chunk.metadata,
        chunkIndex: index,
      },
    });
  });
}