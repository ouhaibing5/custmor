export type PermissionKey =
  | 'customer:edit'
  | 'customer:follow:view'
  | 'order:view'
  | 'customer:delete';

// 默认给全权限，便于当前版本快速验证；后续可按角色动态下发。
const currentUserPermissions = new Set<PermissionKey>([
  'customer:edit',
  'customer:follow:view',
  'order:view',
  'customer:delete',
]);

export function hasPermission(permission?: string): boolean {
  if (!permission) return true;
  return currentUserPermissions.has(permission as PermissionKey);
}

export function setCurrentUserPermissions(list: PermissionKey[]): void {
  currentUserPermissions.clear();
  list.forEach((p) => currentUserPermissions.add(p));
}

export function getCurrentUserPermissions(): PermissionKey[] {
  return Array.from(currentUserPermissions);
}
