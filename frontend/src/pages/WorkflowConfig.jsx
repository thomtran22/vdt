import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Network } from 'lucide-react';
import WorkflowPermissions from '../components/WorkflowPermissions';
import WorkflowTemplatesList from '../components/WorkflowTemplatesList';
import WorkflowStepsConfig from '../components/WorkflowStepsConfig';

function WorkflowConfig() {
  const [requestTypes, setRequestTypes] = useState([]);
  const [selectedTypeId, setSelectedTypeId] = useState('');
  const [workflows, setWorkflows] = useState([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [steps, setSteps] = useState([]);

  const fetchRequestTypes = async () => {
    try {
      const res = await api.get('/request-types');
      setRequestTypes(res.data);
      if (res.data.length > 0) {
        setSelectedTypeId(res.data[0].id);
      }
    } catch (error) {
      console.error('Lỗi khi tải request types:', error);
    }
  };

  useEffect(() => {
    fetchRequestTypes();
  }, []);

  const fetchWorkflows = async () => {
    try {
      const res = await api.get(`/workflows?requestTypeId=${selectedTypeId}`);
      setWorkflows(res.data);
      setSelectedWorkflow(null);
      setSteps([]);
    } catch (error) {
      console.error('Lỗi khi tải workflows:', error);
    }
  };

  useEffect(() => {
    if (!selectedTypeId) return;
    fetchWorkflows();
  }, [selectedTypeId]);

  const fetchSteps = async (workflowId) => {
    try {
      const res = await api.get(`/workflows/${workflowId}/steps`);
      setSteps(res.data);
    } catch (error) {
      console.error('Lỗi khi tải steps:', error);
    }
  };

  const handleSelectWorkflow = (workflow) => {
    setSelectedWorkflow(workflow);
    fetchSteps(workflow.id);
  };

  return (
    <div className="w-full bg-white border border-slate-200 rounded-[12px] p-8 shadow-md grid grid-cols-1 lg:grid-cols-2 gap-8 text-[#1f2937] font-sans">
      {/* Cột trái: phân quyền và mẫu quy trình */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-[#1f2937] flex items-center gap-2">
          <Network className="w-5 h-5 text-[#2563eb]" />
          <span>Danh sách mẫu quy trình</span>
        </h2>

        <div>
          <label className="block text-xs text-slate-500 tracking-wider mb-2">Loại đề xuất</label>
          <select
            value={selectedTypeId}
            onChange={(e) => setSelectedTypeId(e.target.value)}
            className="w-full bg-white border border-[#d1d5db] focus:border-[#2563eb] text-[#1f2937] rounded-[8px] px-4 py-2.5 outline-none text-sm cursor-pointer"
          >
            {requestTypes.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        {/* Cấu hình vai trò được phép tạo đơn */}
        {selectedTypeId && (
          <WorkflowPermissions
            selectedTypeId={selectedTypeId}
            requestTypes={requestTypes}
            onRefreshRequestTypes={fetchRequestTypes}
          />
        )}

        {/* Danh sách mẫu quy trình */}
        {selectedTypeId && (
          <WorkflowTemplatesList
            selectedTypeId={selectedTypeId}
            workflows={workflows}
            selectedWorkflow={selectedWorkflow}
            onSelectWorkflow={handleSelectWorkflow}
            onRefreshWorkflows={fetchWorkflows}
          />
        )}
      </div>

      {/* Cột phải: Cấu hình bước duyệt */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-[#1f2937] flex items-center gap-2">
          <Network className="w-5 h-5 text-indigo-600" />
          <span>Cấu hình bước duyệt</span>
        </h2>

        {selectedWorkflow ? (
          <WorkflowStepsConfig
            selectedWorkflow={selectedWorkflow}
            steps={steps}
            onRefreshSteps={fetchSteps}
          />
        ) : (
          <div className="text-center py-20 bg-[#f9fafb] border border-slate-200 rounded-[8px] text-slate-500 text-sm">
            Vui lòng chọn hoặc tạo mới một Mẫu quy trình ở cột bên trái để bắt đầu cấu hình các bước duyệt.
          </div>
        )}
      </div>
    </div>
  );
}

export default WorkflowConfig;
