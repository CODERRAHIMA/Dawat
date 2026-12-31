import { Router } from "express";
import multer from "multer";
import { uploadToImgBB } from "./image.service.js";
const router = Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith("image/")) {
            cb(new Error("Only image files are allowed."));
            return;
        }
        cb(null, true);
    },
});
router.post("/", upload.single("image"), async (req, res) => {
    try {
        if (!req.file) {
            res.status(400).json({ success: false, message: "Image file is required." });
            return;
        }
        const url = await uploadToImgBB(req.file);
        res.status(200).json({ success: true, url });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err instanceof Error ? err.message : "Image upload failed.",
        });
    }
});
export default router;
