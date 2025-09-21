import { Client, Account, Databases } from "appwrite";

// Initialize function to create Appwrite client safely
function createAppwriteClient() {
  // Validate environment variables
  const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
  const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;

  if (!endpoint || !projectId) {
    throw new Error(
      "Missing Appwrite environment variables. Please check your .env file."
    );
  }

  const client = new Client().setEndpoint(endpoint).setProject(projectId);
  return {
    client,
    account: new Account(client),
    databases: new Databases(client)
  };
}

// Initialize once when this module loads in the browser
let appwriteInstance: ReturnType<typeof createAppwriteClient> | null = null;

if (typeof window !== 'undefined') {
  appwriteInstance = createAppwriteClient();
}

// Export the instances (will be null during SSG)
export const client = appwriteInstance?.client;
export const account = appwriteInstance?.account;
export const databases = appwriteInstance?.databases;

// Database and collection IDs from your appwrite.config.json
export const DATABASE_ID = "notejoe";
export const COLLECTIONS = {
  TASKS: "task"
} as const;
