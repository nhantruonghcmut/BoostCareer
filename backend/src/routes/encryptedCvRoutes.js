import express from "express";
import path from "node:path";
import db from "../config/databaseConfig.js";
import { verifyToken } from "../middlewares/authMiddleware.js";
import { encryptedCvObjectKey, readEncryptedCv } from "../services/encryptedCvStorage.js";
import ApiError from "../utils/ApiError.js";

const router = express.Router();
const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

router.get("/:id", verifyToken, async (req, res, next) => {
  if (!uuidV4.test(req.params.id)) return next(new ApiError("Không tìm thấy CV", 404));

  const key = encryptedCvObjectKey(req.params.id);
  const userId = req.user.id ?? req.user.user_id;
  const role = req.user.role ?? req.user.role_id;

  try {
    const [rows] = await db.query(
      `SELECT cv_name
       FROM profile_cv
       WHERE s3_key = ? AND ((? = 3 AND profile_id = ?) OR (? = 2 AND isactive = 1))
       LIMIT 1`,
      [key, role, userId, role]
    );
    const cv = rows[0];
    if (!cv) return next(new ApiError("Không tìm thấy CV", 404));

    const file = await readEncryptedCv(key);
    const name = cv.cv_name || "CV";
    res.set("Cache-Control", "private, no-store");
    if (path.extname(name).toLowerCase() === ".pdf") {
      res.type("application/pdf");
    } else {
      res.attachment(name).type("application/octet-stream");
    }
    return res.send(file);
  } catch (error) {
    if (error.name === "NoSuchKey") return next(new ApiError("Không tìm thấy CV", 404));
    return next(error);
  }
});

export default router;
