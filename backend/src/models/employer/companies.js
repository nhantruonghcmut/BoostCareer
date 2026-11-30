import db from "../../config/databaseConfig.js";
import logger from "../../utils/logger.js";
import EmployerTables from "../../config/table_for_employer.js";

export const queryGetCompanyInformation = async (company_id) => {
  try {
    const [companyInfo] = await db.query(
      `SELECT 
      c.company_id,
      c.company_name,
      c.logo,
      u.email,
      u.phone_number,
      c.background,
      ue.status_,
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
                  'location_id', cl.location_id,
                  'city_id', cl.city_id,
                  'city_name', ct.city_name,
                  'address', cl.address))
          , JSON_ARRAY())
        FROM
          (select * FROM company_location where company_location.company_id = c.company_id) as cl
          JOIN catalog_city ct ON ct.city_id = cl.city_id) as company_location
        FROM 
          (select * from company WHERE company_id = ?) as c
        join 
        (select * from user_employer where employer_id = ?) as ue
        JOIN 
        (select * from user_ where user_.user_id = ?) as u ON u.user_id = ue.employer_id
        LEFT JOIN catalog_industry ci ON ci.industry_id = c.industry_id
        LEFT JOIN catalog_scale cs ON cs.scale_id = c.scale_id;  `,
      [company_id, company_id,company_id]
    );
    return companyInfo[0];
  } catch (error) {
    logger.error("Error getting company information:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

export const queryAddItemCompanyProfile = async (type, data) => {
  try {
    if (type === "company_location") {
      const { company_id, city_id, address = "" } = data;
      // logger.debug(company_id, city_id, address);
      const [result] = await db.query(
        `INSERT INTO company_location (company_id, city_id, address) VALUES (?, ?, ?);`,
        [company_id, city_id, address]
      );
      // logger.debug("result", result);
      return result.affectedRows > 0; // Trả về true nếu có hàng bị xóa
    } else if (type === "company_benefit") {
      const { company_id, benefit_id, benefit_value = "" } = data;
      const [result] = await db.query(
        `INSERT INTO company_benefit (company_id, benefit_id, benefit_value) VALUES (?, ?, ?);`,
        [company_id, benefit_id, benefit_value]
      );
      // logger.debug("result", result);
      return result.affectedRows > 0; // Trả về true nếu có hàng bị xóa
    }
    return false;
  } catch (error) {
    logger.error("Error Add company information:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

export const queryUpdateItemCompanyProfile = async (type, data) => {
  try {
    if (type === "Basic") {
      const availableFields = EmployerTables.company.updateItem.filter(
        (field) => data[field] !== undefined && data[field] !== null
      );
      let sql = `UPDATE company SET `;
      sql += availableFields.map((field) => `${field} = ?`).join(", ");
      sql += ` WHERE company_id = ?;`;
      const values = availableFields.map((field) => data[field]);
      values.push(data.company_id);
      // logger.debug("sql", sql);
      // logger.debug("values", values);
      const [result] = await db.query(sql, values);
      return result.affectedRows > 0; //
    } else if (type === "company_location") {
      const { location_id, company_id, city_id, address = "" } = data;
      const [result] = await db.query(
        `Update company_location SET city_id =?, address =? where  company_id = ? and location_id = ?;`,
        [city_id, address, company_id, location_id]
      );
      return result.affectedRows > 0;
    } else if (type === "company_benefit") {
      const { company_id, benefit_id, benefit_value = "" } = data;
      const [result] = await db.query(
        `Update company_benefit SET benefit_value =? where company_id = ?  and benefit_id = ?;`,
        [benefit_value, company_id, benefit_id]
      );
      return result.affectedRows > 0; // Trả về true nếu có hàng bị xóa
    }
    return false;
  } catch (error) {
    logger.error("Error Update company information:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

export const queryDeleteItemCompanyProfile = async (type, company_id, id) => {
  // logger.debug(type, company_id, id);
  try {
    if (type === "company_location") {
      const [result] = await db.query(
        `delete from company_location where company_id = ? and location_id =?;`,
        [company_id, id]
      );
      // logger.debug("result", result);
      return result.affectedRows > 0; // Trả về true nếu có hàng bị xóa
    } else if (type === "company_benefit") {
      const [result] = await db.query(
        `delete from company_benefit where company_id=? and benefit_id = ?;`,
        [company_id, id]
      );

      return result.affectedRows > 0; // Trả về true nếu có hàng bị xóa
    }
    return false;
  } catch (error) {
    logger.error("Error Delete company information:", error);
    throw error; // Ném lại lỗi để xử lý ở nơi gọi hàm
  }
};

export const queryUpdateLogoImage = async (company_id, logoUrl) => {
  try {
    logger.debug("Updating logo image for company:", company_id);
    const [result] = await db.query(
      `UPDATE company SET logo = ? WHERE company_id = ?;`,
      [logoUrl, company_id]
    );
    return result.affectedRows > 0; // Return true if update was successful
  } catch (error) {
    logger.error("Error updating logo image:", error);
    throw error;
  }
};

export const queryUpdateBackgroundImage = async (company_id, bgUrl) => {
  try {
    logger.debug("Updating background image for company:", company_id);
    const [result] = await db.query(
      `UPDATE company SET background = ? WHERE company_id = ?;`,
      [bgUrl, company_id]
    );
    return result.affectedRows > 0; // Return true if update was successful
  } catch (error) {
    logger.error("Error updating background image:", error);
    throw error;
  }
};
