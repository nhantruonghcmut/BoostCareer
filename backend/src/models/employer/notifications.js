import logger from "../../utils/logger.js";
import db from "../../config/databaseConfig.js";

export const queryAddNotification = async (employer_id, jobseeker_id, job_id) => {
  try {



    
  } catch (error) {
    logger.error("Error saving candidate:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

export const queryGetNotification = async (employer_id) => {
try {
const [result] = await db.query(
  `SELECT 
  notification_id,
  notification_type,
  is_read,
  CASE  
        WHEN notification_type = 'review' THEN "Có lượt mới đánh giá công ty"
        WHEN notification_type = 'follow' THEN "Có lượt mới theo dõi công ty"
        WHEN notification_type = 'application' THEN "Có ứng viên mới ứng tuyển"
  END AS type_name,
  content,
  is_read,
  created_at,
  CASE  
        WHEN notification_type = 'review' THEN "Anonymous"
        ELSE p.full_name
  END AS entity_name,
  CASE  
        WHEN notification_type = 'review' THEN "Anonymous"
        ELSE notification.entity_id
  END AS entity_id,
  CASE  
        WHEN notification_type = 'review' THEN "Anonymous"
        ELSE uj.avatar
  END AS entity_logo
FROM notification 
LEFT JOIN user_jobseeker uj ON uj.jobseeker_id = notification.entity_id
LEFT JOIN profile_jobseeker p ON p.profile_id = notification.entity_id  
WHERE recipient_id = ? 
ORDER BY create_at DESC;`,[employer_id]
);
return result;


}
catch (error) {
  logger.error("Error in queryGetNotification:", error);
  throw error;
};
};

export const queryUpdateReadNotification = async (employer_id, notification_id) => {
  try {
    logger.debug(" queryUpdateReadNotification employer_id", employer_id);
    const [result] = await db.query(
      `UPDATE notification SET is_read = 1 WHERE recipient_id = ? AND notification_id = ?;`,
      [employer_id, notification_id]
    );
    return result.affectedRows > 0; // Trả về true nếu cập nhật thành công
  } catch (error) {
    logger.error("Error updating notification:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
}
