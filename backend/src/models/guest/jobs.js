import logger from "../../utils/logger.js";
import db from "../../config/databaseConfig.js";

const jobSortColumns = new Map([
  ["date_post", "j.date_post"],
  ["views", "j.views"],
  ["salary_max", "j.salary_max"],
]);

export const queryGetListJobBySearch = async (searchData) => {
  try {
    const {
      title,
      industry_id = null,
      job_function_id = null,
      work_location = null,
      salary_expect = null,
      level_id = null,
      working_type= null,
      skills = null,
      require_experience = null,
      paging_size = 10,
      active_page = 1,
      sort_by,
      ...prop
    } = searchData;

    const status_ = 1; // Chỉ lấy các công việc đang hoạt động
    let query = `
      SELECT
        j.job_id,
        j.title,
        j.employer_id,
        j.date_post,
        j.date_expi,
        j.quantity,
        j.salary_max,
        j.salary_min,
        c.company_name,
        c.logo AS company_logo,
        c.background,
        ind.industry_id,
        ind.industry_name,
        func.job_function_id,
        func.job_function_name,
        loc.city_id,
        loc.city_name AS work_location_name,
        lvl.level_id,
        lvl.level_name AS job_level_name,
        ( SELECT COALESCE(
            JSON_ARRAYAGG(
                JSON_OBJECT(
            'skill_id', js.skill_id,
              'skill_name', cta.tags_content
                )
            ),JSON_ARRAY())
          FROM
              (select * from job_require_skill where job_require_skill.job_id = j.job_id) as js
          JOIN catalog_tags cta on cta.tag_id = js.skill_id) AS job_skills,
        COUNT(*) OVER() AS total_count
      FROM
          (select * from job where status_ = 1) as j
      JOIN
          company c ON j.employer_id = c.company_id
      JOIN
          catalog_industry ind ON j.industry_id = ind.industry_id
      JOIN
          catalog_job_function func ON j.job_function_id = func.job_function_id
      JOIN
          catalog_city loc ON j.work_location = loc.city_id
      JOIN
          catalog_level lvl ON j.level_id = lvl.level_id
      JOIN
          catalog_education edu ON j.require_education = edu.education_id
        `;
    const conditions = [];
    const values = [];
    const skillIds = (Array.isArray(skills) ? skills : [skills]).flatMap((value) => {
      if (typeof value === "number") return [value];
      if (typeof value !== "string") return [];
      return value.split(",").map((id) => id.trim()).filter(Boolean);
    });
    if (skillIds.length > 0) {
      const placeholders = skillIds.map(() => "?").join(", ");
      query += ` JOIN
        (SELECT DISTINCT js.job_id FROM job_require_skill js WHERE js.skill_id IN (${placeholders})) AS js ON j.job_id = js.job_id`;
      values.push(...skillIds);
    }
    if (title) {
      const title2 = `%${title}%`;
      conditions.push("j.title LIKE ?");
      values.push(title2);
    }
    if (industry_id) {
      conditions.push("j.industry_id = ?");
      values.push(industry_id);
    }
    if (job_function_id) {
      conditions.push("j.job_function_id = ?");
      values.push(job_function_id);
    }
    if (working_type) {
      conditions.push("j.working_type = ?");
      values.push(working_type);
    }
    if (work_location) {
      conditions.push("j.work_location = ?");
      values.push(work_location);
    }
    if (status_) {
      conditions.push("j.date_expi >= NOW()");
    }
    if (salary_expect) {
      conditions.push("j.salary_max >= ?");
      values.push(salary_expect);
    }
    if (level_id) {
      conditions.push("j.level_id = ?");
      values.push(level_id);
    }

    if (require_experience) {
      switch (require_experience) {
        case '1':
          conditions.push("j.require_experience <= ?");
          values.push(1);
          break;
        case '2':
          conditions.push("j.require_experience >= 1");
          conditions.push("j.require_experience <= 3");
          break;
        case '3':
          conditions.push("j.require_experience >= 3");
          conditions.push("j.require_experience <= 5");
          break;
        case '4':
          conditions.push("j.require_experience >= 5");
          break;
        case '5':
          conditions.push("j.require_experience >= 10");
          break;
        default:
          break;
      }
    }
    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }
    const sortColumn = jobSortColumns.get(sort_by) ?? "j.date_post";
    query += ` ORDER BY ${sortColumn} DESC
    LIMIT ? OFFSET ?;`;
    values.push(Number(paging_size));
    values.push((Number(active_page) - 1) * Number(paging_size));
    const [result] = await db.query(query, values);
    return result;
  } catch (error) {
    logger.error("Error fetching jobs by search:", error);
    throw error; // Rethrow the error to be handled by the calling function
  }
};

