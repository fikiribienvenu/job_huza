import mongoose, { Document, Schema } from 'mongoose';

export type ApplicationStatus = 'submitted' | 'under_review' | 'shortlisted' | 'rejected' | 'hired';

export interface IApplication extends Document {
  jobId: mongoose.Types.ObjectId;
  hrId: mongoose.Types.ObjectId;
  candidateName: string;
  candidateEmail: string;
  candidatePhone?: string;
  coverLetter?: string;
  cvUrl: string;
  cvFileName: string;
  status: ApplicationStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ApplicationSchema = new Schema<IApplication>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
    hrId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    candidateName: { type: String, required: true, trim: true },
    candidateEmail: { type: String, required: true, lowercase: true, trim: true },
    candidatePhone: { type: String },
    coverLetter: { type: String },
    cvUrl: { type: String, required: true },
    cvFileName: { type: String, required: true },
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'shortlisted', 'rejected', 'hired'],
      default: 'submitted',
    },
    notes: { type: String },
  },
  { timestamps: true }
);

ApplicationSchema.index({ jobId: 1 });
ApplicationSchema.index({ candidateEmail: 1, jobId: 1 });

export default mongoose.model<IApplication>('Application', ApplicationSchema);
