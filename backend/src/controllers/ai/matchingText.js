function cleanText(text) {
  return (text || "")
    .replace(/%00endl/g, "\n")
    .replace(/<[^>]*>/g, "") // remove HTML tags
    .replace(/\s+/g, " ") // collapse whitespace
    .trim();
}

export function formatCandidateTextOptimized(profile) {
  const descriptionParts = [];

  // --- Thông tin chung (Basic Info) - Ưu tiên lên đầu ---
  const basicInfo = [];
  // if (profile.full_name) basicInfo.push(`Ứng viên ${profile.full_name}.`); // Bỏ tên
  if (profile.title) basicInfo.push(`Vị trí ứng tuyển: ${profile.title}`);
  if (profile.level_name)
    basicInfo.push(`Cấp bậc hiện tại: ${profile.level_name}`);
  if (profile.year_exp !== null && profile.year_exp !== undefined) {
    basicInfo.push(`Số năm kinh nghiệm: ${profile.year_exp} năm`); // Thêm "năm"
  }
  if (profile.work_expected_place)
    basicInfo.push(`Nơi làm việc mong muốn: ${profile.work_expected_place}`);
  if (profile.salary_expect) {
    try {
      const formattedSalary = profile.salary_expect.toLocaleString("vi-VN");
      basicInfo.push(`Mức lương mong muốn khoảng: ${formattedSalary} VND`);
    } catch (e) {
      basicInfo.push(`Mức lương mong muốn: ${profile.salary_expect}`);
    }
  }
  if (basicInfo.length > 0) {
    // Nối các thông tin cơ bản bằng chấm phẩy
    descriptionParts.push("Thông tin chung: " + basicInfo.join(" ; ") + ".");
  }

  // --- Kỹ năng (Skills) - Ưu tiên cao ---
  if (
    profile.skill_info &&
    Array.isArray(profile.skill_info) &&
    profile.skill_info.length > 0
  ) {
    const skillNames = profile.skill_info
      .map((skill) => (skill ? skill.skill_name : null))
      .filter(Boolean);
    if (skillNames.length > 0) {
      // Nối kỹ năng bằng phẩy
      descriptionParts.push(`Kỹ năng: ${skillNames.join(", ")}.`);
    }
  }

  // --- Kinh nghiệm làm việc (Experience) - Rất quan trọng ---
  if (
    profile.experience_info &&
    Array.isArray(profile.experience_info) &&
    profile.experience_info.length > 0
  ) {
    const expTexts = profile.experience_info
      .map((exp) => {
        if (!exp) return null;
        const parts = [];
        // Định dạng lại nhãn và nội dung
        if (exp.exp_title) parts.push(`Chức danh: ${exp.exp_title}`);
        if (exp.exp_company) parts.push(`Công ty: ${exp.exp_company}`);
        // Thêm thời gian nếu cần (tùy cân nhắc)
        // if (exp.exp_from && exp.exp_to) parts.push(`Thời gian: ${exp.exp_from} - ${exp.exp_to}`);

        let mainInfo = parts.join(" ; "); // Nối chức danh, công ty bằng chấm phẩy
        if (exp.exp_description) {
          // Tách mô tả công việc bằng dấu chấm và khoảng trắng
          if (mainInfo) mainInfo += ". ";
          mainInfo += `Mô tả công việc: ${exp.exp_description}`;
        }
        return mainInfo ? mainInfo + "." : null; // Kết thúc mỗi kinh nghiệm bằng dấu chấm
      })
      .filter(Boolean);

    if (expTexts.length > 0) {
      // Nối các mục kinh nghiệm bằng xuống dòng \n
      descriptionParts.push("Kinh nghiệm làm việc:\n" + expTexts.join("\n"));
    }
  }

  // --- Dự án đã tham gia (Projects) - Hỗ trợ kinh nghiệm ---
  if (
    profile.project_info &&
    Array.isArray(profile.project_info) &&
    profile.project_info.length > 0
  ) {
    const projectTexts = profile.project_info
      .map((proj) => {
        if (!proj) return null;
        const parts = [];
        // Định dạng lại nhãn và nội dung
        if (proj.project_name) parts.push(`Tên dự án: ${proj.project_name}`);
        // Thêm thời gian nếu cần
        // if (proj.project_from && proj.project_to) parts.push(`Thời gian: ${proj.project_from} - ${proj.project_to}`);

        let mainInfo = parts.join(" ; "); // Nối tên dự án, thời gian bằng chấm phẩy
        if (proj.project_description) {
          // Tách mô tả dự án bằng dấu chấm và khoảng trắng
          if (mainInfo) mainInfo += ". ";
          mainInfo += `Mô tả: ${proj.project_description}`;
        }
        return mainInfo ? mainInfo + "." : null; // Kết thúc mỗi dự án bằng dấu chấm
      })
      .filter(Boolean);

    if (projectTexts.length > 0) {
      // Nối các mục dự án bằng xuống dòng \n
      descriptionParts.push("Dự án đã tham gia:\n" + projectTexts.join("\n"));
    }
  }

  // --- Học vấn (Education) ---
  if (
    profile.education_info &&
    Array.isArray(profile.education_info) &&
    profile.education_info.length > 0
  ) {
    const eduTexts = profile.education_info
      .map((edu) => {
        if (!edu) return null;
        const parts = [];
        if (edu.education_title) parts.push(`Bằng: ${edu.education_title}`);
        if (edu.major) parts.push(`Chuyên ngành: ${edu.major}`);
        if (edu.school) parts.push(`Trường: ${edu.school}`);
        // Thêm thời gian nếu cần
        // if (edu.from_ && edu.to_) parts.push(`Thời gian: ${edu.from_} - ${edu.to_})`);
        return parts.length > 0 ? parts.join(" ; ") + "." : null; // Nối bằng chấm phẩy, kết thúc bằng dấu chấm
      })
      .filter(Boolean);

    if (eduTexts.length > 0) {
      // Nối các mục học vấn bằng xuống dòng \n
      descriptionParts.push("Học vấn:\n" + eduTexts.join("\n"));
    }
  }

  // --- Chứng chỉ (Certifications) ---
  if (
    profile.certification_info &&
    Array.isArray(profile.certification_info) &&
    profile.certification_info.length > 0
  ) {
    const certTexts = profile.certification_info
      .map((cert) => {
        if (!cert || !cert.certification) return null;
        let certDesc = cert.certification;
        // Thêm thông tin khác nếu cần, ví dụ: ngày cấp, đơn vị cấp...
        // if (cert.month) certDesc += ` (Tháng ${cert.month})`;
        return `${certDesc}.`; // Chỉ cần tên chứng chỉ, kết thúc bằng dấu chấm
      })
      .filter(Boolean);

    if (certTexts.length > 0) {
      // Nối các mục chứng chỉ bằng xuống dòng \n
      descriptionParts.push("Chứng chỉ:\n" + certTexts.join("\n"));
    }
  }

  // --- Ngôn ngữ (Languages) ---
  if (
    profile.language_info &&
    Array.isArray(profile.language_info) &&
    profile.language_info.length > 0
  ) {
    const langTexts = profile.language_info
      .map((lang) => {
        if (!lang || !lang.language_name) return null;
        const parts = [lang.language_name];
        // Chuẩn hóa cách hiển thị trình độ
        if (lang.metric_display) {
          parts.push(`(${lang.metric_display})`);
        } else if (lang.language_metrict) {
          parts.push(`(${lang.language_metrict})`);
        }
        return parts.join(" ") + "."; // Nối tên và trình độ, kết thúc bằng dấu chấm
      })
      .filter(Boolean);

    if (langTexts.length > 0) {
      // Nối các mục ngôn ngữ bằng xuống dòng \n
      descriptionParts.push(`Ngôn ngữ:\n${langTexts.join("\n")}`);
    }
  }

  // Kết hợp các phần thành một chuỗi văn bản duy nhất, phân tách các section chính bằng \n\n
  return descriptionParts.join("\n\n").trim();
}

