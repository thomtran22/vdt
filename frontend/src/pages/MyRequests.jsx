import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { FileText, Eye, ArrowRight, Plus } from 'lucide-react';

function MyRequests() {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Chặn ADMIN truy cập
  useEffect(() => {
    if (user?.role === 'ADMIN') {
      navigate('/');
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const response = await api.get('/requests?filter=mine');
        setRequests(response.data);
      } catch (error) {
        console.error('Lỗi khi lấy danh sách đơn:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
      APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      REJECTED: 'bg-red-50 text-red-700 border-red-200',
      RETURNED: 'bg-blue-50 text-blue-700 border-blue-200',
    };
    const labels = {
      PENDING: 'Đang chờ duyệt',
      APPROVED: 'Đã phê duyệt',
      REJECTED: 'Bị từ chối',
      RETURNED: 'Bị trả lại'
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${styles[status] || 'bg-slate-100 text-slate-600 border-slate-250'}`}>
        {labels[status] || status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-4 border-[#2563eb] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white border border-slate-200 rounded-[12px] p-8 shadow-md text-[#1f2937]">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-[#1f2937]">Đề xuất đã tạo</h2>
        </div>
        <button onClick={() => navigate('/requests/new')} className="flex items-center gap-2 px-4 py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-[8px] text-sm font-semibold transition-all active:scale-95 shadow-sm hover:shadow-md">
          <Plus className="w-4 h-4" />
          <span>Tạo đề xuất mới</span>
        </button>
      </div>

      {requests.length === 0 ? (
        <div className="text-center py-20 bg-[#f9fafb] border border-slate-200 rounded-[8px]">
          <FileText className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-slate-800 font-bold mb-1">Chưa có đề xuất nào</h3>
          <p className="text-sm text-slate-500">Các đề xuất bạn gửi sẽ xuất hiện tại đây.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-xs font-semibold tracking-wider">
                <th className="py-4 px-6">Mã đơn</th>
                <th className="py-4 px-6">Tiêu đề đề xuất</th>
                <th className="py-4 px-6">Loại đề xuất</th>
                <th className="py-4 px-6">Trạng thái</th>
                <th className="py-4 px-6 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50 transition-all">
                  <td className="py-4 px-6 font-mono text-xs text-slate-400">#{req.id}</td>
                  <td className="py-4 px-6 font-semibold text-slate-800">{req.title}</td>
                  <td className="py-4 px-6 text-slate-600">{req.requestTypeName}</td>
                  <td className="py-4 px-6">{getStatusBadge(req.status)}</td>
                  <td className="py-4 px-6 text-right">
                    <button onClick={() => navigate(`/requests/${req.id}`)} className="p-2 hover:bg-slate-100 text-[#2563eb] hover:text-[#1d4ed8] rounded-[8px] transition-all inline-flex items-center gap-1.5 font-medium text-xs">
                      <Eye className="w-4 h-4" />
                      <span>Xem chi tiết</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default MyRequests;
