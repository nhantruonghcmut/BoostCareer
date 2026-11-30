import { useEffect, useId, useRef } from "react";
import { Modal } from "bootstrap/dist/js/bootstrap.bundle.min.js";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import LoginForm from "../../AuthPage/LoginForm";

export default function LoginModal({ id = "LoginModal", title = "Bạn cần đăng nhập" }) {
  const dialog = useRef(null);
  const titleId = useId();
  const navigate = useNavigate();

  useEffect(() => {
    const element = dialog.current;
    return () => {
      if (element) Modal.getInstance(element)?.hide();
    };
  }, []);

  const handleSuccess = () => {
    if (dialog.current) Modal.getInstance(dialog.current)?.hide();
    toast.success("Đăng nhập thành công");
  };

  const handleRegister = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const element = dialog.current;
    const modal = element && Modal.getInstance(element);
    if (!modal || !element.classList.contains("show")) return;

    event.preventDefault();
    element.addEventListener("hidden.bs.modal", () => navigate("/register"), { once: true });
    modal.hide();
  };

  return (
    <div
      className="modal fade"
      id={id}
      ref={dialog}
      tabIndex={-1}
      aria-labelledby={titleId}
      aria-hidden="true"
    >
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 480 }}>
        <div className="modal-content shadow-lg">
          <div className="modal-header">
            <h5 className="modal-title h3" id={titleId}>{title}</h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Đóng"
            />
          </div>
          <div className="modal-body">
            <LoginForm onSuccess={handleSuccess} onRegister={handleRegister} />
          </div>
        </div>
      </div>
    </div>
  );
}
