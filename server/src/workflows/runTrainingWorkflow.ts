import { trainingWorkflow } from "./trainingWorkflow";

async function main() {
  const initialState = {
    brief: `
Topic: Leadership Communication

Target audience: New managers

Duration: 240 minutes

Break duration: 30 minutes

Modules: 3
    `,

    totalMinutes: 420,
    breakMinutes: 60,
    moduleCount: 3,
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
