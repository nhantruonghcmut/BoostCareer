import ApiError from "../../utils/ApiError.js";
import {
  queryGetNotification,
  queryUpdateReadNotification,
} from "../../models/jobseekerModels.js";

export const getNotification = async (req, res, next) => {
  try {
    const profile_id = req.user.id;

    if (!profile_id) {
      return next(new ApiError("Thiếu ID công ty", 400));
    }

    const data = await queryGetNotification(profile_id);

    return res.success(
       data || [] ,
      "Lấy danh sách thông báo thành công"
    );
  } catch (err) {
    return next(new ApiError("Lỗi khi lấy danh sách thông báo", 500));
  }
}

export const updateReadNotification = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
    const { notification_id } = req.body;

    if (!profile_id || !notification_id) {
      return next(new ApiError("Thiếu ID công ty/ thông báo", 400));
    }

    const result = await queryUpdateReadNotification(profile_id, notification_id);

    if (!result) {
      return next(new ApiError("Cập nhật thông báo thất bại", 500));
    }
    return res.success({ }, "Cập nhật thông báo thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi cập nhật thông báo", 500));
  }

}
