import ApiError from "../../utils/ApiError.js";
import {
  queryGetOverview,
} from "../../models/employerModels.js";

export const getOverview = async (req, res, next) => {
  try {
    const employer_id= req.user.id;
    const { days } = req.body;

    if (!employer_id || !days) {
      return next(new ApiError("Thiếu ID công ty/ ngày thống kê", 400));
    }

    const data = await queryGetOverview(employer_id, days);

    return res.success(
        data || [] ,
      "Lấy thông tin tổng quan thành công"
    );
  } catch (err) {
    return next(new ApiError("Lỗi khi lấy thông tin tổng quan", 500));
  }
};
