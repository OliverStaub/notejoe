import { Client, Account, Databases } from "appwrite";

// Simple approach - only initialize if we have window
let client: Client | null = null;
let account: Account | null = null;
let databases: Databases | null = null;

if (typeof window !== 'undefined') {
  const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
  const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;

  if (endpoint && projectId) {
    client = new Client().setEndpoint(endpoint).setProject(projectId);
    account = new Account(client);
    databases = new Databases(client);
  }
}

export { client, account, databases };

// Database and collection IDs
export const DATABASE_ID = "notejoe";
export const COLLECTIONS = {
  TASKS: "task"
} as const;
