import db from "../../config/databaseConfig.js";
import logger from "../../utils/logger.js";

export const queryGetListJobApplication = async (employer_id) => {
  try {
    const [result] =  await db.query(
    ` SELECT 
        ljaj.job_id,
        p.profile_id,
        p.full_name,
        p.birthday,
        j.title,
        p.year_exp,
        u.email,
        e.avatar,
        ljaj.create_at,
        ljaj.isreject,
        e.is_open_for_job,
        COALESCE((Select lrj.score from logs_employer_rate_jobseeker lrj where lrj.jobseeker_id = p.profile_id and lrj.employer_id = j.employer_id),0) as score,
        COALESCE((Select lrj.content from logs_employer_rate_jobseeker lrj where lrj.jobseeker_id = p.profile_id and lrj.employer_id = j.employer_id),'') as content,
        COUNT(*) OVER() AS total_count
      FROM 
          (select * from job where employer_id = ?) AS j
      JOIN
          logs_jobseeker_apply_job ljaj on ljaj.job_id = j.job_id
      JOIN
        user_ u on u.user_id = ljaj.jobseeker_id 
      JOIN 
          user_jobseeker AS e ON e.jobseeker_id = ljaj.jobseeker_id 
      JOIN
          profile_jobseeker AS p ON ljaj.jobseeker_id = p.profile_id
      where ljaj.isreject=0;`,[employer_id]);
      return result;

  } catch (error) {
    logger.error("Error get candidate applied:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

export const queryRejectJobApplication = async (employer_id, job_id, jobseeker_id) => {
  try {
const [result] = await db.query(
    `UPDATE logs_jobseeker_apply_job SET isreject = 1 WHERE job_id = ? AND jobseeker_id = ?;`,
    [job_id, jobseeker_id]
  );
  if (result.affectedRows === 0) {
    throw new Error("Failed to update application status in database");
  }
  return true; // Trả về true nếu cập nhật thành công
  } catch (error) {
    logger.error("Error saving candidate:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};
