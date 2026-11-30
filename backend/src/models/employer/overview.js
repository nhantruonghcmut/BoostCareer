import db from "../../config/databaseConfig.js";
import logger from "../../utils/logger.js";

export const queryGetOverview = async (employer_id, days) => {
  try {
    if (!Array.isArray(days) || days.length !== 5) {
      throw new Error(
        "Invalid days array. It should contain exactly 5 elements."
      );
    }
    const convertToDate = (dateStr) => {
      const parts = dateStr.split("/");
      if (parts.length !== 3)
        throw new Error(`Invalid date format: ${dateStr}`);
      // Chuyển từ DD/MM/YYYY sang YYYY-MM-DD
      return new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
    };
    const dateDays = days.map((day) => convertToDate(day));
    const [d1, d2, d3, d4, d5] = dateDays;

    const step = (d2 - d1) / (1000 * 60 * 60 * 24);
    const d0 = new Date(d1);
    d0.setDate(d0.getDate() - step);

    const [result0] = await db.query(
      `SELECT 
        JSON_ARRAY(
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END) ,
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END)
        ) AS employer_invite_apply
      FROM logs_employer_invitation
      WHERE employer_id= ?`,
      [d0, d1, d0, d2, d0, d3, d0, d4, d0, d5, employer_id]
    );
    const [result1] = await db.query(
      `
        SELECT 
        JSON_ARRAY(
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END) ,
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END)
          ) AS employer_rate_jobseeker
        FROM logs_employer_rate_jobseeker
        WHERE employer_id= ?;
      `,
      [d0, d1, d0, d2, d0, d3, d0, d4, d0, d5, employer_id]
    );
    const [result2] = await db.query(
      `
      SELECT 
          JSON_ARRAY(
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END) ,
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END)
          ) AS employer_view_jobseeker
        FROM logs_employer_view_jobseeker
        WHERE employer_id= ?;
      `,
      [d0, d1, d0, d2, d0, d3, d0, d4, d0, d5, employer_id]
    );
    const [result3] = await db.query(
      `
        SELECT 
          JSON_ARRAY(
          COUNT(CASE WHEN ljaj.create_at >= ? AND ljaj.create_at < ? THEN 1 END) ,
          COUNT(CASE WHEN ljaj.create_at >= ? AND ljaj.create_at < ? THEN 1 END),
          COUNT(CASE WHEN ljaj.create_at >= ? AND ljaj.create_at < ? THEN 1 END),
          COUNT(CASE WHEN ljaj.create_at >= ? AND ljaj.create_at < ? THEN 1 END),
          COUNT(CASE WHEN ljaj.create_at >= ? AND ljaj.create_at < ? THEN 1 END)
          ) AS jobseeker_apply_job
        FROM logs_jobseeker_apply_job ljaj
        join job j on j.job_id = ljaj.job_id
        WHERE employer_id= ?;
      `,
      [d0, d1, d0, d2, d0, d3, d0, d4, d0, d5, employer_id]
    );
    const [result4] = await db.query(
      `
        SELECT 
          JSON_ARRAY(
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END) ,
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END)
          ) AS jobseeker_follow_employer
        FROM logs_jobseeker_follow_employer
        WHERE employer_id= ?;
      `,
      [d0, d1, d0, d2, d0, d3, d0, d4, d0, d5, employer_id]
    );
    const [result5] = await db.query(
      `
        SELECT 
          JSON_ARRAY(
          COUNT(CASE WHEN ljsj.create_at >= ? AND ljsj.create_at < ? THEN 1 END) ,
          COUNT(CASE WHEN ljsj.create_at >= ? AND ljsj.create_at < ? THEN 1 END),
          COUNT(CASE WHEN ljsj.create_at >= ? AND ljsj.create_at < ? THEN 1 END),
          COUNT(CASE WHEN ljsj.create_at >= ? AND ljsj.create_at < ? THEN 1 END),
          COUNT(CASE WHEN ljsj.create_at >= ? AND ljsj.create_at < ? THEN 1 END)
          ) AS jobseeker_save_job
        FROM logs_jobseeker_save_job ljsj
        join job j on j.job_id = ljsj.job_id
        WHERE employer_id= ?;
      `,
      [d0, d1, d0, d2, d0, d3, d0, d4, d0, d5, employer_id]
    );
    const [result6] = await db.query(
      `
        SELECT 
          JSON_ARRAY(
          COUNT(CASE WHEN ljvj.create_at >= ? AND ljvj.create_at < ? THEN 1 END) ,
          COUNT(CASE WHEN ljvj.create_at >= ? AND ljvj.create_at < ? THEN 1 END),
          COUNT(CASE WHEN ljvj.create_at >= ? AND ljvj.create_at < ? THEN 1 END),
          COUNT(CASE WHEN ljvj.create_at >= ? AND ljvj.create_at < ? THEN 1 END),
          COUNT(CASE WHEN ljvj.create_at >= ? AND ljvj.create_at < ? THEN 1 END)
          ) AS jobseeker_view_job
        FROM logs_jobseeker_view_job ljvj
        join job j on j.job_id = ljvj.job_id
        WHERE employer_id= ?;
      `,
      [d0, d1, d0, d2, d0, d3, d0, d4, d0, d5, employer_id]
    );
    const [result7] = await db.query(
      `
          SELECT 
          JSON_ARRAY(
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END) ,
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END),
          COUNT(CASE WHEN create_at >= ? AND create_at < ? THEN 1 END)
          ) AS jobseeker_rate_company
        FROM logs_review
        WHERE company_id= ?;
      `,
      [d0, d1, d0, d2, d0, d3, d0, d4, d0, d5, employer_id]
    );
    const [TotalApply] = await db.query(
      `
        SELECT 
          COUNT(*) as TotalApply
        FROM job j
        join logs_jobseeker_apply_job lja on lja.job_id = j.job_id
        WHERE employer_id= ?;
      `,
      [employer_id]
    );
    const [NearlyExp] = await db.query(
      `
      SELECT 
          COUNT(*) AS NearlyExp
        FROM job
        WHERE employer_id= ? and DATEDIFF(CURDATE(), date_expi) <= 5;
      `,
      [d0, d1, d0, d2, d0, d3, d0, d4, d0, d5, employer_id]
    );
    const [TotalJob] = await db.query(
      `
      SELECT COUNT(*) AS TotalJob
      FROM job
      WHERE employer_id= ?;
      `,
      [employer_id]
    );
    const [VisibleJob] = await db.query(
      `
        SELECT COUNT(*) AS VisibleJob
        FROM job
        WHERE employer_id= ? and status_ = 1 and date_expi >= NOW();
        `,
      [employer_id]
    );
    const chart = {
      employer_invite_apply: result0[0].employer_invite_apply,
      employer_rate_jobseeker: result1[0].employer_rate_jobseeker,
      employer_view_jobseeker: result2[0].employer_view_jobseeker,
      jobseeker_apply_job: result3[0].jobseeker_apply_job,
      jobseeker_follow_employer: result4[0].jobseeker_follow_employer,
      jobseeker_save_job: result5[0].jobseeker_save_job,
      jobseeker_view_job: result6[0].jobseeker_view_job,
      jobseeker_rate_company: result7[0].jobseeker_rate_company,
    };
    return {
      chart,
      TotalApply: TotalApply[0].TotalApply,
      NearlyExp: NearlyExp[0].NearlyExp,
      TotalJob: TotalJob[0].TotalJob,
      VisibleJob: VisibleJob[0].VisibleJob,
    };
  } catch (error) {
    logger.error("Error in queryGetOverview:", error);
    throw error;
  }
};
