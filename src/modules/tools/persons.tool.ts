import { Hono } from "hono";
import { MCPClient } from "../../../mcp/client";
import processLlmContent from "../../utils/process-content";
import { z } from "zod";
import { describeRoute } from "hono-openapi";
import { resolver, validator as zValidator } from "hono-openapi/zod";
import { createFactory } from "hono/factory";

const factory = createFactory();

const responseSchema = z.string().openapi({ example: "Hello Steven!" });

const dr = describeRoute({
  tags: ["MCP Tools"],
  summary: "Persons Client",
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

const reqSchema = z
  .object({
    query: z
      .string()
      .optional()
      .openapi({ example: "Get the details of Steven." }),
  })
  .openapi({ ref: "json" });

const personsTool = factory.createHandlers(
  dr,
  zValidator("json", reqSchema),
  async (c) => {
    console.time("Timer");
    console.timeLog();
    const mcpClient = new MCPClient();
    try {
      const body = await c.req.json();
      if (!body.query) {
        return c.json({ message: "query is required!" });
      }
      await mcpClient.connectToServer(`mcp/server/persons/person.server.ts`);
      const content = await mcpClient.processQuery(body.query);

      if (!content) {
        return c.json({ message: "content is undefine!" });
      }

      const data = await processLlmContent(content);

      return c.json({ data, success: true });
    } catch (error) {
      console.log("\n\n mcpcb:", error, "\n\n");
      c.status(500);
      return c.json({ error: JSON.stringify(error) });
    } finally {
      await mcpClient.cleanup();
      console.timeEnd("Timer");
    }
  }
);

export default personsTool;
