"use client";

import { defaultModel, modelID } from "@/ai/providers";
import { useChat } from "@ai-sdk/react";
import { useState } from "react";
import { Textarea } from "./textarea";
import { ProjectOverview } from "./project-overview";
import { Messages } from "./messages";
import { Header } from "./header";
import { toast } from "sonner";
import { MyUIMessage } from "@/ai/types";

export default function Chat() {
  const [input, setInput] = useState("");
  const [starterTweet, setStarterTweet] = useState("the AI SDK is a typescript toolkit for building ai applications.");
  const [selectedModel, setSelectedModel] = useState<modelID>(defaultModel);
  const { sendMessage, messages, status, stop } = useChat<MyUIMessage>({
    onError: (error) => {
      toast.error(
        error.message.length > 0
          ? error.message
          : "An error occured, please try again later.",
        { position: "top-center", richColors: true },
      );
    },
  });

  const isLoading = status === "streaming" || status === "submitted";

  return (
    <div className="h-dvh flex flex-col justify-center w-full stretch">
      <Header />
      <div className="w-full max-w-xl mx-auto px-4 sm:px-0 pt-4">
        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
              <span className="text-white font-semibold text-sm">You</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm mb-1">Your Starter Tweet</div>
              <textarea
                value={starterTweet}
                onChange={(e) => setStarterTweet(e.target.value)}
                placeholder="What's your working tweet idea? Write it here..."
                className="w-full text-base bg-transparent border-none outline-none resize-none focus:ring-0 placeholder:text-gray-400 dark:placeholder:text-zinc-600"
                rows={3}
              />
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 dark:border-zinc-800">
                <div className="text-xs text-gray-500 dark:text-zinc-500">
                  {starterTweet.length}/280
                </div>
                {starterTweet.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setStarterTweet("")}
                    className="text-xs text-gray-500 hover:text-gray-700 dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {messages.length === 0 ? (
        <div className="max-w-xl mx-auto w-full">
          <ProjectOverview />
        </div>
      ) : (
        <Messages messages={messages} isLoading={isLoading} status={status} />
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage({ text: input }, { body: { selectedModel, isRevision: starterTweet.trim().length > 0, tweet: starterTweet } });
          setInput("");
        }}
        className="pb-8 bg-white dark:bg-background w-full max-w-xl mx-auto px-4 sm:px-0"
      >
        <Textarea
          selectedModel={selectedModel}
          setSelectedModel={setSelectedModel}
          handleInputChange={(e) => setInput(e.currentTarget.value)}
          input={input}
          isLoading={isLoading}
          status={status}
          stop={stop}
        />
      </form>
    </div>
  );
}
