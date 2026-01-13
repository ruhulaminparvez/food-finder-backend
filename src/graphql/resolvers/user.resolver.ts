import { ResolverFn } from '../types';
import { User } from '../../models/User';
import { requireAuth } from '../../utils/graphql-auth';

export const userResolvers = {
  Query: {
    me: (async (_, __, context) => {
      requireAuth(context);
      return context.user;
    }) as ResolverFn,

    getUserFavorites: (async (_, __, context) => {
      requireAuth(context);
      const user = await User.findById(context.user!._id).populate('favoriteRestaurants');
      return user?.favoriteRestaurants || [];
    }) as ResolverFn,

    getUserRecommendations: (async (_, { limit = 10 }, context) => {
      requireAuth(context);
      // Fetch full user document with preferences and location
      const user = await User.findById(context.user!._id);
      if (!user) {
        throw new Error('User not found');
      }
      const { RecommendationService } = await import('../../services/recommendation.service');
      return RecommendationService.getRecommendations(user, limit);
    }) as ResolverFn<{ limit?: number }>,
  },

  Mutation: {
    updatePreferences: (async (_, { input }, context) => {
      requireAuth(context);
      const user = await User.findByIdAndUpdate(
        context.user!._id,
        {
          $set: {
            'preferences.cuisine': input.cuisine || context.user!.preferences.cuisine,
            'preferences.priceRange': input.priceRange || context.user!.preferences.priceRange,
            'preferences.maxDistance': input.maxDistance ?? context.user!.preferences.maxDistance,
          },
        },
        { new: true, runValidators: true }
      );
      return user!;
    }) as ResolverFn<{ input: { cuisine?: string[]; priceRange?: { min: number; max: number }; maxDistance?: number } }>,

    updateLocation: (async (_, { location }, context) => {
      requireAuth(context);
      const user = await User.findByIdAndUpdate(
        context.user!._id,
        {
          $set: {
            'location.lat': location.lat,
            'location.lng': location.lng,
          },
        },
        { new: true }
      );
      return user!;
    }) as ResolverFn<{ location: { lat: number; lng: number } }>,

    addFavoriteRestaurant: (async (_, { restaurantId }, context) => {
      requireAuth(context);
      const user = await User.findByIdAndUpdate(
        context.user!._id,
        {
          $addToSet: { favoriteRestaurants: restaurantId },
        },
        { new: true }
      );
      await user!.populate('favoriteRestaurants');
      return user!;
    }) as ResolverFn<{ restaurantId: string }>,

    removeFavoriteRestaurant: (async (_, { restaurantId }, context) => {
      requireAuth(context);
      const user = await User.findByIdAndUpdate(
        context.user!._id,
        {
          $pull: { favoriteRestaurants: restaurantId },
        },
        { new: true }
      );
      await user!.populate('favoriteRestaurants');
      return user!;
    }) as ResolverFn<{ restaurantId: string }>,
  },
};
