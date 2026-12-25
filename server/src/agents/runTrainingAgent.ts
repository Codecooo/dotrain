import { AIMessage, ToolMessage } from "@langchain/core/messages";

import { trainingAgent } from "./trainingAgent";

async function main() {
  const result = await trainingAgent.invoke({
    messages: [
      {
        role: "user",
        content: `
Create a four-module workshop with 300 total minutes and 30 minutes of breaks.        
`,
      },
    ],
  });

  for (const message of result.messages) {
    if (message instanceof AIMessage) {
      if (message.tool_calls!.length > 0) {
        console.log("\n[AGENT REQUESTED TOOLS]");

        console.dir(message.tool_calls, {
          depth: null,
        });
      } else {
        console.log("\n[AGENT RESPONSE]");
        console.log(message.content);
      }
    } else if (message instanceof ToolMessage) {
      console.log("\n[TOOL RESULT]");
      console.log(message.name);
      console.log(message.content);
    }
  }
}

main().catch((error) => {
  console.error("Agent execution failed:", error);
  process.exitCode = 1;
});
