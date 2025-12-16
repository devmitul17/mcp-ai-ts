import { z } from "zod";
import { describeRoute } from "hono-openapi";
import { resolver, validator as zValidator } from "hono-openapi/zod";
import { createFactory } from "hono/factory";
import db from "../../db";
import { chats } from "../../db/schema/chats.schema";
import llmModel from "../../../mcp/llm";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import CallbackHandler from "langfuse-langchain";
import processLlmContent from "../../utils/process-content";

const factory = createFactory();

const requestSchema = z
  .object({
    userId: z.number().openapi({ description: "User Id" }),
    message: z
      .string()
      .openapi({ description: "initial message for new chat." }),
  })
  .openapi({ ref: "json" });

const responseSchema = z.object({
  status: z.string(),
  chatId: z.string(),
});

const dr = describeRoute({
  tags: ["Chats"],
  summary: "New chat",
  description: "Initiate a new chat for the user.",
  responses: {
    200: {
      description: "Successful",
      content: {
        "text/plain": {
          schema: resolver(responseSchema),
        },
      },
    },
  },
});

const prompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    "Generate a creative chat title based on the context of the initial message. The title must be 6 to 8 words long Maximum. Do not repeat the message verbatim. Include a relevant emoji at the beginning of title only. Return only the title, with no additional text.",
  ],
  ["human", "initial message is '{input}'"],
]);

const chain = prompt.pipe(llmModel("qwen3:0.6b"));
const langfuseHandler = new CallbackHandler();

const newChat = factory.createHandlers(
  dr,
  zValidator("json", requestSchema),
  async (c) => {
    try {
      const id = c.get("requestId");
      const { message, userId } = await c.req.json();

      if (!message) {
        c.status(500);
        return c.json({ status: "failed", message: `'message' is required` });
      }

      const response = await chain.invoke(
        {
          input: message,
        },
        {
          callbacks: [langfuseHandler],
        }
      );

      const data = await processLlmContent(response.content.toString());

      await db
        .insert(chats)
        .values({
          id,
          title: data.answer,
          userId,
        })
        .returning();

      return c.json({ status: "ok", chatId: id });
    } catch (error) {
      c.status(500);
      return c.json({ status: "failed" });
    }
  }
);

export default newChat;
