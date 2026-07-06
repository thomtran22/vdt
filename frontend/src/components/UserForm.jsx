import React, { useState } from 'react';
import api from '../services/api';
import { UserPlus, ShieldAlert } from 'lucide-react';

function UserForm({ departments, onCreateSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('EMPLOYEE');
  const [departmentId, setDepartmentId] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!username.trim() || !password.trim() || !fullName.trim() || !email.trim()) {
      setErrorMsg('Vui lòng điền đầy đủ tất cả các thông tin!');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/users', {
        username,
        password,
        fullName,
        email,
        role,
        departmentId: departmentId ? Number(departmentId) : null
      });

      setSuccessMsg('Thêm tài khoản nhân sự mới thành công!');
      setUsername('');
      setPassword('');
      setFullName('');
      setEmail('');
      setRole('EMPLOYEE');
      setDepartmentId('');

      if (onCreateSuccess) {
        onCreateSuccess();
      }
    } catch (error) {
      console.error('Lỗi khi tạo tài khoản:', error);
      setErrorMsg(error.response?.data?.message || 'Có lỗi xảy ra khi tạo tài khoản. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-[#1f2937] flex items-center gap-2">
        <UserPlus className="w-5 h-5 text-[#2563eb]" />
        <span>Thêm tài khoản</span>
      </h2>

      <form onSubmit={handleCreateUser} className="space-y-4">
        <input type="text" style={{ display: 'none' }}/>
        <input type="password" style={{ display: 'none' }}/>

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
          <label className="block text-slate-600 text-xs font-semibold mb-1.5">Họ và tên</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ví dụ: Nguyễn Văn A"
            autoComplete="off"
            className="w-full bg-[#f9fafb] border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] rounded-[8px] px-3.5 py-2 outline-none text-xs"
          />
        </div>

        <div>
          <label className="block text-slate-600 text-xs font-semibold mb-1.5">Tên đăng nhập</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Ví dụ: staff_it"
            autoComplete="off"
            className="w-full bg-[#f9fafb] border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] rounded-[8px] px-3.5 py-2 outline-none text-xs"
          />
        </div>

        <div>
          <label className="block text-slate-600 text-xs font-semibold mb-1.5">Mật khẩu</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu"
            autoComplete="new-password"
            className="w-full bg-[#f9fafb] border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] rounded-[8px] px-3.5 py-2 outline-none text-xs"
          />
        </div>

        <div>
          <label className="block text-slate-600 text-xs font-semibold mb-1.5">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="username@gmail.com.vn"
            className="w-full bg-[#f9fafb] border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] rounded-[8px] px-3.5 py-2 outline-none text-xs"
          />
        </div>

        <div>
          <label className="block text-slate-600 text-xs font-semibold mb-1.5">Vai trò</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full bg-white border border-[#d1d5db] focus:border-[#2563eb] text-[#1f2937] rounded-[8px] px-3.5 py-2 outline-none text-xs cursor-pointer"
          >
            <option value="EMPLOYEE">Nhân viên</option>
            <option value="DEPARTMENT_LEADER">Trưởng phòng</option>
            <option value="HR_SPECIALIST">Chuyên viên HR</option>
            <option value="HR_MANAGER">Trưởng phòng HR</option>
            <option value="DIRECTOR">Giám đốc</option>
          </select>
        </div>

        <div>
          <label className="block text-slate-600 text-xs font-semibold mb-1.5">Phòng ban trực thuộc</label>
          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            className="w-full bg-white border border-[#d1d5db] focus:border-[#2563eb] text-[#1f2937] rounded-[8px] px-3.5 py-2 outline-none text-xs cursor-pointer"
          >
            <option value="">-- Chưa phân phòng ban --</option>
            {departments.map(dept => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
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
            <span>Thêm tài khoản nhân sự</span>
          )}
        </button>
      </form>
    </div>
  );
}

export default UserForm;
