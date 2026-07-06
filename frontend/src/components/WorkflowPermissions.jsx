import React, { useState, useEffect } from 'react';
import api from '../services/api';

function WorkflowPermissions({ selectedTypeId, requestTypes, onRefreshRequestTypes }) {
  const [allowedRoles, setAllowedRoles] = useState([]);
  const [updatingPermissions, setUpdatingPermissions] = useState(false);

  useEffect(() => {
    if (!selectedTypeId) return;
    const type = requestTypes.find(t => t.id === Number(selectedTypeId));
    if (type) {
      const roles = type.allowedRolesToCreate ? type.allowedRolesToCreate.split(',') : [];
      setAllowedRoles(roles);
    }
  }, [selectedTypeId, requestTypes]);

  const handleRoleCheckboxChange = (role) => {
    setAllowedRoles(prev => {
      if (prev.includes(role)) {
        return prev.filter(r => r !== role);
      } else {
        return [...prev, role];
      }
    });
  };

  const handleSavePermissions = async () => {
    setUpdatingPermissions(true);
    try {
      const allowedRolesStr = allowedRoles.join(',');
      await api.put(`/request-types/${selectedTypeId}/permissions`, {
        allowedRoles: allowedRolesStr
      });
      alert('Cập nhật quyền khởi tạo đơn thành công!');
      if (onRefreshRequestTypes) {
        onRefreshRequestTypes();
      }
    } catch (error) {
      alert('Có lỗi xảy ra khi cập nhật quyền.');
    } finally {
      setUpdatingPermissions(false);
    }
  };

  return (
    <div className="p-5 bg-[#f9fafb] border border-slate-200 rounded-[8px] space-y-4 animate-fadeIn">
      <div>
        <span className="font-bold text-slate-700 block text-xs tracking-wider">
          Cấu hình vai trò được phép tạo đơn này:
        </span>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          { value: 'EMPLOYEE', label: 'Nhân viên' },
          { value: 'DEPARTMENT_LEADER', label: 'Trưởng bộ phận' },
          { value: 'HR_SPECIALIST', label: 'Chuyên viên HR' },
          { value: 'HR_MANAGER', label: 'Trưởng phòng HR' },
          { value: 'DIRECTOR', label: 'Giám đốc' }
        ].map(role => (
          <label key={role.value} className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 font-medium">
            <input
              type="checkbox"
              checked={allowedRoles.includes(role.value)}
              onChange={() => handleRoleCheckboxChange(role.value)}
              className="accent-[#2563eb] w-4 h-4 rounded border-slate-300"
            />
            <span>{role.label}</span>
          </label>
        ))}
      </div>

      <button
        onClick={handleSavePermissions}
        disabled={updatingPermissions}
        className="w-full py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-[8px] text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
      >
        {updatingPermissions ? (
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <span>Lưu</span>
        )}
      </button>
    </div>
  );
}

export default WorkflowPermissions;
