import { useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useGetLatestWorkQuery, useGetGeneralInfoQuery } from "../../redux_toolkit/guestApi.js";
import { useGetJobsavingQuery } from "../../redux_toolkit/jobseekerApi.js";
import HeroSection from "../_component/ui/homepage/CarouselSection.js";
import RecentJobSection from "../_component/ui/homepage/RecentJobSection.js";
import MainCategorySection from "../_component/ui/homepage/MainCategorySection.js";
import BeOurEmployer from "../_component/ui/homepage/BeOurEmployer.js";
import FounderSection from "../_component/ui/homepage/OurFounder.js";
import "./HomePage.css";

const emptyJobs = [];

export default function HomePage() {
  const navigate = useNavigate();
  const { isLogin, user } = useSelector((state) => state.auth);
  const isEmployer = isLogin && user?.role === 2;
  const { data: generalInfo } = useGetGeneralInfoQuery();
  const { data: latestWorkResponse, isLoading, isError, refetch } = useGetLatestWorkQuery({ paging_size: 8 });
  const { data: savedJobs } = useGetJobsavingQuery(user?.id, { skip: !isLogin || user?.role !== 3 });
  const latestJobs = latestWorkResponse?.jobs ?? emptyJobs;
  const jobs = useMemo(() => {
    const savedIds = new Set(savedJobs?.map((job) => job.job_id));
    return latestJobs.map((job) => ({ ...job, is_saved: savedIds.has(job.job_id) }));
  }, [latestJobs, savedJobs]);

  useEffect(() => {
    if (isEmployer) navigate("/employer/overview");
  }, [isEmployer, navigate]);

  return (
    <main className="career-home">
      <div className="career-wrap">
        <HeroSection />
        <MainCategorySection categories={generalInfo?.JobCountByIndustry} />
        <RecentJobSection job={jobs} isLoading={isLoading} isError={isError} onRetry={refetch} />
        {generalInfo?.leadingcompany?.length > 0 && (
          <section className="career-section" aria-labelledby="career-companies">
            <div className="career-section-heading">
              <h2 id="career-companies">Công ty nổi bật</h2>
              <Link className="career-text-link" to="/list-company">Xem tất cả công ty</Link>
            </div>
            <ul className="career-company-list">
              {generalInfo.leadingcompany.map((company) => (
                <li key={company.company_id}>
                  <Link to={`/company-detail/${company.company_id}`}>
                    {company.logo && <img src={company.logo} alt="" loading="lazy" />}
                    {company.company_name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <BeOurEmployer />
        <FounderSection />
      </div>
    </main>
  );
}
