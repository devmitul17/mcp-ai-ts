import { execProcess } from "./server/files/file.functions";

async function main() {
  try {
    const res = await execProcess("dir");
    console.log(res);
  } catch (error) {}
}

main();
