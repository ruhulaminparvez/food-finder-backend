import { ResolverFn } from '../types';
import { CartService } from '../../services/cart.service';
import { requireAuth } from '../../utils/graphql-auth';

export const cartResolvers = {
  Query: {
    getCart: (async (_, { restaurantId }, context) => {
      requireAuth(context);
      return CartService.getCart(context.user!._id.toString(), restaurantId);
    }) as ResolverFn<{ restaurantId: string }>,

    getUserCarts: (async (_, __, context) => {
      requireAuth(context);
      return CartService.getUserCarts(context.user!._id.toString());
    }) as ResolverFn,
  },

  Mutation: {
    addToCart: (async (_, { restaurantId, menuItemId, quantity = 1 }, context) => {
      requireAuth(context);
      return CartService.addItemToCart(
        context.user!._id.toString(),
        restaurantId,
        menuItemId,
        quantity
      );
    }) as ResolverFn<{ restaurantId: string; menuItemId: string; quantity?: number }>,

    updateCartItem: (async (_, { restaurantId, menuItemId, quantity }, context) => {
      requireAuth(context);
      return CartService.updateCartItem(
        context.user!._id.toString(),
        restaurantId,
        menuItemId,
        quantity
      );
    }) as ResolverFn<{ restaurantId: string; menuItemId: string; quantity: number }>,

    removeFromCart: (async (_, { restaurantId, menuItemId }, context) => {
      requireAuth(context);
      return CartService.removeItemFromCart(
        context.user!._id.toString(),
        restaurantId,
        menuItemId
      );
    }) as ResolverFn<{ restaurantId: string; menuItemId: string }>,

    clearCart: (async (_, { restaurantId }, context) => {
      requireAuth(context);
      await CartService.clearCart(context.user!._id.toString(), restaurantId);
      return true;
    }) as ResolverFn<{ restaurantId: string }>,
  },

  Cart: {
    id: (parent: any) => {
      return parent._id ? parent._id.toString() : parent.id;
    },
    userId: (parent: any) => {
      if (parent.userId && typeof parent.userId === 'object' && parent.userId._id) {
        return parent.userId._id.toString();
      }
      if (parent.userId) {
        return typeof parent.userId === 'string'
          ? parent.userId
          : parent.userId.toString();
      }
      return null;
    },
    restaurantId: (parent: any) => {
      if (parent.restaurantId && typeof parent.restaurantId === 'object' && parent.restaurantId._id) {
        return parent.restaurantId._id.toString();
      }
      if (parent.restaurantId) {
        return typeof parent.restaurantId === 'string'
          ? parent.restaurantId
          : parent.restaurantId.toString();
      }
      return null;
    },
    restaurant: async (parent: any) => {
      if (parent.restaurantId && typeof parent.restaurantId === 'object' && parent.restaurantId._id) {
        return parent.restaurantId;
      }
      if (parent.populate) {
        await parent.populate('restaurantId');
        return parent.restaurantId;
      }
      return null;
    },
    user: async (parent: any) => {
      if (parent.userId && typeof parent.userId === 'object' && parent.userId._id) {
        return parent.userId;
      }
      if (parent.populate) {
        await parent.populate('userId');
        return parent.userId;
      }
      return null;
    },
  },
};

export const cartTypeResolvers = {
  CartItem: {
    menuItemId: (parent: any) => {
      if (parent.menuItemId && typeof parent.menuItemId === 'object' && parent.menuItemId._id) {
        return parent.menuItemId._id.toString();
      }
      if (parent.menuItemId) {
        return typeof parent.menuItemId === 'string'
          ? parent.menuItemId
          : parent.menuItemId.toString();
      }
      return null;
    },
    menuItem: async (parent: any) => {
      if (parent.menuItemId && typeof parent.menuItemId === 'object' && parent.menuItemId._id) {
        return parent.menuItemId;
      }
      if (parent.populate) {
        await parent.populate('menuItemId');
        return parent.menuItemId;
      }
      return null;
    },
  },
};
