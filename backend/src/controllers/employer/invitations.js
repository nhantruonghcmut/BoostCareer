import ApiError from "../../utils/ApiError.js";
import {
  queryInviteJobseekerApply,
  queryGetListInvitaion,
  queryDeleteInvitation,
  queryGetListJobForInvite,
} from "../../models/employerModels.js";

export const getListJobForInvite = async (req, res, next) => {
  try {
    const employer_id= req.user.id;
    const { jobseeker_id } = req.query;

    if (!employer_id, !jobseeker_id) {
      return next(new ApiError("Thiếu ID công ty/ ứng viên", 400));
    }

    const data = await queryGetListJobForInvite(employer_id, jobseeker_id);

    return res.success(
       data || [] ,
      "Lấy danh sách việc làm thành công"
    );
  } catch (err) {
    return next(new ApiError("Lỗi khi lấy danh sách việc làm", 500));
  }
};

export const getListInvitaion = async (req, res, next) => {
  try {
    const employer_id= req.user.id;
    if (!employer_id) {
      return next(new ApiError("Thiếu ID công ty", 400));
    }

    const data = await queryGetListInvitaion(employer_id);

    return res.success(
       data || [] ,
      "Lấy danh sách lời mời ứng tuyển thành công"
    );
  } catch (err) {
    return next(new ApiError("Lỗi khi lấy danh sách lời mời ứng tuyển", 500));
  }
}

export const deleteInvitation = async (req, res, next) => {
  try{
    const employer_id= req.user.id;
    const { jobseeker_id, job_id } = req.body;

    if (!employer_id || !jobseeker_id || !job_id) {
      return next(new ApiError("Thiếu thông tin công ty hoặc ứng viên hoặc job_id", 400));
    }

    const result = await queryDeleteInvitation(employer_id, jobseeker_id, job_id);

    if (!result) {
      return next(new ApiError("Xóa lời mời thất bại", 500));
    }
    return res.success({ }, "Xóa lời mời thành công");
  }
  catch (err) {
    return next(new ApiError("Lỗi khi xóa lời mời ứng tuyển", 500));
  }

};

export const inviteCandidateApply = async (req, res, next) => {
  try {
    const employer_id= req.user.id;
    const { jobseeker_id, job_ids } = req.body;

    if (!employer_id || !jobseeker_id || !job_ids) {
      return next(new ApiError("Thiếu thông tin công ty hoặc ứng viên hoặc job_id", 400));
    }

    const result = await queryInviteJobseekerApply(employer_id, jobseeker_id, job_ids);

    if (!result) {
      return next(new ApiError("Lưu ứng viên thất bại", 500));
    }

    return res.success({ }, "Lưu ứng viên thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi lưu thông tin ứng viên", 500));
  }
};
