import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import UserForm from '../components/UserForm';
import UsersListTable from '../components/UsersListTable';

function UsersManagement() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Chặn truy cập nếu không phải ADMIN
  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      navigate('/');
    }
  }, [user, navigate]);

  const [usersList, setUsersList] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [usersRes, deptRes] = await Promise.all([
        api.get('/users'),
        api.get('/departments')
      ]);
      setUsersList(usersRes.data);
      setDepartments(deptRes.data);
    } catch (error) {
      console.error('Lỗi khi tải dữ liệu nhân sự:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteUser = async (id, name, empUsername) => {
    if (empUsername === user?.username) {
      alert('Bạn không thể tự xóa tài khoản quản trị viên hiện tại của chính mình!');
      return;
    }

    if (!window.confirm(`Bạn có chắc chắn muốn xóa nhân sự "${name}" khỏi hệ thống?`)) return;

    try {
      await api.delete(`/users/${id}`);
      alert('Xóa tài khoản nhân sự thành công!');
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Không thể xóa tài khoản này vì họ đang có lịch sử hoạt động (gửi/phê duyệt đề xuất) trên hệ thống!');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-4 border-[#2563eb] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white border border-slate-200 rounded-[12px] p-8 shadow-md grid grid-cols-1 lg:grid-cols-3 gap-8 text-[#1f2937] font-sans">
      <div className="lg:col-span-1 border-r border-slate-100 lg:pr-8">
        <UserForm departments={departments} onCreateSuccess={fetchData} />
      </div>

      <div className="lg:col-span-2">
        <UsersListTable
          usersList={usersList}
          departments={departments}
          currentUser={user}
          onDeleteUser={handleDeleteUser}
        />
      </div>
    </div>
  );
}

export default UsersManagement;
