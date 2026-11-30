import logger from "../../utils/logger.js";
import ApiError from "../../utils/ApiError.js";
import { uploadImgToS3_employer, deleteFileFromS3 } from "../../middlewares/imageUpload.js";
import {
  queryGetCompanyInformation,
  queryAddItemCompanyProfile,
  queryUpdateItemCompanyProfile,
  queryDeleteItemCompanyProfile,
  queryUpdateLogoImage,
  queryUpdateBackgroundImage,
} from "../../models/employerModels.js";

export const getCompanyInformation = async (req, res, next) => {
  try {
    const company_id = req.user.id;

    if (!company_id) {
      return next(new ApiError("Thiếu ID công ty", 400));
    }

    const data = await queryGetCompanyInformation(company_id);

    if (!data) {
      return next(new ApiError("Không tìm thấy thông tin công ty", 404));
    }

    return res.success(data, "Lấy thông tin công ty thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi lấy thông tin công ty", 500));
  }
};

export const addItemCompanyProfile = async (req, res, next) => {
  try {
    const  company_id= req.user.id;
    const {type,data} = req.body;

    if (!company_id || !type) {
      return next(new ApiError("Thiếu thông tin công ty hoặc loại hồ sơ", 400));
    }

    const result = await queryAddItemCompanyProfile(type,{...data,company_id});

    if (!result) {
      return next(new ApiError("Thêm thông tin hồ sơ thất bại", 500));
    }

    return res.success({}, "Thêm thông tin hồ sơ thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi thêm thông tin hồ sơ công ty", 500));
  }
};

export const updateItemCompanyProfile = async (req, res, next) => {
  try {
    const company_id= req.user.id;
    const {type,data} = req.body;

    if (!company_id|| !type) {
      return next(new ApiError("Thiếu thông tin công ty hoặc ID hồ sơ", 400));
    }

    const result = await queryUpdateItemCompanyProfile(type,{...data,company_id});

    if (!result) {
      return next(new ApiError("Cập nhật hồ sơ thất bại", 500));
    }

    return res.success({ }, "Cập nhật hồ sơ thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi cập nhật hồ sơ công ty", 500));
  }
};

export const deleteItemCompanyProfile = async (req, res, next) => {
  try {
    const company_id= req.user.id;
    const {type,id} = req.query;
    // logger.debug("deleteItemCompanyProfile", req.query);

    if (!company_id|| !type||!id) {
      return next(new ApiError("Thiếu thông tin ID hồ sơ hoặc công ty", 400));
    }


    const result = await queryDeleteItemCompanyProfile(type,company_id,id);
    // logger.debug("result tai controller", result);
    if (!result) {
      return next(new ApiError("Xóa hồ sơ thất bại", 404));
    }

    return res.success({ }, "Xóa hồ sơ thành công");
  } catch (err) {
    return next(new ApiError("Lỗi khi xóa hồ sơ công ty", 500));
  }
};

export const updateLogoImage = async (req, res, next) => {
  try {
    const company_id = req.user.id;
    const logoFile = req.file;

    logger.debug("Logo image update request received for company ID:", company_id);
    logger.debug("File information:", logoFile ? {
      originalname: logoFile.originalname,
      mimetype: logoFile.mimetype,
      size: logoFile.size
    } : "No file provided");

    if (!company_id) {
      return next(new ApiError("Thiếu ID công ty", 400));
    }

    if (!logoFile) {
      return next(new ApiError("Không có file ảnh được tải lên", 400));
    }

    // Upload ảnh lên S3
    logger.debug("Starting S3 upload for logo image...");
    try {
      const logoUrl = await uploadImgToS3_employer(logoFile, company_id);
      logger.debug("S3 upload successful, URL:", logoUrl);

      if (!logoUrl) {
        return next(new ApiError("Lỗi khi tải ảnh lên", 500));
      }

      // Cập nhật URL logo trong database
      logger.debug("Updating logo URL in database...");
      const result = await queryUpdateLogoImage(company_id, logoUrl);
      logger.debug("Database update result:", result);

      if (!result) {
        return next(new ApiError("Cập nhật logo thất bại", 500));
      }

      return res.success({ logo_url: logoUrl }, "Cập nhật logo thành công");
    } catch (uploadError) {
      logger.error("Error in image upload:", uploadError);
      return next(new ApiError(`Lỗi khi tải ảnh lên S3: ${uploadError.message}`, 500));
    }
  } catch (err) {
    logger.error("Error in updateLogoImage:", err);
    return next(new ApiError(`Lỗi khi cập nhật logo công ty: ${err.message}`, 500));
  }
};

export const updateBackgroundImage = async (req, res, next) => {
  try {
    const company_id = req.user.id;
    const bgFile = req.file;

    logger.debug("Background image update request received for company ID:", company_id);
    logger.debug("File information:", bgFile ? {
      originalname: bgFile.originalname,
      mimetype: bgFile.mimetype,
      size: bgFile.size
    } : "No file provided");

    if (!company_id) {
      return next(new ApiError("Thiếu ID công ty", 400));
    }

    if (!bgFile) {
      return next(new ApiError("Không có file ảnh được tải lên", 400));
    }

    // Upload ảnh lên S3
    logger.debug("Starting S3 upload for background image...");
    try {
      const bgUrl = await uploadImgToS3_employer(bgFile, company_id);
      logger.debug("S3 upload successful, URL:", bgUrl);

      if (!bgUrl) {
        return next(new ApiError("Lỗi khi tải ảnh lên", 500));
      }

      // Cập nhật URL ảnh bìa trong database
      logger.debug("Updating background URL in database...");
      const result = await queryUpdateBackgroundImage(company_id, bgUrl);
      logger.debug("Database update result:", result);

      if (!result) {
        return next(new ApiError("Cập nhật ảnh bìa thất bại", 500));
      }

      return res.success({ background_url: bgUrl }, "Cập nhật ảnh bìa thành công");
    } catch (uploadError) {
      logger.error("Error in image upload:", uploadError);
      return next(new ApiError(`Lỗi khi tải ảnh lên S3: ${uploadError.message}`, 500));
    }
  } catch (err) {
    logger.error("Error in updateBackgroundImage:", err);
    return next(new ApiError(`Lỗi khi cập nhật ảnh bìa công ty: ${err.message}`, 500));
  }
};
