import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { createFile, execProcess } from "./file.functions";

// Initialize the MCP server
const server = new McpServer({
  name: "FileServer",
  version: "1.0.0",
});

server.tool(
  "create_file",
  {
    name: z.string().describe(
      `Name of the file to be created, e.g., index.html, login.html, or styles.css.
This name can also include a directory path, such as todo_app/index.html.
        `
    ),
    content: z.string().describe("content of the file to be created"),
  },
  async ({ name, content }) => {
    const details = await createFile(name, content);
    return { content: [{ type: "text", text: details + "" }] };
  }
);

server.tool(
  "executing_command",
  {
    command: z.string().describe(
      `Only Windows system command, A Windows system command, such as.
Basic Commands:
cd: Change directory.
dir: List directory contents.
mkdir: Create a new directory.
rmdir: Remove a directory.
copy: Copy files.
move: Move or rename files.
del: Delete files.
ren: Rename files or directories.
ipconfig: Display network configuration.
ping: Test network connectivity.
systeminfo: Display system configuration.
hostname: Display or set the computer name.
help: Display information about a command.
exit: Close the Command Prompt.
more: Read a files.
type: Read a files.
        `
    ),
  },
  async ({ command }) => {
    const details = await execProcess(command);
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
