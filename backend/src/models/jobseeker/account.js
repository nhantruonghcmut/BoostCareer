import db from "../../config/databaseConfig.js";
import logger from "../../utils/logger.js";

export const queryChangePassword = async (jobseeker_id, newPassword) => {
  try {
    const [result] = await db.query(
      `UPDATE user_ SET password_ = ? WHERE user_id = ?;`,
      [newPassword, jobseeker_id]
    );
    return result.affectedRows > 0; // Trả về true nếu cập nhật thành công
  } catch (error) {
    logger.error("Error updating password:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};
