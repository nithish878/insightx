import { NextRequest } from "next/server";
import { runResearchPipeline } from "../../../lib/agents";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query") || "";
  
  // Accept custom OpenAI keys passed in headers or fall back to system env
  const openaiKey = req.headers.get("x-openai-key") || process.env.OPENAI_API_KEY || "";
  const contextDevKey = "ctxt_secret_b164f474ce8d453184e281a84c5a2252";

  if (!query) {
    return new Response(JSON.stringify({ error: "Query is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (type: string, data: any) => {
        try {
          controller.enqueue(encoder.encode(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`));
        } catch (e) {
          console.error("Stream controller enqueue error:", e);
        }
      };

      try {
        await runResearchPipeline(query, contextDevKey, (event) => {
          sendEvent(event.type, event.data);
        }, openaiKey);
      } catch (err: any) {
        console.error("Research pipeline runtime failure:", err);
        sendEvent("error", { message: err.message || "An unexpected error occurred during deep research." });
      } finally {
        try {
          controller.close();
        } catch (e) {
          console.error("Stream controller close error:", e);
        }
      }
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform, no-store, must-revalidate",
      "Connection": "keep-alive",
      "Pragma": "no-cache",
      "Expires": "0"
    }
  });
}
