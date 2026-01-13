import { Restaurant, IRestaurant } from '../models/Restaurant';
import { CrowdData } from '../models/CrowdData';
import { Review } from '../models/Review';
import { calculateDistance } from '../utils/distance';

export interface RestaurantFilter {
  cuisine?: string;
  minRating?: number;
  maxDistance?: number;
  location?: { lat: number; lng: number };
  crowdLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  priceRange?: { min: number; max: number };
}

export class RestaurantService {
  static async getRestaurants(
    filter: RestaurantFilter = {},
    limit: number = 20,
    offset: number = 0
  ): Promise<IRestaurant[]> {
    let query: any = {};

    // Filter by cuisine
    if (filter.cuisine) {
      query.cuisineType = { $regex: filter.cuisine, $options: 'i' };
    }

    // Filter by rating
    if (filter.minRating) {
      query['rating.average'] = { $gte: filter.minRating };
    }

    // Filter by crowd level
    if (filter.crowdLevel) {
      query.crowdLevel = filter.crowdLevel;
    }

    let restaurants = await Restaurant.find(query)
      .populate('ownerId', 'name email')
      .limit(limit)
      .skip(offset)
      .sort({ 'rating.average': -1, createdAt: -1 })
      .lean()
      .exec();

    // Filter by distance if location provided
    if (filter.location && filter.maxDistance) {
      restaurants = restaurants.filter((restaurant) => {
        const distance = calculateDistance(
          filter.location!.lat,
          filter.location!.lng,
          restaurant.location.coordinates[1],
          restaurant.location.coordinates[0]
        );
        return distance <= filter.maxDistance!;
      });
    }

    return restaurants as unknown as IRestaurant[];
  }

  static async getRestaurantById(id: string): Promise<IRestaurant | null> {
    const restaurant = await Restaurant.findById(id).populate('ownerId', 'name email').exec();
    return restaurant as unknown as IRestaurant | null;
  }

  static async searchRestaurants(
    keyword: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<IRestaurant[]> {
    const searchRegex = { $regex: keyword, $options: 'i' };

    return Restaurant.find({
      $or: [
        { name: searchRegex },
        { description: searchRegex },
        { cuisineType: searchRegex },
        { address: searchRegex },
      ],
    })
      .populate('ownerId', 'name email')
      .limit(limit)
      .skip(offset)
      .sort({ 'rating.average': -1 })
      .lean() as unknown as Promise<IRestaurant[]>;
  }

  static async getNearbyRestaurants(
    location: { lat: number; lng: number },
    radius: number, // in kilometers
    limit: number = 20
  ): Promise<IRestaurant[]> {
    // Convert radius from km to meters for MongoDB geospatial query
    const radiusInMeters = radius * 1000;

    const restaurants = await Restaurant.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [location.lng, location.lat],
          },
          $maxDistance: radiusInMeters,
        },
      },
    })
      .populate('ownerId', 'name email')
      .limit(limit)
      .sort({ 'rating.average': -1 })
      .lean();

    return restaurants as unknown as IRestaurant[];
  }

  static async createRestaurant(
    input: any,
    ownerId: string
  ): Promise<IRestaurant> {
    const restaurant = new Restaurant({
      ...input,
      location: {
        type: 'Point',
        coordinates: [input.location.lng, input.location.lat],
      },
      ownerId,
    });

    await restaurant.save();

    // Create initial crowd data
    const crowdData = new CrowdData({
      restaurantId: restaurant._id,
      currentVisitors: 0,
      crowdLevel: 'MEDIUM',
    });
    await crowdData.save();

    return restaurant.populate('ownerId', 'name email');
  }

  static async updateRestaurant(
    id: string,
    input: any,
    ownerId: string
  ): Promise<IRestaurant | null> {
    // Verify ownership
    const restaurant = await Restaurant.findById(id);
    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    if (restaurant.ownerId.toString() !== ownerId) {
      throw new Error('Unauthorized: You can only update your own restaurants');
    }

    // Update location if provided
    if (input.location) {
      input.location = {
        type: 'Point',
        coordinates: [input.location.lng, input.location.lat],
      };
    }

    const updatedRestaurant = await Restaurant.findByIdAndUpdate(
      id,
      { $set: input },
      { new: true, runValidators: true }
    ).populate('ownerId', 'name email');

    return updatedRestaurant;
  }

  static async deleteRestaurant(id: string, ownerId: string): Promise<boolean> {
    // Verify ownership
    const restaurant = await Restaurant.findById(id);
    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    if (restaurant.ownerId.toString() !== ownerId) {
      throw new Error('Unauthorized: You can only delete your own restaurants');
    }

    await Restaurant.findByIdAndDelete(id);
    
    // Delete associated crowd data
    await CrowdData.findOneAndDelete({ restaurantId: id });

    return true;
  }

  static async updateRestaurantRating(restaurantId: string): Promise<void> {
    const reviews = await Review.find({ restaurantId });
    
    if (reviews.length === 0) {
      await Restaurant.findByIdAndUpdate(restaurantId, {
        'rating.average': 0,
        'rating.count': 0,
      });
      return;
    }

    const averageRating =
      reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
    const count = reviews.length;

    await Restaurant.findByIdAndUpdate(restaurantId, {
      'rating.average': Math.round(averageRating * 10) / 10,
      'rating.count': count,
    });
  }
}
