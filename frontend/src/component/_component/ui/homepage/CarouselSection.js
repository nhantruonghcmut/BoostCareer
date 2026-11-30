import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function HeroSection() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  function search(event) {
    event.preventDefault();
    const title = query.trim();
    navigate(title ? `/post?${new URLSearchParams({ title })}` : "/post");
  }

  return (
    <section className="career-hero" aria-labelledby="career-hero-title">
      <div className="career-hero-copy">
        <h1 id="career-hero-title">Tìm việc hợp với bạn.</h1>
        <p>Khám phá việc làm theo thế mạnh của bạn và dùng AI để đối chiếu hồ sơ với yêu cầu tuyển dụng.</p>
        <form className="career-search" role="search" aria-label="Tìm việc làm" onSubmit={search}>
          <label className="visually-hidden" htmlFor="career-query">Tên công việc</label>
          <i className="bi bi-search career-search-icon" aria-hidden="true" />
          <input
            id="career-query"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tên công việc"
          />
          <button type="submit">Tìm việc</button>
        </form>
        <div className="career-hero-links">
          <Link to="/post"><i className="bi bi-briefcase" aria-hidden="true" /> Tất cả việc làm</Link>
          <Link to="/list-company"><i className="bi bi-buildings" aria-hidden="true" /> Khám phá công ty</Link>
        </div>
      </div>
      <div className="career-hero-image">
        <img src="/img/homepage/career-portrait.webp" width="900" height="1125" alt="" fetchpriority="high" />
      </div>
    </section>
  );
}
