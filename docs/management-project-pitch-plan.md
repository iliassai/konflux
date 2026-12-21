# Konflux Management Project Pitch Plan

## Purpose

This plan prepares the 10–12 minute oral presentation required by `gestion-mdversion.md`. The assessment is mainly about **how the team organized and managed the project**, not just a feature tour. Konflux should be presented as a real two-person student project, with real decisions and evidence. Do not stage a fictional Scrum team or invent ceremonies that did not happen.

## Recommended framing

Present Konflux as a **small, iterative Agile project managed with a lightweight Kanban/backlog workflow**. Explain that the team used short feature increments, divided work, reviewed the app as it evolved, adjusted plans when technical issues appeared, and kept a visible sequence of next steps. If you did not consistently run time-boxed sprints with planning, review, and retrospective meetings, do not call your process formal Scrum.

This is a credible fit for two students: it gives you a way to prioritize and track work without pretending to have a full product organization. You can show the professor’s mobile-module feedback as product-owner input **if the professor actually reviewed the product or helped decide priorities/acceptance**. If that did not happen, describe the professor as an academic stakeholder and say that the two developers jointly acted as proxy product owners. Do not assign the PO role retroactively just to fill a Scrum role.

## What you are pitching

Pitch Konflux as a mobile app that helps groups coordinate shared plans while keeping each member’s private schedule private. Show the product goal briefly, then make the main story the way the two-person team moved from mock screens and local state toward a tested mobile client and a separate API backend.

Use one representative user journey to connect product and process:

1. Create a group and invite someone.
2. Join the group using another account.
3. Propose a shared activity and find candidate times from members’ availability.
4. Vote on candidate slots, review totals, and confirm a time.

Be precise about implementation status during the demo. The Groups flows have been tested against the backend with two accounts. The backend has availability and plan lifecycle endpoints with automated tests, but the app’s proposal, voting, and confirmation screens have not yet been fully connected to those endpoints. Demonstrate the connected Groups flow as live functionality; show plan screens as the designed/current app flow, and label the backend plan functionality as implemented but not yet fully end-to-end integrated. If that distinction makes the demo confusing, keep plan screens in screenshots and use the live demo for Groups.

## Suggested presentation structure (about 11 minutes)

| Slide | Time | Content | Proof or visual |
| --- | ---: | --- | --- |
| 1. Title and team | 0:30 | Konflux, the two team members, and the question: how did a two-person team organize the work? | App icon or one clean product screenshot |
| 2. Problem and product goal | 1:00 | Group scheduling is difficult when members have different availability; private calendar details should remain private. State the target users and value in one sentence. | Calendar/group screenshot; one short scenario |
| 3. Scope and feature journey | 1:00 | Group creation/joining, availability, plan proposals, voting, confirmation. Distinguish live connected features from planned/mock client flows. | Simple journey diagram |
| 4. Method choice | 1:15 | Lightweight Agile with a prioritized backlog/Kanban flow. Why: evolving UI, early feedback, a small team, and technical uncertainty. Explain what you actually did, not textbook Scrum. | Actual backlog/issue list, branch sequence, or milestone plan |
| 5. Team organization | 1:00 | Who took lead on which work, how you coordinated shared decisions, reviewed each other’s changes, and handled overlap. Describe the professor’s input accurately (PO only if they actively prioritized/accepted work). | Small responsibility table; commit/PR authors if useful |
| 6. Planning and tracking | 1:15 | How tasks were selected, split, ordered, and marked done; how the team decided the next feature; how milestones changed. Mention meetings/check-ins only if they happened. | Backlog snapshots, GitHub issues/PRs, branches, milestone docs |
| 7. Concrete iteration example | 1:30 | Tell one real story: mock group flow → API contract/backend → Clerk-authenticated API calls → two-account test. Explain the feedback/problem, the decision, and the result. | Before/after screenshot, API request/result, CI green run, or short demo |
| 8. Difficulty and response | 1:15 | Choose two real obstacles, such as auth/session token testing, physical-device API networking, or backend integration. Explain how the work method helped isolate and resolve them. | Error/fix timeline, issue notes, CI output; avoid showing secrets |
| 9. Demonstration | 1:30 | Briefly create or open a group and show the second account joining/changing visibility. State what is live and what remains mock/client-only. | Real device or short screen recording as backup |
| 10. Lessons and next step | 1:00 | What you learned about prioritization, interfaces/contracts, testing, collaboration, and honest scope management; one or two changes you would make next time. | Three concise takeaways |

