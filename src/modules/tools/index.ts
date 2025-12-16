import { Hono } from "hono";
import filesTool from "./files.tool";
import personsTool from "./persons.tool";
import mcpHttpTool from "./mcp.tool";
import gitTool from "./git.tool";
import sqlTool from "./mssql.tool";

const toolsCalling = new Hono();

toolsCalling.post("/files", ...filesTool);
toolsCalling.post("/persons", ...personsTool);
toolsCalling.post("/http", ...mcpHttpTool);
toolsCalling.post("/git", ...gitTool);
toolsCalling.post("/mssql", ...sqlTool);

export default toolsCalling;
