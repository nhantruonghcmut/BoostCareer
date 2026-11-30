import { useEffect, useState } from "react";
import { useParams, NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import AIAnalysisModal from "../../_component/ui/AIAnalysisModal";
import {
  useGetJobDetailQuery,
  useGetRelatedJobsQuery,
} from "../../../redux_toolkit/guestApi.js";
import {
  useAddJobApplyMutation,
  useDeleteJobSavingMutation,
  useAddJobSavingMutation,
  useGetJobApplyQuery,
  useGetJobsavingQuery,
  useGetAI_scoreQuery,
  useGetAI_AnalyzeQuery,
} from "../../../redux_toolkit/jobseekerApi.js";
import TitleComponent from "../../_component/ui/TitleComponent.js";
import { toast } from "react-toastify";
import LoginModal from "../../_component/ui/LoginModal.js";
import JobHeader from "./detail/JobHeader";
import JobInformation from "./detail/JobInformation";
import JobSidebar from "./detail/JobSidebar";

const LOGIN_MODAL_ID = "job-detail-login";

export default function WorkDetail() {
  const { user } = useSelector((state) => state.auth);
  const { id } = useParams();
  const [addJobApply] = useAddJobApplyMutation();
  const [addJobSaving] = useAddJobSavingMutation();
  const [deleteJobSaving] = useDeleteJobSavingMutation();

  const detailResult = useGetJobDetailQuery(id, { refetchOnMountOrArgChange: true });
  const postDetail = detailResult.currentData;
  const isJobseeker = user?.role === 3 && Boolean(user.id);
  const queryOptions = { skip: !isJobseeker };
  const jobApplyResult = useGetJobApplyQuery(undefined, queryOptions);
  const jobSavingResult = useGetJobsavingQuery(undefined, queryOptions);
  const aiScoreResult = useGetAI_scoreQuery({ job_id: id }, queryOptions);
  const aiAnalyzeResult = useGetAI_AnalyzeQuery({ job_id: id }, {
    ...queryOptions,
    pollingInterval: 0,
    refetchOnMountOrArgChange: true,
    refetchOnReconnect: true,
  });
  const relatedJobsResult = useGetRelatedJobsQuery(id);

  const jobApply = jobApplyResult.data || [];
  const jobSaving = jobSavingResult.data || [];
  const aiScore = aiScoreResult.currentData;
  const analysisData = aiAnalyzeResult.currentData;
  const isLoadingAiAnalyze = aiAnalyzeResult.isLoading || (aiAnalyzeResult.isFetching && !analysisData);

  const saved = Array.isArray(jobSaving) && jobSaving.some(({ job_id }) => job_id === postDetail?.job_id);
  const applied = Array.isArray(jobApply) && jobApply.some(({ job_id }) => job_id === postDetail?.job_id);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);

  useEffect(() => {
    setShowAnalysisModal(false);
  }, [id, isJobseeker]);

  const handleSaveJob = async () => {
    try {
      if (isJobseeker) {
        // Check if jobSaving is an array before using .some()
        if (
          Array.isArray(jobSaving) &&
          jobSaving.some((item) => item.job_id === postDetail?.job_id)
        ) {
          toast.error("Bạn đã lưu công việc này rồi!");
          return;
        }
        const response = await addJobSaving({
          job_id: postDetail?.job_id,
        }).unwrap();
        if (response?.success) {
          toast.success("Lưu công việc thành công!");
        } else {
          toast.error("Lưu công việc thất bại!");
        }
      } else {
        toast.error("Vui lòng đăng nhập để lưu công việc!");
      }
    } catch (error) {
      console.error("Error saving job:", error);
      toast.error("Đã xảy ra lỗi khi lưu việc làm!");
    }
  };

  const handleDeleteJobSaving = async () => {
    try {
      if (isJobseeker) {
        // Check if jobSaving is an array before using .some()
        if (
          !Array.isArray(jobSaving) ||
          !jobSaving.some((item) => item.job_id === postDetail?.job_id)
        ) {
          toast.error("Bạn chưa lưu công việc này!");
          return;
        }
        const response = await deleteJobSaving({
          job_id: postDetail?.job_id,
        }).unwrap();
        if (response?.success) {
          toast.success("Xóa công việc thành công!");
        } else {
          toast.error("Xóa công việc thất bại!");
        }
      } else {
        toast.error("Vui lòng đăng nhập để xóa công việc!");
      }
    } catch (error) {
      console.error("Error deleting job saving:", error);
      toast.error("Đã xảy ra lỗi khi xóa việc làm!");
    }
  };

  const handleApplyJob = async () => {
    try {
      if (isJobseeker) {
        if (
          !Array.isArray(jobApply) ||
          jobApply?.some((item) => item.job_id === postDetail?.job_id)
        ) {
          toast.error("Bạn đã ứng tuyển công việc này rồi!");
          return;
        }
        const response = await addJobApply({
          job_id: postDetail?.job_id,
        }).unwrap();
        if (response?.success) {
          toast.success("Ứng tuyển thành công!");
        } else {
          toast.error("Ứng tuyển thất bại!");
        }
      } else {
        toast.error("Vui lòng đăng nhập để ứng tuyển!");
      }
    } catch (error) {
      console.error("Error applying for job:", error);
      toast.error("Đã xảy ra lỗi khi ứng tuyển!");
    }
  };


  const isLoadingDetail = detailResult.isLoading || (detailResult.isFetching && !postDetail);

  return (
    <>
      <LoginModal id={LOGIN_MODAL_ID} title="Bạn cần đăng nhập" />
      {isJobseeker && (
        <AIAnalysisModal
          show={showAnalysisModal}
          handleClose={() => setShowAnalysisModal(false)}
          analyze={analysisData}
          score={aiScore}
          isLoading={isLoadingAiAnalyze}
          error={aiAnalyzeResult.error}
        />
      )}
      <TitleComponent title={"Chi Tiết Việc Làm"} description={""} />
      <div className="container my-5">
        <nav aria-label="Đường dẫn điều hướng">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <NavLink to="/">Trang chủ</NavLink>
            </li>
            <li className="breadcrumb-item">
              <NavLink to="/post">Danh sách việc làm</NavLink>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Thông tin việc làm
            </li>
          </ol>
        </nav>

        {isLoadingDetail ? (
          <div className="text-center py-5" role="status">
            <div className="spinner-border text-primary" aria-hidden="true" />
            <p className="mt-2 mb-0">Đang tải chi tiết việc làm...</p>
          </div>
        ) : detailResult.isError || !postDetail ? (
          <div className="alert alert-warning" role="alert">
            {detailResult.error?.status === 404 || !detailResult.isError ? (
              <>Không tìm thấy công việc.{" "}<NavLink to="/post">Danh sách việc làm</NavLink></>
            ) : (
              <>
                Không thể tải chi tiết việc làm.
                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark ms-2"
                  onClick={detailResult.refetch}
                >
                  Thử lại
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="row">
            <div className="col-lg-8 mb-4">
              <div className="card">
                <div className="card-body">
                  <JobHeader
                    postDetail={postDetail}
                    isSignedIn={Boolean(user?.id)}
                    isJobseeker={isJobseeker}
                    loginModalId={LOGIN_MODAL_ID}
                    applied={applied}
                    saved={saved}
                    onApply={handleApplyJob}
                    onSave={handleSaveJob}
                    onUnsave={handleDeleteJobSaving}
                    aiScore={aiScore}
                    onOpenAnalysis={() => setShowAnalysisModal(true)}
                    loadingAnalysis={isLoadingAiAnalyze}
                  />
                  <hr />
                  <JobInformation postDetail={postDetail} />
                </div>
              </div>
            </div>

            <JobSidebar
              postDetail={postDetail}
              relatedJobs={relatedJobsResult.currentData || []}
              loadingRelatedJobs={relatedJobsResult.isLoading ||
                (relatedJobsResult.isFetching && !relatedJobsResult.currentData)}
              relatedJobsError={relatedJobsResult.isError}
              onRetryRelatedJobs={relatedJobsResult.refetch}
            />
          </div>
        )}
      </div>
    </>
  );
}
