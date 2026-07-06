import React from 'react';
import { FileUp } from 'lucide-react';

function RequestFormFields({
  title,
  setTitle,
  schemaFields,
  formDataValues,
  onFieldChange,
  file,
  onFileChange,
  requestTypeName
}) {
  return (
    <div className="space-y-6">
      <h3 className="text-sm font-bold text-[#2563eb] tracking-wider mb-2">1. Thông tin chi tiết</h3>
      
      <div>
        <label className="block text-[#374151] text-sm font-medium mb-1.5">Tiêu đề đề xuất</label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full bg-[#f9fafb] border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] rounded-[8px] px-4 py-2.5 outline-none transition-all placeholder:text-slate-400 text-sm"
          placeholder={`Ví dụ: Đơn đề xuất ${requestTypeName.toLowerCase()} ...`}
        />
      </div>

      {schemaFields.map((field) => (
        <div key={field.name}>
          <label className="block text-[#374151] text-sm font-medium mb-1.5">
            {field.label} {field.required && <span className="text-red-500">*</span>}
          </label>

          {field.type === 'select' ? (
            <select
              required={field.required}
              value={formDataValues[field.name] || ''}
              onChange={(e) => onFieldChange(field.name, e.target.value)}
              className="w-full bg-[#f9fafb] border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] rounded-[8px] px-4 py-2.5 outline-none transition-all text-sm"
            >
              <option value="">-- Chọn {field.label.toLowerCase()} --</option>
              {field.options.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          ) : field.type === 'radio' ? (
            <div className="flex gap-6 mt-2">
              {field.options.map(opt => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer text-sm text-[#374151]">
                  <input
                    type="radio"
                    name={field.name}
                    value={opt}
                    checked={formDataValues[field.name] === opt}
                    onChange={() => onFieldChange(field.name, opt)}
                    className="accent-[#2563eb] w-4 h-4"
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          ) : (
            <input
              type={field.type}
              required={field.required}
              value={formDataValues[field.name] || ''}
              onChange={(e) => onFieldChange(field.name, e.target.value)}
              className="w-full bg-[#f9fafb] border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] rounded-[8px] px-4 py-2.5 outline-none transition-all text-sm"
              placeholder={`Nhập ${field.label.toLowerCase()}`}
            />
          )}
        </div>
      ))}

      <div>
        <label className="block text-[#374151] text-sm font-medium mb-1.5">Tài liệu đính kèm (Nếu có)</label>
        <div className="border-2 border-dashed border-[#d1d5db] hover:border-[#2563eb]/50 rounded-[8px] p-6 text-center cursor-pointer transition-all relative bg-[#f9fafb]">
          <input
            type="file"
            onChange={onFileChange}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <FileUp className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          {file ? (
            <p className="text-sm font-semibold text-emerald-600 truncate">{file.name}</p>
          ) : (
            <>
              <p className="text-sm text-slate-600">Nhấn để tải file PDF/Word đính kèm</p>
              <p className="text-xs text-slate-400 mt-1">Dung lượng tối đa 10MB</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default RequestFormFields;
