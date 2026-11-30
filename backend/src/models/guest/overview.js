import logger from "../../utils/logger.js";
import db from "../../config/databaseConfig.js";

export const queryGetGeneralInfo = async () => {
  try {
    const [leadingcompany] = await db.query(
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
                  (SELECT AVG(lr.score) FROM logs_review lr WHERE lr.company_id = c.company_id) AS average_score,
                  COUNT(*) OVER() AS total_count
                  FROM
                    (select * from company
                      join user_employer e on company.company_id = e.employer_id
                      WHERE e.status_ = 1) as c
                  JOIN catalog_industry ci ON c.industry_id = ci.industry_id
                  LEFT JOIN catalog_scale cs on cs.scale_id = c.scale_id
                  ORDER BY count_job_posted DESC, count_follower DESC, average_score DESC
                  LIMIT 5 OFFSET 0;
      `
    );
    const [job_count] = await db.query(
      `
      SELECT count(*) as total_job from job j where j.status_ = 1 and j.date_expi >= NOW() ;
      `
    );
    const [company_count] = await db.query(
      `
      SELECT count(*) as total_company from user_employer c where c.status_ = 1 ;
      `
    );
    const [jobseeker_count] = await db.query(
      `
      SELECT count(*)  as total_jobseeker from user_jobseeker p where p.status_ = 1;
      `
    );
    const [JobCountByIndustry] = await db.query(
      `SELECT
            ci.industry_id,
            ci.industry_name,
            ci.icon,
            COUNT(j.job_id) AS job_count
          FROM catalog_industry ci
          LEFT JOIN job j ON ci.industry_id = j.industry_id AND j.status_ = 1 AND j.date_expi >= NOW()
          GROUP BY ci.industry_id, ci.industry_name order by job_count DESC limit 8;`
        );
    const result = {
      leadingcompany: leadingcompany,
      job_count: job_count[0].total_job,
      company_count: company_count[0].total_company,
      jobseeker_count: jobseeker_count[0].total_jobseeker,
      JobCountByIndustry: JobCountByIndustry,
    };
    return result;
  } catch (error) {
    logger.error("Error fetching general info:", error);
    throw error; // Rethrow the error to be handled by the calling function
  }
};
