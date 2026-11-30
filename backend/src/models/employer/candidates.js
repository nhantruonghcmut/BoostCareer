import db from "../../config/databaseConfig.js";
import logger from "../../utils/logger.js";

export const queryGetListJobseekerBySearch = async (searchData) => {
  const {
    job_function_id = null,
    level_id = null,
    year_exp = null,
    age_min = null,
    age_max = null,
    gender = null,
    language_id = null,
    education_id = null,
    paging_size = 10,
    active_page = 1,
    skill_id = null,
    sort_by = "latest",
    ...props
  } = searchData;
  const status_ = 1;
  let query = `
    SELECT 
    p.profile_id,
    p.full_name,
    p.title,
    p.year_exp,
    p.career_target,
    u.email,
    u.phone_number,
    e.status_ ,
    e.avatar,
    e.is_open_for_job,
    i.job_function_name,
    cl.level_name, 
    COALESCE((Select avg(lrj.score) from logs_employer_rate_jobseeker lrj where lrj.jobseeker_id = p.profile_id),0) as score,
    COUNT(*) OVER() AS total_count
FROM 
    user_ AS u
JOIN 
    user_jobseeker AS e ON u.user_id = e.jobseeker_id
JOIN
    profile_jobseeker AS p ON u.user_id = p.profile_id
JOIN 
    catalog_job_function AS i ON i.job_function_id= p.job_function_id
JOIN
    catalog_level AS cl ON cl.level_id = p.level_id
    `;

  const conditions = [];
  const values = [];
  if (education_id) {
    query += `JOIN
    (select * from profile_education where profile_education.education_id >=?) as pedu ON p.profile_id = pedu.profile_id`;
    values.push(education_id);
  }
  if (job_function_id) {
    conditions.push(`i.job_function_id = ?`);
    values.push(job_function_id);
  }

  if (level_id) {
    conditions.push(`p.level_id =?`);
    values.push(level_id);
  }
  if (age_min) {
    conditions.push(`YEAR(CURDATE()) - YEAR(p.birthday) >=?`);
    values.push(age_min);
  }
  if (age_max) {
    conditions.push(`YEAR(CURDATE()) - YEAR(p.birthday) <=?`);
    values.push(age_max);
  }

  if (gender) {
    conditions.push(`p.gender = ? `);
    values.push(gender);
  }
  if (status_) {
    conditions.push(`e.status_ = ? `);
    values.push(status_);
  }
  if (language_id) {
    query += `JOIN profile_language as plang ON p.profile_id = plang.profile_id`;
    conditions.push(`plang.language_id =?`);
    values.push(language_id);
  }

  if (year_exp) {
    switch (year_exp) {
      case "0": {
        conditions.push(`p.year_exp <= ?`);
        values.push(1);
        break;
      }
      case "1": {
        conditions.push(`p.year_exp >=?`);
        conditions.push(`p.year_exp <=?`);
        values.push(1);
        values.push(3);
        break;
      }
      case "2": {
        conditions.push(`p.year_exp >=?`);
        conditions.push(`p.year_exp <=?`);
        values.push(3);
        values.push(5);
        break;
      }
      case "3": {
        conditions.push(`p.year_exp >=?`);
        values.push(5);
        break;
      }
      case "4": {
        conditions.push(`p.year_exp >=?`);
        values.push(10);
        break;
      }
    }
  }
  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }
  if (sort_by) {
    if (sort_by === "latest") {
      query += ` ORDER BY p.create_at DESC `;
    } else if (sort_by === "complete") {
      query += ` ORDER BY p.percent_complete ASC`;
    } else if (sort_by === "rating") {
      query += ` ORDER BY score DESC`;
    }
  }
  query += ` LIMIT ? OFFSET ?;`;
  values.push(Number(paging_size));
  values.push((Number(active_page) - 1) * Number(paging_size));
  // logger.debug("query", query);
  // logger.debug("values", values);
  const [result] = await db.query(query, values);
  return result;
};

