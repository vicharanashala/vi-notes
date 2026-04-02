import crypto from "crypto";
import {
    insertSession,
    findSessionById,
    listSessionsByUser,
} from "./storage.ts";

export async function createSessionRecord({ userId, content, typingMetadata }: { userId: string; content: string; typingMetadata?: any }) {
    const now = new Date().toISOString();
    const session = {
        id: crypto.randomUUID(),
        userId,
        content,
        typingMetadata,
        createdAt: now,
        updatedAt: now,
    };

    return insertSession(session);
}

export async function getSessionById(id: string) {
    return findSessionById(id);
}

export async function listSessionsForUser(userId: string) {
    return listSessionsByUser(userId);
}
