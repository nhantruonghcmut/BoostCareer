import db from "../../config/databaseConfig.js";
import logger from "../../utils/logger.js";

export const queryGetListJobForInvite = async (employer_id, jobseeker_id) => {
  try {
    const [listJob] = await db.query(
      ` SELECT COALESCE(
  JSON_ARRAYAGG(
    JSON_OBJECT(
      'job_id', j.job_id,
      'title', j.title,  
      'date_post', j.date_post,
      'date_expi', j.date_expi,  
      'work_location_name', loc.city_name,
      'isInvited', CASE WHEN lei.job_id IS NOT NULL THEN TRUE ELSE FALSE END
    )
  ), JSON_ARRAY()) AS list_job
        
FROM
  (SELECT * FROM job WHERE employer_id = ? AND status_ = 1 AND date_expi > NOW()) AS j    
 LEFT  JOIN catalog_city loc ON j.work_location = loc.city_id
  LEFT JOIN logs_employer_invitation lei ON j.job_id = lei.job_id AND lei.jobseeker_id = ?;
      `,
      [employer_id, jobseeker_id]
    );
    return listJob[0].list_job;
  } catch (error) {
    logger.error("Error getting list job by user:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

export const queryInviteJobseekerApply = async (employer_id, jobseeker_id, job_ids) => {
  try {
    const create_at = new Date();
    for (const job_id of job_ids) {
      // xóa các reject ứng viên nếu có trước đó
      await db.query(
        `Update logs_jobseeker_apply_job set isreject=0 WHERE jobseeker_id = ? AND job_id = ?;`,
        [jobseeker_id, job_id]
      );
      const [result] = await db.query(
        `INSERT INTO logs_employer_invitation (employer_id, jobseeker_id, job_id, create_at) VALUES (?, ?, ?, ?);`,
        [employer_id, jobseeker_id, job_id, create_at]
      );
      const [result2] = await db.query(
        `INSERT INTO notification (recipient_id, notification_type, entity_id,content,is_read, created_at) VALUES (?, ?, ?, ?,?,?);`,
        [jobseeker_id,"invitation",employer_id,"Bạn vừa được nhà tuyển dụng mời ứng tuyển",0, create_at]
      );
      // logger.debug("result", result);
      if (result.affectedRows === 0 || result2.affectedRows === 0) {
        throw new Error("Failed to insert invite into database");
      }
    }
    return true; // Trả về true ok
  } catch (error) {
    logger.error("Error saving candidate:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

export const queryDeleteInvitation = async (employer_id, jobseeker_id, job_id) => {
  try {
    const [result] = await db.query(
      `
        DELETE FROM logs_employer_invitation WHERE employer_id = ? AND jobseeker_id = ? AND job_id = ?;
      `,
      [employer_id, jobseeker_id, job_id]
    );
    return result.affectedRows > 0; // Trả về true nếu có hàng bị xóa
  } catch (error) {
    logger.error("Error deleting candidate:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

export const queryGetListInvitaion = async (employer_id) => {
  try {
    const [result] = await db.query(
      `Select 
          uj.avatar,
          p.profile_id,
          p.full_name,
          j.job_id,
          j.title,
          j.date_expi,
          j.date_post,
          p.birthday,
          COALESCE((Select lrj.score from logs_employer_rate_jobseeker lrj where lrj.jobseeker_id = p.profile_id and lrj.employer_id = lei.employer_id),0) as score,
          COALESCE((Select lrj.content from logs_employer_rate_jobseeker lrj where lrj.jobseeker_id = p.profile_id and lrj.employer_id = lei.employer_id),'') as content,
          lei.create_at 
        from logs_employer_invitation lei 
              JOIN job j on lei.job_id = j.job_id
              JOIN user_ u on lei.jobseeker_id = u.user_id
              JOIN user_jobseeker uj on uj.jobseeker_id = u.user_id
              JOIN profile_jobseeker p on lei.jobseeker_id = p.profile_id
              where lei.employer_id = ?;`, [employer_id]
    );
    return result;
  } catch (error) {
    logger.error("Error Get Invitation candidate:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};
