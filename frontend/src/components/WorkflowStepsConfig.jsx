import React, { useState } from 'react';
import api from '../services/api';
import { Trash2 } from 'lucide-react';

function WorkflowStepsConfig({ selectedWorkflow, steps, onRefreshSteps }) {
  const [newStepName, setNewStepName] = useState('');
  const [newStepOrder, setNewStepOrder] = useState('');
  const [newStepRole, setNewStepRole] = useState('HR_SPECIALIST');
  const [applyHeadcountRule, setApplyHeadcountRule] = useState(false);

  const handleAddStep = async (e) => {
    e.preventDefault();
    if (!newStepName.trim() || !newStepOrder) return;

    try {
      await api.post(`/workflows/${selectedWorkflow.id}/steps`, {
        stepName: newStepName,
        stepOrder: Number(newStepOrder),
        approverRole: newStepRole,
        evaluationRule: applyHeadcountRule ? 'is_over_headcount == true' : null
      });
      setNewStepName('');
      setNewStepOrder('');
      setApplyHeadcountRule(false);
      if (onRefreshSteps) {
        onRefreshSteps(selectedWorkflow.id);
      }
    } catch (error) {
      console.error('Lỗi khi thêm bước:', error);
    }
  };

  const handleDeleteStep = async (stepId) => {
    try {
      await api.delete(`/workflows/steps/${stepId}`);
      if (onRefreshSteps) {
        onRefreshSteps(selectedWorkflow.id);
      }
    } catch (error) {
      console.error('Lỗi khi xóa bước:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-4 bg-[#2563eb]/5 border border-[#2563eb]/20 rounded-[8px]">
        <span className="text-[10px] text-[#2563eb] font-bold">Cấu hình cho:</span>
        <h3 className="font-bold text-slate-800 text-base mt-1">{selectedWorkflow.name}</h3>
      </div>

      <form onSubmit={handleAddStep} className="bg-[#f9fafb] border border-slate-200 p-6 rounded-[8px] space-y-4">
        <h4 className="text-xs font-bold text-slate-500 tracking-wider">Thêm cấp phê duyệt mới</h4>
        <div className="grid grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Tên bước (Ví dụ: Trưởng phòng duyệt)"
            value={newStepName}
            onChange={(e) => setNewStepName(e.target.value)}
            className="w-full bg-white border border-[#d1d5db] focus:border-[#2563eb] text-[#1f2937] rounded-[8px] px-4 py-2 text-xs outline-none"
          />
          <input
            type="number"
            placeholder="Thứ tự bước (1, 2...)"
            value={newStepOrder}
            onChange={(e) => setNewStepOrder(e.target.value)}
            className="w-full bg-white border border-[#d1d5db] focus:border-[#2563eb] text-[#1f2937] rounded-[8px] px-4 py-2 text-xs outline-none"
          />
        </div>
        <select
          value={newStepRole}
          onChange={(e) => setNewStepRole(e.target.value)}
          className="w-full bg-white border border-[#d1d5db] focus:border-[#2563eb] text-[#1f2937] rounded-[8px] px-4 py-2 text-xs outline-none cursor-pointer"
        >
          <option value="DEPARTMENT_LEADER">Trưởng bộ phận</option>
          <option value="HR_SPECIALIST">Chuyên viên HR</option>
          <option value="HR_MANAGER">Trưởng phòng HR</option>
          <option value="DIRECTOR">Giám đốc</option>
        </select>
        <div className="flex items-center gap-2 py-1 select-none">
          <input
            type="checkbox"
            id="applyHeadcountRule"
            checked={applyHeadcountRule}
            onChange={(e) => setApplyHeadcountRule(e.target.checked)}
            className="w-3.5 h-3.5 text-indigo-650 border-[#d1d5db] rounded-[4px] cursor-pointer"
          />
          <label htmlFor="applyHeadcountRule" className="text-slate-600 text-xs font-semibold cursor-pointer">
            Chỉ duyệt khi vượt định biên phòng ban (is_over_headcount == true)
          </label>
        </div>
        <button type="submit" className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[8px] text-xs font-bold transition-all shadow-sm">
          Thêm bước duyệt vào mẫu
        </button>
      </form>

      <div className="space-y-4 relative pl-6 border-l border-slate-200">
        {steps.map(step => (
          <div key={step.id} className="relative bg-white border border-slate-200 p-4 rounded-[8px] flex justify-between items-center hover:shadow-sm transition-all">
            <div className="absolute -left-[31px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-indigo-600"></div>
            <div>
              <h5 className="font-bold text-xs text-[#1f2937]">Bước {step.stepOrder}: {step.stepName}</h5>
            </div>
            <button
              onClick={() => handleDeleteStep(step.id)}
              className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-[8px] transition-all"
            >
              <Trash2 className="w-4.5 h-4.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WorkflowStepsConfig;
