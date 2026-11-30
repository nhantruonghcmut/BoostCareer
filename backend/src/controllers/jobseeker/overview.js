import ApiError from "../../utils/ApiError.js";
import {
  queryGetOverview,
  queryGetJobsSuggestion,
} from "../../models/jobseekerModels.js";

export const getOverview = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
    const { days} = req.body;

    if (!profile_id || !days) {
      return next(new ApiError("Thiếu thông tin", 400));
    }

    const data = await queryGetOverview(profile_id, days);

    if (!data) {
      return next(new ApiError("Không tìm thấy thông tin tổng quan", 404));
    }

    return res.success(
       data || [] ,
      "Lấy thông tin tổng quan thành công"
    );
  } catch (err) {
    return next(new ApiError("Lỗi khi tìm kiếm thông tin tổng quan", 500));
  }
};

export const getJobsSuggestion = async (req, res, next) => {
  try {
    const profile_id = req.user.id;

    if (!profile_id) {
      return next(new ApiError("Thiếu thông tin ID người dùng", 400));
    }
    const data = await queryGetJobsSuggestion(profile_id);
    if (!data) {
      return next(new ApiError("Không tìm thấy thông tin công việc gợi ý", 404));
    }
    return res.success(
      { jobs: data || [] },
      "Lấy danh sách công việc gợi ý thành công"
    );
  } catch (err) {
    return next(new ApiError("Lỗi khi tìm kiếm công việc gợi ý", 500));
  }
};
