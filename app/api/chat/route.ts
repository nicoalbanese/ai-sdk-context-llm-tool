import "@/lib/braintrust"; // Ensures initLogger runs
import { model, modelID } from "@/ai/providers";
import { tools } from "@/ai/tools";
import {
  convertToModelMessages,
  hasToolCall,
  stepCountIs,
  streamText,
} from "ai";
import { Context, MyUIMessage } from "@/ai/types";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const {
    messages,
    selectedModel,
    isRevision,
    tweet,
  }: {
    messages: MyUIMessage[];
    selectedModel: modelID;
    isRevision: boolean;
    tweet?: string;
  } = await req.json();

  console.log({ tweet, isRevision });
  const result = streamText({
    model: model.languageModel(selectedModel),
    // could pass in the tweet here and save some prompting headaches.
    system: `CRITICAL INSTRUCTIONS:
- When a user asks to review, revise, edit, or get feedback on a tweet, you MUST immediately call the 'generateTweets' tool.
- DO NOT ask the user to provide the tweet content.
- DO NOT ask for clarification about what tweet they want reviewed.
- CALL 'generateTweets' IMMEDIATELY WHEN THE USER MENTIONS REVIEWING OR CHANGING A TWEET.
- Never say you don't see the tweet content - it is available in the context.`,
    messages: convertToModelMessages(messages),
    experimental_context: { isRevision, tweet } as Context,
    stopWhen: [stepCountIs(5), hasToolCall("generateTweets")], // enable multi-step agentic flow
    tools,
  });

  return result.toUIMessageStreamResponse({
    sendReasoning: true,
    onError: (error) => {
      if (error instanceof Error) {
        if (error.message.includes("Rate limit")) {
          return "Rate limit exceeded. Please try again later.";
        }
      }
      console.error(error);
      return "An error occurred.";
    },
  });
}
