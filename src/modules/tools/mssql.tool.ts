import { MCPClient } from "../../../mcp/client";
import processLlmContent from "../../utils/process-content";
import { describeRoute } from "hono-openapi";
import { resolver, validator as zValidator } from "hono-openapi/zod";
import { z } from "zod";
import { createFactory } from "hono/factory";
import "zod-openapi/extend";

const factory = createFactory();

const responseSchema = z.string().openapi({ example: "Hello!" });

const dr = describeRoute({
  tags: ["MCP Tools"],
  summary: "SQL Client",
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
    query: z.string().optional().openapi({ example: "read the `README` file" }),
  })
  .openapi({ ref: "json" });

const sqlTool = factory.createHandlers(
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
      await mcpClient.connectToManualServer(
        "uv",
        [
          "--directory",
          "C:/Projects/25Q3/mssql_mcp_server/src/mssql_mcp_server",
          "run",
          "mssql_mcp_server",
        ],
        {
          MSSQL_DRIVER: "SQL Server",
          MSSQL_HOST: "10.0.0.215",
          MSSQL_USER: "sa",
          MSSQL_PASSWORD: "b842[gV2lrdKV1u{i[5F.9YpW{Bj'njP",
          MSSQL_DATABASE: "HRMS_Test_V2",//"hrms-attendance",
        }
      );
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

export default sqlTool;
