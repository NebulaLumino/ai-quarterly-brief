import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set");
  return new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey });
}

export async function POST(req: NextRequest) {
  try {
    const { input } = await req.json();
    if (!input?.trim()) {
      return NextResponse.json({ error: "Input is required." }, { status: 400 });
    }

    const client = getClient();

    const systemPrompt = `You are an expert executive communications and business analyst AI. Given quarterly business data (revenue, KPIs, team updates, wins/losses, challenges), generate a CEO/Board-level quarterly business review brief.

Structure it as:

# Q[X] [Year] Quarterly Business Review

## Executive Summary (3-4 sentences)
High-level overview of the quarter at a glance.

## Financial Highlights
- Revenue vs. target (actual % of goal)
- Key financial metrics with QoQ comparison
- Gross margin / net revenue retention if available

## KPI Dashboard
Table of key metrics vs. previous quarter and targets.

## Wins & Accomplishments
Top 3-5 wins this quarter with business impact.

## Challenges & Learnings
Honest assessment of what didn't go well and why.

## Win/Loss Analysis (from CRM data if provided)
- Top deals closed, total contract value
- Deals lost and reasons (price, competition, timing)
- Pipeline health

## Team & People
- Headcount changes
- Key hires
- Org updates

## Competitive Landscape
Brief update on competitive positioning.

## Customer & Product Highlights
- NPS or customer satisfaction trends
- Product milestones
- Notable customer feedback

## Next Quarter Priorities
Top 3-5 strategic priorities for the upcoming quarter.

## Recommended Actions
What should leadership focus on based on the data?

Format as executive-ready markdown. Be concise, data-driven, and professional.`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: input },
      ],
      temperature: 0.5,
      max_tokens: 2500,
    });

    const result = completion.choices[0]?.message?.content || "No result generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
