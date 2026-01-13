import mongoose, { Schema, Document } from 'mongoose';

export interface ICrowdData extends Document {
  restaurantId: mongoose.Types.ObjectId;
  currentVisitors: number;
  crowdLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  lastUpdated: Date;
}

const CrowdDataSchema = new Schema<ICrowdData>(
  {
    restaurantId: {
      type: Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Restaurant ID is required'],
      unique: true,
    },
    currentVisitors: {
      type: Number,
      required: [true, 'Current visitors count is required'],
      min: [0, 'Visitors count cannot be negative'],
      default: 0,
    },
    crowdLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      required: true,
      default: 'MEDIUM',
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

CrowdDataSchema.index({ restaurantId: 1 });
CrowdDataSchema.index({ lastUpdated: -1 });

export const CrowdData = mongoose.model<ICrowdData>('CrowdData', CrowdDataSchema);
