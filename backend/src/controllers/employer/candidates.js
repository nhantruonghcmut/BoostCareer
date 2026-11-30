import logger from "../../utils/logger.js";
import ApiError from "../../utils/ApiError.js";
import {
  queryGetListJobseekerBySearch,
  queryGetJobseekerDetail,
  queryGetListCandidateSaving,
  querySaveCandidate,
  queryRateCandidate,
  queryDeleteCandidate,
} from "../../models/employerModels.js";

export const getListJobseekerBySearch = async (req, res, next) => {
  try {
    const searchData = req.query;
    // logger.debug("searchData", searchData);
    if (!searchData) {
      return next(new ApiError("Thiếu thông tin tìm kiếm", 400));
    }
    const paging_size = Number(searchData?.paging_size) || 10;

    const data = await queryGetListJobseekerBySearch(searchData);

    const total_count = data.length > 0 ? data[0].total_count : 0;
    const totalPages = Math.ceil(total_count / paging_size);

    return res.success(
      { jobseekers: data || [], totalPages,total_count },
      "Tìm kiếm ứng viên thành công"
    );
  } catch (err) {
    return next(new ApiError("Lỗi khi tìm kiếm ứng viên", 500));
  }
};

export const getJobseekerDetail = async (req, res, next) => {
  try {
    const employer_id = req.user.id;
    const {jobseeker_id} = req.query;

    if (!jobseeker_id || !employer_id) {
      return next(new ApiError("Thiếu ID ứng viên", 400));
    }
    const data = await queryGetJobseekerDetail(employer_id,jobseeker_id);

    if (!data) {
      return next(new ApiError("Không tìm thấy thông tin ứng viên", 404));
    }

    return res.success(data, "Lấy thông tin ứng viên thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi lấy thông tin ứng viên", 500));
  }
};

export const getJobseekerCV = async (req, res, next) => {
  try {
    const jobseeker_id = req.query.jobseeker_id;

    if (!jobseeker_id) {
      return next(new ApiError("Thiếu ID ứng viên", 400));
    }
    const data = await queryGetJobseekerCV(jobseeker_id);

    if (!data) {
      return next(new ApiError("Không tìm thấy CV của ứng viên", 404));
    }

    return res.success(data, "Lấy CV ứng viên thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi lấy CV ứng viên", 500));
  }
};

export const getListCandidate = async (req, res, next) => {
  try {
    const employer_id= req.user.id;

    if (!employer_id) {
      return next(new ApiError("Thiếu ID công ty", 400));
    }

    const data = await queryGetListCandidateSaving(employer_id);

    return res.success(
   data || [] ,
      "Lấy danh sách lưu ứng viên thành công"
    );
  } catch (err) {
    return next(new ApiError("Lỗi khi lấy danh sách lưu ứng viên", 500));
  }
};

export const saveCandidate = async (req, res, next) => {
  try {
    const employer_id= req.user.id;
    const { jobseeker_id } = req.body;

    if (!employer_id || !jobseeker_id) {
      return next(new ApiError("Thiếu thông tin công ty hoặc ứng viên", 400));
    }

    const result = await querySaveCandidate(employer_id, jobseeker_id);

    if (!result) {
      return next(new ApiError("Lưu ứng viên thất bại", 500));
    }

    return res.success({ }, "Lưu ứng viên thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi lưu thông tin ứng viên", 500));
  }
};

export const rateCandidate = async (req, res, next) => {
  try {
    const employer_id= req.user.id;
    const {type, application_id, rating, content } = req.body;

    if (!application_id || !employer_id || rating === undefined || !type) {
      return next(new ApiError("Thiếu thông tin đánh giá", 400));
    }

    const result = await queryRateCandidate(type, application_id, employer_id, rating, content);

    if (!result) {
      return next(new ApiError("Đánh giá ứng viên thất bại", 500));
    }

    return res.success({ }, "Đánh giá ứng viên thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi đánh giá ứng viên", 500));
  }
};

export const deleteCandidate = async (req, res, next) => {
  try {
    const employer_id= req.user.id;
    const { jobseeker_id } = req.body;

    if (!employer_id || !jobseeker_id) {
      return next(new ApiError("Thiếu thông tin công ty hoặc ứng viên", 400));
    }

    const result = await queryDeleteCandidate(employer_id, jobseeker_id);

    if (!result) {
      return next(new ApiError("Xóa ứng viên đã lưu thất bại", 404));
    }

    return res.success({}, "Xóa ứng viên đã lưu thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi xóa ứng viên đã lưu", 500));
  }
};
