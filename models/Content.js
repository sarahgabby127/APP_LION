const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre est requis'],
      index: true,
      text: true // Index texte
    },
    description: {
      type: String,
      required: true,
      index: true,
      text: true
    },
    text: {
      type: String,
      required: true,
      index: true,
      text: true
    },
    tags: {
      type: [String],
      default: [],
      index: true
    },
    url: {
      type: String,
      required: true,
      unique: true
    },
    category: {
      type: String,
      default: 'general'
    },
    image: {
      type: String,
      default: null
    },
    viewCount: {
      type: Number,
      default: 0
    },
    relevanceScore: {
      type: Number,
      default: 0
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Index texte composé pour la recherche
contentSchema.index({
  title: 'text',
  description: 'text',
  text: 'text',
  tags: 'text'
});

module.exports = mongoose.model('Content', contentSchema);
