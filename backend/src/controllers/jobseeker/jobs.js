import ApiError from "../../utils/ApiError.js";
import {
  queryJobseekerGetJobDetail,
  queryGetListJobApplication,
  queryApplyToJob,
  queryGetListJobSaving,
  queryAddJobSaving,
  queryDeleteJobSaving,
} from "../../models/jobseekerModels.js";

export const jobseekerGetJobDetail = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
    const {  job_id } = req.query;

    if (!job_id || !profile_id) {
      return next(new ApiError("Thiếu thông tin công việc hoặc ID hồ sơ", 400));
    }

    const jobdetail = await queryJobseekerGetJobDetail(profile_id, job_id);
    if (!jobdetail) {
      return next(new ApiError("Không tìm thấy công việc", 404));
    }
    return res.success(
      jobdetail,
      `Lấy thông tin công việc ${job_id} thành công`
    );
  } catch (err) {
    return next(new ApiError(`Có lỗi khi lấy thông tin công việc: ${err.message}`, 500));
  }
};

export const getListJobApplication = async (req, res, next) => {
// console("getListJobApplication");
  try {
    const profile_id = req.user.id;
  // const profile_id = req.query.profile_id;
  // logger.debug("getListJobApplication", profile_id);
  if (!profile_id) {
    return next(new ApiError("Thiếu thông tin ID người dùng", 400));
  }
  const data = await queryGetListJobApplication(profile_id);
  if (!data) {
    return next(new ApiError("Không tìm thấy danh sách công việc đã ứng tuyển", 404));
  }
  return res.success(
    { jobs: data || [] },
    "Lấy danh sách công việc đã ứng tuyển thành công"
  );
}
  catch (err) {
    return next(new ApiError("Lỗi khi tìm kiếm bài đăng", 500));
  }
};

export const applyToJob = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
  const {job_id} = req.body;
// console("Apply job", profile_id, job_id);
  if (!job_id || !profile_id) {
    return next(new ApiError("Thiếu thông tin ID bài đăng hoặc ID người dùng", 400));
  }
  const success = await queryApplyToJob(profile_id,job_id);
  if (success) {
    return res.success({}, "Ứng tuyển thành công");
  }
  return next(new ApiError("Ứng tuyển không thành công", 400));
}
  catch (err) {
    return next(new ApiError("Lỗi khi ứng tuyển công việc", 500));
  }
};

export const getListJobSaving = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
  if (!profile_id) {
    return next(new ApiError("Thiếu thông tin ID người dùng", 400));
  }
  const data = await queryGetListJobSaving(profile_id);
  if (!data) {
    return next(new ApiError("Không tìm thấy thông tin bài đăng đã lưu", 404));
  }
  return res.success(
    { jobs: data || [] },
    "Lấy danh sách bài đăng đã lưu thành công"
  );
}
  catch (err) {
    return next(new ApiError("Lỗi khi tìm kiếm bài đăng đã lưu", 500));
  }
};

export const addJobSaving = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
  const {job_id} = req.body;

  if (!job_id || !profile_id) {
    return next(new ApiError("Thiếu thông tin ID bài đăng hoặc ID người dùng", 400));
  }
  const success = await queryAddJobSaving(profile_id,job_id);
  if (success) {
    return res.success({}, "Lưu bản tin công việc thành công");
  }
  return next(new ApiError("Lưu bản tin không thành công", 400));

}
  catch (err) {
    return next(new ApiError("Lỗi khi lưu bản tin", 500));
  }
};

export const deleteJobSaving = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
  const {job_id} = req.body;
  if (!job_id || !profile_id) {
    return next(new ApiError("Thiếu thông tin ID bài đăng hoặc ID người dùng", 400));
  }
  const success = await queryDeleteJobSaving(profile_id,job_id);
  if (success) {
    return res.success({}, "Xóa lưu bản tin thành công");
  }
  return next(new ApiError("Xóa lưu bản tin không thành công", 400));
}
  catch (err) {
    return next(new ApiError("Lỗi khi xóa lưu bản tin", 500));
  }
};
