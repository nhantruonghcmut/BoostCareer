import db from "../../config/databaseConfig.js";
import profileTables from "../../config/table_for_jobseeker.js";
import logger from "../../utils/logger.js";
import { queryGetJobAppliedByID, queryGetJobSavedByID } from "./jobs.js";
import { queryGetJobDetailByUser as queryGetWorkDetail } from "../employer/jobs.js";
import { queryGetFollowedCompanyByID, queryGetBasicCompany } from "./companies.js";

const queryGetUserInformation = async (id) => {
  const [userInfor] = await db.query(
    `
    SELECT 
      js.avatar,
      u.user_id as profile_id,
      u.role_id as role,
      js.status_,
      u.username,
      u.email,
      u.phone_number,
      u.create_at,
      r.role_name,
      p.full_name,
      p.title,
      p.job_function_id,
      j.job_function_name,
      cle.level_name,
      p.career_target,
      p.salary_expect,
      p.year_exp,
      p.gender,
      p.birthday,
      p.marital_status,
      p.address,
      p.district_id,
      p.nationality_id,
      cna.nation_name,
      p.percent_complete,
      COALESCE(p.update_at, p.create_at) as last_modify_date,
      c.city_name,
      c.city_id
    FROM 
      user_jobseeker js
    JOIN 
      user_ u ON js.jobseeker_id = u.user_id
    LEFT JOIN 
      catalog_role r ON u.role_id = r.role_id
    JOIN 
      profile_jobseeker p ON js.jobseeker_id = p.profile_id
    LEFT JOIN 
      catalog_job_function j ON j.job_function_id = p.job_function_id
    LEFT JOIN 
      catalog_city c ON p.city_id = c.city_id
    LEFT JOIN 
      catalog_level cle ON p.level_id= cle.level_id
	  LEFT JOIN
    catalog_nation cna ON cna.nation_id = p.nationality_id
    WHERE 
      u.user_id = ?;
    `,
    [id]
  );
  // logger.debug(userInfor);
  return userInfor[0];
};

const queryGetExperienceByID = async (id) => {
  const [experience] = await db.query(
    `
    SELECT 
      exp.*
    FROM 
      user_jobseeker js
    JOIN 
      user_ u ON js.jobseeker_id = u.user_id
    JOIN 
      profile_jobseeker p ON js.jobseeker_id = p.profile_id
    LEFT JOIN 
      profile_experience exp ON p.profile_id = exp.profile_id
    WHERE 
      u.user_id = ?;
    `,
    [id]
  );
  return experience;
};

const queryGetEducationByID = async (id) => {
  const [education] = await db.query(
    `
    SELECT 
      edu.*,
      c.education_title
    FROM
      user_jobseeker js
    JOIN
      user_ u ON js.jobseeker_id = u.user_id
    JOIN
      profile_jobseeker p ON js.jobseeker_id = p.profile_id
    LEFT JOIN
      profile_education edu ON p.profile_id = edu.profile_id
    JOIN 
      catalog_education c ON c.education_id = edu.education_id
    WHERE
      u.user_id = ?;
    `,
    [id]
  );
  return education;
};

const queryGetProjectByID = async (id) => {
  const [project] = await db.query(
    `
    SELECT 
      pro.*
    FROM
      user_jobseeker js
    JOIN
      user_ u ON js.jobseeker_id = u.user_id
    JOIN
      profile_jobseeker p ON js.jobseeker_id = p.profile_id
    LEFT JOIN
      profile_project pro ON p.profile_id = pro.profile_id
    WHERE
      u.user_id = ?;
    `,
    [id]
  );
  return project;
};

const queryGetSkillByID = async (id) => {
  const [skill] = await db.query(
    `
    SELECT 
      sk.* ,
      ct.tags_content
    FROM
      profile_skill sk
    LEFT JOIN
      catalog_tags ct ON sk.skill_id = ct.tag_id
    WHERE
      sk.profile_id = ?;
    `,
    [id]
  );
  if (skill.length > 0) {
    return skill;
  } else return null;
};

const queryGetLanguageByID = async (id) => {
  const [language] = await db.query(
    `
    SELECT
      lang.profile_id,
      cl.*
    FROM
      profile_language lang
    JOIN
      catalog_language cl ON lang.language_id = cl.language_id    
    WHERE
      lang.profile_id = ?;
    `,
    [id]
  );
  return language;
};

