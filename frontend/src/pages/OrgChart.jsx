import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import DepartmentForm from '../components/DepartmentForm';
import OrgTree from '../components/OrgTree';

function OrgChart() {
  const { user } = useContext(AuthContext);

  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedDeptIds, setExpandedDeptIds] = useState([]);

  const fetchData = async () => {
    try {
      const [deptRes, usersRes] = await Promise.all([
        api.get('/departments'),
        api.get('/users')
      ]);
      setDepartments(deptRes.data);
      setUsers(usersRes.data);
      // Mặc định mở rộng toàn bộ phòng ban lúc đầu
      setExpandedDeptIds(deptRes.data.map(d => d.id));
    } catch (error) {
      console.error('Lỗi khi tải sơ đồ tổ chức:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleDept = (id) => {
    setExpandedDeptIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleDeleteDepartment = async (id, name) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa phòng ban "${name}" khỏi hệ thống?`)) return;

    try {
      await api.delete(`/departments/${id}`);
      alert('Xóa phòng ban thành công!');
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Không thể xóa phòng ban này vì đang có nhân viên trực thuộc hoặc có phòng ban con liên kết!');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-4 border-[#2563eb] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const isAdmin = user?.role === 'ADMIN';

  return (
    <div className={`w-full bg-white border border-slate-200 rounded-[12px] p-8 shadow-md text-[#1f2937] font-sans grid grid-cols-1 ${isAdmin ? 'lg:grid-cols-3' : 'grid-cols-1'} gap-8`}>
      {isAdmin && (
        <div className="lg:col-span-1 border-r border-slate-100 lg:pr-8">
          <DepartmentForm departments={departments} onRefresh={fetchData} />
        </div>
      )}

      <div className={`${isAdmin ? 'lg:col-span-2' : 'col-span-1'}`}>
        <OrgTree
          departments={departments}
          users={users}
          isAdmin={isAdmin}
          onDeleteDepartment={handleDeleteDepartment}
          expandedDeptIds={expandedDeptIds}
          onToggleDept={toggleDept}
        />
      </div>
    </div>
  );
}

export default OrgChart;
