import { Client, Account, Databases } from "appwrite";

// Validate environment variables
const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;

if (!endpoint || !projectId) {
  throw new Error(
    "Missing Appwrite environment variables. Please check your .env file."
  );
}

const client = new Client().setEndpoint(endpoint).setProject(projectId);

const account = new Account(client);
const databases = new Databases(client);

// Database and collection IDs from your appwrite.config.json
export const DATABASE_ID = "notejoe";
export const COLLECTIONS = {
  TASKS: "task",
  CATEGORY: "category",
  TRANSACTION: "transaction",
  BANK_STATEMENT: "bankStatement"
} as const;

export const TABLES = COLLECTIONS; // Alias for backward compatibility

export { client, account, databases };