const queryGetCertificateByID = async (id) => {
  const [certificate] = await db.query(
    `
    SELECT 
      cer.*
    FROM
      user_jobseeker js
    JOIN
      profile_jobseeker p ON js.jobseeker_id = p.profile_id
    LEFT JOIN
      profile_certification cer ON p.profile_id = cer.profile_id
    WHERE
      js.jobseeker_id  = ?;
    `,
    [id]
  );
  return certificate;
};

export const queryUpdateJobseekerProfileImage = async (id, url) => {
  const [affectedRows] = await db.query(
    `
    UPDATE user_jobseeker
      SET avatar = ?
    WHERE jobseeker_id = ?;

    `,
    [url, id]
  );
  await touchJobseekerProfile(id);
  return affectedRows;
};

export const queryAddItemProfile = async (type, data) => {
  if (!profileTables['profile'][type] || profileTables['profile'][type].tableName === undefined || profileTables['profile'][type].key === "Basic") {
    throw new Error(`Invalid profile type: ${type}`);
  }
  // logger.debug("data Add ",type);
try {
  if (type==="language" || type==="skill") { // array of objects
    const profile_id = data.profile_id;
    const arr = data.values;    
    const fieldsArray = profileTables['profile'][type]["addItem"];    
    const values = [];
    const placeholder_arr=[];
    arr.forEach(item => { 
      values.push(profile_id, item);
      placeholder_arr.push(`(${fieldsArray.map(() => "?").join(", ")})`);
    }
    );
    const fields = fieldsArray.join(", ");
    const placeholders = placeholder_arr.join(", ");
    const [result] = await db.query(
      `
      INSERT INTO ${profileTables['profile'][type].tableName} (${fields})
      VALUES ${placeholders};`,
      values
    );
    
    // Update profile completion percentage
    await updateProfileCompletionPercentage(profile_id);
    
    return result.affectedRows;}
  else {
    const fieldsArray = profileTables['profile'][type]["addItem"];    
    const values = [];
    // logger.debug("data Add ",data);
    fieldsArray.forEach(field => {
      if (data[field] !== undefined) {
        values.push(data[field]);
      } else {
        throw new Error(`Required field '${field}' is missing in the data for ${type}`)
      }
    });
    const fields = fieldsArray.join(", ");
    const placeholders = values.map(() => "?").join(", ");


    // logger.debug(      `
    //   INSERT INTO ${profileTables['profile'][type].tableName} (${fields})
    //   VALUES (${placeholders});`,
    //   values)
    const [result] = await db.query(
      `
      INSERT INTO ${profileTables['profile'][type].tableName} (${fields})
      VALUES (${placeholders});`,
        values
      );
      
      // Update profile completion percentage
      await updateProfileCompletionPercentage(data.profile_id);
      
      return result.affectedRows;
    }
  } catch (error) {
    logger.error("Error in queryAddItemProfile:", error);
    throw error;
  }
};

export const queryUpdateItemProfile = async (type, data) => {
  // data là dạng object như {title: "abc", profile_id: 1}
  try {
    const profile_id = data.profile_id;
    
    if (type === "Basic") {
      // Special case for Basic profile fields
      const key = profileTables['profile'][type]["key"][0]; // bang nay chi co 1 key
      // logger.debug("data Update Basic ",data);
      const fieldsToUpdate_arr = [];
      const values = [];
      Object.keys(data).forEach((item) => {
        if (profileTables['profile'][type]["updateItem"].includes(item)) {
          fieldsToUpdate_arr.push(`${item}=?`);
          values.push(data[item]);
        }
      });
      const fieldsToUpdate = fieldsToUpdate_arr.join(", ");
      // logger.debug("fieldsToUpdate_arr", fieldsToUpdate);
      values.push(data[key]);
      const [result] = await db.query(
        `
        UPDATE profile_jobseeker
        SET ${fieldsToUpdate}
        WHERE ${key} = ?;`,
        values
      );
      
      // Update profile completion percentage directly for Basic type
      await updateProfileCompletionPercentage(profile_id);
      
      return result.affectedRows;
    } else {
      // logger.debug("data Update other ",data);
      if (!profileTables['profile'][type]) {
        throw new Error(`Invalid profile type: ${type}`);
      }
      const values = [];
      const fieldsToUpdate = profileTables['profile'][type]["updateItem"];   
      const fields = fieldsToUpdate.map((item) => `${item} = ?`).join(", ");
      const fieldKey = profileTables['profile'][type]["key"];
      const whereClause = fieldKey.map((item) => `${item} = ?`).join(" AND ");
      fieldsToUpdate.map((item) => values.push(data[item]));
      fieldKey.map((item) => values.push(data[item]));
      const [result] = await db.query(
        `
        UPDATE ${profileTables['profile'][type].tableName}
        SET ${fields}
        WHERE ${whereClause};`,
        values
      );
      
      // Update profile completion percentage
      await updateProfileCompletionPercentage(profile_id);
      
      return result.affectedRows;
    }
  } catch (error) {
    logger.error("Error in queryUpdateItemProfile:", error);
    throw error;
  }
};

