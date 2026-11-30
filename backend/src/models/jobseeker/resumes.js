import db from "../../config/databaseConfig.js";
import { touchJobseekerProfile, updateProfileCompletionPercentage } from "./profile.js";
import logger from "../../utils/logger.js";

export const queryShowHideResume = async (profile_id, cv_id, type) => {
  try {
    if (type === "show") {
      const [result] = await db.query(
        `
        UPDATE profile_cv
        SET isactive = CASE
          WHEN cv_id = ? THEN 1
          ELSE 0
        END
        WHERE profile_id = ?;
        `,
        [cv_id, profile_id]
      );
      await touchJobseekerProfile(profile_id);
      return result.affectedRows > 0;
    } else {
      const [result] = await db.query(
        `
        UPDATE profile_cv
        SET isactive = 0
        WHERE profile_id = ? AND cv_id = ?;
        `,
        [profile_id, cv_id]
      );
      await touchJobseekerProfile(profile_id);
      return result.affectedRows > 0;
    }
  } catch (error) {
    logger.error("Error show hide CV:", error);
    throw error;
  }
};

export const queryAddResume = async (profile_id, resumeData) => {
  try {
    const { cv_name, cv_link, s3_key } = resumeData;
    const create_at = new Date();
    let isactive = 0; // Default to inactive (0), can be activated later
    const [count] = await db.query(
      `SELECT COUNT(*) as count FROM profile_cv WHERE profile_id = ?`,[profile_id]
    );
    if (count[0].count === 0) { isactive=1;}    
    const [result] = await db.query(
      `INSERT INTO profile_cv (profile_id, cv_name, cv_link, s3_key, create_at, isactive)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [profile_id, cv_name, cv_link, s3_key, create_at, isactive]
    );

    await updateProfileCompletionPercentage(profile_id);

    return result.insertId;
  }
  catch (error) {
    logger.error("Error in queryAddResume:", error);
    throw error;
  }

};

export const queryGetResume = async (profile_id) => {
  try {
    const [resumes] = await db.query(
      `SELECT cv_id, cv_name, cv_link, s3_key, create_at, isactive
       FROM profile_cv
       WHERE profile_id = ?
       ORDER BY create_at DESC`,
      [profile_id]
    );
    
    return resumes;
  }
  catch (error) {
    logger.error("Error in queryGetResume:", error);
    throw error;
  }

};

export const queryDeleteResume = async (profile_id,cv_id) => {
  try 
  {
    const [result] = await db.query(
      `DELETE FROM profile_cv
       WHERE cv_id = ? AND profile_id = ?`,
      [cv_id, profile_id]
    );

    await updateProfileCompletionPercentage(profile_id);

    return result.affectedRows > 0;
  }
  catch (error)
  {
    logger.error("Error in queryDeleteResume:", error);
    throw error;
  }

};
