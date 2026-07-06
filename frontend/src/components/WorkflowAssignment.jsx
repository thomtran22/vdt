import React from 'react';
import { Eye } from 'lucide-react';

function WorkflowAssignment({
  workflows,
  selectedWorkflowId,
  setSelectedWorkflowId,
  workflowSteps,
  assignedApprovers,
  onApproverChange,
  users,
  onPreviewClick
}) {
  const getRoleLabel = (role) => {
    const labels = {
      ADMIN: 'Admin',
      DEPARTMENT_LEADER: 'Trưởng bộ phận',
      HR_SPECIALIST: 'Chuyên viên HR',
      HR_MANAGER: 'Trưởng phòng HR',
      DIRECTOR: 'Giám đốc / CEO'
    };
    return labels[role] || role;
  };

  const getUsersByRole = (role) => {
    return users.filter(u => u.role === role);
  };

  return (
    <div className="space-y-6 flex flex-col justify-between h-full">
      <div>
        <h3 className="text-sm font-bold text-[#2563eb] tracking-wider mb-2">2. Chỉ định luồng phê duyệt</h3>
        <div className="mb-6">
          <select
            value={selectedWorkflowId}
            onChange={(e) => setSelectedWorkflowId(e.target.value)}
            className="w-full bg-white border border-[#d1d5db] focus:border-[#2563eb] text-[#1f2937] rounded-[8px] px-4 py-2.5 outline-none text-sm cursor-pointer"
          >
            <option value="">-- Chọn mẫu quy trình --</option>
            {workflows.map(w => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
        </div>

        {workflowSteps.length > 0 && (
          <div className="space-y-6 bg-[#f9fafb] border border-slate-200 p-6 rounded-[8px]">
            {workflowSteps.map((step) => (
              <div key={step.id}>
                <label className="block text-slate-600 text-xs font-semibold tracking-wider mb-2">
                  Bước {step.stepOrder}: {step.stepName} ({getRoleLabel(step.approverRole)})
                </label>
                <select
                  required
                  value={assignedApprovers[step.stepOrder] || ''}
                  onChange={(e) => onApproverChange(step.stepOrder, e.target.value)}
                  className="w-full bg-white border border-[#d1d5db] focus:border-[#2563eb] text-[#1f2937] rounded-[8px] px-4 py-2.5 outline-none text-sm cursor-pointer"
                >
                  <option value="">-- Chọn người duyệt --</option>
                  {getUsersByRole(step.approverRole).map(u => (
                    <option key={u.id} value={u.id}>{u.fullName} ({u.email})</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={onPreviewClick}
        className="w-full mt-8 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold py-3 px-4 rounded-[8px] transition-all active:scale-[0.98] shadow-md hover:shadow-lg flex items-center justify-center gap-2"
      >
        <Eye className="w-5 h-5" />
        <span>Xem trước đề xuất</span>
      </button>
    </div>
  );
}

export default WorkflowAssignment;