export const queryDeleteItemProfile = async (type, data) => {
  try {
    if (!profileTables['profile'][type]) {
      throw new Error(`Invalid profile type: ${type}`);
    }
    
    const profile_id = data.profile_id;
    const values = [];
    const fieldsToDelete = profileTables['profile'][type]["key"]; 
    const whereClause = fieldsToDelete.map((item) => `${item} = ?`).join(" AND ");
    fieldsToDelete.map((item) => values.push(data[item]));
    
    const [result] = await db.query(
      `
    DELETE FROM ${profileTables['profile'][type].tableName}
    WHERE ${whereClause};`,
      values
    );
    
    // Update profile completion percentage after deletion
    await updateProfileCompletionPercentage(profile_id);
    
    // logger.debug(result);
    // logger.debug(result.affectedRows);
    return result.affectedRows>0;
  } catch (error) {
    logger.error(`Error in queryDeleteItemProfile:`, error);
    throw error;
  }
};

export const queryGetItemProfile = async (type, profile_id) => {
  try {
    if (type === "Basic") {
      // Special case for Basic profile fields
      const result = queryGetUserInformation(profile_id);
      return result;
    } else {
      if (!profileTables['profile'][type]) {
        throw new Error(`Invalid profile type: ${type}`);
      }
      switch (type) {
        case "experience":
          const exp = await queryGetExperienceByID(profile_id);
          return exp;
        case "education":
          const edu = await queryGetEducationByID(profile_id);
          return edu;
        case "project":
          const project = await queryGetProjectByID(profile_id);
          return project;
        case "skill":
          const skill = await queryGetSkillByID(profile_id);
          return skill;
        case "language":
          const lang = await queryGetLanguageByID(profile_id);
          return lang;
        case "certification":
          const cert = await queryGetCertificateByID(profile_id);
          return cert;
        case "cv":
          const cv = await queryGetCertificateByID(profile_id);
          return cv;
        case "apply_job":
          const jobApplied_basic = await queryGetJobAppliedByID(profile_id);
          const jobApplied = [];
          for (const item of jobApplied_basic) {
            const [job] = await queryGetWorkDetail(item.job_id);
            jobApplied.push(job);
          }
          return jobApplied;
        case "save_job":
          const jobSaved_basic = await queryGetJobSavedByID(profile_id);
          const jobSaved = [];
          for (const item of jobSaved_basic) {
            const [job] = await queryGetWorkDetail(item.job_id);
            jobSaved.push(job);
          }
          // logger.debug(jobSaved);
          return jobSaved;
        case "follow_employer":
          const followedCompany_basic = await queryGetFollowedCompanyByID(
            profile_id
          );
          const followedCompany = [];
          // if (!followedCompany_basic) return followedCompany;
          for (const item of followedCompany_basic) {
            // logger.debug(item);
            const [company] = await queryGetBasicCompany(item.employer_id);
            followedCompany.push(company);
          }
          return followedCompany;
        default:
          throw new Error(`Invalid profile type: ${type}`);
      }
      // return result.affectedRows;;
    }
  } catch (error) {
    logger.error("Error in queryUpdateItemProfile:", error);
    throw error;
  }
};

export const touchJobseekerProfile = async (profile_id) => {
  await db.query(
    `UPDATE profile_jobseeker SET update_at = NOW() WHERE profile_id = ?`,
    [profile_id]
  );
};