Total: approximately 11 minutes. Leave up to one minute of flexibility for transitions or a small demo delay.

## Team-of-two operating model to explain

Describe the actual arrangement rather than forcing a full Scrum chart. A practical account could be:

- **Developer A:** led [the work they actually led: for example mobile UI/navigation or client integration].
- **Developer B:** led [the work they actually led: for example backend/API/database or another real area].
- **Shared decisions:** user flow, data model, API contracts, priorities, and acceptance checks were discussed together.
- **Review/coordination:** changes were coordinated through [actual Git branches, commits, pull requests, calls/messages, or in-person check-ins].
- **Product input:** the professor can be named as PO only if they actually gave product direction or accepted work. Otherwise say both developers represented the user/product perspective and the professor was the academic stakeholder.

Replace the bracketed examples with your real division of work. One person can lead an area without implying the other did no work.

## Evidence to gather before making slides

Use a small number of strong, authentic artifacts. Screenshots should be readable and should not expose credentials or tokens.

- A real task list/backlog or milestone plan, with a few completed and pending items.
- A dated sequence of commits or PRs that demonstrates incremental delivery.
- At least one real planning/check-in/review artifact if one exists. If there were no formal meeting notes, use Git history and the issue/backlog trail rather than inventing minutes.
- Screenshots of the current app and a short recording of the tested two-account Groups flow.
- CI result and backend integration-test result as evidence of verification.
- One actual technical problem and its resolution, supported by notes, commits, or a before/after result.
- A simple “now / next” scope slide: Groups API is connected; proposal/voting/confirmation client integration remains future work.

Do not manufacture sprint burndown charts, velocity, retrospective actions, stakeholder sign-off, or user research. If an artifact was not maintained at the time, say so and explain what you did use to track progress.

## A useful iteration story

Use this pattern for the example on Slide 7:

1. **Need:** What user problem or project requirement prompted the feature?
2. **Plan:** What small task did the team choose, and why was it next?
3. **Work split:** Who led implementation and what did both decide together?
4. **Obstacle/feedback:** What actually failed or changed?
5. **Adjustment:** What did you change in the plan or implementation?
6. **Result:** What can you demonstrate now, and how did you verify it?

Choose one story you both remember well. A specific, truthful story is stronger than claiming a complete Scrum process without evidence.

## Product demo recommendation

Keep the live demo short and reliable. Use two already signed-in test accounts and a group whose state is prepared before presenting. Show only the completed Groups API flow. Have a screen recording or screenshots ready in case Wi-Fi, Clerk, or the backend is unavailable during the presentation. Do not show Clerk tokens, `.env` contents, or secret credentials.

If you want to explain the full Konflux value, use a diagram for proposal → availability → voting → confirmation, then clearly indicate that backend plan lifecycle support exists while full mobile-to-backend integration is still upcoming.

## Suggested closing

Close with three points:

1. A lightweight, visible backlog helped two people keep a multi-part project moving.
2. Incremental delivery exposed integration problems earlier than building every layer in isolation.
3. The next improvement would be to agree on smaller acceptance criteria and record brief reviews/decisions as the project progresses.

Adapt the third point to a real change you would make. The conclusion should reflect your actual experience, not just generic Agile benefits.

## Preparation checklist

- [ ] Confirm the actual contribution split with both teammates.
- [ ] Decide whether the professor truly acted as PO; use the accurate description.
- [ ] Select a few real planning and delivery artifacts.
- [ ] Verify the exact app/backend status immediately before the presentation.
- [ ] Prepare a 60–90 second Groups demo and an offline backup.
- [ ] Rehearse once together and keep the presentation within 10–12 minutes.
- [ ] Make sure both team members speak and can answer questions about the work they handled.

## Project references

- Assignment brief: `gestion-mdversion.md` in the workspace root.
- Group-to-plan product flow: [`group-planning-flow.md`](group-planning-flow.md).
- Frontend/backend integration status: [`groups-api-integration.md`](groups-api-integration.md).
- Backend milestones: `konflux-backend/docs/backend-implementation-plan.md` in the workspace root.
