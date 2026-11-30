import { act } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import EmployerPost from ".";
import {
  useAddJobMutation,
  useDeleteJobMutation,
  useGetJobByUserQuery,
  useUpdateJobMutation,
} from "../../../redux_toolkit/employerApi.js";

jest.mock("../../../redux_toolkit/CategoryApi.js", () => ({
  useGetIndustriesQuery: () => ({}),
  useGetJobFunctionQuery: () => ({}),
  useGetCitiesQuery: () => ({ data: [{ city_id: 1, city_name: "Hà Nội" }] }),
  useGetLanguagesQuery: () => ({}),
  useGetTagsQuery: () => ({}),
  useGetEducationQuery: () => ({}),
}));

jest.mock("../../../redux_toolkit/employerApi.js", () => ({
  useAddJobMutation: jest.fn(),
  useDeleteJobMutation: jest.fn(),
  useGetJobByUserQuery: jest.fn(),
  useUpdateJobMutation: jest.fn(),
}));

const job = {
  job_id: 42,
  title: "Kỹ sư phần mềm",
  date_post: "2026-11-01",
  date_expi: "2026-12-15T10:00:00",
  industry_id: 20,
  job_function_id: 1,
  working_type: "part-time",
  require_gender: "nữ",
  require_marital_status: "Độc thân",
  quantity: 1,
  salary_min: 500000,
  salary_max: 1000000,
  describle: "Mô tả công việc",
  require_experience: 1,
  require_age_min: 18,
  require_age_max: 40,
  more_requirements: null,
  working_time: "Giờ hành chính",
  address: "Hà Nội",
  city_id: 1,
  status_: 1,
  job_skills: [{ skill_id: 12, skill_name: "React" }],
  languages: [{ language_id: 8, metric_display: "Tiếng Anh" }],
};

const successfulMutation = () => jest.fn().mockResolvedValue({ data: { success: true } });

function renderEmployerPost() {
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <EmployerPost />
    </MemoryRouter>
  );
}

beforeEach(() => {
  useAddJobMutation.mockReturnValue([successfulMutation()]);
  useDeleteJobMutation.mockReturnValue([successfulMutation()]);
  useUpdateJobMutation.mockReturnValue([successfulMutation()]);
  useGetJobByUserQuery.mockReturnValue({ data: { jobs: [job] } });
});

test("opens a blank draft and sends the filled fields when creating a post", async () => {
  const addJob = successfulMutation();
  useAddJobMutation.mockReturnValue([addJob]);
  renderEmployerPost();

  fireEvent.click(screen.getByText("+ Đăng tin tuyển dụng"));
  const save = screen.getByText("Đăng bài", { selector: "button" });
  expect(save).toBeDisabled();

  fireEvent.change(screen.getByLabelText("Tiêu đề bài đăng*"), { target: { value: "Nhân viên phân tích" } });
  fireEvent.change(screen.getByLabelText("Thời gian làm việc*"), { target: { value: "Giờ hành chính" } });
  fireEvent.change(screen.getByLabelText("Khu vực làm việc*"), { target: { value: "1" } });
  fireEvent.change(screen.getByLabelText("Địa điểm làm việc"), { target: { value: "Hà Nội" } });
  fireEvent.change(document.getElementById("describle"), { target: { value: "Phân tích dữ liệu" } });

  expect(save).toBeEnabled();
  await act(async () => {
    fireEvent.click(save);
  });
  expect(addJob).toHaveBeenCalledWith(expect.objectContaining({
    job_id: "0",
    title: "Nhân viên phân tích",
    work_location: "1",
    describle: "Phân tích dữ liệu",
    require_skill: [],
    require_language: [],
  }));
});

test("edits the selected post and submits requirement IDs", async () => {
  const updateJob = successfulMutation();
  useUpdateJobMutation.mockReturnValue([updateJob]);
  renderEmployerPost();

  fireEvent.click(screen.getByText("Sửa"));
  expect(screen.getByLabelText("Tiêu đề bài đăng*")).toHaveValue(job.title);
  expect(screen.getByLabelText("Giới tính")).toHaveValue(job.require_gender);
  expect(screen.getByLabelText("Tình trạng hôn nhân")).toHaveValue(job.require_marital_status);
  expect(screen.getByLabelText("Loại hình làm việc")).toHaveValue(job.working_type);
  expect(screen.getByLabelText("Yêu cầu khác")).toHaveValue("");
  await act(async () => {
    fireEvent.click(screen.getByText("Cập nhật bài đăng", { selector: "button" }));
  });

  expect(updateJob).toHaveBeenCalledWith(expect.objectContaining({
    job_id: job.job_id,
    working_type: job.working_type,
    require_gender: job.require_gender,
    require_marital_status: job.require_marital_status,
    require_skill: [12],
    require_language: [8],
  }));
});

test("a failed edit keeps the job draft available to retry", async () => {
  const updateJob = jest.fn().mockResolvedValue({ data: { success: false } });
  useUpdateJobMutation.mockReturnValue([updateJob]);
  renderEmployerPost();

  fireEvent.click(screen.getByRole("button", { name: "Sửa" }));
  const submit = screen.getByText("Cập nhật bài đăng", { selector: "button" });
  expect(submit).not.toHaveAttribute("data-bs-dismiss");
  await act(async () => fireEvent.click(submit));
  expect(updateJob).toHaveBeenCalledTimes(1);
  expect(screen.getByLabelText("Tiêu đề bài đăng*")).toHaveValue(job.title);
  expect(submit).toBeEnabled();
});

test("deletes the selected post after confirmation", async () => {
  const deleteJob = successfulMutation();
  useDeleteJobMutation.mockReturnValue([deleteJob]);
  renderEmployerPost();

  fireEvent.click(screen.getByText("Xóa"));
  expect(deleteJob).not.toHaveBeenCalled();
  const modal = document.getElementById("confirmDeletePostModal");
  await act(async () => {
    fireEvent.click(within(modal).getByText("Xác nhận", { selector: "button" }));
  });

  expect(deleteJob).toHaveBeenCalledWith({ job_id: job.job_id });
});

test("extends and hides the selected post using the existing update payloads", async () => {
  const updateJob = successfulMutation();
  useUpdateJobMutation.mockReturnValue([updateJob]);
  renderEmployerPost();

  await act(async () => {
    fireEvent.click(screen.getByText("14 ngày"));
    fireEvent.click(screen.getByText("Hiện"));
  });

  expect(updateJob).toHaveBeenNthCalledWith(1, {
    job_id: job.job_id,
    date_expi: "2026-12-29 10:00:00",
  });
  expect(updateJob).toHaveBeenNthCalledWith(2, { job_id: job.job_id, status_: false });
});
