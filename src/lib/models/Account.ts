import mongoose, { Schema, type Document } from 'mongoose';
import { ICP_TIERS, SEGMENTS } from '@/types';
import type { IAccount } from '@/types';

export type AccountDocument = IAccount & Document;

const AccountSchema = new Schema<AccountDocument>(
  {
    name: {
      type: String,
      required: [true, 'Account name is required'],
      trim: true,
    },
    industry: {
      type: String,
      required: [true, 'Industry is required'],
      trim: true,
    },
    employeeCount: {
      type: Number,
      default: 0,
      min: [0, 'Employee count cannot be negative'],
    },
    arr: {
      type: Number,
      default: 0,
      min: [0, 'ARR cannot be negative'],
    },
    icpTier: {
      type: String,
      enum: {
        values: ICP_TIERS,
        message: '{VALUE} is not a valid ICP tier',
      },
      required: [true, 'ICP tier is required'],
    },
    segment: {
      type: String,
      enum: {
        values: SEGMENTS,
        message: '{VALUE} is not a valid segment',
      },
      required: [true, 'Segment is required'],
    },
    territory: {
      type: String,
      default: '',
      trim: true,
    },
    productsOwned: {
      type: [String],
      default: [],
    },
    expansionPotential: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Account =
  mongoose.models.Account ||
  mongoose.model<AccountDocument>('Account', AccountSchema);

export default Account;
