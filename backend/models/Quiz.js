import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema({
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
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  questions: [
    {
      question: { type: String, required: true },
      options: [{ type: String }],
      correctAnswer: { type: String, required: true },
      explanation: { type: String, default: '' },
    },
  ],
  shortAnswers: [
    {
      question: { type: String, required: true },
      sampleAnswer: { type: String, required: true },
    },
  ],
  mode: {
    type: String,
    enum: ['gemini', 'demo'],
    default: 'demo',
  },
  createdDate: {
    type: Date,
    default: Date.now,
  },
});

const Quiz = mongoose.model('Quiz', quizSchema);
export default Quiz;
