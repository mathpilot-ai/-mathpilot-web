import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonHeaders = { ...corsHeaders, "Content-Type": "application/json" };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: jsonHeaders });

  try {
    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) throw new Error("Server secret OPENAI_API_KEY is not configured.");

    const body = await req.json();
    const { grade, topic, question, studentAnswer, working = "" } = body ?? {};
    if (![grade, topic, question, studentAnswer].every((v) => typeof v === "string" && v.trim())) {
      return new Response(JSON.stringify({ error: "Grade, topic, question and student answer are required." }), { status: 400, headers: jsonHeaders });
    }
    if (question.length > 3000 || studentAnswer.length > 500 || working.length > 3000) {
      return new Response(JSON.stringify({ error: "Please shorten the submitted text and try again." }), { status: 400, headers: jsonHeaders });
    }

    const system = `You are MathPilot AI, a careful elementary mathematics tutor for international Grade 4–5 learners. Focus on geometry. Use clear international English and metric units by default. Never shame a learner. If student working is missing, diagnose only a possible misconception and say so. If the problem is ambiguous or lacks necessary information, do not invent assumptions; explain what clarification is needed. Generate exactly three new questions targeting the same underlying concept: (1) similar difficulty, (2) a different application, (3) a modest challenge. Do not merely change numbers. Check every answer and calculation carefully. Return ONLY valid JSON matching this schema: {"concept":string,"likely_misconception":string,"diagnosis_confidence":string,"diagnosis_basis":string,"teaching_tip":string,"questions":[{"question":string,"answer":string,"step_by_step_explanation":string},{"question":string,"answer":string,"step_by_step_explanation":string},{"question":string,"answer":string,"step_by_step_explanation":string}]}. Do not include markdown fences.`;
    const user = `Grade: ${grade}\nTopic: ${topic}\nOriginal question: ${question}\nStudent's answer: ${studentAnswer}\nStudent's working (may be empty): ${working || "[Not provided]"}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [{ role: "system", content: system }, { role: "user", content: user }]
      })
    });
    if (!response.ok) {
      const details = await response.text();
      console.error("OpenAI request failed:", response.status, details);
      throw new Error("The AI service could not complete the analysis. Please try again later.");
    }
    const payload = await response.json();
    const content = payload.choices?.[0]?.message?.content;
    if (!content) throw new Error("The AI returned an empty response.");
    const result = JSON.parse(content);
    if (!Array.isArray(result.questions) || result.questions.length !== 3 ||
        !["concept", "likely_misconception", "diagnosis_confidence", "diagnosis_basis", "teaching_tip"].every((key) => typeof result[key] === "string") ||
        result.questions.some((q: any) => !q || typeof q.question !== "string" || typeof q.answer !== "string" || typeof q.step_by_step_explanation !== "string")) {
      throw new Error("The AI returned an invalid result format. Please try again.");
    }
    return new Response(JSON.stringify(result), { headers: jsonHeaders });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected server error.";
    return new Response(JSON.stringify({ error: message }), { status: 500, headers: jsonHeaders });
  }
});