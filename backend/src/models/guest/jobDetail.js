import logger from "../../utils/logger.js";
import db from "../../config/databaseConfig.js";

// đã xử lý tăng lượng view job khi truy vấn job detail
export const queryGetPublicJobDetail = async (job_id) => {
  let connection;
  try {
    connection = await db.getConnection();
    await connection.beginTransaction(); // Start a transaction
    const [updateResult] = await connection.query(
      "UPDATE job SET views = views + 1 WHERE job_id = ?",
      [job_id]
    );

    if (updateResult.affectedRows === 0) {
      await connection.rollback();
      throw new Error(`Job with ID ${job_id} not found`);
    }

    const [job] = await db.query(
      `
  SELECT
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
                  'benefit_id', cob.benefit_id,
                  'benefit_name', cab.benefit_name,
                  'benefit_icon', cab.benefit_icon,
                  'benefit_value', cob.benefit_value
              )
          ),JSON_ARRAY())
      FROM
        (select * from company_benefit where company_id = j.employer_id) as cob
      JOIN catalog_benefit cab ON cab.benefit_id = cob.benefit_id ) AS company_benefits,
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
      cs.scale_min,cs.scale_max,
      (select count(*) from logs_jobseeker_follow_employer ljfe where ljfe.employer_id = c.company_id) as count_follower      ,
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
      (select * from job where status_ = 1 and job_id =?) as j
  JOIN
      company c ON j.employer_id = c.company_id
  JOIN
      catalog_industry ci ON j.industry_id = ci.industry_id
  JOIN
      catalog_job_function func ON j.job_function_id = func.job_function_id
  JOIN
      catalog_city loc ON j.work_location = loc.city_id
  JOIN
      catalog_level lvl ON j.level_id = lvl.level_id
  LEFT JOIN
      catalog_scale cs ON cs.scale_id = c.scale_id
  JOIN
      catalog_education edu ON j.require_education = edu.education_id;
    `,
      [job_id]
    );
    await connection.commit();
    return job[0];
  } catch (error) {
    if (connection) await connection.rollback();
    logger.error("Error fetching job details:", error);
    throw error; // Rethrow the error to be handled by the calling function
  } finally {
    if (connection) connection.release();
  }
};
