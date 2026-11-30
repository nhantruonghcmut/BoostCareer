import db from "../../config/databaseConfig.js";
import logger from "../../utils/logger.js";

export const queryJobseekerGetJobDetail = async (profile_id,job_id) => {
  let connection;
  const create_at = new Date();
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


    const [id_log] = await connection.query(
      "Insert into logs_jobseeker_view_job (jobseeker_id,job_id,create_at) VALUES (?,?,?)",
      [profile_id,job_id,create_at]
    );
    if (!id_log.insertId) {
      await connection.rollback(); // Rollback the transaction if the insert fails
      throw new Error("Failed to log job view");
    }

    // bo sung them notification tai day - neu can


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

export const queryGetJobAppliedByID = async (id) => {
  try{
    const [jobApplied] = await db.query(
      `
    SELECT 
        ja.*
      FROM
        logs_jobseeker_apply_job ja
      WHERE
        ja.jobseeker_id  =   ?;
      `,
      [id]
    );
    return jobApplied;
  }
  catch (error) { 
    logger.error("Error in queryGetJobAppliedByID:", error);
    throw error;
  }
};

export const queryGetJobSavedByID = async (id) => {
  const [jobSaved] = await db.query(
    `
    SELECT 
      js.*
    FROM
      logs_jobseeker_save_job js
    WHERE
      js.jobseeker_id = ?;
    `,
    [id]
  );
  return jobSaved;
};

export const queryGetListJobApplication = async (profile_id) => {
  try {
    const [jobApplications] = await db.query(
      `
      SELECT 
      j.title,
      j.job_id,
      j.date_post,
      j.date_expi,
      cc.city_id,
      cc.city_name as work_location,
      j.salary_max,
      j.salary_min,
      j.industry_id,
      j.describle,
      ci.industry_name,
      j.job_function_id,
      cj.job_function_name,
      c.company_id,
      c.company_name,
      c.logo,
      c.background,
      1 as is_applied
      FROM
      (SELECT ja.*
       FROM logs_jobseeker_apply_job ja
       WHERE ja.jobseeker_id = ?) lja
      LEFT  JOIN job j ON lja.job_id = j.job_id
      LEFT  JOIN catalog_industry ci ON j.industry_id = ci.industry_id
      LEFT  JOIN catalog_job_function cj ON j.job_function_id = cj.job_function_id
      LEFT JOIN company c ON j.employer_id = c.company_id
      LEFT JOIN catalog_city cc ON j.work_location = cc.city_id
      WHERE j.status_ = 1 and j.date_expi >= NOW();
       `,
      [profile_id]
    );
    if (jobApplications.length > 0) {
      return jobApplications;
    } else {
      return []; // No job applications found
    }
  }
  catch (error) {
    logger.error("Error in queryGetListJobApplication:", error);
    throw error;
  }
};

export const queryApplyToJob = async (profile_id, job_id) => {
  try {
    const [job] = await db.query(
      `SELECT employer_id,title FROM job WHERE job_id = ? AND status_ = 1 AND date_expi >= NOW()`,
      [job_id]
    );
    if (job.length === 0) {
      return false; // Job not found or not active
    }
    const create_at = new Date();
    const [result] = await db.query(
      `Insert INTO logs_jobseeker_apply_job (job_id, jobseeker_id, create_at)
      VALUES (?, ?, ?)`,
      [job_id, profile_id, create_at]
    );
      const [result2] = await db.query(
      `INSERT INTO notification (recipient_id, notification_type, entity_id,content,is_read, created_at) VALUES 
        (?, ?, ?, ?, ?, ?);`,
      [job[0].employer_id,"application", profile_id,"Có ứng viên ứng tuyển công việc "+job[0].title,0, create_at]
    );
    if (result.affectedRows > 0 && result2.affectedRows > 0) {
      return true; // Application successful
    } else {
      return false; // Application failed
    }
  }
catch (error) {
    logger.error("Error in queryApplyToJob:", error);
    throw error;
  }
};

export const queryGetListJobSaving = async (profile_id) => {
  try 
  {
    const [savedJobs] = await db.query(
      `SELECT 
      j.title,
      j.job_id,
      j.date_post,
      j.date_expi,
      cc.city_id,
      cc.city_name as work_location,
      j.salary_max,
      j.salary_min,
      j.industry_id,
      j.describle,
      ci.industry_name,
      j.job_function_id,
      cj.job_function_name,
      c.company_id,
      c.company_name,
      c.logo,
      c.background,
      1 as is_saved
    FROM
    (SELECT js.*
     FROM logs_jobseeker_save_job js
     WHERE js.jobseeker_id = ?) ljsj
     JOIN job j ON ljsj.job_id = j.job_id
    LEFT  JOIN catalog_industry ci ON j.industry_id = ci.industry_id
    LEFT  JOIN catalog_job_function cj ON j.job_function_id = cj.job_function_id
    JOIN company c ON j.employer_id = c.company_id
    LEFT JOIN catalog_city cc ON j.work_location = cc.city_id;`,
    [profile_id]
    );
    if (savedJobs.length > 0) {
      return savedJobs;
    }
    else return []; // No saved jobs found
  }
  catch (error) {
    logger.error("Error in queryGetListJobSaving:", error);
    throw error;
  }
};

export const queryAddJobSaving = async (profile_id,job_id) => {
  try 
  {
    const create_at = new Date();
    const [result] = await db.query(
      `INSERT INTO logs_jobseeker_save_job (job_id, jobseeker_id, create_at) 
       VALUES (?, ?, ?)`,
      [job_id, profile_id, create_at]
    );
    return result.affectedRows > 0;
  }
  catch (error) {
    logger.error("Error in queryAddJobSaving:", error);
    throw error;
  }
};

export const queryDeleteJobSaving = async (profile_id, job_id) => {
  try
  {
    const [result] = await db.query(
      `DELETE FROM logs_jobseeker_save_job 
       WHERE jobseeker_id = ? AND job_id = ?`,
      [profile_id, job_id]
    );
    // logger.debug(result);
    return result.affectedRows > 0; // Return true if deletion was successful
  }
  catch (error) {
    logger.error("Error in queryDeleteJobSaving:", error);
    throw error;
  }
};
