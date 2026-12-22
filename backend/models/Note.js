import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 180,
  },
  originalText: {
    type: String,
    required: true,
  },
  fileName: {
    type: String,
    default: 'Pasted Text',
  },
  fileType: {
    type: String,
    enum: ['pdf', 'docx', 'txt', 'text'],
    default: 'text',
  },
  fileSize: {
    type: Number,
    default: 0,
  },
  wordCount: {
    type: Number,
    default: 0,
  },
  uploadDate: {
    type: Date,
    default: Date.now,
  },
});

const Note = mongoose.model('Note', noteSchema);
export default Note;
