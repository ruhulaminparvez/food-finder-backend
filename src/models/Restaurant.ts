import mongoose, { Schema, Document } from 'mongoose';

export interface IOpeningHours {
  day: string;
  open: string;
  close: string;
  isClosed: boolean;
}

export interface IRestaurant extends Document {
  name: string;
  description: string;
  cuisineType: string;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  address: string;
  rating: {
    average: number;
    count: number;
  };
  crowdLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  openingHours: IOpeningHours[];
  images: string[];
  ownerId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const OpeningHoursSchema = new Schema<IOpeningHours>({
  day: {
    type: String,
    required: true,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  },
  open: {
    type: String,
    default: '09:00',
  },
  close: {
    type: String,
    default: '22:00',
  },
  isClosed: {
    type: Boolean,
    default: false,
  },
});

const RestaurantSchema = new Schema<IRestaurant>(
  {
    name: {
      type: String,
      required: [true, 'Restaurant name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    cuisineType: {
      type: String,
      required: [true, 'Cuisine type is required'],
      trim: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: function (coords: number[]) {
            return coords.length === 2 && 
                   coords[0] >= -180 && coords[0] <= 180 && // longitude
                   coords[1] >= -90 && coords[1] <= 90; // latitude
          },
          message: 'Invalid coordinates',
        },
      },
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    rating: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      count: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
    crowdLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'MEDIUM',
    },
    openingHours: {
      type: [OpeningHoursSchema],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner ID is required'],
    },
  },
  {
    timestamps: true,
  }
);

// Create geospatial index for location-based queries
RestaurantSchema.index({ location: '2dsphere' });
RestaurantSchema.index({ cuisineType: 1 });
RestaurantSchema.index({ 'rating.average': -1 });
RestaurantSchema.index({ ownerId: 1 });

export const Restaurant = mongoose.model<IRestaurant>('Restaurant', RestaurantSchema);
