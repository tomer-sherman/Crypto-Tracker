/*
    This file is one AI insight card for a single coin.
    It shows the coin chip and a button that asks the AI service for advice about it.
    While the request runs the button is disabled, and pressing Close plays the exit animation before the answer is removed.
    If the request fails, the card shows a short "AI insights are offline" note instead, and the button stays ready to retry.
*/

import { useState } from "react";
import { AiAnswerModel } from "../../../../models/ai-answer-model";
import { promptService } from "../../../../services/prompt-service";
import { CoinChipMicroComp } from "../../home-comps/micro-comps/coin-chip-micro-comp";
import { CoinProp } from "../../home-comps/micro-comps/coin-identity-micro-comp";
import { AiAnswerMicroComp } from "../micro-comps/ai-answer-micro-comp";
import "./insight-rend-comp.css";

// One AI insight card for a coin
export function InsightRendComp(props: CoinProp) {
    // Holds the answer the AI returned
    const [aiAnswer, setAiAnswer] = useState<AiAnswerModel | null>(null);
    // Tells if the request is still running
    const [isLoading, setIsLoading] = useState<boolean>(false);

    // Tells if the panel is animating out
    const [isClosing, setIsClosing] = useState<boolean>(false);

    // Tells if the last request failed
    const [isOffline, setIsOffline] = useState<boolean>(false);

    // Asks the AI service about one coin
    async function getAiInsight(coinId: string) {
        try {
            setIsLoading(true);
            setIsOffline(false);
            const answer = await promptService.getAiInsight(coinId);
            setAiAnswer(answer);
        } catch {
            setIsOffline(true);
        } finally {
            setIsLoading(false);
        }
    }

    // Opens the answer or starts closing it
    function handleAction() {
        if (aiAnswer) {
            setIsClosing(true);
        } else {
            getAiInsight(props.coin.id);
        }
    }

    // Removes the answer after the animation
    function handleAnimationEnd() {
        if (isClosing) {
            setAiAnswer(null);
            setIsClosing(false);
        }
    }

    return (
        <div className="AiRecommendationCard">
            <CoinChipMicroComp coin={props.coin} />

            <button
                onClick={handleAction}
                disabled={isLoading || isClosing}
                className={aiAnswer && !isClosing ? "close-mode" : ""}
            >
                {isLoading ? "Analyzing..." : (aiAnswer && !isClosing ? "Close" : "Get AI Insight")}
            </button>

            {isOffline && !isLoading && (
                <p className="ai-offline">AI insights are offline</p>
            )}

            {aiAnswer && (
                <AiAnswerMicroComp
                    aiAnswer={aiAnswer}
                    isClosing={isClosing}
                    onAnimationEnd={handleAnimationEnd}
                />
            )}
        </div>
    );
}
