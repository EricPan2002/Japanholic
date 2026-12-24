import { Image, X } from "@phosphor-icons/react";
import { fileToCompressedDataUrl } from "../lib/image";

// 行程封面圖上傳欄位：點擊/選檔後轉成壓縮過的 data URL，直接存進表單狀態。
function ImageDropField({ value, onChange }) {
  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await fileToCompressedDataUrl(file);
    onChange(dataUrl);
  }

  return (
    <div className="image-drop">
      {value ? (
        <>
          <img src={value} alt="行程封面預覽" className="image-drop-preview" />
          <button
            type="button"
            className="icon-button image-drop-remove"
            onClick={(e) => {
              e.stopPropagation();
              onChange("");
            }}
            aria-label="移除圖片"
          >
            <X size={16} weight="bold" />
          </button>
        </>
      ) : (
        <>
          <Image size={26} />
          <span>點擊上傳封面圖片（選填）</span>
        </>
      )}
      <input type="file" accept="image/*" onChange={handleFile} />
    </div>
  );
}

export default ImageDropField;
