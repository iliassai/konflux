# Groups API integration (development)

The Groups tab reads and writes group data through the Spring Boot API. Plan proposal, candidate search, voting, results, and confirmation also use the API. Calendar events and confirmed plan items read from the API, and new calendar events are written there. To-dos and weekly recurring busy blocks are also synchronized through the API. Each request asks Clerk for a current session token and sends it as a bearer token. TanStack Query owns the remote cache and invalidates or replaces cached data after mutations.

## Configure the mobile API address

Set `EXPO_PUBLIC_API_URL` in the ignored app `.env` file:

```dotenv
EXPO_PUBLIC_API_URL=http://10.0.2.2:8080/api/v1
```

`10.0.2.2` is for the Android emulator. For a physical phone, use the development computer's LAN address instead, for example `http://192.168.1.20:8080/api/v1`. The phone and computer need to be on the same network, and the computer firewall must allow port `8080`. Restart Expo after changing the app `.env`.

## Connected group actions

- Group list and summaries: `GET /groups`
- Create a group and receive its first one-time invite: `POST /groups`
- Read group members: `GET /groups/{groupId}`
- Generate another invite when requested: `POST /groups/{groupId}/invites`
- Join by raw invite code or `/g/{code}` link: `POST /group-memberships`
- Change the signed-in member's visibility: `PATCH /groups/{groupId}/members/me`

Invite codes are bearer secrets. The app holds a newly created code only for the create-to-details navigation and does not persist it in Zustand or route parameters. For existing groups, a fresh code is generated only after the user taps **Create invite link**.

## Verify in the app

1. Start the backend with `docker compose up -d --build` in `konflux-backend`.
2. Start Expo and sign in to Clerk on the device.
3. Open Groups and check the API-backed group list.
4. Create a group, copy its invite link, and confirm details and visibility load.
5. Sign in as a second Clerk user, paste the invite, and join.
6. Check the group as both users and change each user's visibility.

The development computer must expose the backend port to the device; `localhost` on a phone points back to the phone itself.

For the proposal and voting flow, follow [`plan-api-integration.md`](plan-api-integration.md). Candidate availability reflects weekly busy blocks and blocking events stored in the backend. Manage recurring busy intervals from **You → Weekly availability**; the calendar composer writes personal events to the same backend. To-dos use the backend visibility values `hidden`, `titleOnly`, and `public`.
