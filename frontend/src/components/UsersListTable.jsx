import React, { useState } from 'react';
import { Users, Trash2, Search } from 'lucide-react';

function UsersListTable({ usersList, departments, currentUser, onDeleteUser }) {
  const [searchQuery, setSearchQuery] = useState('');

  const getRoleLabel = (r) => {
    const labels = {
      ADMIN: 'Quản trị viên',
      EMPLOYEE: 'Nhân viên',
      DEPARTMENT_LEADER: 'Trưởng phòng',
      HR_SPECIALIST: 'Chuyên viên HR',
      HR_MANAGER: 'Trưởng phòng HR',
      DIRECTOR: 'Giám đốc'
    };
    return labels[r] || r;
  };

  const getDepartmentName = (deptId) => {
    const dept = departments.find(d => d.id === deptId);
    return dept ? dept.name : 'Chưa phân phòng ban';
  };

  // Lọc tìm kiếm động
  const filteredUsers = usersList.filter(emp =>
    emp.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    getRoleLabel(emp.role).toLowerCase().includes(searchQuery.toLowerCase()) ||
    getDepartmentName(emp.departmentId).toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-[#1f2937] flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-650" />
          <span>Danh sách nhân sự</span>
        </h2>

        {/* Ô TÌM KIẾM NHÂN SỰ */}
        <div className="relative max-w-xs w-full">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm tên, email, chức vụ..."
            className="w-full bg-[#f9fafb] border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] rounded-[8px] pl-9 pr-3.5 py-1.5 outline-none text-xs transition-all placeholder:text-slate-400"
          />
        </div>
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-[8px] bg-white">
        <table className="w-full text-left text-xs border-collapse table-fixed min-w-[700px]">
          <colgroup>
            <col className="w-[22%]" />
            <col className="w-[16%]" />
            <col className="w-[24%]" />
            <col className="w-[18%]" />
            <col className="w-[14%]" />
            <col className="w-[6%]" />
          </colgroup>
          <thead>
            <tr className="bg-[#f9fafb] border-b border-slate-200 text-slate-650 font-semibold">
              <th className="py-3 px-4">Họ và tên</th>
              <th className="py-3 px-4">Tên đăng nhập</th>
              <th className="py-3 px-4">Email</th>
              <th className="py-3 px-4">Vai trò</th>
              <th className="py-3 px-4">Phòng ban</th>
              <th className="py-3 px-4 text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-8 px-4 text-center text-slate-400 italic">
                  Không tìm thấy nhân sự phù hợp với từ khóa tìm kiếm.
                </td>
              </tr>
            ) : (
              filteredUsers.map((emp) => {
                const isSelf = emp.username === currentUser?.username;
                return (
                  <tr key={emp.id} className="hover:bg-slate-50/60 transition-all align-middle">
                    <td className="py-3 px-4 font-bold text-slate-800 truncate" title={emp.fullName}>
                      {emp.fullName} {isSelf && <span className="text-[10px] text-slate-400 font-normal">(Bạn)</span>}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500 truncate" title={emp.username}>
                      {emp.username}
                    </td>
                    <td className="py-3 px-4 text-slate-600 truncate" title={emp.email}>
                      {emp.email}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-0.5 rounded font-semibold text-[9px] border bg-slate-100 text-slate-700 border-slate-200 truncate max-w-full">
                        {getRoleLabel(emp.role)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 truncate" title={getDepartmentName(emp.departmentId)}>
                      {getDepartmentName(emp.departmentId)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => onDeleteUser(emp.id, emp.fullName, emp.username)}
                        disabled={isSelf}
                        className={`p-1.5 rounded-[6px] transition-all ${
                          isSelf 
                            ? 'text-slate-200 cursor-not-allowed' 
                            : 'text-slate-400 hover:text-red-650 hover:bg-red-50'
                        }`}
                        title={isSelf ? 'Không thể tự xóa chính mình' : 'Xóa tài khoản'}
                      >
                        <Trash2 className="w-3.5 h-3.5 mx-auto" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UsersListTable;
