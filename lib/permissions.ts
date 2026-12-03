import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, AdminPayload, UserRole } from './auth';
import { unauthorizedResponse, forbiddenResponse } from './cors';

/**
 * Central role -> permission mapping for the admin API.
 *
 * Keep this in sync with admin-portal/src/app/core/permissions.ts, which drives
 * the Angular nav, route guards and the RBAC Matrix modal.
 */
export const MODULES = [
  'HOMEPAGE',
  'COLLABORATORS',
  'WORK_WITH_US',
  'CONTENT_MODULES',
  'USER_MANAGEMENT',
  'COMMUNICATIONS',
  'DONATIONS',
  'QUERIES',
] as const;

export type PermissionModule = (typeof MODULES)[number];
export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'manage' | 'export';

type ModulePermissions = Partial<Record<PermissionAction | 'manage_super_admin', boolean>>;

const FULL: ModulePermissions = { view: true, create: true, edit: true, delete: true };
const VIEW_ONLY: ModulePermissions = { view: true, create: false, edit: false, delete: false };
const NONE: ModulePermissions = { view: false, create: false, edit: false, delete: false };
const FULL_RECORDS: ModulePermissions = { view: true, edit: true, delete: true, manage: true, export: true };
const NO_RECORDS: ModulePermissions = { view: false, edit: false, delete: false, manage: false, export: false };

export const ROLE_PERMISSIONS: Record<UserRole, Record<PermissionModule, ModulePermissions>> = {
  SUPER_ADMIN: {
    HOMEPAGE: FULL,
    COLLABORATORS: FULL,
    WORK_WITH_US: FULL,
    CONTENT_MODULES: FULL,
    USER_MANAGEMENT: { ...FULL, manage_super_admin: true },
    COMMUNICATIONS: { view: true, manage: true },
    DONATIONS: FULL_RECORDS,
    QUERIES: FULL_RECORDS,
  },
  ADMIN: {
    HOMEPAGE: FULL,
    COLLABORATORS: FULL,
    WORK_WITH_US: FULL,
    CONTENT_MODULES: FULL,
    USER_MANAGEMENT: { ...FULL, manage_super_admin: false },
    COMMUNICATIONS: { view: true, manage: true },
    DONATIONS: NO_RECORDS,
    QUERIES: NO_RECORDS,
  },
  CONTENT_MANAGER: {
    HOMEPAGE: FULL,
    COLLABORATORS: FULL,
    WORK_WITH_US: FULL,
    CONTENT_MODULES: FULL,
    USER_MANAGEMENT: { ...NONE, manage_super_admin: false },
    COMMUNICATIONS: { view: false, manage: false },
    DONATIONS: NO_RECORDS,
    QUERIES: NO_RECORDS,
  },
  READ_ONLY: {
    HOMEPAGE: VIEW_ONLY,
    COLLABORATORS: VIEW_ONLY,
    WORK_WITH_US: VIEW_ONLY,
    CONTENT_MODULES: VIEW_ONLY,
    USER_MANAGEMENT: { ...NONE, manage_super_admin: false },
    COMMUNICATIONS: { view: false, manage: false },
    DONATIONS: NO_RECORDS,
    QUERIES: NO_RECORDS,
  },
};

export function hasPermission(
  role: string | null | undefined,
  module: PermissionModule,
  action: PermissionAction = 'view'
): boolean {
  if (!role) return false;
  const rolePerms = ROLE_PERMISSIONS[role as UserRole];
  if (!rolePerms) return false; // unknown roles get nothing
  return rolePerms[module]?.[action] === true;
}

/**
 * Server-side guard for route handlers.
 * Returns the authenticated user, or a 401/403 response to return as is.
 *
 *   const guard = requirePermission(req, 'DONATIONS');
 *   if (guard instanceof NextResponse) return guard;
 */
export function requirePermission(
  req: NextRequest,
  module: PermissionModule,
  action: PermissionAction = 'view'
): AdminPayload | NextResponse {
  const auth = getAuthUser(req);
  if (!auth) {
    return unauthorizedResponse();
  }
  if (!hasPermission(auth.role, module, action)) {
    return forbiddenResponse(
      `Forbidden: your role does not have ${action} access to ${module.replace(/_/g, ' ').toLowerCase()}`
    );
  }
  return auth;
}

/** Shape used by GET /api/users/roles (snake_case module keys, kept for backwards compatibility). */
export function rolePermissionsForApi(role: UserRole) {
  const perms = ROLE_PERMISSIONS[role];
  const out: Record<string, ModulePermissions> = {};
  for (const m of MODULES) {
    out[m.toLowerCase()] = perms[m];
  }
  return out;
}
