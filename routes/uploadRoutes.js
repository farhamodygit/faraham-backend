const express = require("express");
const multer = require("multer");
const cloudinary =
  require("../config/cloudinary");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
});

const getVersionedImageUrl = (
  image
) => {
  const separator =
    image.secure_url.includes("?")
      ? "&"
      : "?";

  return `${image.secure_url}${separator}version=${image.version}`;
};

router.get(
  "/profile",
  async (req, res) => {
    try {
      const image =
        await cloudinary.api.resource(
          "portfolio/profile"
        );

      res.json({
        success: true,
        imageUrl:
          getVersionedImageUrl(
            image
          ),
      });
    } catch (error) {
      return res.json({
        success: true,
        imageUrl: "",
      });
    }
  }
);

router.post(
  "/",
  upload.single("image"),
  async (req, res) => {
    try {
      const result =
        await new Promise(
          (resolve, reject) => {
            const stream =
              cloudinary.uploader.upload_stream(
                {
                  folder:
                    "portfolio",
                  public_id:
                    "profile",
                  overwrite: true,
                  invalidate: true,
                },
                (
                  error,
                  uploadedImage
                ) => {
                  if (error)
                    reject(error);
                  else
                    resolve(
                      uploadedImage
                    );
                }
              );

            stream.end(
              req.file.buffer
            );
          }
        );

      res.json({
        success: true,
        imageUrl:
          getVersionedImageUrl(
            result
          ),
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

module.exports = router;