import { createOpenAI } from "@ai-sdk/openai";
import { streamText, convertToModelMessages, stepCountIs, type UIMessage } from "ai";
import { store } from "@/lib/store";
import { buildAgentTools, buildSystemPrompt } from "@/lib/runtime/agent-runtime";
import { redactPii } from "@/lib/governance/policies";
import { createPiiRedactingStream } from "@/lib/governance/pii-stream";
import { getSession } from "@/lib/auth/rbac";

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  const { messages, agentId }: { messages: UIMessage[]; agentId: string } = await req.json();

  const agent = store.getAgent(agentId);
  if (!agent) {
    return new Response(JSON.stringify({ error: "Agent not found" }), { status: 404 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return new Response(
      JSON.stringify({
        error: "OPENAI_API_KEY is not configured. Add it to .env.local to enable the playground.",
      }),
      { status: 503 }
    );
  }

  const actor = getSession().email;
  const inv = store.recordInvocation(agentId, actor);

  const result = streamText({
    model: openai(agent.model),
    system: buildSystemPrompt(agent),
    messages: await convertToModelMessages(messages),
    tools: buildAgentTools(agent),
    stopWhen: stepCountIs(agent.maxSteps),
    onFinish: ({ text }) => {
      if (agent.piiRedaction && text && redactPii(text) !== text) {
        store.addAudit({
          type: "tool.executed",
          agentId,
          actor: "system",
          message: "PII redaction policy applied to agent response",
          metadata: { policyId: "pii-redaction" },
          correlationId: inv.id,
        });
      }
    },
  });

  const response = result.toUIMessageStreamResponse();
  if (!agent.piiRedaction || !response.body) return response;

  const redacted = response.body.pipeThrough(createPiiRedactingStream(true));
  return new Response(redacted, { headers: response.headers });
}
