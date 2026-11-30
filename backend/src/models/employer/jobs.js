import db from "../../config/databaseConfig.js";
import logger from "../../utils/logger.js";
import table_for_job from "../../config/table_for_job.js";

export const queryGetListJobByUser = async (employer_id) => {
  try {
    const [listJob] = await db.query(
      ` SELECT 
    j.job_id,
	  j.title, 
    j.employer_id,   
    j.date_post,
    j.date_expi,
    j.address,
    j.quantity,
    j.describle,
    j.working_time,
    j.working_type,
    j.views,
    j.salary_max,
    j.salary_min,
    j.require_experience,
    j.require_gender,
    j.require_marital_status,
    j.require_age_max,
    j.require_age_min,
    j.more_requirements,
    j.status_,
	  c.company_name,
    c.logo AS company_logo,
    c.background,
    ci.industry_id,
    ci.industry_name,
    func.job_function_id,
    func.job_function_name,
    loc.city_id,
    loc.city_name AS work_location_name,
    lvl.level_id,
    lvl.level_name AS job_level_name,
    j.require_education,
    edu.education_title,
    (SELECT COALESCE(
        JSON_ARRAYAGG(
            JSON_OBJECT(
				'skill_id', js.skill_id,
          'skill_name', cta.tags_content
            )
        ),JSON_ARRAY())  
      FROM 
      (select * from job_require_skill where job_require_skill.job_id = j.job_id) as js
      JOIN catalog_tags cta on cta.tag_id = js.skill_id) AS job_skills,
    (SELECT COALESCE(
        JSON_ARRAYAGG(
            JSON_OBJECT(
                'language_id', ctl.language_id,
                'language_name', ctl.language_name,
                'metric_display', ctl.metric_display )
          ), JSON_ARRAY())
      FROM
        (select * from job_require_language where job_require_language.job_id = j.job_id) as jrl 
      JOIN
        catalog_language ctl ON ctl.language_id = jrl.language_id) AS languages,
     (SELECT COALESCE(
        JSON_ARRAYAGG(
            JSON_OBJECT(
                'certification', jrc.certification)
            ), JSON_ARRAY())
            FROM job_require_certification jrc
            where jrc.job_id = j.job_id
            ) as certification         
  FROM
      (select * from job where employer_id =?) as j
  JOIN
      company c ON j.employer_id = c.company_id
  LEFT JOIN
      catalog_industry ci ON j.industry_id = ci.industry_id
  LEFT JOIN
      catalog_job_function func ON j.job_function_id = func.job_function_id
  LEFT JOIN
      catalog_city loc ON j.work_location = loc.city_id    
  LEFT JOIN
      catalog_level lvl ON j.level_id = lvl.level_id
  LEFT JOIN
      catalog_education edu ON j.require_education = edu.education_id;
      `,
      [employer_id]
    );
    return listJob;
  } catch (error) {
    logger.error("Error getting list job by user:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

export const queryGetJobDetailByUser = async (job_id, employer_id) => {
  try {
    const [Job] = await db.query(
      ` SELECT 
    j.job_id,
	  j.title, 
    j.employer_id,   
    j.date_post,
    j.date_expi,
    j.address,
    j.quantity,
    j.describle,
    j.working_time,
    j.working_type,
    j.views,
    j.salary_max,
    j.salary_min,
    j.require_experience,
    j.require_gender,
    j.require_marital_status,
    j.require_age_max,
    j.require_age_min,
    j.more_requirements,
    j.status_,
	  c.company_name,
    c.logo AS company_logo,
    c.background,
    ci.industry_id,
    ci.industry_name,
    func.job_function_id,
    func.job_function_name,
    loc.city_id,
    loc.city_name AS work_location_name,
    lvl.level_id,
    lvl.level_name AS job_level_name,
    j.require_education,
    edu.education_title,
    (SELECT COALESCE(
        JSON_ARRAYAGG(
            JSON_OBJECT(
				'skill_id', js.skill_id,
          'skill_name', cta.tags_content
            )
        ),JSON_ARRAY())  
      FROM 
      (select * from job_require_skill where job_require_skill.job_id = j.job_id) as js
      JOIN catalog_tags cta on cta.tag_id = js.skill_id) AS job_skills,
    (SELECT COALESCE(
        JSON_ARRAYAGG(
            JSON_OBJECT(
                'language_id', ctl.language_id,
                'language_name', ctl.language_name,
                'metric_display', ctl.metric_display )
          ), JSON_ARRAY())
      FROM
        (select * from job_require_language where job_require_language.job_id = j.job_id) as jrl 
      JOIN
        catalog_language ctl ON ctl.language_id = jrl.language_id) AS languages,
     (SELECT COALESCE(
        JSON_ARRAYAGG(
            JSON_OBJECT(
                'certification', jrc.certification)
            ), JSON_ARRAY())
            FROM job_require_certification jrc
            where jrc.job_id = j.job_id
            ) as certification         
  FROM
      (select * from job where job_id=? and employer_id =? ) as j
  JOIN
      company c ON j.employer_id = c.company_id
  LEFT JOIN
      catalog_industry ci ON j.industry_id = ci.industry_id
  LEFT JOIN
      catalog_job_function func ON j.job_function_id = func.job_function_id
  LEFT JOIN
      catalog_city loc ON j.work_location = loc.city_id    
  LEFT JOIN
      catalog_level lvl ON j.level_id = lvl.level_id
  LEFT JOIN
      catalog_education edu ON j.require_education = edu.education_id;
      `,
      [ job_id, employer_id]
    );
    return Job;
  } catch (error) {
    logger.error("Error getting list job by user:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

export const queryAddJobByUser = async (data) => {
  let connection;
  if (
    typeof data !== "object" ||
    !data.employer_id ||
    !data.title ||
    !data.industry_id ||
    !data.job_function_id ||
    !data.describle ||
    !data.quantity
  ) {
    throw new Error("Missing required job information");
  }
  // Xử lý ngày tháng
  try {
    const employer_id = data.employer_id;
    const date_post_formatted = new Date(data.date_post || Date.now());
    const lastUpdatedOn = new Date();
    const date_expi = new Date(date_post_formatted);
    date_expi.setDate(date_expi.getDate() + 30); // 30 ngày sau ngày đăng
    data = {
      ...data,
      date_expi: date_expi,
      views: 0,
      lastUpdatedOn: lastUpdatedOn,
      date_post: date_post_formatted,
    };
    connection = await db.getConnection();
    await connection.beginTransaction();

    // Thêm thông tin job chính
    const availableFields = table_for_job.job.addItem.filter(
      (field) => data[field] !== undefined && data[field] !== null
    );
    let sql = `INSERT INTO job`;
    const fieldNames = availableFields.join(", ");
    sql += ` (${fieldNames}) VALUES (`;
    sql += availableFields.map(() => "?").join(", ") + ")";
    const values = availableFields.map((field) => data[field]);
    const [result] = await connection.query(sql, values);
    const job_id = result.insertId;

    logger.debug("job_id", job_id);
    if (!job_id) {
      throw new Error("Failed to insert job into database");
    }

    const { require_certification, require_language, require_skill } = data;
    // Xử lý chứng chỉ yêu cầu

    if (
      Array.isArray(require_certification) &&
      require_certification.length > 0
    ) {
      for (const cert of require_certification) {
        const [result] = await connection.query(
          `INSERT INTO job_require_certification (job_id, certification) VALUES (?,?)`,
          [job_id, cert]
        );
        if (result.affectedRows === 0) {
          throw new Error("Failed to insert certification into database");
        }
      }
    }

    // Xử lý ngôn ngữ yêu cầu
    if (Array.isArray(require_language) && require_language.length > 0) {
      for (const language_id of require_language) {
        const [result] = await connection.query(
          `INSERT INTO job_require_language (job_id, language_id) VALUES (?,?)`,
          [job_id, language_id]
        );
        if (result.affectedRows === 0) {
          throw new Error("Failed to insert education into database");
        }
      }
    }
    // Xử lý kỹ năng yêu cầu

    if (Array.isArray(require_skill) && require_skill.length > 0) {
      for (const skill_id of require_skill) {
        const [result] = await connection.query(
          `INSERT INTO job_require_skill (job_id, skill_id) VALUES (?,?)`,
          [job_id, skill_id]
        );
        if (result.affectedRows === 0) {
          throw new Error("Failed to insert skill into database");
        }
      }
    }

    await connection.commit();
    return job_id;
  } catch (error) {
    // Chỉ rollback khi connection đã được khởi tạo
    if (connection) {
      await connection.rollback();
    }
    logger.error("Error adding job:", error);
    throw error;
  } finally {
    // Chỉ release khi connection đã được khởi tạo
    if (connection) {
      connection.release();
    }
  }
};

export const queryUpdateJobByUser = async (data) => {
  let connection;
  const { job_id, employer_id } = data;
  if (!job_id || !employer_id) {
    throw new Error("Missing job_id or employer_id");
  }
  try {
    const lastUpdateOn = new Date();
    data = { ...data, lastUpdateOn: lastUpdateOn };
    logger.debug("data", data);
    connection = await db.getConnection();
    await connection.beginTransaction();

    // Thêm thông tin job chính
    const availableFields = table_for_job.job.updateItem.filter(
      (field) => data[field] !== undefined && data[field] !== null
    );
    const fieldNames = availableFields.join(", ");
    let sql = `UPDATE job SET `;
    sql += availableFields.map((field) => `${field} = ?`).join(", ");
    sql += ` WHERE job_id = ? AND employer_id = ?;`;
    const values = availableFields.map((field) => data[field]);
    values.push(job_id, employer_id);
    logger.debug("sql", sql);
    logger.debug("values", values);
    const [result] = await connection.query(sql, values);
    if (result.affectedRows === 0) {
      throw new Error("Failed to insert job into database");
    }

    const { require_certification, require_language, require_skill } = data;
    // Xử lý chứng chỉ yêu cầu

    if (
      Array.isArray(require_certification) &&
      require_certification.length > 0
    ) {
      const [delete_result] = await connection.query(
        `DELETE FROM job_require_certification WHERE job_id = ?`,
        [job_id]
      );

      for (const cert of require_certification) {
        const [result] = await connection.query(
          `INSERT INTO job_require_certification (job_id, certification) VALUES (?,?)`,
          [job_id, cert]
        );
        if (result.affectedRows === 0) {
          throw new Error("Failed to insert certification into database");
        }
      }
    }

    // Xử lý ngôn ngữ yêu cầu
    if (Array.isArray(require_language) && require_language.length > 0) {
      const [delete_result] = await connection.query(
        `DELETE FROM job_require_language WHERE job_id = ?`,
        [job_id]
      );
      for (const language_id of require_language) {
        const [result] = await connection.query(
          `INSERT INTO job_require_language (job_id, language_id) VALUES (?,?)`,
          [job_id, language_id]
        );
        if (result.affectedRows === 0) {
          throw new Error("Failed to insert education into database");
        }
      }
    }
    // Xử lý kỹ năng yêu cầu

    if (Array.isArray(require_skill) && require_skill.length > 0) {
      const [delete_result] = await connection.query(
        `DELETE FROM job_require_skill WHERE job_id = ?`,
        [job_id]
      );

      for (const skill_id of require_skill) {
        const [result] = await connection.query(
          `INSERT INTO job_require_skill (job_id, skill_id) VALUES (?,?)`,
          [job_id, skill_id]
        );
        if (result.affectedRows === 0) {
          throw new Error("Failed to insert skill into database");
        }
      }
    }
    await connection.commit();
    return true;
  } catch (error) {
    // Chỉ rollback khi connection đã được khởi tạo
    if (connection) {
      await connection.rollback();
    }
    logger.error("Error adding job:", error);
    throw error;
  } finally {
    // Chỉ release khi connection đã được khởi tạo
    if (connection) {
      connection.release();
    }
  }
};

export const queryDeleteJobByUser = async (employer_id, job_id) => {
  try {
    const [deleteResult] = await db.query(
      `DELETE FROM job WHERE job_id = ? AND employer_id = ?`,
      [job_id, employer_id]
    );
    if (deleteResult.affectedRows === 0) {
      throw new Error("No job found with the given job_id and employer_id");
    }
    return true; // Trả về true nếu xóa thành công
  } catch (error) {
    logger.error("Error deleting job:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};
