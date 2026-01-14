import { ResolverFn } from '../types';
import { OrderService } from '../../services/order.service';
import { requireAuth, requireAdmin } from '../../utils/graphql-auth';
import { OrderStatus } from '../../models/Order';

export const orderResolvers = {
  Query: {
    getOrderById: (async (_, { orderId }, context) => {
      requireAuth(context);
      return OrderService.getOrderById(orderId, context.user!._id.toString());
    }) as ResolverFn<{ orderId: string }>,

    getUserOrders: (async (_, { limit = 20, offset = 0 }, context) => {
      requireAuth(context);
      return OrderService.getUserOrders(context.user!._id.toString(), limit, offset);
    }) as ResolverFn<{ limit?: number; offset?: number }>,

    getRestaurantOrders: (async (_, { restaurantId, status, limit = 20, offset = 0 }, context) => {
      requireAuth(context);
      // Only restaurant owners or admins can view restaurant orders
      const { Restaurant } = await import('../../models/Restaurant');
      const mongoose = await import('mongoose');
      const restaurant = await Restaurant.findById(restaurantId);
      
      if (!restaurant) {
        throw new Error('Restaurant not found');
      }

      const isOwner = restaurant.ownerId.toString() === context.user!._id.toString();
      const isAdmin = context.user!.role === 'ADMIN';

      if (!isOwner && !isAdmin) {
        throw new Error('Unauthorized: Only restaurant owners or admins can view restaurant orders');
      }

      return OrderService.getRestaurantOrders(
        restaurantId,
        status as OrderStatus | undefined,
        limit,
        offset
      );
    }) as ResolverFn<{ restaurantId: string; status?: OrderStatus; limit?: number; offset?: number }>,
  },

  Mutation: {
    createOrder: (async (_, { input }, context) => {
      requireAuth(context);
      return OrderService.createOrderFromCart(context.user!._id.toString(), input);
    }) as ResolverFn<{ input: any }>,

    updateOrderStatus: (async (_, { orderId, status }, context) => {
      requireAuth(context);
      
      // Get order to check permissions
      const order = await OrderService.getOrderById(orderId, context.user!._id.toString());
      if (!order) {
        // Check if user is restaurant owner or admin
        const { Restaurant } = await import('../../models/Restaurant');
        const mongoose = await import('mongoose');
        const orderDoc = await import('../../models/Order').then(m => m.Order.findById(orderId));
        
        if (!orderDoc) {
          throw new Error('Order not found');
        }

        const restaurant = await Restaurant.findById(orderDoc.restaurantId);
        if (!restaurant) {
          throw new Error('Restaurant not found');
        }

        const isOwner = restaurant.ownerId.toString() === context.user!._id.toString();
        const isAdmin = context.user!.role === 'ADMIN';

        if (!isOwner && !isAdmin) {
          throw new Error('Unauthorized: Only restaurant owners, admins, or order owners can update order status');
        }

        return OrderService.updateOrderStatus(orderId, status as OrderStatus);
      }

      // User can only cancel their own order
      if (status === OrderStatus.CANCELLED) {
        return OrderService.cancelOrder(orderId, context.user!._id.toString());
      }

      // For other status updates, user needs to be restaurant owner or admin
      const { Restaurant } = await import('../../models/Restaurant');
      const restaurant = await Restaurant.findById(order.restaurantId);
      if (!restaurant) {
        throw new Error('Restaurant not found');
      }

      const isOwner = restaurant.ownerId.toString() === context.user!._id.toString();
      const isAdmin = context.user!.role === 'ADMIN';

      if (!isOwner && !isAdmin) {
        throw new Error('Unauthorized: Only restaurant owners or admins can update order status');
      }

      return OrderService.updateOrderStatus(orderId, status as OrderStatus);
    }) as ResolverFn<{ orderId: string; status: OrderStatus }>,

    cancelOrder: (async (_, { orderId }, context) => {
      requireAuth(context);
      return OrderService.cancelOrder(orderId, context.user!._id.toString());
    }) as ResolverFn<{ orderId: string }>,
  },

  Order: {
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
      const { User } = await import('../../models/User');
      const mongoose = await import('mongoose');
      
      let userId: string | null = null;
      
      // Extract userId from parent
      if (parent.userId) {
        if (typeof parent.userId === 'object' && parent.userId._id) {
          // Already populated - check if it has required fields
          if (parent.userId.name && parent.userId.email) {
            return parent.userId;
          }
          // Populated but missing fields - fetch fresh
          userId = parent.userId._id.toString();
        } else if (typeof parent.userId === 'string') {
          userId = parent.userId;
        } else if (parent.userId.toString) {
          userId = parent.userId.toString();
        }
      }
      
      if (!userId) {
        return null;
      }
      
      // Fetch user from database
      try {
        const user = await User.findById(new mongoose.Types.ObjectId(userId));
        if (!user || !user.name || !user.email) {
          // User doesn't exist or is missing required fields
          console.error(`User ${userId} not found or missing required fields`);
          return null;
        }
        return user;
      } catch (error) {
        console.error(`Error fetching user ${userId}:`, error);
        return null;
      }
    },
    deliveryLocation: (parent: any) => {
      if (!parent.deliveryLocation) {
        return null;
      }
      // Validate that both lat and lng are valid numbers
      if (
        parent.deliveryLocation.lat == null ||
        parent.deliveryLocation.lng == null ||
        isNaN(parent.deliveryLocation.lat) ||
        isNaN(parent.deliveryLocation.lng)
      ) {
        return null;
      }
      return {
        lat: parent.deliveryLocation.lat,
        lng: parent.deliveryLocation.lng,
      };
    },
  },

};

export const orderTypeResolvers = {
  OrderItem: {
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
      // If already populated, validate and return
      if (parent.menuItemId && typeof parent.menuItemId === 'object' && parent.menuItemId._id) {
        // Check if menu item has required fields (name is required)
        if (parent.menuItemId.name) {
          return parent.menuItemId;
        }
        // Menu item exists but missing required fields - fetch fresh
        const { Menu } = await import('../../models/Menu');
        const mongoose = await import('mongoose');
        const menuItemId = parent.menuItemId._id.toString();
        const menuItem = await Menu.findById(new mongoose.Types.ObjectId(menuItemId));
        return menuItem && menuItem.name ? menuItem : null;
      }
      
      // Try to populate if possible
      if (parent.populate) {
        try {
          await parent.populate('menuItemId');
          if (parent.menuItemId && parent.menuItemId.name) {
            return parent.menuItemId;
          }
        } catch (error) {
          console.error('Error populating menuItem:', error);
        }
      }
      
      // If menuItemId is an ObjectId, fetch the menu item
      if (parent.menuItemId) {
        const { Menu } = await import('../../models/Menu');
        const mongoose = await import('mongoose');
        const menuItemId = typeof parent.menuItemId === 'string' 
          ? parent.menuItemId 
          : parent.menuItemId.toString();
        try {
          const menuItem = await Menu.findById(new mongoose.Types.ObjectId(menuItemId));
          return menuItem && menuItem.name ? menuItem : null;
        } catch (error) {
          console.error(`Error fetching menu item ${menuItemId}:`, error);
          return null;
        }
      }
      
      return null;
    },
  },
};
