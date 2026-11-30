import React, { useState } from "react";
import { toast } from "react-toastify";

export function useCompanyBenefitForm({
  data,
  addCompanyInfo,
  updateCompanyInfo,
  deleteCompanyInfo,
  refetch,
}) {
  const [isAddingBenefit, setIsAddingBenefit] = useState(false);
  const [isUpdatingBenefit, setIsUpdatingBenefit] = useState(false);
  const [isDeletingBenefit, setIsDeletingBenefit] = useState(false);
  // New benefit state
  const [newBenefit, setNewBenefit] = useState({
    benefit_id: "",
    benefit_value: "",
  });

  // Edit benefit state
  const [editBenefit, setEditBenefit] = useState(null);

  // Handle adding a new benefit
  const handleAddBenefit = async () => {
    try {
      if (!newBenefit.benefit_id || !newBenefit.benefit_value) {
        toast.error("Vui lòng chọn loại phúc lợi và nhập mô tả chi tiết");
        return;
      }

      if (!data?.company_id) {
        toast.error("Không tìm thấy thông tin công ty");
        return;
      }

      setIsAddingBenefit(true);
      const response = await addCompanyInfo({
        type: "company_benefit",
        data: {
          benefit_id: newBenefit.benefit_id,
          benefit_value: newBenefit.benefit_value,
        },
      }).unwrap();
      if (response.success) {
        setNewBenefit({
          benefit_id: "",
          benefit_value: "",
        });
        toast.success("Thêm phúc lợi thành công");
        refetch(); // Refresh benefits list
      } else {
        toast.error("Thêm phúc lợi thất bại");
      }
    } catch (error) {
      console.error("Failed to add benefit:", error);
      toast.error("Thêm phúc lợi thất bại");
    } finally {
      setIsAddingBenefit(false);
    }
  };

  // Handle updating a benefit
  const handleUpdateBenefit = async () => {
    try {
      if (!editBenefit || !editBenefit.benefit_value) {
        toast.error("Vui lòng nhập mô tả chi tiết");
        return;
      }

      if (!data?.company_id) {
        toast.error("Không tìm thấy thông tin công ty");
        return;
      }

      setIsUpdatingBenefit(true);
      const result = await updateCompanyInfo({
        type: "company_benefit",
        data: {
          benefit_id: editBenefit.benefit_id,
          benefit_value: editBenefit.benefit_value,
        },
      }).unwrap();
      if (result.success) {
        setEditBenefit(null);
        toast.success("Cập nhật phúc lợi thành công");
        refetch(); // Refresh benefits list
      } else {
        toast.error("Cập nhật phúc lợi thất bại");
      }
    } catch (error) {
      console.error("Failed to update benefit:", error);
      toast.error("Cập nhật phúc lợi thất bại");
    } finally {
      setIsUpdatingBenefit(false);
    }
  };

  // Handle deleting a benefit
  const handleDeleteBenefit = async (benefitId) => {
    try {
      if (!data?.company_id) {
        toast.error("Không tìm thấy thông tin công ty");
        return;
      }

      if (window.confirm("Bạn có chắc chắn muốn xóa phúc lợi này không?")) {
        setIsDeletingBenefit(true);
        const response = await deleteCompanyInfo({
          id: benefitId,
          type: "company_benefit",
        }).unwrap();
        if (response.success) {
          toast.success("Xóa phúc lợi thành công");
          refetch(); // Refresh benefits list
        } else {
          toast.error("Xóa phúc lợi thất bại");
        }
      }
    } catch (error) {
      console.error("Failed to delete benefit:", error);
      toast.error("Xóa phúc lợi thất bại");
    } finally {
      setIsDeletingBenefit(false);
    }
  };

  return {
    newBenefit,
    setNewBenefit,
    editBenefit,
    setEditBenefit,
    isAddingBenefit,
    isUpdatingBenefit,
    isDeletingBenefit,
    handleAddBenefit,
    handleUpdateBenefit,
    handleDeleteBenefit,
  };
}

