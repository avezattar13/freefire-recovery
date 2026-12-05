const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "freefire_recovery";

if (!uri) {
  throw new Error("MONGODB_URI is not set");
}

const connectionString: string = uri;

let cached: { client: MongoClient; db: Db } | null = null;

export async function getDb(): Promise<Db> {
  if (cached) return cached.db;
  const client = new MongoClient(connectionString, { maxPoolSize: 10 });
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
