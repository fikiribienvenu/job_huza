import mongoose, { Document, Schema } from 'mongoose';

export type SubscriptionPlan = 'basic' | 'professional' | 'enterprise';
export type SubscriptionStatus = 'pending_payment' | 'active' | 'expired' | 'cancelled';

export interface ISubscription extends Document {
  hrId: mongoose.Types.ObjectId;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  startDate?: Date;
  expiryDate?: Date;
  paymentNote?: string;
  paymentReference?: string;
  approvedBy?: mongoose.Types.ObjectId;
  approvedAt?: Date;
  jobPostLimit: number;
  screeningLimit: number;
  createdAt: Date;
  updatedAt: Date;
}

const PLAN_LIMITS = {
  basic: { jobPostLimit: 5, screeningLimit: 50 },
  professional: { jobPostLimit: 20, screeningLimit: 200 },
  enterprise: { jobPostLimit: 999, screeningLimit: 9999 },
};

const SubscriptionSchema = new Schema<ISubscription>(
  {
    hrId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    plan: { type: String, enum: ['basic', 'professional', 'enterprise'], default: 'basic' },
    status: {
      type: String,
      enum: ['pending_payment', 'active', 'expired', 'cancelled'],
      default: 'pending_payment',
    },
    startDate: { type: Date },
    expiryDate: { type: Date },
    paymentNote: { type: String },
    paymentReference: { type: String },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    jobPostLimit: { type: Number, default: 5 },
    screeningLimit: { type: Number, default: 50 },
  },
  { timestamps: true }
);

SubscriptionSchema.pre('save', function (next) {
  if (this.isModified('plan')) {
    const limits = PLAN_LIMITS[this.plan];
    this.jobPostLimit = limits.jobPostLimit;
    this.screeningLimit = limits.screeningLimit;
  }
  next();
});

export { PLAN_LIMITS };
export default mongoose.model<ISubscription>('Subscription', SubscriptionSchema);
