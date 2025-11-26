import mongoose from 'mongoose';

const MaintenanceRequestSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true },
    name: { type: String, required: true },
    room: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['received', 'in_progress', 'completed', 'rejected'],
      default: 'received',
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: 'maintenance_requests' },
);

MaintenanceRequestSchema.pre('save', function updateTimestamp(next) {
  this.updatedAt = new Date();
  next();
});

const MaintenanceRequest =
  mongoose.models.MaintenanceRequest ||
  mongoose.model('MaintenanceRequest', MaintenanceRequestSchema);

export default MaintenanceRequest;
