let pendingInvite: { groupId: string; code: string } | null = null;

export function setPendingGroupInvite(groupId: string, code: string) {
  pendingInvite = { groupId, code };
}

export function consumePendingGroupInvite(groupId: string) {
  if (pendingInvite?.groupId !== groupId) return null;
  const code = pendingInvite.code;
  pendingInvite = null;
  return code;
}
