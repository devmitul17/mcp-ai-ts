import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  getPersonDetails,
  getPersonDetailsbyAge,
  getPersonDetailsbyCity,
} from "./person.functions";

// Initialize the MCP server
const server = new McpServer({
  name: "Person",
  version: "1.0.0",
});

server.tool(
  "get_person_details_by_age",
  {
    age: z
      .number()
      .describe(
        "age of the person to fetch person details like city, name, age and email for, e.g. 28"
      ),
    operator: z.enum(["EQ", "LTE", "GTE", "NE"]).describe(
      `Fetch person details using operators. For example, to find details of a person whose age is less than 28, use the LTE operator.
        EQ - Stands for equals.
        LTE - Stands for less than or equal to.
        GTE - Stands for greater than or equal to.
        NE - Stands for not equal.
        `
    ),
  },
  async ({ age, operator }) => {
    const details = await getPersonDetailsbyAge(Number(age), operator);
    return { content: [{ type: "text", text: details + "" }] };
  }
);

server.tool(
  "get_person_details_by_city",
  {
    city: z
      .string()
      .describe(
        "Name of the city to fetch person details like city, name, age and email for, e.g. Bangjun or Quba"
      ),
  },
  async ({ city }) => {
    const details = await getPersonDetailsbyCity(city);
    return { content: [{ type: "text", text: details + "" }] };
  }
);

server.tool(
  "get_person_details",
  {
    name: z
      .string()
      .describe(
        "Name of the person to fetch person details like city, name, age and email for, e.g. Millie"
      ),
  },
  async ({ name }) => {
    const details = await getPersonDetails(name);
    return { content: [{ type: "text", text: details + "" }] };
  }
);

// Set up the transport and start the server
async function startServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP Server running on stdio");
}

startServer().catch((error) => {
  console.error("Fatal error in startServer():", error);
  process.exit(1);
});
