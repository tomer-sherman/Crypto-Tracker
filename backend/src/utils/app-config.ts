import dotenv from "dotenv"; // npm install dotenv

// Loads .env values into: process.env object:
dotenv.config({ quiet: true });

class AppConfig {

    public readonly port = 4000;

    // The only origin allowed to call this server (exact match, no trailing slash):
    public readonly clientUrl = "https://sherman-crypto-tracker.firebaseapp.com";

    // The AI key lives only in the OPENAI_API_KEY env variable (.env locally, Vercel in prod):
    public readonly openAiKey = process.env.OPENAI_API_KEY;
}

export const appConfig = new AppConfig();
