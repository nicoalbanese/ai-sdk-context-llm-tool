import { InferUITools, UIDataTypes, UIMessage } from "ai";
import { tools } from "./tools";

export type MyUIMessage = UIMessage<
  never,
  UIDataTypes,
  InferUITools<typeof tools>
>;

export type Context = {
  isRevision: boolean;
  tweet?: string;
};
