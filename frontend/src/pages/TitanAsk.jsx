import { useState } from "react";
import api from "../services/api";
import ExecutiveBriefCard from "../components/ExecutiveBriefCard";
import TimelineCard from "../components/TimelineCard";
import NarrativeCard from "../components/NarrativeCard";


function TitanAsk() {

    const [question, setQuestion] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    async function handleAsk() {

        if (!question.trim()) return;

        setLoading(true);

        try {

            const response = await api.post(
                `/titan/ask?question=${encodeURIComponent(question)}`
            );

            setResult(response.data);

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);
        }
    }

    return (
        <div className="p-6">

            <h1 className="text-3xl font-bold mb-6">
                Ask Titan
            </h1>

            <div className="flex gap-3">

                <input
                    className="border p-3 rounded w-full"
                    placeholder="What happens if NVIDIA fails?"
                    value={question}
                    onChange={(e) =>
                        setQuestion(e.target.value)
                    }
                />

                <button
                    onClick={handleAsk}
                    className="border px-6 rounded"
                >
                    Analyze
                </button>

            </div>

            {loading && (
                <p className="mt-4">
                    Running simulation...
                </p>
            )}

            {result && (
                <div className="grid gap-6 mt-8">

                    <ExecutiveBriefCard
                        brief={result.result.executive_brief}
                    />

                    <TimelineCard
                        timeline={result.result.simulation.timeline}
                    />

                    <NarrativeCard
                        narrative={
                            result.result.narrative ||
                            "No narrative available."
                        }
                    />

                </div>
            )}

        </div>
    );
}

export default TitanAsk;