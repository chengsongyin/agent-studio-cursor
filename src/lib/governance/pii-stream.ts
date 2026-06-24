import { redactPii } from "@/lib/governance/policies";

/** Best-effort PII redaction on streamed SSE chunks (POC — production uses structured output filtering) */
export function createPiiRedactingStream(enabled: boolean): TransformStream<Uint8Array, Uint8Array> {
  if (!enabled) {
    return new TransformStream({
      transform(chunk, controller) {
        controller.enqueue(chunk);
      },
    });
  }

  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  return new TransformStream({
    transform(chunk, controller) {
      const text = decoder.decode(chunk, { stream: true });
      controller.enqueue(encoder.encode(redactPii(text)));
    },
    flush(controller) {
      const remaining = decoder.decode();
      if (remaining) controller.enqueue(encoder.encode(redactPii(remaining)));
    },
  });
}