export default function CompanyBenefits({ form, data, benefits }) {
  const {
    newBenefit,
    setNewBenefit,
    editBenefit,
    setEditBenefit,
    isAddingBenefit,
    isUpdatingBenefit,
    isDeletingBenefit,
    handleAddBenefit,
    handleUpdateBenefit,
    handleDeleteBenefit,
  } = form;

  return (
    <>
      <h5 className="mt-4 mb-3 border-bottom pb-2">Phúc lợi công ty</h5>

      {/* List existing benefits */}
      <div className="row mb-3">
        {Array.isArray(data?.company_benefits) &&
        data?.company_benefits.length > 0 ? (
          data.company_benefits.map((benefit) => (
            <div className="col-md-4 mb-3" key={benefit.benefit_id}>
              <div className="card h-100 border">
                <div className="card-body d-flex flex-column align-items-center text-center">
                  <div className="benefit-icon mb-2">
                    <i className={`fa ${benefit.benefit_icon} fa-lg text-primary me-3 mt-1`}
                          style={{ minWidth: "24px" }} ></i>
                  </div>
                  <h6 className="card-title">{benefit.benefit_name}</h6>
                  <p className="card-text small text-muted">
                    {benefit.benefit_value}
                  </p>
                  <div className="mt-auto d-flex gap-2">
                    <button
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => setEditBenefit(benefit)}
                    >
                      <i className="bi bi-pencil"></i> Sửa
                    </button>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDeleteBenefit(benefit.benefit_id)}
                      disabled={isDeletingBenefit}
                    >
                      <i className="bi bi-trash"></i> Xóa
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="alert alert-info">
            Chưa có phúc lợi nào được thêm
          </div>
        )}
      </div>

      {/* Edit benefit form */}
      {editBenefit && (
        <div className="card p-3 mb-3 bg-light">
          <h6>Sửa phúc lợi</h6>
          <div className="row">
            <div className="col-md-6 mb-2">
              <label className="form-label">Loại phúc lợi</label>
              <input
                type="text"
                className="form-control"
                value={editBenefit.benefit_name || ""}
                disabled={true}
              />
            </div>
            <div className="col-md-6 mb-2">
              <label className="form-label">Mô tả chi tiết</label>
              <input
                type="text"
                className="form-control"
                placeholder="Mô tả chi tiết"
                value={editBenefit.benefit_value || ""}
                onChange={(e) =>
                  setEditBenefit({
                    ...editBenefit,
                    benefit_value: e.target.value,
                  })
                }
              />
            </div>
          </div>
          <div className="d-flex gap-2 mt-2">
            <button
              className="btn btn-success btn-sm"
              onClick={handleUpdateBenefit}
              disabled={isUpdatingBenefit || !editBenefit.benefit_value}
            >
              <i className="bi bi-check-lg"></i> Lưu
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setEditBenefit(null)}
            >
              <i className="bi bi-x-lg"></i> Hủy
            </button>
          </div>
        </div>
      )}

      {/* Add new benefit form */}
      <div className="card p-3 bg-light">
        <h6>Thêm phúc lợi mới</h6>
        <div className="row">
          <div className="col-md-6 mb-2">
            <label className="form-label">Loại phúc lợi</label>
            <select
              className="form-select"
              value={newBenefit?.benefit_id || ""}
              onChange={(e) => {
                const selectedBenefit = benefits?.find(
                  (b) => b.benefit_id.toString() === e.target.value
                );
                if (selectedBenefit) {
                  setNewBenefit({
                    benefit_id: selectedBenefit.benefit_id,
                  });
                }
              }}
            >
              <option value="">Chọn loại phúc lợi</option>
              {benefits
              ?.filter(benefit =>
                // Lọc các benefit chưa được thêm vào công ty
                !data?.company_benefits?.some(
                  existingBenefit => existingBenefit.benefit_id === benefit.benefit_id
                )
              )
              .map((benefit) => (
                <option key={benefit.benefit_id} value={benefit.benefit_id}>
                  {benefit.benefit_name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-6 mb-2">
            <label className="form-label">Mô tả chi tiết</label>
            <input
              type="text"
              className="form-control"
              placeholder="Ví dụ: Bảo hiểm sức khỏe toàn diện"
              value={newBenefit?.benefit_value || ""}
              onChange={(e) =>
                setNewBenefit({
                  ...newBenefit,
                  benefit_value: e.target.value,
                })
              }
              disabled={!newBenefit?.benefit_id}
            />
          </div>
        </div>
        <div>
          <button
            className="btn btn-primary btn-sm mt-2"
            onClick={handleAddBenefit}
            disabled={
              isAddingBenefit ||
              !newBenefit?.benefit_id ||
              !newBenefit?.benefit_value
            }
          >
            <i className="bi bi-plus-circle"></i>{" "}
            {isAddingBenefit ? "Đang thêm..." : "Thêm phúc lợi"}
          </button>
        </div>
      </div>
    </>
  );
}
