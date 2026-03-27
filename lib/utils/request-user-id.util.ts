import { BadRequestException } from '@nestjs/common';

/** Resolve Mongo user id from AuthGuard user (Mongoose may expose `_id`, `id`, or ObjectId). */
export function getMongoUserIdFromRequestUser(user: {
  _id?: unknown;
  id?: unknown;
}): string {
  const raw = user?._id ?? user?.id;
  if (raw == null || raw === '') {
    throw new BadRequestException('Authenticated user has no _id or id');
  }
  if (typeof raw === 'object' && raw !== null && typeof (raw as { toString?: () => string }).toString === 'function') {
    return String((raw as { toString: () => string }).toString()).trim();
  }
  return String(raw).trim();
}
