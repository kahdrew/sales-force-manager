import mongoose, { Schema, type Document } from 'mongoose';
import { ACTIVITY_TYPES } from '@/types';
import type { IActivity } from '@/types';

export type ActivityDocument = IActivity & Document;

const ActivitySchema = new Schema<ActivityDocument>(
  {
    type: {
      type: String,
      enum: {
        values: ACTIVITY_TYPES,
        message: '{VALUE} is not a valid activity type',
      },
      required: [true, 'Activity type is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    contactId: {
      type: Schema.Types.ObjectId,
      ref: 'Contact',
    },
    opportunityId: {
      type: Schema.Types.ObjectId,
      ref: 'Opportunity',
    },
    accountId: {
      type: Schema.Types.ObjectId,
      ref: 'Account',
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Activity =
  mongoose.models.Activity ||
  mongoose.model<ActivityDocument>('Activity', ActivitySchema);

export default Activity;
