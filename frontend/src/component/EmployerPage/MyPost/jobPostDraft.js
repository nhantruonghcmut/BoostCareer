function commonDraftFields() {
  return {
    title: "",
    date_post: new Date().toISOString(),
    industry_id: 20,
    job_function_id: 1,
    level_id: 1,
    quantity: 1,
    salary_min: 500000,
    salary_max: 1000000,
    working_type: "full-time",
    working_time: "",
    address: "",
    describle: "",
    more_requirements: "",
    require_experience: 0,
    require_age_min: 18,
    require_age_max: 18,
    require_gender: "Không yêu cầu",
    require_marital_status: "Không yêu cầu",
    require_education: 1,
    require_skill: [],
    require_language: [],
    require_certification: [],
  };
}

export function createJobPostDraft() {
  return {
    ...commonDraftFields(),
    job_id: "0",
    status_: 1,
    work_location: "",
  };
}

export function resetSavedJobPostDraft(post) {
  return {
    ...post,
    ...commonDraftFields(),
    job_id: 0,
    work_location: 1,
  };
}
