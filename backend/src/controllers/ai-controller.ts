import express, { Request, Response, Router } from "express";
import OpenAI from "openai";
import { appConfig } from "../utils/app-config";

// What the frontend sends: the same two prompts it used to send to OpenAI directly.
type AiRequest = {
    systemPrompt: string;
    userPrompt: string;
};

type AiResponse = {
    completion: string;
};

type ErrorResponse = {
    message: string;
};

// Validation result: either the clean request, or the reason it was rejected.
type ValidationResult =
    | { ok: true; data: AiRequest }
    | { ok: false; message: string };

class AiController {

    public router: Router = express.Router();

    private readonly model = "gpt-4o-mini";
    private readonly maxSystemPromptLength = 1000;
    private readonly maxUserPromptLength = 4000;

    public constructor() {
        this.router.post("/api/ai", this.getCompletion);
    }

    // POST /api/ai  body: { systemPrompt, userPrompt }  ->  { completion }
    private getCompletion = async (request: Request, response: Response<AiResponse | ErrorResponse>): Promise<void> => {

        const validation = this.validate(request.body);
        if (!validation.ok) {
            response.status(400).json({ message: validation.message });
            return;
        }

        try {
            const completion = await this.askAi(validation.data);
            response.json({ completion });
        }
        catch (err: any) {
            // Real reason goes to the server log only, the client gets a clean message:
            console.error("AI call failed:", err?.message);
            response.status(502).json({ message: "AI service is unavailable, please try again later." });
        }
    }

    // Checks required fields, types and length before anything reaches the AI:
    private validate(body: unknown): ValidationResult {

        if (typeof body !== "object" || body === null) {
            return { ok: false, message: "Request body must be a JSON object." };
        }

        const { systemPrompt, userPrompt } = body as Record<string, unknown>;

        const systemError = this.checkText("systemPrompt", systemPrompt, this.maxSystemPromptLength);
        if (systemError) return { ok: false, message: systemError };

        const userError = this.checkText("userPrompt", userPrompt, this.maxUserPromptLength);
        if (userError) return { ok: false, message: userError };

        return { ok: true, data: { systemPrompt: systemPrompt as string, userPrompt: userPrompt as string } };
    }

    // Returns an error message for a bad field, or null when it's fine:
    private checkText(name: string, value: unknown, maxLength: number): string | null {
        if (value === undefined || value === null) return `${name} is required.`;
        if (typeof value !== "string") return `${name} must be a string.`;
        if (value.trim().length === 0) return `${name} can't be empty.`;
        if (value.length > maxLength) return `${name} can't be longer than ${maxLength} characters.`;
        return null;
    }

    private async askAi(aiRequest: AiRequest): Promise<string> {

        // Created per call (inside the controller's try) so a missing key becomes a clean 502, not a crash on startup:
        const openai = new OpenAI({ apiKey: appConfig.openAiKey });

        const response = await openai.responses.create({
            model: this.model,
            instructions: aiRequest.systemPrompt,
            input: aiRequest.userPrompt
        });

        const completion = response.output_text;
        if (!completion) throw new Error("AI returned an empty answer.");

        return completion;
    }

}

export const aiController = new AiController();
