import ProfileDialog from "./ProfileDialog";

export default function AvatarDialog({setImage, handleUpdateImage, isUpdatingImage}) {
  return (
    <ProfileDialog
      id="updateImage"
      title="Cập nhật ảnh đại diện"
      onUpdate={handleUpdateImage}
      updating={isUpdatingImage}
      disabled={isUpdatingImage}
    >
      <form>
        <div className="mb-3 d-flex justify-content-center">
          <div className="col-md-6">
            <label htmlFor="profile-avatar-file" className="form-label">
              Chọn ảnh từ máy tính của bạn
            </label>
            <input
              accept="image/jpeg, image/png, image/gif" // Chỉ cho phép chọn ảnh
              id="profile-avatar-file"
              type="file"
              onChange={(e) => {
                setImage(e.target.files[0]);
              }}
            />
          </div>
        </div>
      </form>
    </ProfileDialog>
  );
}
