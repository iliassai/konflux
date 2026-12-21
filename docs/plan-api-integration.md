# Plan API Integration

The Plans tab now uses the authenticated Konflux API for candidate search, proposal creation, voting, vote results, and creator confirmation. Group IDs and names come from the Groups API; plan IDs and slot IDs are backend UUIDs. The mobile flow no longer reads or writes the mock `plan-store`.

## Flow

1. **Propose:** choose an API-backed group, title, duration, and date range.
2. **Find times:** the app requests candidate intervals from `POST /groups/{groupId}/plan-candidates`. The server checks saved weekly busy blocks, blocking personal events, confirmed group plans, and group privacy settings. It returns aggregate counts only.
3. **Offer choices:** selected candidate intervals are sent to `POST /groups/{groupId}/plans`. The server revalidates them and records the creator's response.
4. **Vote:** a plan participant submits or replaces their choices through `PUT /plans/{planId}/responses/me`. Sending an empty slot list records that none of the choices work.
5. **Review and confirm:** the plan details screen shows aggregate totals. Only the creator can confirm a slot with at least one vote. The backend marks the plan confirmed; calendar reads can then include that confirmed slot.

The Calendar tab's vote prompt reads pending plans from the API. Its event list reads the M4 calendar-items API, so confirmed plan slots appear there without a duplicated event row. Events created in the calendar composer are persisted through the M4 event API. To-dos still use local state, and weekly recurring availability is not yet synchronized from the app.

## Manual test with two accounts

1. Start PostgreSQL and the API with `docker compose up -d --build` in the backend repo.
2. In the mobile repo, set `EXPO_PUBLIC_API_URL` to the backend URL reachable from the phone, such as `http://<PC-LAN-IP>:8080/api/v1`, and restart Expo.
3. Sign in as account A and create a group. Sign in as account B and join it using the invite link.
4. As account A, open **Plans → New plan**, select the group, choose a title/duration/date range, select one or more server-returned candidate slots, and send the proposal.
5. As account B, open the Calendar vote prompt or the plan details and submit a vote. Also try submitting an empty selection to record that no offered slot works.
6. As account A, open the plan details and confirm a slot with at least one vote. Confirm that account B cannot see the creator-only confirmation action.
7. Reopen the plan from each account and check response counts, vote totals, and confirmed state.

Candidate availability is only as accurate as data already stored by the backend. New personal events created through the app are stored by the backend, but the mobile app does not yet sync weekly recurring availability or its old local mock events. Newly created accounts with no backend schedule data may therefore appear mostly free. The to-do UI also remains local until its client integration slice.
