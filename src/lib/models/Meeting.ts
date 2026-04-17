import mongoose, { Schema, type Document } from 'mongoose';
import { MEETING_TYPES } from '@/types';
import type { IMeeting } from '@/types';

export type MeetingDocument = IMeeting & Document;

const ActionItemSchema = new Schema(
  {
    text: { type: String, required: [true, 'Action item text is required'] },
    owner: { type: String, default: '' },
    dueDate: { type: Date },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
);

const MeetingNotesSchema = new Schema(
  {
    agenda: { type: String, default: '' },
    outcomes: { type: String, default: '' },
    nextSteps: { type: String, default: '' },
    actionItems: { type: [ActionItemSchema], default: [] },
  },
  { _id: false }
);

const MeetingSchema = new Schema<MeetingDocument>(
  {
    title: {
      type: String,
      required: [true, 'Meeting title is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: {
        values: MEETING_TYPES,
        message: '{VALUE} is not a valid meeting type',
      },
      required: [true, 'Meeting type is required'],
    },
    dateTime: {
      type: Date,
      required: [true, 'Meeting date/time is required'],
    },
    duration: {
      type: Number,
      default: 60,
      min: [1, 'Duration must be at least 1 minute'],
    },
    opportunityId: {
      type: Schema.Types.ObjectId,
      ref: 'Opportunity',
    },
    attendees: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Contact',
      },
    ],
    notes: {
      type: MeetingNotesSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

const Meeting =
  mongoose.models.Meeting ||
  mongoose.model<MeetingDocument>('Meeting', MeetingSchema);

export default Meeting;
