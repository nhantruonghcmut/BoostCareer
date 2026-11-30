import { useEffect, useId, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../../redux_toolkit/AuthSlice";
import { validateField } from "../../utils/validateField";

export default function LoginForm({ onSuccess, onRegister }) {
  const id = useId();
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState("");
  const loginErrorRef = useRef(null);
  const formValid = Object.values(credentials).every((value) => value.trim() !== "") &&
    Object.values(errors).every((error) => !error);

  useEffect(() => {
    if (loginError) loginErrorRef.current?.focus();
  }, [loginError]);

  const handleChange = ({ target: { name, value } }) => {
    setCredentials((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => previous[name]
      ? { ...previous, [name]: validateField(name, value) }
      : previous);
    setLoginError("");
  };

  const handleBlur = ({ target: { name, value } }) => {
    setErrors((previous) => ({ ...previous, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    const validation = {
      username: validateField("username", credentials.username),
      password: validateField("password", credentials.password),
    };
    setErrors(validation);
    if (validation.username || validation.password) return;

    setLoginError("");
    try {
      const result = await dispatch(loginUser(credentials)).unwrap();
      if (result.success) {
        onSuccess();
      } else {
        setLoginError(result.message || "Đăng nhập thất bại!");
      }
    } catch (error) {
      setLoginError(typeof error === "string" ? error : "Đăng nhập thất bại!");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {[
        { name: "username", label: "Tên đăng nhập", type: "text", autoComplete: "username" },
        { name: "password", label: "Mật khẩu", type: "password", autoComplete: "current-password" },
      ].map(({ name, label, type, autoComplete }) => {
        const fieldId = `${id}-${name}`;
        const errorId = `${fieldId}-error`;
        const error = errors[name];
        return (
          <div className="mb-4" key={name}>
            <label htmlFor={fieldId} className="form-label text-muted">
              {label}
            </label>
            <input
              className="form-control"
              id={fieldId}
              name={name}
              type={type}
              autoComplete={autoComplete}
              placeholder={label}
              value={credentials[name]}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
            />
            {error && <div className="alert alert-danger mt-2" id={errorId}>{error}</div>}
          </div>
        );
      })}
      {loginError && (
        <div className="alert alert-danger" role="alert" ref={loginErrorRef} tabIndex={-1}>
          {loginError}
        </div>
      )}
      <div className="d-grid">
        <button type="submit" className="btn btn-dark btn-lg" disabled={loading || !formValid}>
          {loading ? "Đang xử lý..." : "Đăng nhập"}
        </button>
      </div>
      <p className="text-center text-muted mt-4">
        Bạn chưa có tài khoản?{" "}
        <NavLink to="/register" onClick={onRegister} className="text-decoration-none">Đăng ký</NavLink>
        .
      </p>
    </form>
  );
}
