import { streamObject, tool } from "ai";
import { z } from "zod";
import { model } from "./providers";
import { Context } from "./types";

export const weatherTool = tool({
  description: "Get the weather in a location",
  inputSchema: z.object({
    location: z.string().describe("The location to get the weather for"),
  }),
  execute: async ({ location }) => ({
    location,
    temperature: 72 + Math.floor(Math.random() * 21) - 10,
  }),
});

export const generateTweets = tool({
  description: "Generate a list of tweets",
  inputSchema: z.object({
    count: z
      .number()
      .describe("The number of tweets to generate (if not specified, 2)"),
  }),
  execute: async function* ({ count = 2 }, { messages, experimental_context }) {
    const { isRevision, tweet } = experimental_context as Context;
    console.log({ isRevision, tweet });

    const result = streamObject({
      model: model.languageModel("haiku-4.5"),
      system: `Generate a list of ${count} tweets based on the information context. Do not ask for extra information. No emojis! Max 2 sentences per tweet. They must be bangers.${isRevision ? ` You are revising this tweet: "${tweet}"` : ""}`,
      messages,
      output: "array",
      schema: z.object({
        tweet: z.string(),
      }),
    });
    let tweets = [];
    for await (const { tweet } of result.elementStream) {
      tweets.push(tweet);
      yield { tweets };
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  },
});

export const tools = {
  getWeather: weatherTool,
  generateTweets,
};
