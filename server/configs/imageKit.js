import ImageKit, { toFile } from '@imagekit/nodejs'

export async function uploadImage(file, width) {
  if (!file) throw Object.assign(new Error('Select a JPEG, PNG, or WebP image.'), { status: 400 })
  const bytes = file.buffer
  const isImage = bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255])) ||
    bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ||
    (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP')
  if (!isImage) throw Object.assign(new Error('The file is not a supported image.'), { status: 400 })

  const { IMAGEKIT_PUBLIC_KEY: publicKey, IMAGEKIT_PRIVATE_KEY: privateKey, IMAGEKIT_URL_ENDPOINT: urlEndpoint } = process.env
  if (!publicKey || !privateKey || !urlEndpoint) {
    throw Object.assign(new Error('Set the three ImageKit environment variables to enable uploads.'), { status: 503 })
  }
  try {
    const imagekit = new ImageKit({ privateKey })
    const upload = await toFile(bytes, file.originalname)
    const { filePath } = await imagekit.files.upload({ file: upload, fileName: file.originalname, folder: '/car-rental' })
    const url = new URL(urlEndpoint.replace(/\/$/, '') + filePath)
    url.searchParams.set('tr', 'w-' + width + ',q-auto,f-webp')
    return url.href
  } catch {
    throw Object.assign(new Error('ImageKit upload failed. Check the account configuration and try again.'), { status: 502 })
  }
}
