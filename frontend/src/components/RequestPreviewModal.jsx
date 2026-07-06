import React from 'react';
import { Send } from 'lucide-react';

function RequestPreviewModal({
  isOpen,
  onClose,
  onSubmit,
  submitLoading,
  title,
  requestTypeName,
  schemaFields,
  formDataValues,
  file,
  workflowSteps,
  assignedApprovers,
  users
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white border border-slate-200 p-8 rounded-[12px] shadow-lg overflow-y-auto max-h-[90vh] text-[#1f2937]">
        <h3 className="text-xl font-bold mb-6 text-[#2563eb]">
          Xem trước: {requestTypeName}
        </h3>

        <div className="space-y-6 text-sm text-slate-700">
          <div className="border-b border-slate-200 pb-3">
            <span className="text-slate-400 block text-xs uppercase tracking-wider mb-1">Tiêu đề phiếu</span>
            <span className="font-semibold text-slate-800 text-base">{title}</span>
          </div>

          <div className="grid grid-cols-2 gap-6 border-b border-slate-200 pb-4">
            {schemaFields.map(f => (
              <div key={f.name}>
                <span className="text-slate-400 block text-xs uppercase tracking-wider mb-1">{f.label}</span>
                <span className="font-semibold text-slate-800">{formDataValues[f.name] || 'N/A'}</span>
              </div>
            ))}
          </div>

          {file && (
            <div className="border-b border-slate-200 pb-4">
              <span className="text-slate-400 block text-xs uppercase tracking-wider mb-1">Tệp đính kèm</span>
              <span className="font-semibold text-emerald-600">{file.name}</span>
            </div>
          )}

          <div>
            <span className="text-slate-400 block text-xs uppercase tracking-wider mb-3">Người duyệt đã chỉ định</span>
            <div className="space-y-2 bg-[#f9fafb] p-4 rounded-[8px] border border-slate-200">
              {workflowSteps.map(step => (
                <p key={step.id} className="text-slate-700">
                  {step.stepOrder}. {step.stepName}:{' '}
                  <span className="text-slate-900 font-semibold">
                    {users.find(u => u.id === Number(assignedApprovers[step.stepOrder]))?.fullName || 'Chưa chọn'}
                  </span>
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-4 mt-8">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 active:scale-95 transition-all font-semibold rounded-[8px]"
          >
            Quay lại chỉnh sửa
          </button>
          <button
            onClick={onSubmit}
            disabled={submitLoading}
            className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 active:scale-95 transition-all text-white font-semibold rounded-[8px] flex items-center justify-center gap-2 shadow-sm"
          >
            {submitLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Gửi</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default RequestPreviewModal;
