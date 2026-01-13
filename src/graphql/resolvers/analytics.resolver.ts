import { ResolverFn } from '../types';
import { AnalyticsService } from '../../services/analytics.service';
import { requireAuth, requireAdmin } from '../../utils/graphql-auth';

export const analyticsResolvers = {
  Query: {
    getAnalytics: (async (_, __, context) => {
      requireAuth(context);
      requireAdmin(context);
      return AnalyticsService.getAnalytics();
    }) as ResolverFn,
  },
};
