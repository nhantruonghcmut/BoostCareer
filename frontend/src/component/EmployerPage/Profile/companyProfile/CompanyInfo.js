import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

export function useCompanyInfoForm({ data, updateCompanyInfo, refetch }) {
  const [updateCompany, setUpdateCompany] = useState({
    company_name: "",
    phone_number: "",
    scale_id: "",
    industry_id: "",
    describle: "",
    company_location: [],
    company_benefits: [],
  });

  // Update state when company data changes
  useEffect(() => {
    if (data) {
      console.log("Company data:", data);
      setUpdateCompany({
        company_name: data.company_name || "",
        scale_id: data.scale_id || "",
        industry_id: data.industry_id || "",
        describle: data.describle || "",
        company_location: data.company_location || [],
        company_benefits: data.company_benefits || [],
      });
    }
  }, [data]);

  // Handle company profile update
  const handleUpdateCompanyInfo = async () => {
    try {
      // Validate required fields
      if (
        !updateCompany.company_name ||
        !updateCompany.industry_id
      ) {
        toast.error("Vui lòng điền đầy đủ thông tin bắt buộc");
        return;
      }

      if (!data?.company_id) {
        toast.error("Không tìm thấy thông tin công ty");
        return;
      }

      const result = await updateCompanyInfo({
        type: "Basic",
        data: {
          company_name: updateCompany.company_name,
          scale_id: updateCompany.scale_id,
          industry_id: updateCompany.industry_id,
          describle: updateCompany.describle
        }
      }).unwrap();

      if (result?.success) {
        toast.success("Cập nhật thông tin công ty thành công");
        refetch(); // Refresh company data
      } else {
        toast.error("Cập nhật thông tin công ty thất bại");
      }
    } catch (error) {
      console.error("Failed to update company profile:", error);
      toast.error("Cập nhật thông tin công ty thất bại");
    }
  };

  return {
    updateCompany,
    setUpdateCompany,
    handleUpdateCompanyInfo,
  };
}

export default function CompanyInfo({ form, industry, scale, isUpdating }) {
  const {
    updateCompany,
    setUpdateCompany,
    handleUpdateCompanyInfo,
  } = form;

  return (
    <>
      <h5 className="mb-3 border-bottom pb-2">Thông tin công ty</h5>

      <div className="row mb-3">
        {/* Tên công ty */}
        <div className="col-md-6">
          <label className="form-label fw-bold">
            Tên công ty <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            className="form-control"
            placeholder="Ví dụ: Công ty TNHH HDN Teams"
            value={updateCompany.company_name}
            onChange={(e) =>
              setUpdateCompany({
                ...updateCompany,
                company_name: e.target.value,
              })
            }
          />
          {updateCompany.company_name === "" && (
            <div className="alert alert-danger mt-2">
              <p>Tên công ty không được để trống</p>
            </div>
          )}
        </div>

        {/* Điện thoại */}
        <div className="col-md-6">
          <label className="form-label fw-bold">
            Điện thoại <span className="text-danger">*</span>
          </label>
          <input
            type="number"
            className="form-control"
            placeholder="Ví dụ: 0981868099"
            value={updateCompany.phone_number}
            disabled={true}
            // onChange={(e) =>
            //   setUpdateCompany({
            //     ...updateCompany,
            //     phone_number: e.target.value,
            //   })
            // }
          />
          {updateCompany.phone_number === "" && (
            <div className="alert alert-danger mt-2">
              <p>Số điện thoại không được để trống</p>
            </div>
          )}
        </div>
      </div>

      <div className="row mb-3">
        <div className="col-md-6">
          <label className="form-label fw-bold">
            Lĩnh vực công ty <span className="text-danger">*</span>
          </label>
          <select
            className="form-select"
            value={updateCompany.industry_id}
            onChange={(e) => {
              setUpdateCompany({
                ...updateCompany,
                industry_id: e.target.value,
              });
            }}
          >
            <option value="">Chọn lĩnh vực</option>
            {industry?.map((option) => (
              <option value={option.industry_id} key={option.industry_id}>
                {option.industry_name}
              </option>
            ))}
          </select>
          {updateCompany.industry_id === "" && (
            <div className="alert alert-danger mt-2">
              <p>Hãy chọn lĩnh vực công ty.</p>
            </div>
          )}
        </div>

        <div className="col-md-6">
          <label className="form-label">
            Quy mô công ty{" "}
            <span className="text-muted">(Không bắt buộc)</span>
          </label>
          <select
            className="form-select"
            value={updateCompany.scale_id}
            onChange={(e) => {
              setUpdateCompany({
                ...updateCompany,
                scale_id: e.target.value,
              });
            }}
          >
            <option value="">Chọn quy mô công ty</option>
            {scale?.map((option) => (
              <option value={option.scale_id} key={option.scale_id}>
                {option.scale_min} - {option.scale_max} nhân viên
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sơ lược về công ty */}
      <div className="mb-4">
        <label className="form-label">Sơ lược về công ty</label>
        <textarea
          className="form-control"
          rows="8"
          placeholder="Sơ lược về công ty của bạn..."
          value={updateCompany.describle}
          onChange={(e) => {
            setUpdateCompany({ ...updateCompany, describle: e.target.value });
          }}
        ></textarea>
      </div>

      <div className="mb-4">
        <button
          className="btn btn-primary"
          onClick={handleUpdateCompanyInfo}
          disabled={
            updateCompany.company_name !== "" &&
            updateCompany.phone_number !== "" &&
            updateCompany.industry_id !== ""
              ? false
              : true
          }
        >
          {isUpdating ? "Đang cập nhật..." : "Cập nhật thông tin công ty"}
        </button>
      </div>
    </>
  );
}
