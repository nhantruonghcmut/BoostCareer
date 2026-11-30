import React, { useState } from "react";
import { toast } from "react-toastify";

export function useCompanyLocationForm({
  data,
  addCompanyInfo,
  updateCompanyInfo,
  deleteCompanyInfo,
  refetch,
}) {
  // New location state
  const [newLocation, setNewLocation] = useState({
    address: "",
    city_id: "",
  });

  // Edit location state
  const [editLocation, setEditLocation] = useState(null);

  // Handle adding a new location
  const handleAddLocation = async () => {
    try {
      if (!newLocation.address || !newLocation.city_id) {
        toast.error("Vui lòng nhập đầy đủ thông tin địa chỉ");
        return;
      }

      if (!data?.company_id) {
        toast.error("Không tìm thấy thông tin công ty");
        return;
      }

      const response = await addCompanyInfo({
        type: "company_location",
        data: {
          address: newLocation.address,
          city_id: newLocation.city_id,
        },
      }).unwrap();
      if (response.success) {
        setNewLocation({ address: "", city_id: "" }); // Reset form
        toast.success("Thêm địa chỉ công ty thành công");
        refetch(); // Refresh locations list
      } else {
        toast.error("Thêm địa chỉ công ty thất bại");
      }
    } catch (error) {
      console.error("Failed to add location:", error);
      toast.error("Thêm địa chỉ công ty thất bại");
    }
  };

  // Handle updating a location
  const handleUpdateLocation = async () => {
    try {
      if (!editLocation || !editLocation.address || !editLocation.city_id) {
        toast.error("Vui lòng nhập đầy đủ thông tin địa chỉ");
        return;
      }

      if (!data?.company_id) {
        toast.error("Không tìm thấy thông tin công ty");
        return;
      }

      const result = await updateCompanyInfo({
        type: "company_location",
        data: {
          location_id: editLocation.location_id,
          address: editLocation.address,
          city_id: editLocation.city_id,
        },
      }).unwrap();

      if (result.success) {
        setEditLocation(null); // Exit edit mode
        toast.success("Cập nhật địa chỉ công ty thành công");
        refetch(); // Refresh locations list
      } else {
        toast.error("Cập nhật địa chỉ công ty thất bại");
      }
    } catch (error) {
      console.error("Failed to update location:", error);
      toast.error("Cập nhật địa chỉ công ty thất bại");
    }
  };

  // Handle deleting a location
  const handleDeleteLocation = async (locationId) => {
    try {
      if (!data?.company_id) {
        toast.error("Không tìm thấy thông tin công ty");
        return;
      }

      if (window.confirm("Bạn có chắc chắn muốn xóa địa chỉ này không?")) {
        const response = await deleteCompanyInfo({
             id: locationId,
            type: "company_location",
        }).unwrap();
        if (response.success) {
          toast.success("Xóa địa chỉ công ty thành công");
          refetch(); // Refresh locations list
        } else {
          toast.error("Xóa địa chỉ công ty thất bại");
        }
      }
    } catch (error) {
      console.error("Failed to delete location:", error);
      toast.error("Xóa địa chỉ công ty thất bại");
    }
  };

  return {
    newLocation,
    setNewLocation,
    editLocation,
    setEditLocation,
    handleAddLocation,
    handleUpdateLocation,
    handleDeleteLocation,
  };
}

export default function CompanyLocations({ form, data, cities, isAdding, isUpdating, isDeleting }) {
  const {
    newLocation,
    setNewLocation,
    editLocation,
    setEditLocation,
    handleAddLocation,
    handleUpdateLocation,
    handleDeleteLocation,
  } = form;

  return (
    <>
      <h5 className="mt-4 mb-3 border-bottom pb-2">Địa chỉ công ty</h5>

      {/* List existing locations */}
      {Array.isArray(data?.company_location) &&
      data?.company_location.length > 0 ? (
        <div className="list-group mb-3">
          {data.company_location.map((location) => (
            <div
              key={location.location_id}
              className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
            >
              <div>
                <strong>{location.address}</strong>
                <span className="ms-2 badge bg-light text-dark">
                  {location.city_name}
                </span>
              </div>
              <div>
                {editLocation?.location_id === location.location_id ? (
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-success btn-sm"
                      onClick={handleUpdateLocation}
                      disabled={isUpdating}
                    >
                      <i className="bi bi-check-lg"></i> Lưu
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => setEditLocation(null)}
                    >
                      <i className="bi bi-x-lg"></i> Hủy
                    </button>
                  </div>
                ) : (
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => {
                        setEditLocation(location);
                      }}
                    >
                      <i className="bi bi-pencil"></i> Sửa
                    </button>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => {
                        handleDeleteLocation(location.location_id);
                      }}
                      disabled={isDeleting}
                    >
                      <i className="bi bi-trash"></i> Xóa
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="alert alert-info">Chưa có địa chỉ nào được thêm</div>
      )}

      {/* Edit location form */}
      {editLocation && (
        <div className="card p-3 mb-3 bg-light">
          <h6>Sửa địa chỉ</h6>
          <div className="row">
            <div className="col-md-8 mb-2">
              <input
                type="text"
                className="form-control"
                placeholder="Nhập địa chỉ chi tiết"
                value={editLocation.address || ""}
                onChange={(e) =>
                  setEditLocation({
                    ...editLocation,
                    address: e.target.value,
                  })
                }
              />
            </div>
            <div className="col-md-4 mb-2">
              <select
                className="form-select"
                value={editLocation.city_id || ""}
                onChange={(e) =>
                  setEditLocation({
                    ...editLocation,
                    city_id: e.target.value,
                  })
                }
              >
                <option value="">Chọn Tỉnh/Thành phố</option>
                {cities?.map((city) => (
                  <option key={city.city_id} value={city.city_id}>
                    {city.city_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Add new location form */}
      <div className="card p-3 bg-light">
        <h6>Thêm địa chỉ mới</h6>
        <div className="row">
          <div className="col-md-8 mb-2">
            <input
              type="text"
              className="form-control"
              placeholder="Nhập địa chỉ chi tiết (ví dụ: 130 Sương Nguyệt Ánh, Phường Bến Thành)"
              value={newLocation?.address || ""}
              onChange={(e) =>
                setNewLocation({ ...newLocation, address: e.target.value })
              }
            />
          </div>
          <div className="col-md-4 mb-2">
            <select
              className="form-select"
              value={newLocation?.city_id || ""}
              onChange={(e) =>
                setNewLocation({ ...newLocation, city_id: e.target.value })
              }
            >
              <option value="">Chọn Tỉnh/Thành phố</option>
              {cities?.map((city) => (
                <option key={city.city_id} value={city.city_id}>
                  {city.city_name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <button
            className="btn btn-primary btn-sm mt-2"
            onClick={handleAddLocation}
            disabled={isAdding}
          >
            <i className="bi bi-plus-circle"></i>{" "}
            {isAdding ? "Đang thêm..." : "Thêm địa chỉ"}
          </button>
        </div>
      </div>
    </>
  );
}
