import ApiError from "../../utils/ApiError.js";
import bcrypt from "bcrypt";
import logger from "../../utils/logger.js";
import { queryChangePassword } from "../../models/jobseekerModels.js";

export const changePassword = async (req, res, next) => {
  try {
    const jobseeker_id= req.user.id;
    logger.debug("req.body", req.body);
    const { newPassword } = req.body;

    if (!jobseeker_id || !newPassword) {
      return next(new ApiError("Thiếu thông tin công ty/ mật khẩu", 400));
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const result = await queryChangePassword(jobseeker_id, hashedPassword);
    if (!result) {
      return next(new ApiError("Cập nhật mật khẩu thất bại", 500));
    }
    return res.success({ }, "Cập nhật mật khẩu thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi cập nhật mật khẩu", 500));
  }
}
