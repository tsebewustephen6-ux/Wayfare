import multer from 'multer'

export default multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1, fields: 1, fieldSize: 16 * 1024 }
}).single('image')
