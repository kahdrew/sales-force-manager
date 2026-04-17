import mongoose, { Schema, type Document } from 'mongoose';
import type { IForecast } from '@/types';

export type ForecastDocument = IForecast & Document;

const ForecastSchema = new Schema<ForecastDocument>(
  {
    period: {
      type: String,
      required: [true, 'Period is required'],
      trim: true,
    },
    quarter: {
      type: String,
      required: [true, 'Quarter is required'],
      trim: true,
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
    },
    repName: {
      type: String,
      required: [true, 'Rep name is required'],
      trim: true,
    },
    repCall: {
      type: Number,
      default: 0,
      min: [0, 'Rep call cannot be negative'],
    },
    managerCall: {
      type: Number,
      default: 0,
      min: [0, 'Manager call cannot be negative'],
    },
    commit: {
      type: Number,
      default: 0,
      min: [0, 'Commit cannot be negative'],
    },
    bestCase: {
      type: Number,
      default: 0,
      min: [0, 'Best case cannot be negative'],
    },
    pipeline: {
      type: Number,
      default: 0,
      min: [0, 'Pipeline cannot be negative'],
    },
    upside: {
      type: Number,
      default: 0,
      min: [0, 'Upside cannot be negative'],
    },
    closed: {
      type: Number,
      default: 0,
      min: [0, 'Closed cannot be negative'],
    },
  },
  {
    timestamps: true,
  }
);

const Forecast =
  mongoose.models.Forecast ||
  mongoose.model<ForecastDocument>('Forecast', ForecastSchema);

export default Forecast;
