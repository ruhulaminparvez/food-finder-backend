import { ResolverFn } from '../types';
import { CrowdService } from '../../services/crowd.service';
import { requireAuth, requireAdmin } from '../../utils/graphql-auth';

export const crowdResolvers = {
  Query: {
    getLiveCrowdData: (async (_, { restaurantId }) => {
      return CrowdService.getLiveCrowdData(restaurantId);
    }) as ResolverFn<{ restaurantId: string }>,
  },

  Mutation: {
    updateCrowdData: (async (_, { input }, context) => {
      requireAuth(context);
      requireAdmin(context);
      const { restaurantId, currentVisitors, crowdLevel } = input;

      // Validate and cast crowdLevel to the correct type
      if (crowdLevel !== 'LOW' && crowdLevel !== 'MEDIUM' && crowdLevel !== 'HIGH') {
        throw new Error('Invalid crowd level. Must be LOW, MEDIUM, or HIGH');
      }

      const validCrowdLevel: 'LOW' | 'MEDIUM' | 'HIGH' = crowdLevel as 'LOW' | 'MEDIUM' | 'HIGH';

      return CrowdService.updateCrowdData(
        restaurantId,
        currentVisitors,
        validCrowdLevel,
        context.user!._id.toString()
      );
    }) as ResolverFn<{ input: { restaurantId: string; currentVisitors: number; crowdLevel: string } }>,
  },
};
