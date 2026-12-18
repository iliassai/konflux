# Clerk sign-in and backend token test

This is a minimal development sign-in path for testing the Konflux API. Clerk's hosted Account Portal provides sign-in/sign-up while the app keeps its existing UI. The session token is copied only after tapping the explicit button on the You tab.

## Clerk Dashboard setup

1. Open the Clerk development application.
2. Under **Native applications**, enable **Native API** and add Android package `com.konfluxexpo.konflux` (add the iOS bundle ID too if testing iOS).
3. Under **API keys**, copy the **Publishable key** into the Expo project's `.env` as `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`.
4. Copy the **Frontend API URL** into the backend `.env` as `CLERK_ISSUER`; set `CLERK_JWKS_URL` to that URL plus `/.well-known/jwks.json`.
5. Leave `CLERK_AUDIENCE` empty for default session tokens. Do not put the Clerk secret key in Expo.

## Start and sign in

From the Expo project, copy `.env.example` to `.env`, insert the publishable key, then restart Expo with `bun run dev`. Open the **You** tab and tap **Sign in** or **Sign up**. Clerk opens its hosted Account Portal. Complete the flow and return to the app. Tap **Copy session token** to copy the short-lived bearer token. Do not paste it into chat, commit it, or save it in a file.

From the backend project, start PostgreSQL and API with `docker compose up -d --build`. To call the API from the same development computer, paste the token into a shell prompt without echoing it:

```bash
read -rsp 'Clerk session token: ' CLERK_TOKEN; echo
curl -i http://localhost:8080/api/v1/me \
  -H "Authorization: Bearer $CLERK_TOKEN"
unset CLERK_TOKEN
```

`/api/v1/me` should return the backend profile with a Konflux UUID. The first successful call creates the `users` row for the verified Clerk `sub`.

## Create and join a group

Create a group as the first test user:

```bash
read -rsp 'Clerk session token: ' CLERK_TOKEN; echo
curl -sS -X POST http://localhost:8080/api/v1/groups \
  -H "Authorization: Bearer $CLERK_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"name":"API test group","availabilityVisibility":"busy_only"}'
unset CLERK_TOKEN
```

The response contains `group` and a one-time `invite.inviteCode`. Keep the invite code private and pass it to your second development user. Sign in as that second Clerk user, get a fresh token, and call `/api/v1/group-memberships` with the invite code and a visibility value. Then call `GET /api/v1/groups` as each account to verify membership.

If auth returns 401, compare the token's `iss` with `CLERK_ISSUER`, check the JWKS URL, and make sure the token has not expired. If the hosted browser does not return to Expo Go, verify Native API is enabled and the native application entry matches the Expo package name.
