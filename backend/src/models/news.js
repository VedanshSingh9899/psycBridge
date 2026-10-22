const mongoose = require(`mongoose`);
const NewsSchema = new mongoose.Schema({
  inst_id: {
    type: String,
    required: true
  },
    date: {
    type: Date,
    required: true
  }
});
NewsSchema.index({ inst_id: 1 }, { unique: true });