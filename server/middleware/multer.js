import multer from 'multer'

const images = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 5, fields: 1, fieldSize: 16 * 1024 }
})
export const uploadCars = images.fields([{ name: 'images', maxCount: 5 }, { name: 'image', maxCount: 1 }])
export default images.single('image')
