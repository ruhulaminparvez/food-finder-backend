import { Restaurant } from '../models/Restaurant';
import { User } from '../models/User';
import { Review } from '../models/Review';
import { CrowdData } from '../models/CrowdData';
import { Order, OrderStatus } from '../models/Order';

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
        const restaurant = restaurantMap.get(item._id.toString()) as any;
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
        const restaurant = data.restaurantId as any;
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

    // Order statistics
    const totalOrders = await Order.countDocuments();
    
    // Orders by status
    const ordersByStatus = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const orderStatusMap = new Map<string, number>();
    ordersByStatus.forEach((item) => {
      orderStatusMap.set(item._id, item.count);
    });

    // Total revenue (sum of all completed orders)
    const revenueData = await Order.aggregate([
      {
        $match: { status: OrderStatus.COMPLETED },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
        },
      },
    ]);
    const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

    // Orders by date (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const ordersByDateRaw = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    // Map and filter to ensure date is always a string
    const ordersByDate = ordersByDateRaw
      .filter((item) => item._id != null && typeof item._id === 'string')
      .map((item) => ({
        date: item._id as string,
        count: item.count || 0,
        revenue: item.revenue || 0,
      }));

    // Recent orders (last 10)
    const recentOrders = await Order.find({})
      .populate('restaurantId', 'name address')
      .populate('userId', 'name email')
      .populate('items.menuItemId', 'name description price image category')
      .sort({ createdAt: -1 })
      .limit(10);

    return {
      totalRestaurants,
      totalUsers,
      mostVisitedRestaurants: restaurantStats,
      averageRatings: Math.round(averageRatings * 10) / 10,
      crowdTrends,
      totalOrders,
      ordersByStatus: {
        pending: orderStatusMap.get(OrderStatus.PENDING) || 0,
        confirmed: orderStatusMap.get(OrderStatus.CONFIRMED) || 0,
        preparing: orderStatusMap.get(OrderStatus.PREPARING) || 0,
        ready: orderStatusMap.get(OrderStatus.READY) || 0,
        completed: orderStatusMap.get(OrderStatus.COMPLETED) || 0,
        cancelled: orderStatusMap.get(OrderStatus.CANCELLED) || 0,
      },
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      ordersByDate,
      recentOrders,
    };
  }
}
