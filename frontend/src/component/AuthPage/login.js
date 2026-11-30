import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import LoginForm from "./LoginForm";

export default function Login() {
  const navigate = useNavigate();
  const { isLogin } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isLogin) navigate("/");
  }, [isLogin, navigate]);

  return (
    <div className="d-flex align-items-center justify-content-center px-3 px-md-5 py-5">
      <div className="card shadow-lg w-100" style={{ maxWidth: 480 }}>
        <div className="card-body">
          <div className="text-center">
            <h1 className="card-title h3">ĐĂNG NHẬP</h1>
            <p className="card-text text-muted">
              Nếu bạn chưa có tài khoản, xin vui lòng bấm "Đăng ký" chuyển qua
              trang đăng ký.
              <br />
              Những trường có * là bắt buộc
            </p>
          </div>
          <div className="mt-4">
            <LoginForm onSuccess={() => navigate("/")} />
          </div>
        </div>
      </div>
    </div>
  );
}
