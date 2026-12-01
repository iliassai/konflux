# Group Planning Flow

This guide explains how group creation, availability, proposals, voting, and confirmation fit together in Konflux.

## 1. Create or join a group

A group is the shared space where members plan things together.

- Someone creates a group and gets an invite link.
- Other people join using that link.
- The group has a member list and each member has calendar availability.
- Groups and members are currently mock data in Zustand. There are no real accounts or server yet.

## 2. Propose a plan

A member opens **Plans → New plan** and enters:

- What they want to do, such as “Valorant night”
- Which group the plan is for
- How long it will take
- The date range to search

## 3. Find possible times

The app looks for time windows that fit the duration and checks each group member’s busy times.

For example, if the plan needs two hours, a proposed 18:00–20:00 slot is available to a member only if it doesn’t overlap with that member’s busy time or a confirmed group plan.

The results show a count such as **4/5 free**, without revealing private calendar details. The proposer chooses which times to offer. Those choices become the options members can vote on.

This currently uses mock schedules and events. It does not check real calendars or everyone’s to-do list.

## 4. Members vote

The plan appears as a voting prompt. Each member selects every offered time that works for them and submits their vote.

A vote is stored as the member’s chosen slot IDs. The app can then show progress, such as **2/5 voted**, and count how many members picked each slot.

## 5. Review the results and confirm

The next piece to build is a plan details screen that shows each offered time and its vote total, for example:

- Friday, 19:00 — 4 votes
- Saturday, 20:00 — 3 votes

The plan’s creator chooses one of those times and confirms it. The app then changes the plan from **Voting** to **Confirmed** and adds a calendar event for the group.

If there’s a tie or no slot works for everyone, the creator could choose a preferred slot or start another proposal with different times.

## Example scenario

Sam creates **Gaming crew**. You join through Sam’s invite link. Sam proposes **Valorant night** for two hours, and the app suggests several times based on the mock availability of the group. Sam offers two choices. You and the other members vote. Sam reviews the totals, confirms one time, and the confirmed plan appears as an event on the calendar.

The review-and-confirm screen connects voting to a scheduled calendar event.
