import { trainingWorkflow } from "./trainingWorkflow";

async function main() {
  const initialState = {
    brief: {
      trainingTitle: " Leadership Training for Middle Manager",
      targetAudience: "Corporate Managers, Junior Manager, Middle Management",
      duration: "3 days",
      objectives: "Leadership, communication, decision-making",
      deliveryMethod: "In-person",
      participants: 25,
      preferredModuleCount: 8,
      additionalRequirements: "Include practical group activities",
    },
  };

  const result = await trainingWorkflow.invoke(initialState, {
    recursionLimit: 20,
  });

  console.log("\n========== WORKFLOW RESULT ==========");

  console.log("Status:", result.status);
  console.log("Review score:", result.reviewScore);
  console.log("Revisions:", result.revisionCount);

  console.log("\n========== REVIEW FEEDBACK ==========");

  console.log(result.reviewFeedback);

  console.log("\n========== TRAINING DOCUMENT ==========");

  console.log(result.draft);
  await generateMermaid(trainingWorkflow);
}

async function generateMermaid(workflow: any) {
  const drawableGraph = await trainingWorkflow.getGraphAsync();

  console.log(drawableGraph.drawMermaid());
}

main().catch((error) => {
  console.error("Workflow execution failed:", error);
  process.exitCode = 1;
});
