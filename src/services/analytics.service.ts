import { Restaurant } from '../models/Restaurant';
import { User } from '../models/User';
import { Review } from '../models/Review';
import { CrowdData } from '../models/CrowdData';

export interface RestaurantStats {
  restaurant: any;
  visitCount: number;
  averageRating: number;
  reviewCount: number;
}

export interface CrowdTrend {
  restaurant: any;
  crowdLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  currentVisitors: number;
  lastUpdated: Date;
}

export class AnalyticsService {
  static async getAnalytics() {
    // Total restaurants
    const totalRestaurants = await Restaurant.countDocuments();

    // Total users
    const totalUsers = await User.countDocuments();

    // Most visited restaurants (based on review count)
    const mostVisitedRestaurants = await Review.aggregate([
      {
        $group: {
          _id: '$restaurantId',
          reviewCount: { $sum: 1 },
          averageRating: { $avg: '$rating' },
        },
      },
      {
        $sort: { reviewCount: -1 },
      },
      {
        $limit: 10,
      },
    ]);

    const restaurantIds = mostVisitedRestaurants.map((item) => item._id);
    const restaurants = await Restaurant.find({ _id: { $in: restaurantIds } })
      .populate('ownerId', 'name email');

    const restaurantMap = new Map();
    restaurants.forEach((restaurant) => {
      restaurantMap.set(restaurant._id.toString(), restaurant);
    });

    const restaurantStats: RestaurantStats[] = mostVisitedRestaurants
      .filter((item) => {
        const restaurant = restaurantMap.get(item._id.toString());
        // Filter out restaurants that don't exist or are missing required fields
        return restaurant && 
               restaurant._id && 
               restaurant.cuisineType && 
               restaurant.name && 
               restaurant.description &&
               restaurant.address;
      })
      .map((item) => ({
        restaurant: restaurantMap.get(item._id.toString()),
        visitCount: item.reviewCount,
        averageRating: Math.round(item.averageRating * 10) / 10,
        reviewCount: item.reviewCount,
      }));

    // Average ratings across all restaurants
    const allRatings = await Review.aggregate([
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
        },
      },
    ]);

    const averageRatings = allRatings.length > 0 ? allRatings[0].averageRating : 0;

    // Crowd trends - filter out entries with null or invalid restaurant references
    const crowdDataList = await CrowdData.find({})
      .populate('restaurantId')
      .sort({ lastUpdated: -1 })
      .limit(20);

    const crowdTrends: CrowdTrend[] = crowdDataList
      .filter((data) => {
        // Filter out null/invalid restaurant references and restaurants missing required fields
        const restaurant = data.restaurantId;
        return restaurant && 
               restaurant._id && 
               restaurant.cuisineType && 
               restaurant.name && 
               restaurant.description &&
               restaurant.address;
      })
      .map((data) => ({
        restaurant: data.restaurantId,
        crowdLevel: data.crowdLevel,
        currentVisitors: data.currentVisitors,
        lastUpdated: data.lastUpdated,
      }));

    return {
      totalRestaurants,
      totalUsers,
      mostVisitedRestaurants: restaurantStats,
      averageRatings: Math.round(averageRatings * 10) / 10,
      crowdTrends,
    };
  }
}
