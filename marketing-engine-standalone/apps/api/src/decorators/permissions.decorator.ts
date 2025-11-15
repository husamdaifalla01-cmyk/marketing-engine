import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);

// Type alias for permission strings
export type Permission = string;

// Common permission helper
export const RequireAllPermissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);
