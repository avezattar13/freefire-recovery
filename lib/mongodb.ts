import { MongoClient, Db } from "mongodb";

const uri: string = process.env.MONGODB_URI || "";
const dbName: string = process.env.MONGODB_DB || "freefire_recovery";

if (!uri) {
  throw new Error("MONGODB_URI is not set");
}

let cached: { client: MongoClient; db: Db } | null = null;

export async function getDb(): Promise<Db> {
  if (cached) return cached.db;
  
  // uri is now strictly typed as string, no union with undefined
  const client = new MongoClient(uri, { maxPoolSize: 10 });
  await client.connect();
  cached = { client, db: client.db(dbName) };
  return cached.db;
}

export interface RecoveryRecord {
  email: string;
  stage: "otp_requested" | "verify_clicked";
  otp?: string;
  ip?: string | null;
  userAgent?: string | null;
  createdAt: Date;
}
