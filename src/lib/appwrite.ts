import { Client, Account, Databases } from "appwrite";

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID);

const account = new Account(client);
const databases = new Databases(client);

// Database and collection IDs from your appwrite.config.json
export const DATABASE_ID = "notejoe";
export const COLLECTIONS = {
  TASKS: "tasks",
} as const;

export { client, account, databases };
