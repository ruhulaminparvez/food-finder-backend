import { Restaurant } from '../models/Restaurant';
import { IUser } from '../models/User';
import { CrowdData } from '../models/CrowdData';
import { Review } from '../models/Review';
import { calculateDistance } from '../utils/distance';

// Type for lean restaurant documents (plain objects from .lean())
// Using any to handle the type mismatch between lean documents and IRestaurant
type LeanRestaurant = any;

export interface RecommendationResult {
  restaurant: LeanRestaurant;
  score: number;
  reasons: string[];
}

export class RecommendationService {
  static async getRecommendations(
    user: IUser,
    limit: number = 10
  ): Promise<RecommendationResult[]> {
    const { location, preferences } = user;

    // Check if user has valid location (not default 0,0)
    const hasValidLocation = location && location.lat !== 0 && location.lng !== 0;
    
    // Get all restaurants with populated data
    const restaurants = await Restaurant.find({})
      .populate('ownerId', 'name email')
      .lean();

    if (restaurants.length === 0) {
      return [];
    }

    // Get crowd data for all restaurants
    const crowdDataMap = new Map();
    const crowdDataList = await CrowdData.find({});
    crowdDataList.forEach((data) => {
      crowdDataMap.set(data.restaurantId.toString(), data);
    });

    // Get review counts for popularity
    const reviewCounts = await Review.aggregate([
      {
        $group: {
          _id: '$restaurantId',
          count: { $sum: 1 },
          avgRating: { $avg: '$rating' },
        },
      },
    ]);

    const reviewMap = new Map();
    reviewCounts.forEach((item) => {
      reviewMap.set(item._id.toString(), {
        count: item.count,
        avgRating: item.avgRating || 0,
      });
    });

    // Calculate scores for each restaurant
    const scoredRestaurants: RecommendationResult[] = [];

    for (const restaurant of restaurants) {
      // Skip restaurants without valid location data
      if (!restaurant.location || !restaurant.location.coordinates || !Array.isArray(restaurant.location.coordinates)) {
        continue;
      }

      const reasons: string[] = [];
      let score = 0;

      // 1. Distance score (0-30 points) - only if user has valid location
      if (hasValidLocation && restaurant.location && restaurant.location.coordinates) {
        const distance = calculateDistance(
          location.lat,
          location.lng,
          restaurant.location.coordinates[1],
          restaurant.location.coordinates[0]
        );

        if (distance > preferences.maxDistance) {
          continue; // Skip restaurants beyond max distance
        }

        const distanceScore = Math.max(0, 30 * (1 - distance / preferences.maxDistance));
        score += distanceScore;
        if (distanceScore > 20) {
          reasons.push('Close to your location');
        }
      } else {
        // If no valid location, give neutral distance score
        score += 15;
      }

      // 2. Cuisine preference match (0-25 points)
      if (preferences.cuisine.length > 0) {
        const cuisineMatch = preferences.cuisine.some(
          (cuisine) => cuisine.toLowerCase() === restaurant.cuisineType.toLowerCase()
        );
        if (cuisineMatch) {
          score += 25;
          reasons.push('Matches your cuisine preference');
        }
      } else {
        score += 10; // Neutral score if no preferences set
      }

      // 3. Rating score (0-20 points)
      const rating = restaurant.rating.average || 0;
      const ratingScore = (rating / 5) * 20;
      score += ratingScore;
      if (rating >= 4) {
        reasons.push('Highly rated');
      }

      // 4. Popularity score (0-10 points)
      const reviewData = reviewMap.get(restaurant._id.toString());
      const reviewCount = reviewData?.count || 0;
      const popularityScore = Math.min(10, reviewCount / 10);
      score += popularityScore;
      if (reviewCount > 20) {
        reasons.push('Popular among users');
      }

      // 5. Crowd level score (0-15 points) - lower crowd = higher score
      const crowdData = crowdDataMap.get(restaurant._id.toString());
      let crowdScore = 5; // Default medium
      if (crowdData) {
        switch (crowdData.crowdLevel) {
          case 'LOW':
            crowdScore = 15;
            reasons.push('Low crowd level');
            break;
          case 'MEDIUM':
            crowdScore = 8;
            break;
          case 'HIGH':
            crowdScore = 2;
            break;
        }
      }
      score += crowdScore;

      // 6. Price range match (0-10 points)
      const avgPrice = reviewData?.avgRating || 0; // Simplified - in real app, get from menu
      if (avgPrice >= preferences.priceRange.min && avgPrice <= preferences.priceRange.max) {
        score += 10;
        reasons.push('Within your price range');
      }

      scoredRestaurants.push({
        restaurant: restaurant as unknown as LeanRestaurant,
        score: Math.round(score * 100) / 100,
        reasons: reasons.length > 0 ? reasons : ['Good overall match'],
      });
    }

    // Sort by score (descending) and return top N
    return scoredRestaurants
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
}
