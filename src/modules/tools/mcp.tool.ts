import { MCPClient } from "../../../mcp/client";
import processLlmContent from "../../utils/process-content";
import { describeRoute } from "hono-openapi";
import { resolver, validator as zValidator } from "hono-openapi/zod";
import { z } from "zod";
import { createFactory } from "hono/factory";
import "zod-openapi/extend";

const factory = createFactory();

const requestSchema = z
  .object({
    query: z.string().optional().openapi({ example: "read the `README` file" }),
  })
  .openapi({ ref: "json" });

const responseSchema = z.string().openapi({ example: "Hello Steven!" });

const dr = describeRoute({
  tags: ["MCP Tools"],
  summary: "HttpTool Client",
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

const mcpHttpTool = factory.createHandlers(
  dr,
  zValidator("json", requestSchema),
  async (c) => {
    console.time("Timer");
    console.timeLog();
    const mcpClient = new MCPClient();
    try {
      const body = await c.req.json();
      if (!body.query) {
        return c.json({ message: "query is required!" });
      }

      console.log("here", body);
      await mcpClient.connectToHttpServer(`http://localhost:1337/mcp`);
      console.log("mcpClient", mcpClient.tools);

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

export default mcpHttpTool;
