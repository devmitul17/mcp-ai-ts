import { z } from "zod";
import { describeRoute } from "hono-openapi";
import { resolver } from "hono-openapi/zod";
import { createFactory } from "hono/factory";
import { stream, streamText, streamSSE } from "hono/streaming";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import llmModel from "../../../mcp/llm";
import CallbackHandler from "langfuse-langchain";
const factory = createFactory();

const responseSchema = z.string().openapi({ example: "Hello Steven!" });

const dr = describeRoute({
  tags: ["Streaming"],
  summary: "Demo",
  description: "Say hello to the user",
  responses: {
    200: {
      description: "Successful greeting response",
      content: {
        "text/plain": {
          schema: resolver(responseSchema),
        },
      },
    },
  },
});

const prompt = ChatPromptTemplate.fromMessages([
  ["system", "You are a helpful assistant."],
  ["human", "'{input}'"],
]);

const chain = prompt.pipe(llmModel("qwen3:1.7b"));
const langfuseHandler = new CallbackHandler();

const demoStreaming = factory.createHandlers(dr, async (c) => {
  let id = 0;
  try {
    const response = await chain.stream(
      {
        input: "How are you my friend ai?",
      },
      {
        callbacks: [langfuseHandler],
      }
    );

    return streamText(c, async (stream) => {
      for await (const chunk of response) {
        await stream.write(`${chunk.content}`);
      }
    });
    // return streamSSE(c, async (stream) => {
    //   while (id < 100) {
    //     const message = `It is ${new Date().toISOString()}`;
    //     await stream.writeSSE({
    //       data: message,
    //       event: "time-update",
    //       id: String((id = id + 10)),
    //     });
    //     await stream.sleep(1000);
    //   }
    // });
  } catch (error) {
    c.status(500);
    return c.json({ status: "failed" });
  }
});

export default demoStreaming;
