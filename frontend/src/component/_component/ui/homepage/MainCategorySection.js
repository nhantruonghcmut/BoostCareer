import { Link } from "react-router-dom";

export default function MainCategorySection({ categories }) {
  if (!categories?.length) return null;

  return (
    <section className="career-section" aria-labelledby="career-categories">
      <div className="career-section-heading">
        <h2 id="career-categories">Khám phá theo lĩnh vực</h2>
        <Link to="/post" className="career-text-link">
          Xem tất cả việc làm <i className="bi bi-arrow-right" aria-hidden="true" />
        </Link>
      </div>
      <ul className="career-category-grid">
        {categories.map((category) => (
          <li key={category.industry_id}>
            <Link to={`/post?industry_id=${category.industry_id}`} className="career-category">
              <span className="career-category-icon">
                <i className={`bi ${category.icon || "bi-briefcase"}`} aria-hidden="true" />
              </span>
              <span className="career-category-name">
                {category.industry_name}
                {Number(category.job_count) > 0 && <small>{category.job_count} việc làm</small>}
              </span>
              <i className="bi bi-arrow-up-right career-category-arrow" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