export const updateProfileCompletionPercentage = async (profile_id) => {
  try {
    // Initialize total percentage
    let totalPercentage = 0;

    // 1. Calculate basic profile completion (30%)
    const [basicProfileResult] = await db.query(
      `SELECT 
        title, level_id, job_function_id, career_target, 
        salary_expect, city_id, address, year_exp, 
        birthday, marital_status, gender 
       FROM profile_jobseeker 
       WHERE profile_id = ?`,
      [profile_id]
    );

    if (basicProfileResult.length > 0) {
      const basicProfile = basicProfileResult[0];
      // Title - 5%
      if (basicProfile.title) totalPercentage += 5;
      
      // Level + job_function - 5%
      if (basicProfile.level_id && basicProfile.job_function_id) totalPercentage += 5;
      
      // Career target + salary_expect - 5%
      if (basicProfile.career_target && basicProfile.salary_expect) totalPercentage += 5;
      
      // City + address - 5%
      if (basicProfile.city_id && basicProfile.address) totalPercentage += 5;
      
      // Year exp + birthday - 5%
      if (basicProfile.year_exp !== null && basicProfile.birthday) totalPercentage += 5;
      
      // Marital status + gender - 5%
      if (basicProfile.marital_status !== null && basicProfile.gender !== null) totalPercentage += 5;
    }

    // 2. Education section (15%)
    const [educationResults] = await db.query(
      `SELECT * FROM profile_education WHERE profile_id = ?`,
      [profile_id]
    );
    
    if (educationResults.length > 0) {
      // Check if any education record has empty fields
      const hasEmptyFields = educationResults.some(
        edu => !edu.education_id || !edu.major || !edu.school || !edu.from_ || !edu.to_
      );
      
      if (!hasEmptyFields) totalPercentage += 15;
      else totalPercentage += 5;
    }

    // 3. Skills section (15%)
    const [skillResults] = await db.query(
      `SELECT COUNT(*) as skill_count FROM profile_skill WHERE profile_id = ?`,
      [profile_id]
    );
    
    if (skillResults.length > 0) {
      const skillCount = skillResults[0].skill_count;
      if (skillCount > 5) totalPercentage += 15;
      else if (skillCount >= 3) totalPercentage += 10;
      else if (skillCount >= 1) totalPercentage += 5;
    }

    // 4. Projects section (10%)
    const [projectResults] = await db.query(
      `SELECT COUNT(*) as project_count FROM profile_project WHERE profile_id = ?`,
      [profile_id]
    );
    
    if (projectResults.length > 0) {
      const projectCount = projectResults[0].project_count;
      if (projectCount >= 2) totalPercentage += 10;
      else if (projectCount === 1) totalPercentage += 5;
    }

    // 5. Experience section (15%)
    const [experienceResults] = await db.query(
      `SELECT COUNT(*) as experience_count FROM profile_experience WHERE profile_id = ?`,
      [profile_id]
    );
    
    if (experienceResults.length > 0) {
      const experienceCount = experienceResults[0].experience_count;
      if  (experienceCount >= 2) totalPercentage += 10;
      else if (experienceCount === 1) totalPercentage += 5;
    }

    // 6. Language section (5%)
    const [languageResults] = await db.query(
      `SELECT COUNT(*) as language_count FROM profile_language WHERE profile_id = ?`,
      [profile_id]
    );
    
    if (languageResults.length > 0 && languageResults[0].language_count > 0) {
      totalPercentage += 5;
    }

    // 7. CV section (10%)
    const [cvResults] = await db.query(
      `SELECT COUNT(*) as cv_count FROM profile_cv WHERE profile_id = ?`,
      [profile_id]
    );
    if (cvResults.length > 0 && cvResults[0].cv_count > 0) {
      totalPercentage += 10;
    }

    // 8. Certification section (5%)
    const [certificationResults] = await db.query(
      `SELECT COUNT(*) as certification_count FROM profile_certification WHERE profile_id = ?`,
      [profile_id]
    );
    if (certificationResults.length > 0 && certificationResults[0].certification_count > 0) {
      totalPercentage += 5;
    }

    // Update the percent_complete field in profile_jobseeker table
    await db.query(
      `UPDATE profile_jobseeker SET percent_complete = ?, update_at = NOW() WHERE profile_id = ?`,
      [totalPercentage, profile_id]
    );

    return totalPercentage;
  } catch (error) {
    logger.error("Error in updateProfileCompletionPercentage:", error);
    throw error;
  }
};
