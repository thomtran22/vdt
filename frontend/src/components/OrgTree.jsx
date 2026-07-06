import React from 'react';
import { Network, Trash2 } from 'lucide-react';

function OrgTree({ departments, users, isAdmin, onDeleteDepartment, expandedDeptIds, onToggleDept }) {
  
  const getRoleLabel = (role) => {
    const labels = {
      ADMIN: 'Quản trị viên',
      DEPARTMENT_LEADER: 'Trưởng phòng',
      HR_MANAGER: 'Trưởng phòng HR',
      HR_SPECIALIST: 'Chuyên viên HR',
      EMPLOYEE: 'Nhân viên'
    };
    return labels[role] || role;
  };

  const rootDepts = departments.filter(d => !d.parentId || !departments.some(p => p.id === d.parentId));

  const renderDepartmentNode = (dept) => {
    const isExpanded = expandedDeptIds.includes(dept.id);

    const childDepts = departments.filter(d => d.parentId === dept.id);

    const deptEmployees = users.filter(u => u.departmentId === dept.id);
    
    const isOverLimit = dept.currentEmployeeCount > dept.headcountLimit;

    return (
      <div key={dept.id} className="space-y-2 mt-2">
        {/* Dòng hiển thị thông tin Phòng ban */}
        <div 
          onClick={() => onToggleDept(dept.id)}
          className="flex items-center gap-2 cursor-pointer select-none hover:text-[#2563eb] transition-all"
        >
          <span className="font-mono text-slate-400 font-bold text-xs">
            {isExpanded ? '[-]' : '[+]'}
          </span>
          
          <span className="font-bold text-[#1f2937] hover:underline">
            {dept.name} ({dept.code})
          </span>

          <span className={`text-xs ml-2 font-medium ${isOverLimit ? 'text-red-600 font-bold' : 'text-slate-500'}`}>
            - Định biên: {dept.currentEmployeeCount}/{dept.headcountLimit}
            {isOverLimit && ' (Vượt định biên!)'}
          </span>

          {isAdmin && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteDepartment(dept.id, dept.name);
              }}
              className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded transition-all ml-4"
              title="Xóa phòng ban"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {isExpanded && (
          <div className="pl-6 border-l border-slate-200 ml-1.5 space-y-2.5">
            {childDepts.map(child => renderDepartmentNode(child))}

            {deptEmployees.map((emp) => (
              <div key={emp.id} className="flex items-center gap-2 py-0.5 text-slate-700">
                <span className="text-slate-400 select-none">•</span>
                <span className="font-medium text-slate-800">{emp.fullName}</span>
                <span className="text-slate-400">-</span>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-semibold border border-slate-200">
                  {getRoleLabel(emp.role)}
                </span>
              </div>
            ))}
            {childDepts.length === 0 && deptEmployees.length === 0 && (
              <div className="text-xs text-slate-400 italic py-0.5">
                • Trống (chưa có phòng ban con hoặc nhân sự)
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="mb-6 pb-4 border-b border-slate-100 flex items-center gap-3">
        <Network className="w-6 h-6 text-[#2563eb]" />
        <div>
          <h2 className="text-xl font-bold text-[#1f2937]">Cơ cấu tổ chức</h2>
          <p className="text-xs text-slate-500 mt-0.5">Cơ cấu cây phân cấp phòng ban và định biên tối đa của đơn vị</p>
        </div>
      </div>

      <div className="space-y-4 pl-2 text-sm">
        <div className="font-bold text-base text-[#1f2937]">
          ■ Tập đoàn V-Office
        </div>
        <div className="pl-6 space-y-3 border-l-2 border-dashed border-slate-200 ml-1.5">
          {rootDepts.map(dept => renderDepartmentNode(dept))}
        </div>
      </div>
    </div>
  );
}

export default OrgTree;
