import React from "react";
import {
  useGetIndustriesQuery,
  useGetScalesQuery,
  useGetCitiesQuery,
  useGetBenefitsQuery,
} from "../../../redux_toolkit/CategoryApi.js";
import {
  useGetCompanyInforQuery,
  useUpdateCompanyInforMutation,
  useAddCompanyInforMutation,
  useDeleteCompanyInforMutation,
} from "../../../redux_toolkit/employerApi.js";
import CompanyBackground from "../../../component/_component/ui/employer/CompanyBackground.js";
import CompanyInfo, { useCompanyInfoForm } from "./companyProfile/CompanyInfo.js";
import CompanyLocations, { useCompanyLocationForm } from "./companyProfile/CompanyLocations.js";
import CompanyBenefits, { useCompanyBenefitForm } from "./companyProfile/CompanyBenefits.js";

export default function CompanyProfile() {

  const { data: industry } = useGetIndustriesQuery();
  const { data: scale } = useGetScalesQuery();
  const { data: cities } = useGetCitiesQuery(84); // 84 for Vietnam
  const { data: benefits } = useGetBenefitsQuery();

  const { data, isLoading, refetch } = useGetCompanyInforQuery()|| {};

  // RTK Query mutations
  const [addCompanyInfo, { isLoading: isAdding }] =
    useAddCompanyInforMutation();
  const [updateCompanyInfo, { isLoading: isUpdating }] =
    useUpdateCompanyInforMutation();
  const [deleteCompanyInfo, { isLoading: isDeleting }] =
    useDeleteCompanyInforMutation();

  const companyActions = { data, addCompanyInfo, updateCompanyInfo, deleteCompanyInfo, refetch };
  const infoForm = useCompanyInfoForm(companyActions);
  const locationForm = useCompanyLocationForm(companyActions);
  const benefitForm = useCompanyBenefitForm(companyActions);

  // Hiển thị trạng thái loading khi đang tải dữ liệu
  if (isLoading) {
    return (
      <div className="card shadow-sm p-4 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Đang tải...</span>
        </div>
        <p className="mt-2">Đang tải thông tin công ty...</p>
      </div>
    );
  }

  return (
    <div className="card shadow-sm">
      <div className="rounded-2 me-2 my-2 p-2">
        <CompanyBackground company={data} />
      </div>

      <div className="rounded-2 me-2 my-2 p-2">
        <CompanyInfo
          form={infoForm}
          industry={industry}
          scale={scale}
          isUpdating={isUpdating}
          phoneNumber={data?.phone_number}
        />
        <CompanyLocations
          form={locationForm}
          data={data}
          cities={cities}
          isAdding={isAdding}
          isUpdating={isUpdating}
          isDeleting={isDeleting}
        />
        <CompanyBenefits form={benefitForm} data={data} benefits={benefits} />
      </div>
    </div>
  );
}
