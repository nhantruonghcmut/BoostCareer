import ApiError from "../../utils/ApiError.js";
import {
  queryGetListJobApplication,
  queryRejectJobApplication,
} from "../../models/employerModels.js";

export const getListJobApplication = async (req, res, next) => {
  try {
    const employer_id= req.user.id;

    if (!employer_id) {
      return next(new ApiError("Thiếu ID công ty", 400));
    }

    const data = await queryGetListJobApplication(employer_id);

    return res.success(
       data || [],
      "Lấy danh sách đơn ứng tuyển thành công"
    );
  } catch (err) {
    return next(new ApiError("Lỗi khi lấy danh sách đơn ứng tuyển", 500));
  }
};

export const rejectJobApplication = async (req, res, next) => {
  try {
    const employer_id= req.user.id;
    const { job_id,jobseeker_id} = req.body;

    if (!jobseeker_id || !employer_id) {
      return next(new ApiError("Thiếu thông tin đơn ứng tuyển hoặc công ty", 400));
    }

    const result = await queryRejectJobApplication(employer_id,job_id,jobseeker_id);

    if (!result) {
      return next(new ApiError("Từ chối đơn ứng tuyển thất bại", 500));
    }

    return res.success({ },"Từ chối đơn ứng tuyển thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi từ chối đơn ứng tuyển", 500));
  }
};
