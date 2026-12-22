import mongoose from 'mongoose';

const flashcardSchema = new mongoose.Schema({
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
  questions: [{ type: String }],
  answers: [{ type: String }],
  cards: [
    {
      question: { type: String, required: true },
      answer: { type: String, required: true },
      mastered: { type: Boolean, default: false },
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

const Flashcard = mongoose.model('Flashcard', flashcardSchema);
export default Flashcard;
