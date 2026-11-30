import { fireEvent, render, screen } from "@testing-library/react";
import BootstrapModal from "./BootstrapModal";

test("renders a labelled modal and delegates submission to the supplied handler", () => {
  const onSubmit = jest.fn((event) => event.preventDefault());
  const { container } = render(
    <BootstrapModal id="edit-profile" title="Chỉnh sửa hồ sơ" onSubmit={onSubmit}>
      <button type="submit">Lưu</button>
    </BootstrapModal>
  );

  const title = screen.getByRole("heading", { name: "Chỉnh sửa hồ sơ" });
  const modal = container.querySelector("#edit-profile");
  expect(modal.getAttribute("aria-labelledby")).toBe(title.id);
  expect(screen.getByRole("button", { name: "Close" }).getAttribute("data-bs-dismiss")).toBe("modal");

  fireEvent.submit(screen.getByRole("button", { name: "Lưu" }).closest("form"));
  expect(onSubmit).toHaveBeenCalledTimes(1);
});

test("supports confirmation dialogs without adding a form", () => {
  const { container } = render(
    <BootstrapModal id="delete-profile-item" title="Xác nhận xóa" dialogClassName="modal-sm">
      <button type="button">Xác nhận</button>
    </BootstrapModal>
  );

  expect(screen.getByRole("button", { name: "Xác nhận" }).closest("form")).toBeNull();
  expect(container.querySelector(".modal-dialog").classList.contains("modal-sm")).toBe(true);
});
