import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import { appConfig } from "./utils/app-config";
import { securityMiddleware } from "./middleware/security-middleware";
import { aiController } from "./controllers/ai-controller";

class App {

    public readonly server = express();

    public start(): void {

        this.server.set("trust proxy", 1);

        // Security middleware
        securityMiddleware.registerHeaderAndRateLimit(this.server);

        // System middleware:
        this.server.use(cors({ origin: appConfig.clientUrl }));
        this.server.use(express.json());

        // More security:
        this.server.use(securityMiddleware.preventXss);

        // The one route:
        this.server.use(aiController.router);

        // Anything that slipped through (e.g. malformed JSON body): clean message, never a stack trace.
        this.server.use((err: any, request: Request, response: Response, next: NextFunction) => {
            const status = err.status && err.status < 500 ? err.status : 500;
            const message = status < 500 ? "Invalid request." : "Something went wrong, please try again later.";
            response.status(status).json({ message });
        });

        // Listen only locally, Vercel runs the server itself:
        if (!process.env.VERCEL) {
            this.server.listen(appConfig.port, () => console.log("Listening..."));
        }
    }
}

const app = new App();
app.start();

export default app.server;
