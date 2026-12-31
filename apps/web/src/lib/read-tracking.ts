import { getDb, schema } from "@ai-intel/db";

export async function markDocumentRead(userId: number, documentId: number) {
  const db = getDb();
  const now = new Date();

  await db
    .insert(schema.documentReads)
    .values({
      userId,
      documentId,
      readAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [schema.documentReads.userId, schema.documentReads.documentId],
      set: {
        readAt: now,
        updatedAt: now,
      },
    });
}
