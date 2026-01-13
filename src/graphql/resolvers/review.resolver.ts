import { ResolverFn } from '../types';
import { ReviewService } from '../../services/review.service';
import { requireAuth } from '../../utils/graphql-auth';

export const reviewResolvers = {
  Query: {
    getReviewsByRestaurant: (async (_, { restaurantId, limit = 20, offset = 0 }) => {
      return ReviewService.getReviewsByRestaurant(restaurantId, limit, offset);
    }) as ResolverFn<{ restaurantId: string; limit?: number; offset?: number }>,
  },

  Mutation: {
    addReview: (async (_, { input }, context) => {
      requireAuth(context);
      const { restaurantId, rating, comment } = input;
      return ReviewService.createReview(
        context.user!._id.toString(),
        restaurantId,
        rating,
        comment
      );
    }) as ResolverFn<{ input: { restaurantId: string; rating: number; comment?: string } }>,
  },
};
