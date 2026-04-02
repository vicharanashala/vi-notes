import crypto from "crypto";
import {
    insertSession,
    findSessionById,
    listSessionsByUser,
} from "./storage.ts";

export async function createSessionRecord({ userId, content, typingMetadata }) {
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

export async function getSessionById(id) {
    return findSessionById(id);
}

export async function listSessionsForUser(userId) {
    return listSessionsByUser(userId);
}
