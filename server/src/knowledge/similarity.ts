export function cosineSimilarity(
  a: number[],
  b: number[],
): number {
  if (a.length !== b.length) {
    throw new Error(
      `Vector dimensions differ: ${a.length} vs ${b.length}`,
    );
  }

  if (a.length === 0) {
    throw new Error("Cannot compare empty vectors.");
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < a.length; i++) {
    const valueA = a[i]!;
    const valueB = b[i]!;

    if (!Number.isFinite(valueA) || !Number.isFinite(valueB)) {
      throw new Error("Vectors contain invalid numerical values.");
    }

    dotProduct += valueA * valueB;
    magnitudeA += valueA * valueA;
    magnitudeB += valueB * valueB;
  }

  const denominator = Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB);

  if (denominator === 0) {
    throw new Error("Cannot compare a zero-magnitude vector.");
  }

  return dotProduct / denominator;
}