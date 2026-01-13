import { Menu, IMenu } from '../models/Menu';
import { Restaurant } from '../models/Restaurant';

export class MenuService {
  static async getMenuByRestaurant(restaurantId: string): Promise<IMenu[]> {
    const mongoose = await import('mongoose');
    const objectId = new mongoose.Types.ObjectId(restaurantId);
    return Menu.find({ restaurantId: objectId }).sort({ category: 1, name: 1 });
  }

  static async createMenuItem(input: any, ownerId: string): Promise<IMenu> {
    // Verify restaurant ownership
    const restaurant = await Restaurant.findById(input.restaurantId);
    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    if (restaurant.ownerId.toString() !== ownerId) {
      throw new Error('Unauthorized: You can only add menu items to your own restaurants');
    }

    const menuItem = new Menu(input);
    await menuItem.save();
    return menuItem.populate('restaurantId');
  }

  static async updateMenuItem(
    id: string,
    input: any,
    ownerId: string
  ): Promise<IMenu | null> {
    const menuItem = await Menu.findById(id).populate('restaurantId');
    if (!menuItem) {
      throw new Error('Menu item not found');
    }

    const restaurant = await Restaurant.findById(menuItem.restaurantId);
    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    if (restaurant.ownerId.toString() !== ownerId) {
      throw new Error('Unauthorized: You can only update menu items of your own restaurants');
    }

    return Menu.findByIdAndUpdate(id, { $set: input }, { new: true, runValidators: true });
  }

  static async deleteMenuItem(id: string, ownerId: string): Promise<boolean> {
    const menuItem = await Menu.findById(id);
    if (!menuItem) {
      throw new Error('Menu item not found');
    }

    const restaurant = await Restaurant.findById(menuItem.restaurantId);
    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    if (restaurant.ownerId.toString() !== ownerId) {
      throw new Error('Unauthorized: You can only delete menu items of your own restaurants');
    }

    await Menu.findByIdAndDelete(id);
    return true;
  }
}
