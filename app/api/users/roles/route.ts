import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { rolePermissionsForApi } from '@/lib/permissions';
import { jsonResponse, unauthorizedResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(req: NextRequest) {
  const auth = getAuthUser(req);
  if (!auth) {
    return unauthorizedResponse();
  }

  // Permissions come from the central mapping in lib/permissions.ts
  const roles = [
    {
      key: 'SUPER_ADMIN',
      name: 'Super Admin',
      description: 'Unrestricted full access across all modules, system configurations, and user administrative operations.',
      permissions: rolePermissionsForApi('SUPER_ADMIN'),
    },
    {
      key: 'ADMIN',
      name: 'Admin',
      description: 'Full management of all content, communications, and standard users. Cannot delete or alter Super Admin accounts.',
      permissions: rolePermissionsForApi('ADMIN'),
    },
    {
      key: 'CONTENT_MANAGER',
      name: 'Content Manager',
      description: 'Can view, create, edit, and delete public website content across all content modules. Cannot access user management or donor communications.',
      permissions: rolePermissionsForApi('CONTENT_MANAGER'),
    },
    {
      key: 'READ_ONLY',
      name: 'Read Only',
      description: 'Read-only access across portal content modules. Cannot modify, create, publish, or delete any content or users.',
      permissions: rolePermissionsForApi('READ_ONLY'),
    },
  ];

  return jsonResponse({
    success: true,
    roles,
  });
}
