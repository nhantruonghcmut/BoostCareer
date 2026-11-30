import { Link } from "react-router-dom";

export default function BeOurEmployer() {
  return (
    <section className="career-employer" aria-labelledby="career-employer">
      <div>
        <h2 id="career-employer">Tìm người cho đội ngũ của bạn.</h2>
        <p>Đăng tin tuyển dụng, khám phá hồ sơ và quản lý ứng viên trên BoostCareer.</p>
      </div>
      <div className="career-employer-actions">
        <Link className="career-primary" to="/register">Tạo tài khoản</Link>
        <Link className="career-text-link" to="/login">Đăng nhập</Link>
      </div>
    </section>
  );
}
