import logger from "../../utils/logger.js";
import db from "../../config/databaseConfig.js";

export const queryGetPublicInformationOfCompany = async (id) => {
  // Lấy thông tin công khai của công ty đang được active (trả về null nếu không tìm thấy/ bị khóa bởi admin)
  try {
    const [result] = await db.query(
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
                'benefit_id', cob.benefit_id,
                'benefit_name', cab.benefit_name,
                'benefit_icon', cab.benefit_icon,
                'benefit_value', cob.benefit_value
            )
        ),JSON_ARRAY())
        FROM
        (select * from company_benefit where company_benefit.company_id = c.company_id) as cob
        JOIN catalog_benefit cab ON cab.benefit_id = cob.benefit_id ) as company_benefits,
      ( SELECT COALESCE(
          JSON_ARRAYAGG(
              JSON_OBJECT(
                  'city_id', cl.city_id,
                  'city_name', ct.city_name,
                  'address', cl.address))
          , JSON_ARRAY())
        FROM
          (select * FROM company_location where company_location.company_id = c.company_id) as cl
          JOIN catalog_city ct ON ct.city_id = cl.city_id) as company_location,
      (SELECT count(*) from logs_jobseeker_follow_employer ljfe where ljfe.employer_id = c.company_id) as count_follower,
      (SELECT count(*) from job j where j.employer_id = c.company_id and j.status_=1 and j.date_expi >= NOW()) as count_job_posted,
      (SELECT AVG(lr.score) FROM logs_review lr WHERE lr.company_id = c.company_id) AS average_score,
      (SELECT COALESCE(
        JSON_ARRAYAGG(
          JSON_OBJECT(
            'review_name', pfj.full_name,
            'content', lr.content,
            'score', lr.score,
            'date', lr.create_at
  )),JSON_ARRAY())
        FROM
        (select * from logs_review lr2 WHERE lr2.company_id = c.company_id) lr
        JOIN profile_jobseeker pfj ON lr.jobseeker_id = pfj.profile_id
        ) AS review_details,
      (SELECT COALESCE(
        JSON_ARRAYAGG(
          JSON_OBJECT(
            'score', score_counts.score,
            'count', score_counts.count)), JSON_ARRAY())
      FROM (  SELECT  score,  COUNT(*) AS count
        FROM
          logs_review
        WHERE
          company_id = c.company_id
        GROUP BY
          score
        ORDER BY
          score DESC
        ) AS score_counts
      ) AS score_distribution
        FROM
          (select * from company join user_employer e on company.company_id = e.employer_id
          WHERE e.status_ = 1 and company_id = ?) as c
        JOIN catalog_industry ci ON ci.industry_id = c.industry_id
        LEFT JOIN catalog_scale cs ON cs.scale_id = c.scale_id;
    `,
      [id]
    );
    if (result.length === 0) {
      return null;
    }
    return result[0];
  } catch (error) {
    logger.error("Error fetching company information:", error);
    throw error; // Rethrow the error to be handled by the calling function
  }
};

export const queryGetListLeadingCompany = async (paging_size) => {
  try {
    const [companies] = await db.query(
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
                  LIMIT ? OFFSET 0;`,
      [paging_size]
    );
    return companies;
  } catch (error) {
    logger.error("Error fetching leading companies:", error);
    throw error; // Rethrow the error to be handled by the calling function
  }
};

export const queryGetListCompanyBySearch = async (searchData) => {
  try {
    const {
      title = "",
      industry_id = "",
      city_id = "",
      paging_size = 10,
      active_page = 1,
    } = searchData;
    let query = `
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
`;

    const conditions = [];
    const values = [];
    if (city_id) {
      query += ` JOIN
    (SELECT * FROM company_location cl WHERE cl.city_id = ?) AS cl1 ON c.company_id = cl1.company_id`;
      values.push(city_id);
    }

    if (title) {
      conditions.push("c.company_name LIKE ? ");
      values.push(`%${title}%`);
    }
    if (industry_id) {
      conditions.push(`ci.industry_id= ? `);
      values.push(industry_id);
    }
    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(" AND ")}`;
    }
    query += `  ORDER BY count_job_posted DESC, count_follower DESC, average_score DESC
         LIMIT ? OFFSET ?;`;
    values.push(Number(paging_size));
    values.push((Number(active_page) - 1) * Number(paging_size));
    const [companies] = await db.query(query, values);
    return companies;
  } catch (error) {
    logger.error("Error fetching companies by search:", error);
    throw error; // Rethrow the error to be handled by the calling function
  }
};
