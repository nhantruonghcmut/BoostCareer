import { NavLink } from "react-router-dom";

export default function JobPostsTable({ postsByUser, onEdit, onExtend, onToggleVisibility, onDelete }) {
  return (
    <div className="table-responsive" role="region" aria-label="Tin tuyển dụng" tabIndex={0}>
      <table className="table table-hover text-center align-middle">
        <thead>
          <tr>
            <th scope="col">Bài đăng</th>
            <th scope="col">Hình thức</th>
            <th scope="col">Số lượng</th>
            <th scope="col">Ngày đăng</th>
            <th scope="col">Ngày hết hạn</th>
            <th scope="col" colSpan={4}>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {postsByUser?.map((post) => {
            const extendId = `extend-job-${post.job_id}`;
            const visible = post.status_ === 1;
            return (
              <tr key={post.job_id}>
                <td className="text-start">
                  <NavLink to={`/post-detail/${post.job_id}`}>{post.title}</NavLink>
                </td>
                <td>{post.working_type}</td>
                <td>{post.quantity}</td>
                <td>{new Date(post.date_post).toLocaleDateString()}</td>
                <td>{new Date(post.date_expi).toLocaleDateString()}</td>
                <td>
                  <button
                    type="button"
                    className="btn btn-link text-nowrap"
                    data-bs-toggle="modal"
                    data-bs-target="#addPostModal"
                    onClick={() => onEdit(post)}
                  >
                    Sửa
                  </button>
                </td>
                <td>
                  <div className="dropdown">
                    <button
                      type="button"
                      className="btn btn-link text-nowrap"
                      id={extendId}
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                    >
                      Gia hạn
                    </button>
                    <ul className="dropdown-menu" aria-labelledby={extendId}>
                      {[7, 14, 30].map((days) => (
                        <li key={days}>
                          <button
                            type="button"
                            className="dropdown-item"
                            onClick={() => onExtend(post.job_id, post.date_expi, days)}
                          >
                            {days} ngày
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn-link text-secondary text-nowrap"
                    aria-label={visible ? "Ẩn tin tuyển dụng" : "Hiện tin tuyển dụng"}
                    onClick={() => onToggleVisibility(post.job_id, !visible)}
                  >
                    <i className={visible ? "bi bi-eye-fill" : "bi bi-eye-slash-fill"} aria-hidden="true" />
                    {visible ? " Hiện" : " Ẩn"}
                  </button>
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn-link text-danger text-nowrap"
                    data-bs-toggle="modal"
                    data-bs-target="#confirmDeletePostModal"
                    onClick={() => onDelete(post.job_id)}
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
