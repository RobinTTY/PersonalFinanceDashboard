import { dateTypePolicy } from '../type-policies/Date.js';
import { dateTimeTypePolicy } from '../type-policies/DateTime.js';

export const scalarTypePolicies = {
  AuthenticationRequest: {
    fields: { accessExpiresAt: dateTimeTypePolicy, createdAt: dateTimeTypePolicy },
  },
  DataSynchronization: { fields: { completedAt: dateTimeTypePolicy } },
  NetWorthPoint: { fields: { date: dateTypePolicy } },
  SyncStatus: { fields: { lastSuccessfulSync: dateTimeTypePolicy, nextRetry: dateTimeTypePolicy } },
  Transaction: {
    fields: {
      bookingDate: dateTimeTypePolicy,
      date: dateTimeTypePolicy,
      valueDate: dateTimeTypePolicy,
    },
  },
};
