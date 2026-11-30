import { NavLink } from "react-router-dom";
import JobCard from "../JobCard.js";
import { useAddJobSavingMutation,useDeleteJobSavingMutation } from "../../../../redux_toolkit/jobseekerApi.js";
import {toast} from "react-toastify";
const RecentJobSection = ({ job, isLoading, isError, onRetry }) => {
  const [addJobSaving] = useAddJobSavingMutation();
  const [deleteJobSaving] = useDeleteJobSavingMutation();
  const handleSaveJob = async (jobId) => {
    try {
      const response = await addJobSaving({job_id: jobId });
      if (response?.data?.success) {
        toast.success("Lưu việc làm thành công!");
      } else {
        console.error("Lưu việc làm thất bại!");
      }
    } catch (error) {
      console.error("Error saving job:", error);
    }
  }

  const handleRemoveSaveJob = async (jobId) => {
    try {
      const response = await deleteJobSaving({job_id: jobId });
      if (response?.data?.success) {
        toast.success("Xóa việc làm khỏi danh sách lưu thành công!");        
      } else {
        console.error("Xóa việc làm khỏi danh sách lưu thất bại!");
      }
    } catch (error) {
      console.error("Error removing saved job:", error);
    }
  }


  return (
    <section className="career-section" aria-labelledby="career-recent">
      <div className="career-section-heading">
        <h2 id="career-recent">Việc làm mới</h2>
        <NavLink to="/post" className="career-text-link">
          Đến trang tìm việc <i className="bi bi-arrow-right" aria-hidden="true" />
        </NavLink>
      </div>
      {isLoading && <p className="career-empty" role="status">Đang tải việc làm…</p>}
      {isError && (
        <div className="career-empty" role="status">
          Chưa tải được danh sách việc làm.{" "}
          <button type="button" className="career-text-link" onClick={onRetry}>Thử lại</button>
        </div>
      )}
      {!isLoading && !isError && job.length === 0 && (
        <p className="career-empty">Chưa có tin mới. Bạn có thể <NavLink to="/list-company">khám phá công ty</NavLink> trong lúc chờ.</p>
      )}
      {job.map((item) => (
        <JobCard key={item.job_id} job={item} handleSaveJob={handleSaveJob} handleRemoveSaveJob={handleRemoveSaveJob} />
      ))}
    </section>
  );
};

export default RecentJobSection;
