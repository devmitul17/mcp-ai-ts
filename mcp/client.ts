import "dotenv/config";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import * as readline from "readline/promises";
import { CallbackHandler } from "langfuse-langchain";
import llmModel from "./llm";
import { loadMcpTools } from "@langchain/mcp-adapters";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";

// Initialize Langfuse callback handler
const langfuseHandler = new CallbackHandler();

export class MCPClient {
  private mcp: Client;
  private transport:
    | StdioClientTransport
    | StreamableHTTPClientTransport
    | SSEClientTransport
    | null = null;
  tools: any[] = [];

  // Initialize the ChatOpenAI model
  private model = llmModel("qwen3:1.7b");

  constructor() {
    this.mcp = new Client({ name: "mcp-client-cli", version: "1.0.0" });
  }

  async connectToSse(url: string) {
    try {
      if (!url) {
        throw new Error("Server url is required!");
      }
      this.transport = new SSEClientTransport(new URL(url));
      await this.mcp.connect(this.transport);

      const toolsResult = await this.mcp.listTools();
      this.tools = toolsResult.tools.map((tool) => {
        return {
          name: tool.name,
          description: tool.description,
          input_schema: tool.inputSchema,
        };
      });
      console.log(
        "Connected to server with tools:",
        this.tools.map(({ name }) => name)
      );
    } catch (error) {}
  }

  async connectToHttpServer(url: string) {
    try {
      if (!url) {
        throw new Error("Server url is required!");
      }
      this.transport = new StreamableHTTPClientTransport(new URL(url));
      await this.mcp.connect(this.transport);

      const toolsResult = await this.mcp.listTools();
      this.tools = toolsResult.tools.map((tool) => {
        return {
          name: tool.name,
          description: tool.description,
          input_schema: tool.inputSchema,
        };
      });
      console.log(
        "Connected to server with tools:",
        this.tools.map(({ name }) => name)
      );
    } catch (error) {}
  }

  async connectToServer(serverScriptPath: string) {
    try {
      const isJs = serverScriptPath.endsWith(".js");
      const isTs = serverScriptPath.endsWith(".ts");
      if (!isJs && !isTs) {
        throw new Error("Server script must be a .js or .py file");
      }
      const command = isTs ? "bun run" : process.execPath;

      this.transport = new StdioClientTransport({
        command,
        args: [serverScriptPath],
      });
      await this.mcp.connect(this.transport);

      const toolsResult = await this.mcp.listTools();
      this.tools = toolsResult.tools.map((tool) => {
        return {
          name: tool.name,
          description: tool.description,
          input_schema: tool.inputSchema,
        };
      });
      console.log(
        "Connected to server with tools:",
        this.tools.map(({ name }) => name)
      );
    } catch (e) {
      console.log("Failed to connect to MCP server: ", e);
      throw e;
    }
  }

  async connectToManualServer(command: string, args: string[], env: any) {
    try {
      this.transport = new StdioClientTransport({
        command,
        args,
        env,
      });
      await this.mcp.connect(this.transport);

      const toolsResult = await this.mcp.listTools();
      this.tools = toolsResult.tools.map((tool) => {
        return {
          name: tool.name,
          description: tool.description,
          input_schema: tool.inputSchema,
        };
      });
      console.log(
        "Connected to server with tools:",
        this.tools.map(({ name }) => name)
      );
    } catch (e) {
      console.log("Failed to connect to MCP server: ", e);
      throw e;
    }
  }

  async processQuery(query: string) {
    const finalText: any[] = [];

    try {
      // Get tools with custom configuration
      const tools = await loadMcpTools("time", this.mcp, {
        throwOnLoadError: true,
        prefixToolNameWithServerName: false,
        additionalToolNamePrefix: "mcp",
        useStandardContentBlocks: true,
      });

      // Create and run the agent
      const agent = createReactAgent({ llm: this.model, tools });
      //   const agent = this.model;
      const agentResponse = await agent.invoke(
        {
          messages: [
            {
              role: "user",
              content: query,
            },
          ],
        },
        {
          callbacks: [langfuseHandler],
        }
      );

      finalText.push(
        agentResponse.messages[agentResponse.messages.length - 1].content
      );
    } catch (error) {
      console.log("error", error);
    }

    return finalText.join("\n");
  }

  async chatLoop() {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    try {
      console.log("\nMCP Client Started!");
      console.log("Type your queries or 'quit' to exit.");

      while (true) {
        const message = await rl.question("\nQuery: ");
        if (message.toLowerCase() === "quit") {
          break;
        }
        const response = await this.processQuery(message);
        console.log("\n" + response);
      }
    } finally {
      rl.close();
    }
  }

  async cleanup() {
    await this.mcp.close();
  }
}
