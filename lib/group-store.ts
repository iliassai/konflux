import { create } from 'zustand';
import { createMockId } from '@/lib/mock-id';
import { CURRENT_USER_ID } from '@/lib/mock-user';

export type AvailabilityVisibility = 'hidden' | 'busy_only' | 'titles' | 'full';

export type Group = {
  id: string;
  name: string;
};

export type GroupMember = {
  id: string;
  initials: string;
  name: string;
};

export type GroupMembership = {
  groupId: string;
  userId: string;
  availabilityVisibility: AvailabilityVisibility;
};

export type GroupInvite = {
  id: string;
  groupId: string;
  code: string;
  createdAt: string;
};

export type GroupCreationResult =
  | { success: true; group: Group; invite: GroupInvite }
  | { success: false; reason: 'invalid_name' };

export type JoinGroupResult =
  | { success: true; group: Group }
  | { success: false; reason: 'invalid_invite' | 'already_member' };

type GroupStore = {
  groups: Group[];
  members: GroupMember[];
  memberships: GroupMembership[];
  invites: GroupInvite[];
  createGroup: (name: string, visibility: AvailabilityVisibility) => GroupCreationResult;
  joinGroup: (inviteInput: string, visibility?: AvailabilityVisibility) => JoinGroupResult;
  setAvailabilityVisibility: (
    groupId: string,
    userId: string,
    visibility: AvailabilityVisibility
  ) => void;
};

const INVITE_CODE_CHARACTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function createInviteCode(existingCodes: string[]) {
  let code = '';

  do {
    code = Array.from({ length: 6 }, () =>
      INVITE_CODE_CHARACTERS[Math.floor(Math.random() * INVITE_CODE_CHARACTERS.length)]
    ).join('');
  } while (existingCodes.includes(code));

  return code;
}

export function getGroupMemberIds(memberships: GroupMembership[], groupId: string) {
  return [...new Set(memberships
    .filter((membership) => membership.groupId === groupId)
    .map((membership) => membership.userId))];
}

export function isGroupMember(memberships: GroupMembership[], groupId: string, userId: string) {
  return memberships.some((membership) => membership.groupId === groupId && membership.userId === userId);
}

