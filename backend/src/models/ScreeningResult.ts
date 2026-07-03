import mongoose, { Document, Schema } from 'mongoose';

export interface ICandidateScore {
  candidateId: mongoose.Types.ObjectId;
  name: string;
  email: string;
  overallScore: number;
  skillsScore: number;
  experienceScore: number;
  educationScore: number;
  explanation: string;
  strengths: string[];
  gaps: string[];
  recommendation: 'strong_yes' | 'yes' | 'maybe' | 'no';
  rank: number;
}

export interface IScreeningResult extends Document {
  jobId: mongoose.Types.ObjectId;
  hrId: mongoose.Types.ObjectId;
  totalCandidates: number;
  scores: ICandidateScore[];
  status: 'processing' | 'completed' | 'failed';
  error?: string;
  processingTime?: number;
  createdAt: Date;
  updatedAt: Date;
}

const CandidateScoreSchema = new Schema<ICandidateScore>({
  candidateId: { type: Schema.Types.ObjectId, ref: 'Candidate', required: true },
  name: String,
  email: String,
  overallScore: { type: Number, min: 0, max: 100 },
  skillsScore: { type: Number, min: 0, max: 100 },
  experienceScore: { type: Number, min: 0, max: 100 },
  educationScore: { type: Number, min: 0, max: 100 },
  explanation: String,
  strengths: [String],
  gaps: [String],
  recommendation: {
    type: String,
    enum: ['strong_yes', 'yes', 'maybe', 'no'],
  },
  rank: Number,
});

const ScreeningResultSchema = new Schema<IScreeningResult>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
    hrId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    totalCandidates: { type: Number, default: 0 },
    scores: [CandidateScoreSchema],
    status: { type: String, enum: ['processing', 'completed', 'failed'], default: 'processing' },
    error: String,
    processingTime: Number,
  },
  { timestamps: true }
);

export default mongoose.model<IScreeningResult>('ScreeningResult', ScreeningResultSchema);