/**
 * Chuyển đổi thông tin tin tuyển dụng thành chuỗi văn bản cô đọng, tối ưu cho embedding.
 * Tập trung vào từ khóa và loại bỏ các từ đệm không cần thiết.
 *
 * @param {object} jobPosting - Đối tượng chứa thông tin tin tuyển dụng.
 * @returns {string} - Chuỗi văn bản cô đọng cho embedding.
 */
export function formatJobPostingTextForOptimalEmbedding(jobPosting) {
  if (!jobPosting) {
    // logger.warn("Dữ liệu tin tuyển dụng không hợp lệ hoặc bị thiếu."); // Có thể bỏ qua log này
    return "";
  }

  const parts = [];

  // 1. Chức danh, Công ty (Từ khóa cốt lõi)
  const coreIdentity = [];
  if (jobPosting.title) coreIdentity.push(jobPosting.title.trim());
  if (jobPosting.company_name)
    coreIdentity.push(jobPosting.company_name.trim());
  if (coreIdentity.length > 0) parts.push(coreIdentity.join(" "));

  // 2. Thuộc tính chính: Cấp bậc, Hình thức làm việc, Địa điểm
  const keyAttributes = [];
  if (jobPosting.job_level_name)
    keyAttributes.push(jobPosting.job_level_name.trim());
  if (jobPosting.working_type) {
    let type = jobPosting.working_type.toLowerCase().trim();
    // Giữ nguyên hoặc chuyển sang dạng ngắn gọn nếu cần, ví dụ: 'full-time' -> 'toàn thời gian'
    if (type === "full-time") type = "toàn thời gian";
    else if (type === "part-time") type = "bán thời gian";
    keyAttributes.push(type);
  }
  if (jobPosting.work_location_name)
    keyAttributes.push(jobPosting.work_location_name.trim());
  if (keyAttributes.length > 0) parts.push(keyAttributes.join(" "));

  // 3. Mức lương (Quan trọng, giữ lại nhãn tối thiểu "Lương")
  let salaryText = "";
  if (jobPosting.salary_min && jobPosting.salary_max) {
    salaryText = `Lương ${jobPosting.salary_min} - ${jobPosting.salary_max} USD`; // Giả sử USD
  } else if (jobPosting.salary_min) {
    salaryText = `Lương từ ${jobPosting.salary_min} USD`;
  } else if (jobPosting.salary_max) {
    salaryText = `Lương đến ${jobPosting.salary_max} USD`;
  }
  if (salaryText) parts.push(salaryText);

  // 4. Kinh nghiệm (Quan trọng, giữ lại nhãn tối thiểu "Kinh nghiệm")
  if (
    jobPosting.require_experience !== null &&
    jobPosting.require_experience !== undefined
  ) {
    if (jobPosting.require_experience > 0) {
      parts.push(`Kinh nghiệm ${jobPosting.require_experience} năm`);
    } else {
      // Có thể bỏ qua nếu "Không yêu cầu kinh nghiệm" không thêm nhiều giá trị cho embedding
      // Hoặc giữ lại nếu nó là một yếu tố phân biệt quan trọng
      parts.push("Kinh nghiệm không yêu cầu");
    }
  }

  // 5. Ngành nghề & Lĩnh vực chuyên môn (Giữ nhãn tối thiểu "Ngành", "Chuyên môn")
  const industryFunction = [];
  if (
    jobPosting.industry_name &&
    jobPosting.industry_name.toLowerCase() !== "không yêu cầu"
  ) {
    industryFunction.push(`Ngành ${jobPosting.industry_name.trim()}`);
  }
  if (
    jobPosting.job_function_name &&
    jobPosting.job_function_name.toLowerCase() !== "không yêu cầu"
  ) {
    industryFunction.push(`Chuyên môn ${jobPosting.job_function_name.trim()}`);
  }
  if (industryFunction.length > 0) parts.push(industryFunction.join(" "));

  // 6. Mô tả công việc (Trường "describle" - nội dung chính, giữ nhãn "Mô tả")
  // cleanText sẽ biến các %00endl thành khoảng trắng, tạo thành một khối văn bản dài.
  if (jobPosting.describle) {
    const cleanedDescription = cleanText(jobPosting.describle);
    if (cleanedDescription) parts.push(`Mô tả: ${cleanedDescription}`);
  }

  // 7. Yêu cầu thêm (Nội dung chính, giữ nhãn "Yêu cầu")
  if (jobPosting.more_requirements) {
    const cleanedRequirements = cleanText(jobPosting.more_requirements);
    if (cleanedRequirements) parts.push(`Yêu cầu: ${cleanedRequirements}`);
  }

  // 8. Kỹ năng (Danh sách từ khóa, giữ nhãn "Kỹ năng")
  if (
    jobPosting.job_skills &&
    Array.isArray(jobPosting.job_skills) &&
    jobPosting.job_skills.length > 0
  ) {
    const skillNames = jobPosting.job_skills
      .map((skill) =>
        skill && skill.skill_name ? skill.skill_name.trim() : null
      )
      .filter(Boolean);
    if (skillNames.length > 0) {
      // Nối các kỹ năng bằng khoảng trắng thay vì gạch đầu dòng
      parts.push(`Kỹ năng: ${skillNames.join(" ")}`);
    }
  }

  // 9. Ngôn ngữ (Danh sách, giữ nhãn "Ngôn ngữ")
  if (
    jobPosting.languages &&
    Array.isArray(jobPosting.languages) &&
    jobPosting.languages.length > 0
  ) {
    const langTexts = jobPosting.languages
      .map((lang) => {
        if (!lang || !lang.language_name) return null;
        let langDesc = lang.language_name.trim();
        if (lang.metric_display) {
          langDesc += ` (${lang.metric_display.trim()})`;
        }
        return langDesc;
      })
      .filter(Boolean);
    if (langTexts.length > 0) {
      // Nối bằng khoảng trắng
      parts.push(`Ngôn ngữ: ${langTexts.join(" ")}`);
    }
  }

  // 10. Chứng chỉ (Danh sách, giữ nhãn "Chứng chỉ")
  if (
    jobPosting.certification &&
    Array.isArray(jobPosting.certification) &&
    jobPosting.certification.length > 0
  ) {
    const certTexts = jobPosting.certification
      .map((cert) =>
        cert && cert.certification ? cert.certification.trim() : null
      )
      .filter(Boolean);
    if (certTexts.length > 0) {
      // Nối bằng khoảng trắng
      parts.push(`Chứng chỉ: ${certTexts.join(" ")}`);
    }
  }

  // Nối các phần chính bằng ký tự xuống dòng "\n" để có một chút phân tách ngữ nghĩa giữa các khối thông tin.
  // Loại bỏ các phần rỗng (nếu có) trước khi join.
  return parts.filter((part) => part && part.length > 0).join("\n");
}
