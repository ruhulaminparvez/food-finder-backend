import { ResolverFn } from '../types';
import { RestaurantService } from '../../services/restaurant.service';
import { requireAuth, requireAdmin } from '../../utils/graphql-auth';

export const restaurantResolvers = {
  Query: {
    getRestaurants: (async (_, { filter, limit = 20, offset = 0 }) => {
      return RestaurantService.getRestaurants(filter || {}, limit, offset);
    }) as ResolverFn<{ filter?: any; limit?: number; offset?: number }>,

    getRestaurantById: (async (_, { id }) => {
      return RestaurantService.getRestaurantById(id);
    }) as ResolverFn<{ id: string }>,

    searchRestaurants: (async (_, { keyword, limit = 20, offset = 0 }) => {
      return RestaurantService.searchRestaurants(keyword, limit, offset);
    }) as ResolverFn<{ keyword: string; limit?: number; offset?: number }>,

    getNearbyRestaurants: (async (_, { location, radius, limit = 20 }) => {
      return RestaurantService.getNearbyRestaurants(location, radius, limit);
    }) as ResolverFn<{ location: { lat: number; lng: number }; radius: number; limit?: number }>,
  },

  Mutation: {
    createRestaurant: (async (_, { input }, context) => {
      requireAuth(context);
      requireAdmin(context);
      return RestaurantService.createRestaurant(input, context.user!._id.toString());
    }) as ResolverFn<{ input: any }>,

    updateRestaurant: (async (_, { id, input }, context) => {
      requireAuth(context);
      requireAdmin(context);
      return RestaurantService.updateRestaurant(id, input, context.user!._id.toString());
    }) as ResolverFn<{ id: string; input: any }>,

    deleteRestaurant: (async (_, { id }, context) => {
      requireAuth(context);
      requireAdmin(context);
      await RestaurantService.deleteRestaurant(id, context.user!._id.toString());
      return true;
    }) as ResolverFn<{ id: string }>,
  },
};
