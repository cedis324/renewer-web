import mongoose from 'mongoose';

const PointRecordSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true },
    name: { type: String, required: true },
    type: { type: String, enum: ['merit', 'demerit'], required: true },
    score: { type: Number, required: true },
    reason: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'point_records' },
);

const PointRecord = mongoose.models.PointRecord || mongoose.model('PointRecord', PointRecordSchema);

export default PointRecord;
