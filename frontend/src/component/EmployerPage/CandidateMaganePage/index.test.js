import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useGetlistJobseekerQuery } from "../../../redux_toolkit/employerApi";
import CandidatesManagePage from "./index";

jest.mock("../../../redux_toolkit/employerApi", () => ({ useGetlistJobseekerQuery: jest.fn() }));
jest.mock("../../../redux_toolkit/CategoryApi", () => ({
  useGetJobFunctionQuery: () => ({ data: [] }),
  useGetEducationQuery: () => ({ data: [] }),
  useGetLevelsQuery: () => ({ data: [] }),
  useGetLanguagesQuery: () => ({ data: [] }),
  useGetTagsQuery: () => ({ data: [] }),
}));

const refetch = jest.fn();

test("candidate search names its filters, retries failures and uses the returned profile ID for both links", () => {
  const view = () => (
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <CandidatesManagePage />
    </MemoryRouter>
  );
  useGetlistJobseekerQuery.mockReturnValue({ isError: true, refetch });
  const { rerender } = render(view());
  expect(screen.getByRole("combobox", { name: "Ngành nghề" })).toBeInTheDocument();
  expect(screen.getByRole("combobox", { name: "Sắp xếp ứng viên" })).toBeInTheDocument();
  expect(screen.getByRole("alert")).toHaveTextContent("Không thể tải danh sách ứng viên.");
  fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
  expect(refetch).toHaveBeenCalledTimes(1);

  useGetlistJobseekerQuery.mockReturnValue({
    data: { jobseekers: [{ profile_id: 31, full_name: "Ứng viên thử nghiệm" }], total_count: 1, totalPages: 1 },
  });
  rerender(view());
  expect(screen.getByRole("link", { name: "Ứng viên thử nghiệm" })).toHaveAttribute("href", "/candidate-detail/31");
  expect(screen.getByRole("link", { name: "Chi tiết" })).toHaveAttribute("href", "/candidate-detail/31");
});
