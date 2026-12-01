/*
    This file sends the AI prompts to our own backend. It posts the system prompt
    and the user prompt to the backend's AI route, and the backend talks to OpenAI
    with a key that never reaches the browser. It returns the text the model
    answered with. The rest of the app uses it instead of calling the backend directly.
*/

import axios from "axios";
import { appConfig } from "../utils/app-config";

type AiCompletionResponse = {
    completion: string;
};

class GptService {

    // Sends the prompts to the backend and returns the answer
    public async getCompletion(systemPrompt: string, userPrompt: string): Promise<string> {
        const body = { systemPrompt, userPrompt };

        const response = await axios.post<AiCompletionResponse>(appConfig.aiUrl, body);
        const completion = response.data.completion;

        return completion;
    }

}

export const gptService = new GptService();
