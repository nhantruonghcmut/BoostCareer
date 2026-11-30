import ApiError from "../../utils/ApiError.js";
import logger from "../../utils/logger.js";
import { uploadImgToS3_jobseeker } from "../../middlewares/imageUpload.js";
import {
  queryGetItemProfile,
  queryDeleteItemProfile,
  queryAddItemProfile,
  queryUpdateItemProfile,
  queryUpdateJobseekerProfileImage,
  updateProfileCompletionPercentage,
} from "../../models/jobseekerModels.js";

export const updateJobseekerProfileImage = async (req, res, next) => {
  try {
    const id = req.user.id;

    if (!id) {
      return next(new ApiError("Thiếu thông tin ID người dùng", 400));
    }

    if (!req.file) {
      return next(new ApiError("Không có file ảnh được tải lên", 400));
    }

    try {
      const imageUrl = await uploadImgToS3_jobseeker(req.file, id);
      const affectedRows = await queryUpdateJobseekerProfileImage(id, imageUrl);

      if (affectedRows === 0) {
        return next(new ApiError("Cập nhật ảnh đại diện không thành công", 400));
      }
      return res.success({}, "Cập nhật ảnh đại diện thành công");
    } catch (uploadErr) {
      return next(new ApiError(`Lỗi khi tải lên ảnh: ${uploadErr.message}`, 500));
    }
  } catch (err) {
    return next(new ApiError("Lỗi server khi cập nhật ảnh", 500));
  }
};

/**
 * Lấy thông tin hồ sơ theo loại
 */
export const getItemProfile = async (req, res, next) => {
  try {
    logger.debug("getItemProfile");
    const profile_id = req.user.id;
    const { type } = req.query;

    if (!type || !profile_id) {
      return next(new ApiError("Thiếu thông tin loại hồ sơ hoặc ID hồ sơ", 400));
    }

    const userInfor = await queryGetItemProfile(type, profile_id);
    return res.success(
      userInfor || [],
      `Lấy thông tin hồ sơ ${type} thành công`
    );
  } catch (err) {
    return next(new ApiError(`Có lỗi khi lấy thông tin hồ sơ: ${err.message}`, 500));
  }
};

/**
 * Cập nhật thông tin hồ sơ
 */
export const updateItemProfile = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
    const { type, data } = req.body;
    // logger.debug("updateItemProfile", type, data);
    if (!type || !data) {
      return next(new ApiError("Thiếu thông tin cần thiết", 400));
    }

    // if (!data.profile_id) {
    //   return next(new ApiError("Thiếu thông tin ID hồ sơ", 400));
    // }

    data.create_at = new Date();

    const result = await queryUpdateItemProfile(type, {...data,profile_id});

    if (!result) {
      return next(new ApiError("Cập nhật hồ sơ không thành công", 400));
    }
    return res.success({}, "Cập nhật hồ sơ thành công");
  } catch (err) {
    return next(new ApiError(`Lỗi khi cập nhật hồ sơ: ${err.message}`, 500));
  }
};

/**
 * Xóa thông tin hồ sơ
 */
export const deleteItemProfile = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
    const { type, data } = req.body;

    if (!type || !data) {
      return next(new ApiError("Thiếu thông tin cần thiết", 400));
    }

    if (!profile_id) {
      return next(new ApiError("Thiếu thông tin ID hồ sơ", 400));
    }

    const success = await queryDeleteItemProfile(type, {...data,profile_id});

    if (success) {
      return res.success({}, "Xóa thông tin hồ sơ thành công");
    }
      return next(new ApiError("Xóa thông tin hồ sơ không thành công", 400));
  } catch (err) {
    return next(new ApiError(`Lỗi khi xóa thông tin hồ sơ: ${err.message}`, 500));
  }
};

/**
 * Thêm thông tin hồ sơ
 */
export const addItemProfile = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
    const { type, data } = req.body;

    if (!type || !data) {
      return next(new ApiError("Thiếu thông tin cần thiết", 400));
    }

    if (!profile_id) {
      return next(new ApiError("Thiếu thông tin ID hồ sơ", 400));
    }

    data.create_at = new Date();

    const affectedRows = await queryAddItemProfile(type, {...data,profile_id});

    if (affectedRows === 0) {
      return next(new ApiError("Thêm thông tin hồ sơ không thành công", 400));
    }

    return res.success({}, "Thêm thông tin hồ sơ thành công");
  } catch (err) {
    return next(new ApiError(`Lỗi khi thêm thông tin hồ sơ: ${err.message}`, 500));
  }
};

/**
 * Recalculate and update profile completion percentage
 */
export const recalculateProfileCompletion = async (req, res, next) => {
  try {
    const profile_id = req.user.id;

    if (!profile_id) {
      return next(new ApiError("Thiếu thông tin ID hồ sơ", 400));
    }

    const percentage = await updateProfileCompletionPercentage(profile_id);

    return res.success(
      { percentage },
      "Cập nhật tỉ lệ hoàn thành hồ sơ thành công"
    );
  } catch (err) {
    return next(new ApiError(`Lỗi khi cập nhật tỉ lệ hoàn thành hồ sơ: ${err.message}`, 500));
  }
};
