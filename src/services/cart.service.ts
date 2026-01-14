import { Cart, ICart, ICartItem } from '../models/Cart';
import { Menu } from '../models/Menu';
import { Restaurant } from '../models/Restaurant';
import mongoose from 'mongoose';

export class CartService {
  /**
   * Get or create cart for user and restaurant
   */
  static async getOrCreateCart(userId: string, restaurantId: string): Promise<ICart> {
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const restaurantObjectId = new mongoose.Types.ObjectId(restaurantId);

    let cart = await Cart.findOne({
      userId: userObjectId,
      restaurantId: restaurantObjectId,
    }).populate('restaurantId');

    if (!cart) {
      // Verify restaurant exists
      const restaurant = await Restaurant.findById(restaurantObjectId);
      if (!restaurant) {
        throw new Error('Restaurant not found');
      }

      cart = new Cart({
        userId: userObjectId,
        restaurantId: restaurantObjectId,
        items: [],
        totalAmount: 0,
      });
      await cart.save();
      await cart.populate('restaurantId');
    }

    return cart;
  }

  /**
   * Get user's cart for a specific restaurant
   */
  static async getCart(userId: string, restaurantId: string): Promise<ICart | null> {
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const restaurantObjectId = new mongoose.Types.ObjectId(restaurantId);

    return Cart.findOne({
      userId: userObjectId,
      restaurantId: restaurantObjectId,
    })
      .populate('restaurantId')
      .populate('items.menuItemId');
  }

  /**
   * Get all carts for a user
   */
  static async getUserCarts(userId: string): Promise<ICart[]> {
    const userObjectId = new mongoose.Types.ObjectId(userId);
    return Cart.find({ userId: userObjectId })
      .populate('restaurantId')
      .populate('items.menuItemId')
      .sort({ updatedAt: -1 });
  }

  /**
   * Add item to cart
   */
  static async addItemToCart(
    userId: string,
    restaurantId: string,
    menuItemId: string,
    quantity: number = 1
  ): Promise<ICart> {
    // Verify menu item exists and belongs to restaurant
    const menuItem = await Menu.findById(menuItemId);
    if (!menuItem) {
      throw new Error('Menu item not found');
    }

    const restaurantObjectId = new mongoose.Types.ObjectId(restaurantId);
    if (menuItem.restaurantId.toString() !== restaurantId) {
      throw new Error('Menu item does not belong to this restaurant');
    }

    // Get or create cart
    const cart = await this.getOrCreateCart(userId, restaurantId);

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(
      (item) => item.menuItemId.toString() === menuItemId
    );

    if (existingItemIndex >= 0) {
      // Update quantity
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({
        menuItemId: new mongoose.Types.ObjectId(menuItemId),
        quantity,
        price: menuItem.price,
        name: menuItem.name,
      });
    }

    await cart.save();
    await cart.populate('restaurantId');
    await cart.populate('items.menuItemId');

    return cart;
  }

  /**
   * Update item quantity in cart
   */
  static async updateCartItem(
    userId: string,
    restaurantId: string,
    menuItemId: string,
    quantity: number
  ): Promise<ICart> {
    if (quantity <= 0) {
      throw new Error('Quantity must be greater than 0');
    }

    const cart = await this.getCart(userId, restaurantId);
    if (!cart) {
      throw new Error('Cart not found. Please add items to your cart first.');
    }

    if (!cart.items || cart.items.length === 0) {
      throw new Error('Cart is empty. Please add items to your cart first.');
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.menuItemId.toString() === menuItemId
    );

    if (itemIndex === -1) {
      throw new Error('Item not found in cart. The cart may have been updated. Please refresh and try again.');
    }

    cart.items[itemIndex].quantity = quantity;
    await cart.save();
    await cart.populate('restaurantId');
    await cart.populate('items.menuItemId');

    return cart;
  }

  /**
   * Remove item from cart
   */
  static async removeItemFromCart(
    userId: string,
    restaurantId: string,
    menuItemId: string
  ): Promise<ICart> {
    const cart = await this.getCart(userId, restaurantId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    cart.items = cart.items.filter(
      (item) => item.menuItemId.toString() !== menuItemId
    );

    await cart.save();
    await cart.populate('restaurantId');
    await cart.populate('items.menuItemId');

    return cart;
  }

  /**
   * Clear cart
   */
  static async clearCart(userId: string, restaurantId: string): Promise<boolean> {
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const restaurantObjectId = new mongoose.Types.ObjectId(restaurantId);

    const result = await Cart.deleteOne({
      userId: userObjectId,
      restaurantId: restaurantObjectId,
    });

    return result.deletedCount > 0;
  }
}
