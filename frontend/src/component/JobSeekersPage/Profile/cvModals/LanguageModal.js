import BootstrapModal from "../../../_component/ui/BootstrapModal";

export default function LanguageModal({
  languageInput,
  setLanguageInput,
  handleAddLanguageOptions,
  lang,
  languageAdd,
  handleRemoveLanguage,
  handleAddLanguage,
}) {
  return (
    <BootstrapModal id="addLanguage" title="Thêm ngoại ngữ">
      <div className="modal-body">
        <form>
          <div className="mb-3">
            <label htmlFor="language" className="form-label">
              Ngoại ngữ
            </label>
            <input
              type="text"
              className="form-control"
              id="language"
              name="language"
              placeholder="Nhập ngoại ngữ"
              value={languageInput}
              onChange={(e) => setLanguageInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && languageInput.trim() !== "") {
                  e.preventDefault();
                  handleAddLanguageOptions(languageInput);
                }
              }}
            />
            <ul className="list-group">
              {lang
                ?.filter((language) =>
                  language.metric_display
                    .toLowerCase()
                    .includes(languageInput.toLowerCase())
                )
                .map((language, index) => (
                  <>
                    {languageInput !== "" && (
                      <li
                        key={index}
                        className="list-group-item list-group-item-action ms-2 mr-2"
                        onClick={() => handleAddLanguageOptions(language)}
                      >
                        {language.metric_display}
                      </li>
                    )}
                  </>
                ))}
            </ul>
            <div className="mt-2">
              {languageAdd?.map((language, index) => (
                <span
                  key={index}
                  className="badge bg-primary me-2"
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    handleRemoveLanguage(language);
                  }}
                >
                  {language.metric_display}{" "}
                  <span className="ms-1">&times;</span>
                </span>
              ))}
            </div>
          </div>
        </form>
      </div>

      <div className="modal-footer">
        <button
          type="button"
          className="btn btn-secondary"
          data-bs-dismiss="modal"
        >
          Hủy
        </button>
        <button
          type="button"
          className="btn btn-primary"
          data-bs-dismiss="modal"
          aria-label="Close"
          onClick={handleAddLanguage}
        >
          Cập nhật
        </button>
      </div>
    </BootstrapModal>
  );
}
