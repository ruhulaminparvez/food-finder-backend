import { Order, IOrder, OrderStatus } from '../models/Order';
import { Cart } from '../models/Cart';
import { Restaurant } from '../models/Restaurant';
import mongoose from 'mongoose';

export interface CreateOrderInput {
  restaurantId: string;
  deliveryAddress?: string;
  deliveryLocation?: {
    lat: number;
    lng: number;
  };
  specialInstructions?: string;
}

export class OrderService {
  /**
   * Create order from cart
   */
  static async createOrderFromCart(
    userId: string,
    input: CreateOrderInput
  ): Promise<IOrder> {
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const restaurantObjectId = new mongoose.Types.ObjectId(input.restaurantId);

    // Get cart
    const cart = await Cart.findOne({
      userId: userObjectId,
      restaurantId: restaurantObjectId,
    });

    if (!cart) {
      throw new Error('Cart not found. Please add items to your cart first.');
    }

    if (!cart.items || cart.items.length === 0) {
      throw new Error('Cart is empty. Please add items to your cart before placing an order.');
    }

    // Verify restaurant exists
    const restaurant = await Restaurant.findById(restaurantObjectId);
    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    // Validate and prepare delivery location
    let deliveryLocation = undefined;
    if (
      input.deliveryLocation &&
      typeof input.deliveryLocation.lat === 'number' &&
      typeof input.deliveryLocation.lng === 'number' &&
      !isNaN(input.deliveryLocation.lat) &&
      !isNaN(input.deliveryLocation.lng)
    ) {
      deliveryLocation = {
        lat: input.deliveryLocation.lat,
        lng: input.deliveryLocation.lng,
      };
    }

    // Create order
    const order = new Order({
      userId: userObjectId,
      restaurantId: restaurantObjectId,
      items: cart.items.map((item) => ({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: item.price,
        name: item.name,
      })),
      totalAmount: cart.totalAmount,
      status: OrderStatus.PENDING,
      deliveryAddress: input.deliveryAddress,
      deliveryLocation: deliveryLocation,
      specialInstructions: input.specialInstructions,
    });

    await order.save();

    // Clear cart after order creation
    await Cart.deleteOne({ _id: cart._id });

    await order.populate('restaurantId');
    await order.populate('items.menuItemId');
    await order.populate('userId', 'name email role preferences favoriteRestaurants location createdAt');

    return order;
  }

  /**
   * Get order by ID
   */
  static async getOrderById(orderId: string, userId: string): Promise<IOrder | null> {
    const orderObjectId = new mongoose.Types.ObjectId(orderId);
    const userObjectId = new mongoose.Types.ObjectId(userId);

    const order = await Order.findOne({
      _id: orderObjectId,
      userId: userObjectId,
    })
      .populate('restaurantId')
      .populate('items.menuItemId')
      .populate('userId', 'name email role preferences favoriteRestaurants location createdAt');

    return order;
  }

  /**
   * Get user's orders
   */
  static async getUserOrders(
    userId: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<IOrder[]> {
    const userObjectId = new mongoose.Types.ObjectId(userId);

    return Order.find({ userId: userObjectId })
      .populate('restaurantId')
      .populate('items.menuItemId')
      .populate('userId', 'name email role preferences favoriteRestaurants location createdAt')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset);
  }

  /**
   * Get restaurant's orders
   */
  static async getRestaurantOrders(
    restaurantId: string,
    status?: OrderStatus,
    limit: number = 20,
    offset: number = 0
  ): Promise<IOrder[]> {
    const restaurantObjectId = new mongoose.Types.ObjectId(restaurantId);

    const query: any = { restaurantId: restaurantObjectId };
    if (status) {
      query.status = status;
    }

    return Order.find(query)
      .populate('userId', 'name email role preferences favoriteRestaurants location createdAt')
      .populate('items.menuItemId')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset);
  }

  /**
   * Update order status
   */
  static async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    userId?: string,
    restaurantId?: string
  ): Promise<IOrder | null> {
    const orderObjectId = new mongoose.Types.ObjectId(orderId);

    const query: any = { _id: orderObjectId };
    if (userId) {
      query.userId = new mongoose.Types.ObjectId(userId);
    }
    if (restaurantId) {
      query.restaurantId = new mongoose.Types.ObjectId(restaurantId);
    }

    const order = await Order.findOneAndUpdate(
      query,
      { $set: { status } },
      { new: true, runValidators: true }
    )
      .populate('restaurantId')
      .populate('items.menuItemId');

    return order;
  }

  /**
   * Cancel order (only user can cancel)
   */
  static async cancelOrder(orderId: string, userId: string): Promise<IOrder | null> {
    const order = await this.getOrderById(orderId, userId);

    if (!order) {
      throw new Error('Order not found');
    }

    // Only allow cancellation if order is pending or confirmed
    if (order.status !== OrderStatus.PENDING && order.status !== OrderStatus.CONFIRMED) {
      throw new Error('Order cannot be cancelled at this stage');
    }

    return this.updateOrderStatus(orderId, OrderStatus.CANCELLED, userId);
  }
}
