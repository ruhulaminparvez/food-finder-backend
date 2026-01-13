import { ResolverFn } from '../types';
import { MenuService } from '../../services/menu.service';
import { requireAuth, requireAdmin } from '../../utils/graphql-auth';

export const menuResolvers = {
  Query: {
    getMenuByRestaurant: (async (_, { restaurantId }) => {
      return MenuService.getMenuByRestaurant(restaurantId);
    }) as ResolverFn<{ restaurantId: string }>,
  },

  Mutation: {
    addMenuItem: (async (_, { input }, context) => {
      requireAuth(context);
      requireAdmin(context);
      return MenuService.createMenuItem(input, context.user!._id.toString());
    }) as ResolverFn<{ input: any }>,

    updateMenuItem: (async (_, { id, input }, context) => {
      requireAuth(context);
      requireAdmin(context);
      return MenuService.updateMenuItem(id, input, context.user!._id.toString());
    }) as ResolverFn<{ id: string; input: any }>,

    deleteMenuItem: (async (_, { id }, context) => {
      requireAuth(context);
      requireAdmin(context);
      await MenuService.deleteMenuItem(id, context.user!._id.toString());
      return true;
    }) as ResolverFn<{ id: string }>,
  },
};