export const queryGetJobseekerDetail = async (employer_id, jobseeker_id) => {
  let connection;
  try {
    connection = await db.getConnection(); // Lấy kết nối từ pool
    await connection.beginTransaction(); // Bắt đầu giao dịch
    const create_at = new Date();
    const [jobseeker_detail] = await db.query(
      `
      select
      js.avatar,
      pjs.*,
      u.email,
      js.is_open_for_job,
      u.phone_number,
      (select cl.level_name from catalog_level cl where pjs.level_id = cl.level_id) as level_name,
      (select cc.city_name from catalog_city cc where pjs.city_id = cc.city_id) as work_expected_place,
      (COALESCE ((select 
            JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'major', pe.major,
                        'school', pe.school,
                        'from_', pe.from_,
                        'to_', pe.to_
                    )
              )
            from  profile_education pe where js.jobseeker_id = pe.profile_id),JSON_ARRAY())) 
		AS education_info,
      (COALESCE ((select 
            JSON_ARRAYAGG(
              JSON_OBJECT(
                  'certification', pcer.certifications,
                  'month', pcer.month_
              )
              )
              from  profile_certification pcer where js.jobseeker_id = pcer.profile_id
              ),JSON_ARRAY())
          ) 
	  AS certification_info,            
      (COALESCE ((SELECT          
					  JSON_ARRAYAGG(
							  JSON_OBJECT(
								  'exp_title', pexp.exp_title,
								  'exp_from', pexp.exp_from,
								  'exp_to', pexp.exp_to,
								  'exp_company', pexp.exp_company,
								  'exp_description', pexp.exp_description
							  )
						  )  
          FROM  profile_experience pexp where js.jobseeker_id = pexp.profile_id),JSON_ARRAY() ))
		AS experience_info,  
		(COALESCE (( SELECT 
                JSON_ARRAYAGG(
                              JSON_OBJECT(
                                  'project_name', ppro.project_name,
                                  'project_from', ppro.project_from,
                                  'project_to', ppro.project_to,
                                  'project_description', ppro.project_description
                              )
                          ) 
           from profile_project ppro where js.jobseeker_id = ppro.profile_id) , JSON_ARRAY()))
		AS project_info,
      (COALESCE(( SELECT 
            JSON_ARRAYAGG(
                    JSON_OBJECT(
                      'skill_id', pski2.skill_id,
                      'skill_name', ctag.tags_content
                    )
                )            
            from 
              (select * from profile_skill pski where js.jobseeker_id = pski.profile_id) pski2
              join catalog_tags ctag on pski2.skill_id=ctag.tag_id),JSON_ARRAY())) 
		AS skill_info,
      COALESCE(active_cv.cv_link, '') AS cv_link,
      active_cv.cv_name,
      (COALESCE( (select JSON_ARRAYAGG(
              JSON_OBJECT(
                  'language_id', plt.language_id,
                  'language_name', pltc.language_name,
                  'metric_display', pltc.metric_display,
                  'language_metrict', pltc.language_metrict
              )
          )
           from 
           (select * from profile_language pl where pl.profile_id = js.jobseeker_id) as plt
           JOIN catalog_language pltc ON pltc.language_id = plt.language_id), JSON_ARRAY())) 
		AS language_info         
      from user_jobseeker js
      join profile_jobseeker pjs on js.jobseeker_id = pjs.profile_id
      join user_ u on js.jobseeker_id = u.user_id
      LEFT JOIN profile_cv active_cv ON active_cv.cv_id = (
        SELECT MAX(cv_id) FROM profile_cv WHERE profile_id = js.jobseeker_id AND isactive = 1
      )
      where js.jobseeker_id = ?;
      `,
      [jobseeker_id]
    );

    //{ nguyên cụm lấy data rating}
    const [summaryStats] = await db.query(
      `SELECT 
        COUNT(*) as total_ratings,
        round(AVG(score),1) as average_score
      FROM 
        logs_employer_rate_jobseeker
      WHERE 
        jobseeker_id = ?`,
      [jobseeker_id]
    );
    const [ratings] = await db.query(
      `SELECT 
        score, 
        COUNT(*) as count_ratings
      FROM 
        logs_employer_rate_jobseeker
      WHERE 
        jobseeker_id = ?
      GROUP BY 
        score
      ORDER BY 
        score DESC`,
      [jobseeker_id]
    );
    const [employerRating] = await db.query(
      `SELECT * from logs_employer_rate_jobseeker WHERE jobseeker_id= ? and employer_id = ?`,
      [jobseeker_id, employer_id]
    );
    // logger.debug("employerRating", employerRating);
    const fullRatingScale = [5, 4, 3, 2, 1].map((score) => {
      if (!ratings || !ratings.length) {
        return {
          score: score,
          count_ratings: 0,
        };
      }
      const existingRating = ratings.find((r) => r.score === score);
      return {
        score: score,
        count_ratings: existingRating ? existingRating.count_ratings : 0,
      };
    });
    const ratingData = {
      score: fullRatingScale,
      total_ratings: summaryStats[0].total_ratings || 0,
      averageScore: summaryStats[0].average_score || 0,
      create_at: employerRating[0] ? employerRating[0].create_at : null,
      employer_id: employer_id,
      employer_coment: employerRating[0] ? employerRating[0].content : null,
      employer_score: employerRating[0] ? employerRating[0].score : null,
    };
    //{ kết thúc cụm lấy data rating}

    // thêm vào logs, kiểm tra xem đã có chưa: nếu có rồi thì chỉ update ngày xem
    const [checkLogsView] = await db.query(
      `SELECT * FROM logs_employer_view_jobseeker WHERE employer_id = ? and jobseeker_id = ?`,
      [employer_id, jobseeker_id]
    );
    logger.debug("checkLogsView", checkLogsView);
    const [checkLogsSave] = await db.query(
      `SELECT * FROM logs_employer_save_jobseeker WHERE employer_id = ? and jobseeker_id = ?`,
      [employer_id, jobseeker_id]
    );
    const isSaved = checkLogsSave.length > 0 ? true : false;

    if (checkLogsView.length > 0) {
      logger.debug("update view");
      const [logs] = await db.query(
        `
                  UPDATE logs_employer_view_jobseeker set create_at =? WHERE employer_id=? AND jobseeker_id=? ;
                  `,
        [create_at, employer_id, jobseeker_id]
      );

      if (logs.affectedRows === 0) {
        throw new Error("Failed to insert logs into database");
      }
    } else {
      const [logs] = await db.query(
        `
      INSERT INTO logs_employer_view_jobseeker (employer_id, jobseeker_id, create_at) VALUES (?, ?, ?)
      `,
        [employer_id, jobseeker_id, create_at]
      );
      if (logs.affectedRows === 0) {
        // throw new Error("Failed to insert logs into database");
        return null;
      }
    }
    // THÊM NOTIFICATION CHO JOBSEEKER
    const [id] = await db.query(
      `INSERT INTO notification (recipient_id, notification_type, entity_id, content,created_at) VALUES (?, ?, ?, ?,?)`,
    [jobseeker_id, "employer_view_jobseeker", employer_id, `Bạn vừa được nhà tuyển dụng xem hồ sơ`,create_at]
    );
    if (!id.insertId)
      // throw new Error("Failed to insert notification into database");
      return null;
    await connection.commit(); // Cam kết giao dịch
    return {
      ...jobseeker_detail[0],
      ratingData,
      score: ratingData.averageScore,
      isSaved: isSaved,
    };
  } catch (error) {
    // Chỉ rollback khi connection đã được khởi tạo
    if (connection) {
      await connection.rollback();
    }
    logger.error("Error getting jobseeker detail:", error);
    // throw error;
    return null;
  } finally {
    // Chỉ release khi connection đã được khởi tạo
    if (connection) {
      connection.release();
    }
  }
};

