const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

cloudinary.config({
    cloud_name : process.env.CLOUD_NAME,
    api_key : process.env.CLOUD_API_KEY,
    api_secret : process.env.CLOUD_API_SECRET,
})

const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: "airtravel_dev",
        allowed_formats: ["png", "jpg", "jpeg", "heic", "heif"],
        format: async (req, file) => {
            const fileName = file.originalname.toLowerCase();
            if (
                file.mimetype === "image/heic" ||
                file.mimetype === "image/heif" ||
                fileName.endsWith(".heic") ||
                fileName.endsWith(".heif")
            ) {
                return "jpg";
            }
            return undefined;
        },
    },
});

module.exports = {cloudinary,storage,}
