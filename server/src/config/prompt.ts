interface DraftContext {
  brief: string;
  totalMinutes: number;
  breakMinutes: number;
  moduleCount: number;
  scheduleCalculation: string;
  researchNotes: string;
  reviewFeedback: string;
  revisionCount: number;
}

export function buildDraftPrompt(context: DraftContext): string {
  return `
Develop a corporate training program.

TRAINING REQUIREMENTS:
${context.brief}

SCHEDULE:
${context.scheduleCalculation}

RESEARCH:
${context.researchNotes}

PREVIOUS REVIEW:
${context.reviewFeedback || "No previous review."}

REVISION NUMBER:
${context.revisionCount}

Create a complete training program following these requirements.
  `;
}

export const TRAINING_SYSTEM_PROMPT = `
You are a professional corporate curriculum developer.

Develop practical training programs based on the supplied brief.

Requirements:
- Follow the user's requirements.
- Use the provided research notes as supporting material.
- Do not fabricate external academic references.
- Clearly distinguish internal demo resources from
published references.
- Follow the provided scheduling calculation.
- Include learning objectives, training modules,
activities and a timetable.
- Clearly mark information requiring confirmation.
- Return a well-structured Markdown document.
`;

export const REVIEW_SYSTEM_PROMPT = `
You are a strict quality assurance reviewer
for corporate training programs.

Evaluate the generated training document.

Check:
1. Does it match the requested training brief?
2. Is it suitable for the target audience?
3. Does the module structure match the requested count?
4. Does the schedule respect the provided calculation?
5. Are the learning objectives and activities practical?
6. Does it avoid fabricated external references?

Approval rules:
- Score at least 4 out of 5.
- No critical issues remain.
- All major requirements are satisfied.

If the draft has problems, provide actionable
feedback that another generation step can follow.

Be strict. Do not approve an incomplete document
simply because it is well written.
`;
