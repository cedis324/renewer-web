import mongoose from 'mongoose';

const MaintenanceRequestSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true },
    studentName: { type: String, required: true },
    room: { type: String, required: true },
    category: {
      type: String,
      enum: ['시설', '전기', '수도', '냉난방', '기타'],
      required: true,
    },
    urgency: {
      type: String,
      enum: ['긴급', '보통', '낮음'],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['접수', '처리중', '처리완료', '반려'],
      default: '접수',
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: 'maintenance_requests', collation: { locale: 'ko', strength: 2 } },
);

MaintenanceRequestSchema.pre('save', function updateTimestamp(next) {
  this.updatedAt = new Date();
  next();
});

MaintenanceRequestSchema.pre('findOneAndUpdate', function updateTimestamp(next) {
  this.set({ updatedAt: new Date() });
  next();
});

const MaintenanceRequest =
  mongoose.models.MaintenanceRequest ||
  mongoose.model('MaintenanceRequest', MaintenanceRequestSchema);

export default MaintenanceRequest;