export const queryGetListCandidateSaving = async (employer_id) => {
  try {
    const [listCandidate] = await db.query(
      `select 
        (select avatar from user_jobseeker us where us.jobseeker_id = pj.profile_id) as avatar,
        pj.profile_id,
        pj.full_name,
        pj.year_exp,
        pj.title,
        pj.birthday,
        u.email,
        u.phone_number,
        log.create_at,
        COALESCE((Select lrj.score from logs_employer_rate_jobseeker lrj where lrj.jobseeker_id = pj.profile_id and lrj.employer_id = log.employer_id),0) as score,
        COALESCE((Select lrj.content from logs_employer_rate_jobseeker lrj where lrj.jobseeker_id = pj.profile_id and lrj.employer_id = log.employer_id),'') as content
       from  
       (SELECT * from logs_employer_save_jobseeker where employer_id = ?) log
      JOIN profile_jobseeker pj on log.jobseeker_id = pj.profile_id
      JOIN user_ u on u.user_id = pj.profile_id;
      `,
      [employer_id]
    );
    return listCandidate;
  } catch (error) {
    logger.error("Error getting list candidate:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

export const querySaveCandidate = async (employer_id, jobseeker_id) => {
  try {
    const create_at = new Date();
    const [result] = await db.query(
      `INSERT INTO logs_employer_save_jobseeker (employer_id, jobseeker_id,create_at) VALUES (?, ?,?);`,
      [employer_id, jobseeker_id, create_at]
    );
    return result.affectedRows > 0;
  } catch (error) {
    logger.error("Error saving candidate:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

export const queryRateCandidate = async (
  type,
  application_id,
  employer_id,
  rating,
  content
) => {
  try {
    const create_at = new Date();
    if (type === "update") {
      const [result] = await db.query(
        `UPDATE logs_employer_rate_jobseeker SET score = ?, content = ?, create_at = ? WHERE employer_id = ? AND jobseeker_id = ?;`,
        [rating, content, create_at, employer_id, application_id]
      );
      return result.affectedRows > 0;
    } else if (type === "insert") {
      const [result] = await db.query(
        `INSERT INTO logs_employer_rate_jobseeker (employer_id, jobseeker_id, score, content,create_at) VALUES (?, ?,?,?,?);`,
        [employer_id, application_id, rating, content, create_at]
      );
      // logger.debug("result", result);
      return result.affectedRows > 0;
    }
    return false;
  } catch (error) {
    logger.error("Error saving candidate:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

export const queryDeleteCandidate = async (employer_id, jobseeker_id) => {
  try {
    const [result] = await db.query(
      `
        DELETE FROM logs_employer_save_jobseeker WHERE employer_id = ? AND jobseeker_id = ?;
      `,
      [employer_id, jobseeker_id]
    );
    return result.affectedRows > 0; // Trả về true nếu có hàng bị xóa
  } catch (error) {
    logger.error("Error deleting candidate:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};
