/**
 * Central RBAC config for the admin portal.
 *
 * Drives the sidebar (*hasPermission), route guards (permissionGuard) and the
 * RBAC Matrix modal. The API enforces the same mapping in lib/permissions.ts
 * (Next.js backend) — keep both in sync; the server is the source of truth.
 */

export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'CONTENT_MANAGER' | 'READ_ONLY';

export type PermissionModule =
  | 'HOMEPAGE'
  | 'COLLABORATORS'
  | 'WORK_WITH_US'
  | 'CONTENT_MODULES'
  | 'USER_MANAGEMENT'
  | 'COMMUNICATIONS'
  | 'DONATIONS'
  | 'QUERIES';

export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'manage' | 'export';

export type AccessTone = 'full' | 'view' | 'none';

export interface ModuleAccess {
  actions: PermissionAction[];
  /** Text shown in the RBAC Matrix modal */
  label: string;
  tone: AccessTone;
}

export const ROLES: { key: Role; name: string }[] = [
  { key: 'SUPER_ADMIN', name: 'Super Admin' },
  { key: 'ADMIN', name: 'Admin' },
  { key: 'CONTENT_MANAGER', name: 'Content Manager' },
  { key: 'READ_ONLY', name: 'Read Only' },
];

/** Column order of the RBAC Matrix modal */
export const PERMISSION_MODULES: { key: PermissionModule; name: string }[] = [
  { key: 'HOMEPAGE', name: 'Homepage' },
  { key: 'COLLABORATORS', name: 'Collaborators' },
  { key: 'WORK_WITH_US', name: 'Work With Us' },
  { key: 'CONTENT_MODULES', name: 'Content Modules' },
  { key: 'USER_MANAGEMENT', name: 'User Management' },
  { key: 'COMMUNICATIONS', name: 'Communications' },
  { key: 'DONATIONS', name: 'Donations' },
  { key: 'QUERIES', name: 'Queries' },
];

const CRUD: PermissionAction[] = ['view', 'create', 'edit', 'delete'];
const RECORDS: PermissionAction[] = ['view', 'edit', 'delete', 'manage', 'export'];

const FULL: ModuleAccess = { actions: CRUD, label: 'Full Access', tone: 'full' };
const VIEW_ONLY: ModuleAccess = { actions: ['view'], label: 'View Only', tone: 'view' };
const NO_ACCESS: ModuleAccess = { actions: [], label: 'No Access', tone: 'none' };
const FULL_RECORDS: ModuleAccess = { actions: RECORDS, label: 'Full Access', tone: 'full' };

export const ROLE_PERMISSIONS: Record<Role, Record<PermissionModule, ModuleAccess>> = {
  SUPER_ADMIN: {
    HOMEPAGE: FULL,
    COLLABORATORS: FULL,
    WORK_WITH_US: FULL,
    CONTENT_MODULES: FULL,
    USER_MANAGEMENT: { actions: CRUD, label: 'All Users + Super Admin', tone: 'full' },
    COMMUNICATIONS: { actions: ['view', 'manage'], label: 'View & Manage', tone: 'full' },
    DONATIONS: FULL_RECORDS,
    QUERIES: FULL_RECORDS,
  },
  ADMIN: {
    HOMEPAGE: FULL,
    COLLABORATORS: FULL,
    WORK_WITH_US: FULL,
    CONTENT_MODULES: FULL,
    USER_MANAGEMENT: { actions: CRUD, label: 'Standard Users Only', tone: 'full' },
    COMMUNICATIONS: { actions: ['view', 'manage'], label: 'View & Manage', tone: 'full' },
    DONATIONS: NO_ACCESS,
    QUERIES: NO_ACCESS,
  },
  CONTENT_MANAGER: {
    HOMEPAGE: FULL,
    COLLABORATORS: FULL,
    WORK_WITH_US: FULL,
    CONTENT_MODULES: FULL,
    USER_MANAGEMENT: NO_ACCESS,
    COMMUNICATIONS: NO_ACCESS,
    DONATIONS: NO_ACCESS,
    QUERIES: NO_ACCESS,
  },
  READ_ONLY: {
    HOMEPAGE: VIEW_ONLY,
    COLLABORATORS: VIEW_ONLY,
    WORK_WITH_US: VIEW_ONLY,
    CONTENT_MODULES: VIEW_ONLY,
    USER_MANAGEMENT: NO_ACCESS,
    COMMUNICATIONS: NO_ACCESS,
    DONATIONS: NO_ACCESS,
    QUERIES: NO_ACCESS,
  },
};

export function roleHasPermission(
  role: string | null | undefined,
  module: PermissionModule,
  action: PermissionAction = 'view'
): boolean {
  if (!role) return false;
  const perms = ROLE_PERMISSIONS[role as Role];
  return !!perms && perms[module].actions.includes(action);
}
