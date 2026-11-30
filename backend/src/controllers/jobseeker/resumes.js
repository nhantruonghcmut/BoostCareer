import ApiError from "../../utils/ApiError.js";
import path from "node:path";
import db from "../../config/databaseConfig.js";
import logger from "../../utils/logger.js";
import { uploadToS3CV, deleteFileFromS3 } from "../../middlewares/imageUpload.js";
import {
  queryAddResume,
  queryGetResume,
  queryDeleteResume,
  queryShowHideResume,
} from "../../models/jobseekerModels.js";

// Upload a new resume
export const addResume = async (req, res, next) => {
  try {
    const profile_id = req.user.id;

    if (!profile_id) {
      return next(new ApiError("Missing user profile ID", 400));
    }

    if (!req.file) {
      return next(new ApiError("No file uploaded", 400));
    }

    // Check file type
    const fileExtension = path.extname(req.file.originalname).toLowerCase();
    const allowedExtensions = ['.pdf', '.doc', '.docx'];

    if (!allowedExtensions.includes(fileExtension)) {
      return next(new ApiError("Only PDF and DOC files are allowed", 400));
    }
    try {

      const fileInfo = await uploadToS3CV(req.file, profile_id);

      // Save resume data to database
      const resumeData = {
        cv_name: req.file.originalname,
        cv_link: fileInfo.url,
        s3_key: fileInfo.key // Store the S3 key for easier deletion
      };

      const cvId = await queryAddResume(profile_id, resumeData);

      if (!cvId) {
        return next(new ApiError("Failed to save resume data", 500));
      }

      return res.success(
        {  },
        "Resume uploaded successfully"
      );
    } catch (uploadErr) {
      return next(new ApiError(`Error uploading resume: ${uploadErr.message}`, 500));
    }
  } catch (err) {
    return next(new ApiError(`Server error: ${err.message}`, 500));
  }
};

// Get all resumes for a user
export const getResume = async (req, res, next) => {
  try {
    const profile_id = req.user.id;

    if (!profile_id) {
      return next(new ApiError("Missing user profile ID", 400));
    }

    const resumes = await queryGetResume(profile_id) || [];

    return res.success(
       resumes,
      "Resumes retrieved successfully"
    );
  } catch (err) {
    return next(new ApiError(`Error retrieving resumes: ${err.message}`, 500));
  }
};

// Delete a resume
export const deleteResume = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
    const { cv_id } = req.body;
    logger.debug("Delete resume", profile_id, cv_id);

    // First get the resume to retrieve the S3 key
    const [resume] = await db.query(
      `SELECT s3_key FROM profile_cv WHERE cv_id = ? AND profile_id = ?`,
      [cv_id, profile_id]
    );

    if (!resume || resume.length === 0) {
      return next(new ApiError("Resume not found", 404));
    }

    // Delete from S3 using the stored key
    try {
      if (resume[0].s3_key) {
        await deleteFileFromS3(resume[0].s3_key);
      } else if (resume[0].cv_link) {
        // Fallback to URL if key not available
        await deleteFileFromS3(resume[0].cv_link);
      }
    } catch (s3Error) {
      logger.error("Error deleting file from S3:", s3Error);
      // Continue with database deletion even if S3 deletion fails
    }

    const deleted = await queryDeleteResume(profile_id, cv_id);

    if (!deleted) {
      return next(new ApiError("Resume not found or you don't have permission to delete it", 404));
    }

    // Get updated list after deletion
    const resumes = await queryGetResume(profile_id);

    return res.success(
      { resumes },
      "Resume deleted successfully"
    );
  } catch (err) {
    return next(new ApiError(`Error deleting resume: ${err.message}`, 500));
  }
};

export const showHideResume = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
    const { cv_id, type } = req.body;
    if (!type || !cv_id) {
      return next(new ApiError("Thiếu thông tin cần thiết", 400));
    }

  const result = await queryShowHideResume(profile_id, cv_id, type);
  if (!result) {
    return next(new ApiError("Show/Hide CV thất bại", 500));
  }
  return res.success({}, "Show/Hide CV thành công");
} catch (err) {
  return next(new ApiError("Lỗi khi cShow/Hide CV", 500));
}
};
