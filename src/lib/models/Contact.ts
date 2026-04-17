import mongoose, { Schema, type Document } from 'mongoose';
import {
  CONTACT_ROLES,
  ENGAGEMENT_LEVELS,
  RELATIONSHIP_STRENGTHS,
} from '@/types';
import type { IContact } from '@/types';

export type ContactDocument = IContact & Document;

const ContactSchema = new Schema<ContactDocument>(
  {
    name: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
    },
    title: {
      type: String,
      default: '',
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    role: {
      type: String,
      enum: {
        values: CONTACT_ROLES,
        message: '{VALUE} is not a valid contact role',
      },
      required: [true, 'Role is required'],
    },
    persona: {
      type: String,
      default: '',
      trim: true,
    },
    accountId: {
      type: Schema.Types.ObjectId,
      ref: 'Account',
      required: [true, 'Account ID is required'],
    },
    relationshipStrength: {
      type: String,
      enum: {
        values: RELATIONSHIP_STRENGTHS,
        message: '{VALUE} is not a valid relationship strength',
      },
      default: 'Weak',
    },
    engagementLevel: {
      type: String,
      enum: {
        values: ENGAGEMENT_LEVELS,
        message: '{VALUE} is not a valid engagement level',
      },
      default: 'Neutral',
    },
  },
  {
    timestamps: true,
  }
);

const Contact =
  mongoose.models.Contact ||
  mongoose.model<ContactDocument>('Contact', ContactSchema);

export default Contact;
