import { Client, Account, Databases } from "appwrite";

// Only initialize client in browser environment
let client: Client;
let account: Account;
let databases: Databases;

if (typeof window !== 'undefined') {
  // Validate environment variables
  const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
  const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;

  if (!endpoint || !projectId) {
    throw new Error(
      "Missing Appwrite environment variables. Please check your .env file."
    );
  }

  client = new Client().setEndpoint(endpoint).setProject(projectId);
  account = new Account(client);
  databases = new Databases(client);
}

// Database and collection IDs from your appwrite.config.json
export const DATABASE_ID = "notejoe";
export const COLLECTIONS = {
  TASKS: "task"
} as const;

export { client, account, databases };