export const useGroupStore = create<GroupStore>((set, get) => ({
  groups: [
    { id: 'gaming-crew', name: 'Gaming crew' },
    { id: 'study-group', name: 'Study group' },
    { id: 'family', name: 'Family' },
    { id: 'book-club', name: 'Book club' },
    { id: 'weekend-hikers', name: 'Weekend hikers' },
  ],
  members: [
    { id: 'sam', initials: 'SA', name: 'Sam' },
    { id: 'omar', initials: 'OM', name: 'Omar' },
    { id: 'hana', initials: 'HA', name: 'Hana' },
    { id: CURRENT_USER_ID, initials: 'IE', name: 'Ilyas' },
    { id: 'yasmine', initials: 'YA', name: 'Yasmine' },
    { id: 'lina', initials: 'LI', name: 'Lina' },
    { id: 'mehdi', initials: 'ME', name: 'Mehdi' },
    { id: 'adam', initials: 'AD', name: 'Adam' },
    { id: 'nora', initials: 'NO', name: 'Nora' },
    { id: 'mona', initials: 'MO', name: 'Mona' },
    { id: 'daoud', initials: 'DA', name: 'Daoud' },
    { id: 'nada', initials: 'NA', name: 'Nada' },
    { id: 'ali', initials: 'AL', name: 'Ali' },
    { id: 'sara', initials: 'SA', name: 'Sara' },
    { id: 'reem', initials: 'RE', name: 'Reem' },
    { id: 'karim', initials: 'KA', name: 'Karim' },
    { id: 'salma', initials: 'SA', name: 'Salma' },
    { id: 'nabil', initials: 'NA', name: 'Nabil' },
    { id: 'sara-b', initials: 'SB', name: 'Sara' },
    { id: 'amina', initials: 'AM', name: 'Amina' },
  ],
  memberships: [
    { groupId: 'gaming-crew', userId: 'sam', availabilityVisibility: 'busy_only' },
    { groupId: 'gaming-crew', userId: 'omar', availabilityVisibility: 'busy_only' },
    { groupId: 'gaming-crew', userId: 'hana', availabilityVisibility: 'busy_only' },
    { groupId: 'gaming-crew', userId: CURRENT_USER_ID, availabilityVisibility: 'busy_only' },
    { groupId: 'study-group', userId: 'yasmine', availabilityVisibility: 'busy_only' },
    { groupId: 'study-group', userId: 'lina', availabilityVisibility: 'busy_only' },
    { groupId: 'study-group', userId: 'mehdi', availabilityVisibility: 'busy_only' },
    { groupId: 'study-group', userId: 'adam', availabilityVisibility: 'busy_only' },
    { groupId: 'study-group', userId: 'nora', availabilityVisibility: 'busy_only' },
    { groupId: 'study-group', userId: CURRENT_USER_ID, availabilityVisibility: 'titles' },
    { groupId: 'family', userId: 'mona', availabilityVisibility: 'busy_only' },
    { groupId: 'family', userId: 'daoud', availabilityVisibility: 'busy_only' },
    { groupId: 'family', userId: 'nada', availabilityVisibility: 'busy_only' },
    { groupId: 'family', userId: 'ali', availabilityVisibility: 'busy_only' },
    { groupId: 'family', userId: 'sara', availabilityVisibility: 'busy_only' },
    { groupId: 'family', userId: CURRENT_USER_ID, availabilityVisibility: 'full' },
    { groupId: 'book-club', userId: 'reem', availabilityVisibility: 'busy_only' },
    { groupId: 'book-club', userId: 'karim', availabilityVisibility: 'busy_only' },
    { groupId: 'book-club', userId: 'salma', availabilityVisibility: 'busy_only' },
    { groupId: 'weekend-hikers', userId: 'nabil', availabilityVisibility: 'busy_only' },
    { groupId: 'weekend-hikers', userId: 'sara-b', availabilityVisibility: 'busy_only' },
    { groupId: 'weekend-hikers', userId: 'amina', availabilityVisibility: 'busy_only' },
  ],
  invites: [
    { id: 'invite-game27', groupId: 'gaming-crew', code: 'GAME27', createdAt: '2026-11-24T00:00:00.000Z' },
    { id: 'invite-study8', groupId: 'study-group', code: 'STUDY8', createdAt: '2026-11-24T00:00:00.000Z' },
    { id: 'invite-fam389', groupId: 'family', code: 'FAM389', createdAt: '2026-11-24T00:00:00.000Z' },
    { id: 'invite-read42', groupId: 'book-club', code: 'READ42', createdAt: '2026-11-24T00:00:00.000Z' },
    { id: 'invite-hike24', groupId: 'weekend-hikers', code: 'HIKE24', createdAt: '2026-11-24T00:00:00.000Z' },
  ],
  createGroup: (name, visibility) => {
    const cleanName = name.trim();
    if (!cleanName || cleanName.length > 40) return { success: false, reason: 'invalid_name' };

    const code = createInviteCode(get().invites.map((invite) => invite.code));
    const group: Group = { id: createMockId('group'), name: cleanName };
    const invite: GroupInvite = {
      id: createMockId('invite'),
      groupId: group.id,
      code,
      createdAt: new Date().toISOString(),
    };

    set((state) => ({
      groups: [...state.groups, group],
      memberships: [
        ...state.memberships,
        { groupId: group.id, userId: CURRENT_USER_ID, availabilityVisibility: visibility },
      ],
      invites: [...state.invites, invite],
    }));

    return { success: true, group, invite };
  },
  joinGroup: (inviteInput, visibility = 'busy_only') => {
    const match = inviteInput.trim().match(/(?:\/g\/)?([A-Za-z0-9]{6})\/?$/);
    const code = match?.[1]?.toUpperCase();
    const invite = code ? get().invites.find((item) => item.code === code) : undefined;
    const group = invite ? get().groups.find((item) => item.id === invite.groupId) : undefined;

    if (!invite || !group) return { success: false, reason: 'invalid_invite' };
    if (isGroupMember(get().memberships, group.id, CURRENT_USER_ID)) {
      return { success: false, reason: 'already_member' };
    }

    set((state) => ({
      memberships: [
        ...state.memberships,
        { groupId: group.id, userId: CURRENT_USER_ID, availabilityVisibility: visibility },
      ],
    }));

    return { success: true, group };
  },
  setAvailabilityVisibility: (groupId, userId, availabilityVisibility) =>
    set((state) => ({
      memberships: state.memberships.map((membership) =>
        membership.groupId === groupId && membership.userId === userId
          ? { ...membership, availabilityVisibility }
          : membership
      ),
    })),
}));
