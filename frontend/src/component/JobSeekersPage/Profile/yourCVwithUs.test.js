import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useGetItemProfileQuery, useUpdateItemProfileMutation, useDeleteItemProfileMutation } from "../../../redux_toolkit/jobseekerApi";
import YourCVwithUs from "./yourCVwithUs";

jest.mock("../../../redux_toolkit/jobseekerApi", () => ({
  useGetItemProfileQuery: jest.fn(),
  useAddItemProfileMutation: () => [jest.fn()],
  useUpdateItemProfileMutation: jest.fn(),
  useDeleteItemProfileMutation: jest.fn(),
}));

jest.mock("../../../redux_toolkit/CategoryApi", () => ({
  useGetEducationQuery: () => ({ data: [] }),
  useGetTagsQuery: () => ({ data: [] }),
  useGetLanguagesQuery: () => ({ data: [] }),
}));

jest.mock("react-toastify", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const experience = {
  profile_experience_id: 3,
  exp_title: "Kỹ sư phần mềm",
  exp_company: "Công ty thử nghiệm",
  exp_from: "2023-01-02T00:00:00",
  exp_to: "2024-01-02T00:00:00",
  exp_description: "Phát triển ứng dụng",
};

const profileData = {
  Basic: { percent_complete: 60, career_target: "Nâng cao kỹ năng" },
  experience: [experience],
  skill: [{ skill_id: 8, tag_id: 12, tags_content: "SQL" }],
  language: [{ language_id: 17, metric_display: "Tiếng Anh" }],
};

const update = jest.fn();
const remove = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  useGetItemProfileQuery.mockImplementation(({ type }) => ({ data: profileData[type] ?? [] }));
  useUpdateItemProfileMutation.mockReturnValue([update, { isLoading: false }]);
  useDeleteItemProfileMutation.mockReturnValue([remove]);
  update.mockReturnValue({ unwrap: async () => ({ success: true }) });
  remove.mockReturnValue({ unwrap: async () => ({ success: true }) });
});

test("experience add opens an empty form and edit preserves the existing payload", async () => {
  const { container } = render(<YourCVwithUs />);
  const experienceModal = container.querySelector("#addExperience");
  const edit = container.querySelector('.bi-pencil-square[data-bs-target="#addExperience"]');
  const title = within(experienceModal).getByPlaceholderText("Nhập công việc");

  fireEvent.click(edit);
  expect(title).toHaveValue(experience.exp_title);

  const add = screen.getByText("Thêm kinh nghiệm làm việc").closest("[data-bs-target]");
  expect(add).toHaveAttribute("data-bs-target", "#addExperience");
  fireEvent.click(add);
  expect(title).toHaveValue("");

  fireEvent.click(edit);
  fireEvent.submit(experienceModal.querySelector("form"));

  await waitFor(() => expect(update).toHaveBeenCalledWith({
    type: "experience",
    data: { ...experience, exp_from: "2023-01-02", exp_to: "2024-01-02" },
  }));
});

test.each([
  ["SQL", "skill", { skill_id: 8 }],
  ["Tiếng Anh", "language", { language_id: 17 }],
])("canceling preserves %s and confirmation deletes the selected profile row", async (label, type, data) => {
  const { container } = render(<YourCVwithUs />);
  const item = screen.getByRole("button", { name: `Xóa ${label}` });
  const modal = within(container.querySelector("#confirmDeleteModal"));

  expect(item).toHaveAttribute("data-bs-target", "#confirmDeleteModal");
  fireEvent.click(item);
  fireEvent.click(modal.getByText("Hủy"));
  expect(remove).not.toHaveBeenCalled();

  fireEvent.click(item);
  fireEvent.click(modal.getByText("Xác nhận"));
  await waitFor(() => expect(remove).toHaveBeenCalledWith({ type, data }));
});
