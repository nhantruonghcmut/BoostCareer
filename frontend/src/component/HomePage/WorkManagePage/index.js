import { useEffect, useState } from "react";
import { NavLink, useNavigate, useSearchParams } from "react-router-dom";
import { useGetJobSearchQuery } from "../../../redux_toolkit/guestApi";
import { useSelector } from "react-redux";
import {
  useGetCitiesQuery,
  useGetIndustriesQuery,
  useGetJobFunctionQuery,
  useGetLevelsQuery,
  useGetTagsQuery,
} from "../../../redux_toolkit/CategoryApi";
import {
  useGetJobsavingQuery,
  useAddJobSavingMutation,
  useDeleteJobSavingMutation,
} from "../../../redux_toolkit/jobseekerApi.js";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import LoginModal from "../../_component/ui/LoginModal.js";
import TitleComponent from "../../_component/ui/TitleComponent.js";
import { toast } from "react-toastify";

import JobSearchFilters from "./search/JobSearchFilters.js";
import JobSearchResults from "./search/JobSearchResults.js";
import JobSearchPagination from "./search/JobSearchPagination.js";

const EMPTY_JOBS = [];
const LOGIN_MODAL_ID = "job-search-login";

function getUrlFilters(title, skillIdParam) {
  const skillId = Number(skillIdParam);
  return {
    title,
    skills: Number.isSafeInteger(skillId) && skillId > 0 ? [skillId] : [],
    active_page: 1,
  };
}

const JobListing = () => {
  const navigate = useNavigate();
  const [addJobSaving] = useAddJobSavingMutation();
  const [deleteJobSaving] = useDeleteJobSavingMutation();

  const { user } = useSelector((state) => state.auth);
  const isJobseeker = user?.role === 3 && Boolean(user.id);
  const { data: listsaving } = useGetJobsavingQuery(undefined, { skip: !isJobseeker });
  const { data: levels } = useGetLevelsQuery();
  const { data: tags } = useGetTagsQuery();
  const [searchParams] = useSearchParams();
  const titleFromUrl = searchParams.get("title") || "";
  const skillIdFromUrl = searchParams.get("skill_id");

  const [tempFilter, setTempFilter] = useState(() => ({
    industry_id: "",
    job_function_id: "",
    work_location: "",
    salary_expect: "",
    level_id: "",
    working_type: "",
    require_experience: "",
    paging_size: 10,
    ...getUrlFilters(titleFromUrl, skillIdFromUrl),
  }));
  const [filter, setFilter] = useState(tempFilter);

  const applyFilters = () => {
    // Khi áp dụng bộ lọc mới, luôn đặt lại trang về 1
    setFilter({ ...tempFilter, active_page: 1 });
  };

  const { data: cities } = useGetCitiesQuery(84);
  const { data: industries } = useGetIndustriesQuery();
  const { data: jobFunctions } = useGetJobFunctionQuery();
  const { data, currentData, isLoading, isFetching, isError, refetch } =
    useGetJobSearchQuery(filter);
  const resultsLoading = isLoading || (isFetching && !currentData);
  const { jobs = EMPTY_JOBS, totalWorksPages = 1, total_count = 0 } = data || {};
  const savedJobIds = new Set(
    isJobseeker && Array.isArray(listsaving) ? listsaving.map(({ job_id }) => job_id) : []
  );
  const processedJobs = jobs.map((job) => ({ ...job, is_saved: savedJobIds.has(job.job_id) }));

  const handleSaveJob = async (jobId) => {
    if (!isJobseeker) return;
    try {
      const response = await addJobSaving({
        job_id: jobId,
      });
      if (response?.data?.success) {
        toast.success("Lưu việc làm thành công!");
      } else {
        toast.error("Lưu việc làm thất bại!");
      }
    } catch (error) {
      console.error("Error saving job:", error);
      toast.error("Lưu việc làm thất bại!");
    }
  };
  const handleRemoveSaveJob = async (jobId) => {
    if (!isJobseeker) return;
    try {
      const response = await deleteJobSaving({
        job_id: jobId,
      });
      if (response?.data?.success) {
        toast.success("Xóa việc làm khỏi danh sách lưu thành công!");
      } else {
        toast.error("Xóa việc làm khỏi danh sách lưu thất bại!");
      }
    } catch (error) {
      console.error("Error removing saved job:", error);
      toast.error("Xóa việc làm khỏi danh sách lưu thất bại!");
    }
  };

  useEffect(() => {
    if (user?.role === 2) {
      toast.error("Vui lòng đăng nhập vai trò người tìm việc!");
      navigate("/");
    }
  }, [navigate, user]);

  useEffect(() => {
    const urlFilters = getUrlFilters(titleFromUrl, skillIdFromUrl);
    setTempFilter((previous) => ({ ...previous, ...urlFilters }));
    setFilter((previous) => ({ ...previous, ...urlFilters }));
  }, [titleFromUrl, skillIdFromUrl]);

  const handleSortChange = (sortBy) => {
    setTempFilter((prev) => ({ ...prev, sort_by: sortBy }));
    setFilter((prev) => ({ ...prev, sort_by: sortBy }));
  };

  const handlePreviousPage = () => {
    if (filter.active_page > 1) {
      setFilter((prev) => ({ ...prev, active_page: prev.active_page - 1 }));
    }
  };

  const handleNextPage = () => {
    if (filter.active_page < totalWorksPages) {
      setFilter((prev) => ({ ...prev, active_page: prev.active_page + 1 }));
    }
  };

  const handlePageChange = (page) => {
    setFilter((prev) => ({ ...prev, active_page: page }));
  };

  return (
    <>
      <LoginModal id={LOGIN_MODAL_ID} title="Bạn cần đăng nhập" />
      <TitleComponent
        title={"Danh Sách Việc Làm"}
        description={"Bắt đầu hành trình sự nghiệp của bạn ngay hôm nay!"}
      />
      <div className="container-fluid p-3 mt-3">
        {/* Breadcrumb đơn giản */}
        <nav aria-label="Đường dẫn điều hướng">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <NavLink to="/">Trang chủ</NavLink>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Danh sách việc làm
            </li>
          </ol>
        </nav>

        <div className="row">
          <JobSearchFilters
            tempFilter={tempFilter}
            setTempFilter={setTempFilter}
            applyFilters={applyFilters}
            cities={cities}
            industries={industries}
            jobFunctions={jobFunctions}
            levels={levels}
            tags={tags}
          />

          <div className="col-lg-9">
            <JobSearchResults
              totalCount={total_count}
              sortBy={filter.sort_by}
              onSortChange={handleSortChange}
              isLoading={resultsLoading}
              isError={isError}
              onRetry={refetch}
              loginModalId={LOGIN_MODAL_ID}
              processedJobs={processedJobs}
              handleSaveJob={handleSaveJob}
              handleRemoveSaveJob={handleRemoveSaveJob}
            />
            {!isError && (
              <JobSearchPagination
                activePage={filter.active_page}
                totalWorksPages={totalWorksPages}
                onPrevious={handlePreviousPage}
                onNext={handleNextPage}
                onPageChange={handlePageChange}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default JobListing;
