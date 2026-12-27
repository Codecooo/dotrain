import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import { Document } from "@langchain/core/documents";

export async function loadMarkdownDocument(
  filePath: string,
  title: string,
): Promise<Document[]> {
  const content = await readFile(filePath, "utf-8");

  if (!content.trim()) {
    throw new Error(`Document is empty: ${filePath}`);
  }

  return [
    new Document({
      pageContent: content,
      metadata: {
        source: basename(filePath),
        title,
        format: "markdown",
      },
    }),
  ];
}