import { CrowdData, ICrowdData } from '../models/CrowdData';
import { Restaurant } from '../models/Restaurant';

export class CrowdService {
  static async getLiveCrowdData(restaurantId: string): Promise<ICrowdData | null> {
    const mongoose = await import('mongoose');
    const objectId = new mongoose.Types.ObjectId(restaurantId);
    return CrowdData.findOne({ restaurantId: objectId }).populate('restaurantId', 'name');
  }

  static async updateCrowdData(
    restaurantId: string,
    currentVisitors: number,
    crowdLevel: 'LOW' | 'MEDIUM' | 'HIGH',
    ownerId: string
  ): Promise<ICrowdData> {
    // Verify restaurant ownership
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    if (restaurant.ownerId.toString() !== ownerId) {
      throw new Error('Unauthorized: You can only update crowd data for your own restaurants');
    }

    let crowdData = await CrowdData.findOne({ restaurantId });

    if (!crowdData) {
      crowdData = new CrowdData({
        restaurantId,
        currentVisitors,
        crowdLevel,
      });
    } else {
      crowdData.currentVisitors = currentVisitors;
      crowdData.crowdLevel = crowdLevel;
      crowdData.lastUpdated = new Date();
    }

    await crowdData.save();

    // Update restaurant crowd level
    await Restaurant.findByIdAndUpdate(restaurantId, { crowdLevel });

    return crowdData.populate('restaurantId', 'name');
  }
}
