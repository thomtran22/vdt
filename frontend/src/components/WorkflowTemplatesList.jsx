import React, { useState } from 'react';
import api from '../services/api';
import { Trash2 } from 'lucide-react';

function WorkflowTemplatesList({ selectedTypeId, workflows, selectedWorkflow, onSelectWorkflow, onRefreshWorkflows }) {
  const [newWorkflowName, setNewWorkflowName] = useState('');
  const [newWorkflowDesc, setNewWorkflowDesc] = useState('');

  const handleCreateWorkflow = async (e) => {
    e.preventDefault();
    if (!newWorkflowName.trim()) return;

    try {
      await api.post('/workflows', {
        name: newWorkflowName,
        description: newWorkflowDesc,
        requestTypeId: Number(selectedTypeId)
      });
      setNewWorkflowName('');
      setNewWorkflowDesc('');
      if (onRefreshWorkflows) {
        onRefreshWorkflows();
      }
    } catch (error) {
      console.error('Lỗi khi tạo workflow:', error);
    }
  };

  const handleDeleteWorkflow = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa mẫu quy trình này không?')) return;
    try {
      await api.delete(`/workflows/${id}`);
      if (onRefreshWorkflows) {
        onRefreshWorkflows();
      }
    } catch (error) {
      console.error('Lỗi khi xóa workflow:', error);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreateWorkflow} className="bg-[#f9fafb] border border-slate-200 p-6 rounded-[8px] space-y-4">
        <h3 className="text-xs font-bold text-slate-500 tracking-wider">Tạo mẫu quy trình</h3>
        <input
          type="text"
          placeholder="Tên mẫu (ví dụ: Mẫu quy trình duyệt nhanh)"
          value={newWorkflowName}
          onChange={(e) => setNewWorkflowName(e.target.value)}
          className="w-full bg-white border border-[#d1d5db] focus:border-[#2563eb] text-[#1f2937] rounded-[8px] px-4 py-2 text-xs outline-none"
        />
        <button type="submit" className="w-full py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-[8px] text-xs font-bold transition-all shadow-sm">
          Thêm mẫu quy trình
        </button>
      </form>

      <div className="space-y-3">
        {workflows.map(w => (
          <div
            key={w.id}
            onClick={() => onSelectWorkflow(w)}
            className={`p-4 border rounded-[8px] cursor-pointer flex justify-between items-center transition-all ${
              selectedWorkflow?.id === w.id 
                ? 'bg-[#2563eb]/10 border-[#2563eb]/40 text-[#2563eb]' 
                : 'bg-[#f9fafb] border-slate-200 text-slate-600 hover:border-slate-300'
            }`}
          >
            <div>
              <h4 className="font-bold text-sm text-[#1f2937]">{w.name}</h4>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); handleDeleteWorkflow(w.id); }}
              className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-[8px] transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WorkflowTemplatesList;
