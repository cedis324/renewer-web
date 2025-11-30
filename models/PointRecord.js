import mongoose from 'mongoose';

const PointRecordSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true },
    studentName: { type: String, required: true },
    type: { type: String, enum: ['reward', 'penalty'], required: true },
    points: { type: Number, required: true },
    reason: { type: String, required: true },
    date: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'point_records', collation: { locale: 'ko', strength: 2 } },
);

const PointRecord = mongoose.models.PointRecord || mongoose.model('PointRecord', PointRecordSchema);

export default PointRecord;
