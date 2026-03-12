const mongoose = require('mongoose');

const searchHistorySchema = new mongoose.Schema(
  {
    query: {
      type: String,
      required: true,
      index: true
    },
    resultsCount: {
      type: Number,
      default: 0
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true
    },
    filter: {
      type: String,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('SearchHistory', searchHistorySchema);
