import { NavLink } from "react-router-dom";

export default function JobPostsTable({ postsByUser, onEdit, onExtend, onToggleVisibility, onDelete }) {
  return (
    <table className="table table-hover text-center">
      <thead>
        <tr>
          <th scope="col">Bài đăng</th>
          <th scope="col">Hình thức</th>
          <th scope="col">Số lượng</th>
          <th scope="col">Ngày đăng</th>
          <th scope="col">Ngày hết hạn</th>
          <th scope="col"></th>
          <th scope="col"></th>
          <th scope="col"></th>
          <th scope="col"></th>
        </tr>
      </thead>
      <tbody>
        {postsByUser?.map((post, index) => (
          <tr key={index}>
            <td className="text-start">
              <NavLink to={`/post-detail/${post.job_id}`}>
                {post.title}
              </NavLink>
            </td>
            <td>{post.working_type}</td>
            <td>{post.quantity}</td>
            <td>{new Date(post.date_post).toLocaleDateString()}</td>
            <td>{new Date(post.date_expi).toLocaleDateString()}</td>
            <td
              data-bs-toggle="modal"
              data-bs-target="#addPostModal"
              onClick={() => onEdit(post)}
            >
              <p className="text-primary custom-hover-3">Sửa</p>
            </td>
            <td>
              <div className="dropdown">
                <div
                  className="text-primary custom-hover-3"
                  role="button"
                  id="dropdownMenuLink"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Gia hạn
                </div>
                <ul
                  className="dropdown-menu"
                  aria-labelledby="dropdownMenuLink"
                >
                  <li>
                    <p
                      className="dropdown-item"
                      onClick={() =>
                        onExtend(post.job_id, post.date_expi, 7)
                      }
                    >
                      7 ngày
                    </p>
                  </li>
                  <li>
                    <p
                      className="dropdown-item"
                      onClick={() =>
                        onExtend(post.job_id, post.date_expi, 14)
                      }
                    >
                      14 ngày
                    </p>
                  </li>
                  <li>
                    <p
                      className="dropdown-item"
                      onClick={() =>
                        onExtend(post.job_id, post.date_expi, 30)
                      }
                    >
                      30 ngày
                    </p>
                  </li>
                </ul>
              </div>
            </td>
            <td>
              <p className="text-secondary custom-hover-3">
                {post?.status_ === 1 ? (
                  <span
                    onClick={() => onToggleVisibility(post.job_id, false)}
                  >
                    <i className="bi bi-eye-fill"></i> Hiện
                  </span>
                ) : (
                  <span onClick={() => onToggleVisibility(post.job_id, true)}>
                    <i className="bi bi-eye-slash-fill"></i> Ẩn
                  </span>
                )}
              </p>
            </td>
            <td>
              <p
                className="text-danger custom-hover-3"
                data-bs-toggle="modal"
                data-bs-target="#confirmDeletePostModal"
                onClick={() => onDelete(post.job_id)}
              >
                Xóa
              </p>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
