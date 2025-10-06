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

// Database and table IDs from your appwrite.config.json
export const DATABASE_ID = "notejoe";
export const TABLES = {
  TASKS: "tasks",
  COLLECTIONS: "collections",
  TASK_COLLECTIONS: "task_collections",
  SUCCESSES: "successes",
  NOTES: "notes",
  NOTE_COLLECTIONS: "note_collections",
  ACTIVITIES: "activities",
  ACTIVITY_PLANS: "activity_plans"
} as const;

// For backward compatibility during migration
export const OLD_TABLES = {
  TASKS: "task"
} as const;

// Alias for backward compatibility and semantic meaning
export const COLLECTIONS = TABLES;

export { client, account, databases };
