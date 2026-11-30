import logger from "../../utils/logger.js";
import ApiError from "../../utils/ApiError.js";
import {
  queryGetListJobByUser,
  queryGetJobDetailByUser,
  queryAddJobByUser,
  queryUpdateJobByUser,
  queryDeleteJobByUser,
} from "../../models/employerModels.js";

export const getListJobByUser = async (req, res, next) => {
  try {
    const employer_id = req.user.id;

    if (!employer_id) {
      return next(new ApiError("Thiếu ID nhà tuyển dụng", 400));
    }
    const data = await queryGetListJobByUser(employer_id);

    return res.success(
      { jobs: data || [] },
      "Lấy danh sách việc làm thành công"
    );
  } catch (err) {
    return next(new ApiError("Lỗi khi lấy danh sách việc làm", 500));
  }
};

export const getJobDetailByUser = async (req, res, next) => {
  try {
    const employer_id = req.user.id;
    const { job_id } = req.query;

    if (!job_id || !employer_id) {
      return next(new ApiError("Thiếu thông tin ID bài đăng hoặc nhà tuyển dụng", 400));
    }

    const data = await queryGetJobDetailByUser(job_id, employer_id);

    if (!data) {
      return next(new ApiError("Không tìm thấy bài đăng", 404));
    }

    return res.success(data[0], "Lấy chi tiết bài đăng thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi lấy chi tiết bài đăng", 500));
  }
};

export const addJobByUser = async (req, res, next) => {
  try {
    const employer_id = req.user.id;
    const data = req.body;

    if (!data || !employer_id) {
      return next(new ApiError("Thiếu thông tin bài đăng", 400));
    }

    const job_id = await queryAddJobByUser({...data, employer_id});

    if (!job_id) {
      return next(new ApiError("Đăng bài thất bại", 500));
    }

    return res.success({ job_id }, "Đăng bài thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi đăng bài tuyển dụng", 500));
  }
};

export const updateJobByUser = async (req, res, next) => {
  try {
    const employer_id = req.user.id;
    const data = req.body;

    if (!data) {
      return next(new ApiError("Thiếu thông tin bài đăng", 400));
    }

    const result = await queryUpdateJobByUser({...data, employer_id});
    if (!result) {
      return next(new ApiError("Cập nhật bài đăng thất bại", 500));
    }

    return res.success({ }, "Cập nhật bài đăng thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi cập nhật bài đăng", 500));
  }
};

export const deleteJobByUser = async (req, res, next) => {
  try {
    const employer_id = req.user.id;
    const {job_id } = req.body;
    // logger.debug("deleteJobByUser", req.query);
    if (!job_id || !employer_id) {
      return next(new ApiError("Thiếu thông tin ID bài đăng hoặc nhà tuyển dụng", 400));
    }

    const result = await queryDeleteJobByUser(employer_id,job_id);

    if (!result) {
      return next(new ApiError("Xóa bài đăng thất bại", 404));
    }

    return res.success({ job_id }, "Xóa bài đăng thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi xóa bài đăng", 500));
  }
};
