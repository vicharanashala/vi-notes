import { MongoClient } from "mongodb";

let client: any = null;

function getConfig() {
    const uri = process.env.MONGODB_URI;
    const dbName = process.env.MONGODB_DB || "vi_notes";
    const collectionName = process.env.MONGODB_COLLECTION || "sessions";

    if (!uri) {
        throw new Error("MONGODB_URI is required");
    }

    return { uri, dbName, collectionName };
}

async function getCollection() {
    const { uri, dbName, collectionName } = getConfig();

    if (!client) {
        client = new MongoClient(uri);
        await client.connect();
    }

    return client.db(dbName).collection(collectionName);
}

export async function insertSession(session: any) {
    const collection = await getCollection();
    await collection.insertOne(session);
    return session;
}

export async function findSessionById(id: string) {
    const collection = await getCollection();
    return collection.findOne({ id });
}

export async function listSessionsByUser(userId: string) {
    const collection = await getCollection();
    return collection.find({ userId }).toArray();
}
