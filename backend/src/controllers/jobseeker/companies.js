import ApiError from "../../utils/ApiError.js";
import {
  queryAddCompanyReview,
  queryGetCompanyReview,
  queryUpdateCompanyReview,
  queryGetListCompanyFollowing,
  queryDeleteCompanyFollowing,
  queryAddCompanyFollowing,
} from "../../models/jobseekerModels.js";

export const addCompanyReview = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
    const { company_id, score,content } = req.body;
  if (!company_id || !profile_id || !score) {
    return next(new ApiError("Thiếu thông tin ID công ty hoặc ID người dùng", 400));
  }
  const success = await queryAddCompanyReview( profile_id,company_id, score,content);
  if (success) {
    return res.success({}, "Đánh giá công ty thành công");
  }
  return next(new ApiError("Đánh giá công ty không thành công", 400));
}
  catch (err) {
    return next(new ApiError("Lỗi khi đánh giá công ty", 500));
  }
};

export const getCompanyReview = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
    const { company_id } = req.query;
  if (!company_id || !profile_id) {
    return next(new ApiError("Thiếu thông tin ID công ty hoặc ID người dùng", 400));
  }
  const data = await queryGetCompanyReview( profile_id,company_id);
  if (!data) {
    return next(new ApiError("Không tìm thấy thông tin đánh giá công ty", 404));
  }
  return res.success(
    { reviews: data || [] },
    "Lấy danh sách đánh giá công ty thành công"
  );
}
catch (err) {
    return next(new ApiError("Lỗi khi tìm kiếm đánh giá công ty", 500));
  }
};

export const updateCompanyReview = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
    const { company_id, score,content } = req.body;
  if (!company_id || !profile_id || !score) {
    return next(new ApiError("Thiếu thông tin ID công ty hoặc ID người dùng", 400));
  }
  const success = await queryUpdateCompanyReview( profile_id,company_id, score,content);
  if (success) {
    return res.success({}, "Cập nhật đánh giá công ty thành công");
  }
  return next(new ApiError("Cập nhật đánh giá công ty không thành công", 400));
}
  catch (err) {
    return next(new ApiError("Lỗi khi cập nhật đánh giá công ty", 500));
  }
};

export const getListCompanyFollowing = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
  if (!profile_id) {
    return next(new ApiError("Thiếu thông tin ID người dùng", 400));
  }
  const data = await queryGetListCompanyFollowing(profile_id);
  // logger.debug("getListCompanyFollowing", data);
  if (!data) {
    return next(new ApiError("Không tìm thấy thông tin công ty đã theo dõi", 404));
  }
  return res.success(
    data,
    "Lấy danh sách công ty đã theo dõi thành công"
  );
}
  catch (err) {
    return next(new ApiError("Lỗi khi tìm kiếm công ty đã theo dõi", 500));
  }
};

export const deleteCompanyFollowing = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
  const {company_id} = req.body;
  if (!company_id || !profile_id) {
    return next(new ApiError("Thiếu thông tin ID công ty hoặc ID người dùng", 400));
  }
  const success = await queryDeleteCompanyFollowing( profile_id,company_id);
  if (success) {
    return res.success({}, "Bỏ theo dõi công ty thành công");
  }
    return next(new ApiError("Bỏ theo dõi công ty không thành công", 400));
}
  catch (err) {
    return next(new ApiError("Lỗi khi bỏ theo dõi công ty", 500));
  }
};

export const addCompanyFollowing = async (req, res, next) => {
  try {
    const profile_id = req.user.id;
  const {company_id} = req.body;
  if (!company_id || !profile_id) {
    return next(new ApiError("Thiếu thông tin ID công ty hoặc ID người dùng", 400));
  }
  const success = await queryAddCompanyFollowing(profile_id,company_id);
  if (success) {
  return res.success({}, "Theo dõi công ty thành công");
}
    return next(new ApiError("Theo dõi công ty không thành công", 400));
}
  catch (err) {
    return next(new ApiError("Lỗi khi thêm công ty theo dõi", 500));
  }
};
