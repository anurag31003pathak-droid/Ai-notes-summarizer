import mongoose from 'mongoose';

const summarySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  noteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Note',
    required: true,
    index: true,
  },
  summaryTitle: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  length: {
    type: String,
    enum: ['short', 'medium', 'detailed'],
    default: 'medium',
  },
  summaryContent: {
    mainHeading: { type: String, default: '' },
    introduction: { type: String, default: '' },
    importantPoints: [{ type: String }],
    keyConcepts: [
      {
        term: String,
        description: String,
      },
    ],
    importantDefinitions: [
      {
        term: String,
        definition: String,
      },
    ],
    conclusion: { type: String, default: '' },
    easyExplanation: { type: String, default: '' },
    chapterSummaries: [
      {
        chapterTitle: String,
        summary: String,
        keyTakeaways: [String],
      },
    ],
  },
  keyPoints: [{ type: String }],
  keywords: [{ type: String }],
  mode: {
    type: String,
    enum: ['gemini', 'demo'],
    default: 'demo',
  },
  shareToken: {
    type: String,
    unique: true,
    sparse: true,
  },
  isShared: {
    type: Boolean,
    default: false,
  },
  createdDate: {
    type: Date,
    default: Date.now,
  },
});

const Summary = mongoose.model('Summary', summarySchema);
export default Summary;
