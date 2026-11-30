import db from "../../config/databaseConfig.js";
import logger from "../../utils/logger.js";

export const queryGetFollowedCompanyByID = async (id) => {
  const [followedCompany] = await db.query(
    `
    SELECT
    c.company_id,
    c.company_name,
    c.logo,
    c.background,
    c.describle,
    c.count_follower,
    cs.scale_id,
    cs.scale_max,
    cs.scale_min,
    ci.industry_id,
    ci.industry_name,
    (SELECT COALESCE(
          JSON_ARRAYAGG(
              JSON_OBJECT(
                  'city_id', cl.city_id,
                  'city_name', ct.city_name,
                  'address', cl.address))
          , JSON_ARRAY())
	  from 
          (select * FROM company_location where company_location.company_id = c.company_id) as cl
          JOIN catalog_city ct ON ct.city_id = cl.city_id
          ) AS company_location,
    (SELECT count(*) from logs_jobseeker_follow_employer ljfe where ljfe.employer_id = c.company_id) as count_follower,
    (SELECT count(*) from job j where j.employer_id = c.company_id and j.status_=1 and j.date_expi >= NOW()) as count_job_posted,
    (SELECT AVG(lr.score) FROM logs_review lr WHERE lr.company_id = c.company_id) AS average_score
    FROM
      (select employer_id from logs_jobseeker_follow_employer WHERE  jobseeker_id = ?) as main_table
    JOIN
      (select * from company
        join user_employer e on company.company_id = e.employer_id
        WHERE e.status_ = 1) as c ON main_table.employer_id = c.company_id
    LEFT JOIN catalog_industry ci ON c.industry_id = ci.industry_id
    LEFT JOIN catalog_scale cs on cs.scale_id = c.scale_id    
    ORDER BY count_job_posted DESC, count_follower DESC, average_score DESC;
    `,
    [id]
  );
  // logger.debug(followedCompany);
  return followedCompany;
};

export const queryGetBasicCompany = async (id) => {
  const [result] = await db.query(
    `SELECT * FROM (Select * FROM company where company_id = ?) as t1
    LEFT JOIN catalog_scale cs on cs.scale_id= t1.scale_id  LEFT JOIN company_location cl ON cl.company_id = t1.company_id
    LEFT JOIN catalog_industry ci where ci.industry_id=t1.industry_id`,
    [id]
  );
  return result;
};

export const queryAddCompanyReview = async ( profile_id, company_id,score,content) => {
  try{
    const create_at = new Date();
    const [result] = await db.query(
      `INSERT INTO logs_review (jobseeker_id, company_id, score, content, create_at) 
       VALUES (?, ?, ?, ?, now())`,
      [profile_id, company_id, score, content]
    );
        const [result2] = await db.query(
      `INSERT INTO notification (recipient_id, notification_type, entity_id,content,is_read, created_at) VALUES 
        (?, ?, ?, ?, ?, ?);`,
      [company_id,"review", profile_id,"Bạn có lượt đánh giá mới ",0, create_at]
    );
    // logger.debug(result);
    return result.affectedRows > 0 && result2.affectedRows > 0;
  }
  catch (error) {
    logger.error("Error in queryAddCompanyReview:", error);
    throw error;
  }
};

export const queryGetListCompanyFollowing = async (profile_id) => {
  try{
    const [followedCompanies] = await db.query(
      `SELECT
        c.company_id, 
        c.company_name, 
        c.logo, 
        c.background,
        c.industry_id,
        ci.industry_name,
        (select count(*) from job j where j.employer_id = ljfe.employer_id and j.status_=1 and j.date_expi>=now()) as count_job_posted,
        ROUND(COALESCE((SELECT AVG(lr.score) FROM logs_review lr WHERE lr.company_id = c.company_id), 0), 1) AS average_score,
        ( SELECT COALESCE(
          JSON_ARRAYAGG(
              JSON_OBJECT(
                  'city_id', cl.city_id,
                  'city_name', ct.city_name,
                  'address', cl.address))
          , JSON_ARRAY())
        FROM
          (select * FROM company_location where company_location.company_id = c.company_id) as cl
          JOIN catalog_city ct ON ct.city_id = cl.city_id) as company_location
      FROM 
        (select * from logs_jobseeker_follow_employer lj where lj.jobseeker_id = ? ) ljfe
        JOIN company c on ljfe.employer_id = c.company_id 
        JOIN catalog_industry ci on c.industry_id = ci.industry_id`,
      [profile_id]);
      // logger.debug(followedCompanies);
      if (followedCompanies.length > 0) {
        return followedCompanies;
      } else {
        return [];} // No followed companies found
  }
  catch (error) {
    logger.error("Error in queryGetListCompanyFollowing:", error);
    throw error;
  }
};

export const queryDeleteCompanyFollowing = async (profile_id, company_id) => {
  try 
  {
    const [result] = await db.query(
      `DELETE FROM logs_jobseeker_follow_employer 
       WHERE jobseeker_id = ? AND employer_id = ?`,
      [profile_id, company_id]
    );
    return result.affectedRows > 0; // Return true if deletion was successful
  }
  catch (error) 
  {
    logger.error("Error in queryDeleteCompanyFollowing:", error);
    throw error;
  }
};

export const queryAddCompanyFollowing = async (profile_id, company_id) => {
  try {
    const create_at = new Date();
    const [result] = await db.query(
      `INSERT INTO logs_jobseeker_follow_employer (jobseeker_id, employer_id, create_at) 
       VALUES (?, ?, ?)`,
      [profile_id, company_id, create_at]);
    const [result2] = await db.query(
      `INSERT INTO notification (recipient_id, notification_type, entity_id,content,is_read, created_at) VALUES 
        (?, ?, ?, ?, ?, ?);`,
      [company_id,"follow", profile_id,"Bạn có lượt theo dõi mới ",0, create_at]);

    return result.affectedRows > 0 && result2.affectedRows > 0;
  }
  catch
  (error) {
      logger.error("Error in queryAddCompanyFollowing:", error);
      throw error;
    }
};

export const queryGetCompanyReview = async (jobseeker_id, company_id) => {
  try {
    const [result] = await db.query(
      `SELECT 
        jobseeker_id,
        company_id,
        score,
        content,
        create_at
      FROM logs_review
      WHERE jobseeker_id = ? AND company_id = ?;`,
      [jobseeker_id, company_id]
    );
    return result;
  } catch (error) {
    logger.error("Error in getCompanyReview:", error);
    throw error;
  }
};

export const queryUpdateCompanyReview = async (jobseeker_id, company_id, score, content) => {
  try {
    const create_at = new Date();
    const [result] = await db.query(
      `UPDATE logs_review 
      SET score = ?, content = ?, create_at = ? 
      WHERE jobseeker_id = ? AND company_id = ?;`,
      [score, content, create_at, jobseeker_id, company_id]
    );
    return result.affectedRows > 0;
  } catch (error) {
    logger.error("Error in updateCompanyReview:", error);
    throw error;
  }
};
