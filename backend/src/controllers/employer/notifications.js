import ApiError from "../../utils/ApiError.js";
import {
  queryGetNotification,
  queryUpdateReadNotification,
} from "../../models/employerModels.js";

export const getNotification = async (req, res, next) => {
  try {
    const employer_id= req.user.id;

    if (!employer_id) {
      return next(new ApiError("Thiếu ID công ty", 400));
    }

    const data = await queryGetNotification(employer_id);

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
    const employer_id= req.user.id;
    const { notification_id } = req.body;

    if (!employer_id || !notification_id) {
      return next(new ApiError("Thiếu ID công ty/ thông báo", 400));
    }

    const result = await queryUpdateReadNotification(employer_id, notification_id);

    if (!result) {
      return next(new ApiError("Cập nhật thông báo thất bại", 500));
    }
    return res.success({ }, "Cập nhật thông báo thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi cập nhật thông báo", 500));
  }
}
