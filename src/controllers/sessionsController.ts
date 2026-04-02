import {
    createSessionRecord,
    getSessionById,
    listSessionsForUser,
} from "../services/sessionService.ts";

function isNonEmptyString(value: any) {
    return typeof value === "string" && value.trim() !== "";
}

function isPlainObject(value: any) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

export async function createSession(req: any, res: any) {
    const { userId, content, typingMetadata } = req.body || {};

    if (!isNonEmptyString(userId)) {
        return res.status(400).json({ error: "userId is required" });
    }

    if (typeof content !== "string") {
        return res.status(400).json({ error: "content must be a string" });
    }

    if (typingMetadata !== undefined && !isPlainObject(typingMetadata)) {
        return res
            .status(400)
            .json({ error: "typingMetadata must be an object" });
    }

    const saved = await createSessionRecord({
        userId: userId.trim(),
        content,
        typingMetadata: typingMetadata || {},
    });

    return res.status(201).json(saved);
}

export async function listSessions(req: any, res: any) {
    const { userId } = req.query;

    if (!isNonEmptyString(userId)) {
        return res
            .status(400)
            .json({ error: "userId query param is required" });
    }

    const sessions = await listSessionsForUser(userId.trim());
    return res.json({ sessions });
}

export async function getSession(req: any, res: any) {
    const session = await getSessionById(req.params.id);
    if (!session) {
        return res.status(404).json({ error: "session not found" });
    }
    return res.json(session);
}
