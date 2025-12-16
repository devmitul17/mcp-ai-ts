import { promises as fs } from "fs";
import { exec as execCallback } from "child_process";
import { promisify } from "util";
import * as path from "path";

const exec = promisify(execCallback);

export async function execProcess(command: string): Promise<string> {
  try {
    const { stdout, stderr } = await exec(command);
    if (stderr) {
      console.error(`Command produced stderr: ${stderr}`);
      return `Command produced stderr: ${stderr}`;
    }
    return `Command output (stdout):\n${stdout}`;
  } catch (error: any) {
    console.error(`Error executing command: ${error.message}`);
    return `Error executing command: ${error.message}`;
  }
}

export async function createFile(name: string, content: string) {
  try {
    // Extract directory path from the file name
    const dir = path.dirname(name);

    // Create directory recursively if it doesn't exist
    if (dir !== ".") {
      // to avoid creating '.' directory if name has no folders
      await fs.mkdir(dir, { recursive: true });
    }

    // Write the file asynchronously
    await fs.writeFile(name, content);
    return `File "${name}" created and data written asynchronously.`;
  } catch (err) {
    console.error("Error writing file asynchronously:", err);
    return `Error writing file asynchronously: '${JSON.stringify(err)}'`;
  }
}
