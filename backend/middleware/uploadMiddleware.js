import multer from 'multer';
import path from 'path';
import { ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES } from '../services/documentService.js';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const isAllowedExt = ALLOWED_EXTENSIONS.includes(ext);
  const isAllowedMime = ALLOWED_MIME_TYPES.includes(file.mimetype);

  if (isAllowedExt || isAllowedMime) {
    cb(null, true);
  } else {
    const err = new Error('Unsupported file type. Only PDF, DOCX, and TXT files are allowed.');
    err.statusCode = 400;
    cb(err, false);
  }
};

export const uploadSingleNote = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
}).single('file');
