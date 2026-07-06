import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, CheckCircle2, Settings } from 'lucide-react';
import RequestFormFields from '../components/RequestFormFields';
import WorkflowAssignment from '../components/WorkflowAssignment';
import RequestPreviewModal from '../components/RequestPreviewModal';

function CreateRequest() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Chặn quyền truy cập trực tiếp của ADMIN
  useEffect(() => {
    if (user?.role === 'ADMIN') {
      navigate('/');
    }
  }, [user, navigate]);

  const [requestTypes, setRequestTypes] = useState([]);
  const [selectedTypeCode, setSelectedTypeCode] = useState('');
  const [requestTypeId, setRequestTypeId] = useState(null);
  const [requestTypeName, setRequestTypeName] = useState('');
  const [schemaFields, setSchemaFields] = useState([]);

  const [workflows, setWorkflows] = useState([]);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState('');
  const [workflowSteps, setWorkflowSteps] = useState([]);

  const [title, setTitle] = useState('');
  const [formDataValues, setFormDataValues] = useState({});
  const [file, setFile] = useState(null);
  const [users, setUsers] = useState([]);

  const [assignedApprovers, setAssignedApprovers] = useState({});

  const [typesLoading, setTypesLoading] = useState(true);
  const [schemaLoading, setSchemaLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Tải danh sách các loại đề xuất và nhân sự, lọc theo Quyền Tạo của Vai trò
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const typesRes = await api.get('/request-types');
        const allTypes = typesRes.data;

        const currentUserRole = user?.role;
        const filteredTypes = allTypes.filter(type => {
          if (!type.allowedRolesToCreate) return true;
          const roles = type.allowedRolesToCreate.split(',');
          return roles.includes(currentUserRole);
        });

        setRequestTypes(filteredTypes);
        if (filteredTypes.length > 0) {
          setSelectedTypeCode(filteredTypes[0].code);
          setRequestTypeId(filteredTypes[0].id);
        }

        const usersRes = await api.get('/users');
        setUsers(usersRes.data);
      } catch (error) {
        console.error('Lỗi tải dữ liệu:', error);
      } finally {
        setTypesLoading(false);
      }
    };
    fetchInitialData();
  }, [user]);

  // Khi thay đổi loại đề xuất -> tải schema động và nạp các Mẫu quy trình tương ứng
  useEffect(() => {
    if (!selectedTypeCode) return;

    const currentType = requestTypes.find(t => t.code === selectedTypeCode);
    if (!currentType) return;

    const fetchTypeDetailsAndWorkflows = async () => {
      setSchemaLoading(true);
      try {
        const schemaRes = await api.get(`/request-types/${selectedTypeCode}`);
        setRequestTypeId(schemaRes.data.id);
        setRequestTypeName(schemaRes.data.name);
        const parsedFields = JSON.parse(schemaRes.data.formSchema);
        setSchemaFields(parsedFields);

        const initialValues = {};
        parsedFields.forEach(f => {
          initialValues[f.name] = '';
        });
        setFormDataValues(initialValues);

        setTitle('');
        setFile(null);
        setWorkflowSteps([]);
        setAssignedApprovers({});
        setSelectedWorkflowId('');

        const workflowsRes = await api.get(`/workflows?requestTypeId=${schemaRes.data.id}`);
        setWorkflows(workflowsRes.data);
        if (workflowsRes.data.length > 0) {
          setSelectedWorkflowId(workflowsRes.data[0].id);
        }
      } catch (error) {
        console.error('Lỗi tải biểu mẫu:', error);
      } finally {
        setSchemaLoading(false);
      }
    };

    fetchTypeDetailsAndWorkflows();
  }, [selectedTypeCode, requestTypes]);

  // Khi thay đổi Mẫu quy trình -> tải danh sách các bước của mẫu đó
  useEffect(() => {
    if (!selectedWorkflowId) {
      setWorkflowSteps([]);
      setAssignedApprovers({});
      return;
    }

    const fetchSteps = async () => {
      try {
        const res = await api.get(`/workflows/${selectedWorkflowId}/steps`);
        setWorkflowSteps(res.data);

        const initialApprovers = {};
        res.data.forEach(step => {
          initialApprovers[step.stepOrder] = '';
        });
        setAssignedApprovers(initialApprovers);
      } catch (error) {
        console.error('Lỗi tải bước duyệt:', error);
      }
    };

    fetchSteps();
  }, [selectedWorkflowId]);

  const handleFieldChange = (name, value) => {
    setFormDataValues(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleApproverChange = (stepOrder, userId) => {
    setAssignedApprovers(prev => ({
      ...prev,
      [stepOrder]: userId ? Number(userId) : ''
    }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    const incompleteStep = workflowSteps.find(step => !assignedApprovers[step.stepOrder]);
    if (incompleteStep) {
      alert(`Vui lòng chọn người duyệt cho Bước ${incompleteStep.stepOrder}: ${incompleteStep.stepName}!`);
      return;
    }

    setSubmitLoading(true);
    try {
      const formDataJson = {
        attributes: formDataValues,
        assignedApprovers
      };

      const payload = new FormData();
      payload.append('title', title);
      payload.append('requestTypeId', requestTypeId);
      payload.append('workflowId', selectedWorkflowId);
      payload.append('formData', JSON.stringify(formDataJson));
      if (file) {
        payload.append('file', file);
      }

      await api.post('/requests', payload, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setSuccessMessage('Gửi đề xuất thành công!');
      setIsPreviewOpen(false);
      
      setTimeout(() => {
        navigate('/requests/mine');
      }, 2000);
    } catch (error) {
      alert('Đã xảy ra lỗi khi gửi đơn.');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (typesLoading || schemaLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-4 border-[#2563eb] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (successMessage) {
    return (
      <div className="max-w-xl mx-auto mt-20 bg-white border border-slate-200 p-8 rounded-[12px] text-center shadow-md flex flex-col items-center gap-4">
        <CheckCircle2 className="w-16 h-16 text-emerald-500 animate-bounce" />
        <h3 className="text-xl font-bold text-[#1f2937]">{successMessage}</h3>
        <p className="text-sm text-slate-400">Đang chuyển hướng về trang lịch sử đề xuất...</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-white border border-slate-200 rounded-[12px] p-8 shadow-md text-[#1f2937]">
      {/* THANH CHỌN BIỂU MẪU */}
      <div className="mb-8 p-6 bg-[#f9fafb] border border-slate-200 rounded-[8px] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Settings className="w-5 h-5 text-[#2563eb]" />
          <div>
            <h3 className="font-bold text-sm text-[#1f2937]">Chọn loại biểu mẫu đề xuất</h3>
            <p className="text-[10px] text-slate-400">Mẫu đơn và luồng duyệt tự thay đổi tương ứng</p>
          </div>
        </div>

        <select
          value={selectedTypeCode}
          onChange={(e) => setSelectedTypeCode(e.target.value)}
          className="bg-white border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] rounded-[8px] px-4 py-2.5 outline-none text-sm transition-all cursor-pointer font-medium"
        >
          {requestTypes.map(t => (
            <option key={t.code} value={t.code}>{t.name}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate('/')} className="p-2 hover:bg-slate-100 rounded-[8px] transition-all">
          <ArrowLeft className="w-5 h-5 text-slate-500" />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-[#1f2937]">{requestTypeName}</h2>
          <p className="text-xs text-slate-400">Mẫu hoạt động: {selectedTypeCode}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* CỘT TRÁI: NHẬP BIỂU MẪU */}
        <RequestFormFields
          title={title}
          setTitle={setTitle}
          schemaFields={schemaFields}
          formDataValues={formDataValues}
          onFieldChange={handleFieldChange}
          file={file}
          onFileChange={handleFileChange}
          requestTypeName={requestTypeName}
        />

        {/* CỘT PHẢI: LUỒNG DUYỆT ĐỘNG */}
        <WorkflowAssignment
          workflows={workflows}
          selectedWorkflowId={selectedWorkflowId}
          setSelectedWorkflowId={setSelectedWorkflowId}
          workflowSteps={workflowSteps}
          assignedApprovers={assignedApprovers}
          onApproverChange={handleApproverChange}
          users={users}
          onPreviewClick={() => {
            if (!title.trim()) {
              alert('Vui lòng nhập tiêu đề đề xuất!');
              return;
            }
            setIsPreviewOpen(true);
          }}
        />
      </div>

      {/* POP-UP MODAL PREVIEW */}
      <RequestPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onSubmit={handleSubmit}
        submitLoading={submitLoading}
        title={title}
        requestTypeName={requestTypeName}
        schemaFields={schemaFields}
        formDataValues={formDataValues}
        file={file}
        workflowSteps={workflowSteps}
        assignedApprovers={assignedApprovers}
        users={users}
      />
    </div>
  );
}

export default CreateRequest;
