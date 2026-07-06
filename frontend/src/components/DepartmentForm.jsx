import React, { useState } from 'react';
import api from '../services/api';
import { Plus, ShieldAlert } from 'lucide-react';

function DepartmentForm({ departments, onRefresh }) {
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');
  const [headcountLimit, setHeadcountLimit] = useState('');
  const [parentId, setParentId] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!deptName.trim() || !deptCode.trim() || !headcountLimit) {
      setErrorMsg('Vui lòng điền đầy đủ các thông tin bắt buộc!');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/departments', {
        name: deptName,
        code: deptCode,
        headcountLimit: Number(headcountLimit),
        parentId: parentId ? Number(parentId) : null
      });

      setSuccessMsg('Thêm phòng ban mới thành công!');
      setDeptName('');
      setDeptCode('');
      setHeadcountLimit('');
      setParentId('');

      if (onRefresh) {
        onRefresh();
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Có lỗi xảy ra khi tạo phòng ban.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-[#1f2937] flex items-center gap-2">
        <Plus className="w-5 h-5 text-[#2563eb]" />
        <span>Thêm phòng ban</span>
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 bg-red-50 text-red-650 border border-red-200 rounded-[8px] text-xs font-semibold flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-250 rounded-[8px] text-xs font-semibold">
            {successMsg}
          </div>
        )}

        <div>
          <label className="block text-slate-600 text-xs font-semibold mb-1.5">Tên phòng ban *</label>
          <input
            type="text"
            value={deptName}
            onChange={(e) => setDeptName(e.target.value)}
            placeholder="Ví dụ: Phòng Phát triển Phần mềm"
            className="w-full bg-[#f9fafb] border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] rounded-[8px] px-3.5 py-2 outline-none text-xs"
          />
        </div>

        <div>
          <label className="block text-slate-600 text-xs font-semibold mb-1.5">Mã phòng ban *</label>
          <input
            type="text"
            value={deptCode}
            onChange={(e) => setDeptCode(e.target.value)}
            placeholder="Ví dụ: IT_DEV"
            className="w-full bg-[#f9fafb] border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] rounded-[8px] px-3.5 py-2 outline-none text-xs"
          />
        </div>

        <div>
          <label className="block text-slate-600 text-xs font-semibold mb-1.5">Giới hạn định biên *</label>
          <input
            type="number"
            value={headcountLimit}
            onChange={(e) => setHeadcountLimit(e.target.value)}
            placeholder="Số lượng nhân sự tối đa"
            className="w-full bg-[#f9fafb] border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] rounded-[8px] px-3.5 py-2 outline-none text-xs"
          />
        </div>

        <div>
          <label className="block text-slate-600 text-xs font-semibold mb-1.5">Phòng ban cấp trên</label>
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="w-full bg-white border border-[#d1d5db] focus:border-[#2563eb] text-[#1f2937] rounded-[8px] px-3.5 py-2 outline-none text-xs cursor-pointer"
          >
            <option value="">-- Cấp cao nhất --</option>
            {departments.map(d => (
              <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 mt-4 bg-[#2563eb] hover:bg-[#1d4ed8] active:scale-95 text-white rounded-[8px] text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
        >
          {submitting ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <span>Tạo phòng ban</span>
          )}
        </button>
      </form>
    </div>
  );
}

export default DepartmentForm;