export const queryGetListJobOfCompany = async (companyId) => {
  try {
    // logger.debug("companyId", companyId);
    const [result] = await db.query(
      `
      SELECT
        j.job_id,
        j.title,
        j.employer_id,
        j.date_post,
        j.date_expi,
        j.quantity,
        j.salary_max,
        j.salary_min,
        c.company_name,
        c.logo AS company_logo,
        c.background,
        ind.industry_id,
        ind.industry_name,
        func.job_function_id,
        func.job_function_name,
        loc.city_id,
        loc.city_name AS work_location_name,
        lvl.level_id,
        lvl.level_name AS job_level_name,
        ( SELECT COALESCE(
            JSON_ARRAYAGG(
                JSON_OBJECT(
            'skill_id', js.skill_id,
              'skill_name', cta.tags_content
                )
            ),JSON_ARRAY())
          FROM
              (select * from job_require_skill where job_require_skill.job_id = j.job_id) as js
          JOIN catalog_tags cta on cta.tag_id = js.skill_id) AS job_skills,
        COUNT(*) OVER() AS total_count
      FROM
          (select * from job where status_ = 1 and employer_id = ? and date_expi >=NOW()) as j
      JOIN
          company c ON j.employer_id = c.company_id
      JOIN
          catalog_industry ind ON j.industry_id = ind.industry_id
      JOIN
          catalog_job_function func ON j.job_function_id = func.job_function_id
      JOIN
          catalog_city loc ON j.work_location = loc.city_id
      JOIN
          catalog_level lvl ON j.level_id = lvl.level_id
      JOIN
          catalog_education edu ON j.require_education = edu.education_id;
        `,
      [companyId]
    );

    // logger.debug("result", result);
    if (result.length === 0) {
      return null;
    }
    return result;
  } catch (error) {
    logger.error("Error fetching jobs of company:", error);
    throw error; // Rethrow the error to be handled by the calling function
  }
};

export const queryGetRelatedJobs = async (job_id) => {
  try {
    const [job] = await db.query(
    `SELECT
        title,
        industry_id,
        job_function_id,
        employer_id,
        work_location
    from job j where job_id = ? AND  j.status_ = 1 ;`, //AND j.date_expi >= NOW()
      [job_id]);
    if (job.length === 0) {
      throw new Error("Không tìm thấy job");
    }
    const [related_1] = await db.query(
      `SELECT
        j.job_id,
        j.title,
        j.salary_min,
        j.salary_max,
        c.company_name,
        c.company_id,
        c.logo as company_logo,
        (select city_name from catalog_city where city_id = j.work_location) as work_location_name
      FROM job j
      JOIN company c ON j.employer_id = c.company_id
      WHERE j.status_ = 1 AND j.date_expi >= NOW()
      and j.job_function_id = ? and j.work_location = ? and j.job_id != ?
      ORDER BY j.create_at DESC
      LIMIT 5;`,[job[0].job_function_id, job[0].work_location,job_id]
    );
    const [related_2] = await db.query(
      `SELECT
        j.job_id,
        j.title,
        j.salary_min,
        j.salary_max,
        c.company_name,
        c.company_id,
        c.logo as company_logo,
        (select city_name from catalog_city where city_id = j.work_location) as work_location_name
      FROM job j
      JOIN company c ON j.employer_id = c.company_id
      WHERE j.status_ = 1 AND j.date_expi >= NOW()
      and j.employer_id = ?  and j.job_id != ?
      ORDER BY j.create_at DESC
      LIMIT 5;`,[job[0].employer_id,job_id]
    );
    const [related_3] = await db.query(
      `SELECT
        j.job_id,
        j.title,
        j.salary_min,
        j.salary_max,
        c.company_name,
        c.company_id,
        c.logo as company_logo,
        (select city_name from catalog_city where city_id = j.work_location) as work_location_name
      FROM job j
      JOIN company c ON j.employer_id = c.company_id
      WHERE j.status_ = 1 AND j.date_expi >= NOW()
      and j.title like ? and j.work_location = ?  and j.job_id != ?
      ORDER BY j.create_at DESC
      LIMIT 5;`,[`%${job[0].title}%`,job[0].work_location,job_id]
    );
    const data = [];
    if (related_1.length !== 0) {
      data.push(...related_1);
    }
    if (related_2.length !== 0) {
      data.push(...related_2);
    }
    if (related_3.length !== 0) {
      data.push(...related_3);
    }
    if (data.length > 5) {
      const result = data.sort(() => 0.5 - Math.random()).slice(0, 5);
      return result;
    }
    return data; // Trả về danh sách việc làm liên quan


  } catch (error) {
    logger.error("Error fetching related jobs:", error);
    throw error; // Rethrow the error to be handled by the calling function
  }
};
