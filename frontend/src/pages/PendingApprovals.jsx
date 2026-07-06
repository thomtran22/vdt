import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ClipboardCheck, Eye, ArrowRight, Inbox, CheckSquare } from 'lucide-react';

function PendingApprovals() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' hoặc 'processed'
  
  const [pendingCount, setPendingCount] = useState(0);
  const [processedCount, setProcessedCount] = useState(0);

  const navigate = useNavigate();

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/requests?filter=${activeTab}`);
      setRequests(response.data);
    } catch (error) {
      console.error('Lỗi khi tải danh sách đề xuất:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCounts = async () => {
    try {
      const [pendingRes, processedRes] = await Promise.all([
        api.get('/requests?filter=pending'),
        api.get('/requests?filter=processed')
      ]);
      setPendingCount(pendingRes.data.length);
      setProcessedCount(processedRes.data.length);
    } catch (error) {
      console.error('Lỗi tải số lượng đề xuất:', error);
    }
  };

  useEffect(() => {
    fetchCounts();
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [activeTab]);

  const getStatusBadge = (status) => {
    const configs = {
      APPROVED: { text: 'Đã duyệt', class: 'bg-emerald-50 text-emerald-700 border-emerald-250' },
      REJECTED: { text: 'Bị từ chối', class: 'bg-red-50 text-red-600 border-red-200' },
      RETURNED: { text: 'Bị trả lại', class: 'bg-amber-50 text-amber-700 border-amber-250' },
      PENDING: { text: 'Đang chờ duyệt', class: 'bg-[#2563eb]/10 text-[#2563eb] border-[#2563eb]/20' }
    };
    const config = configs[status] || { text: status, class: 'bg-slate-100 text-slate-700 border-slate-200' };
    return (
      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${config.class}`}>
        {config.text}
      </span>
    );
  };

  return (
    <div className="w-full bg-white border border-slate-200 rounded-[12px] p-8 shadow-md text-[#1f2937] font-sans">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-[#1f2937]">Đề xuất đến</h2>
      </div>

      {/* THANH TAB DI CHUYỂN LINH HOẠT */}
      <div className="flex border-b border-slate-200 mb-6 gap-2">
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-bold text-xs tracking-wider transition-all duration-200 ${
            activeTab === 'pending'
              ? 'border-[#2563eb] text-[#2563eb]'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Inbox className="w-4 h-4" />
          <span>Chờ xử lý</span>
          <span className={`ml-1 text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
            activeTab === 'pending' ? 'bg-[#2563eb] text-white' : 'bg-slate-150 text-slate-600'
          }`}>
            {pendingCount}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('processed')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-bold text-xs tracking-wider transition-all duration-200 ${
            activeTab === 'processed'
              ? 'border-[#2563eb] text-[#2563eb]'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          <span>Đã xử lý</span>
          <span className={`ml-1 text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
            activeTab === 'processed' ? 'bg-[#2563eb] text-white' : 'bg-slate-150 text-slate-600'
          }`}>
            {processedCount}
          </span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-[#2563eb] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-20 bg-[#f9fafb] border border-slate-200 rounded-[8px]">
          <ClipboardCheck className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-slate-800 font-bold mb-1">Không có hồ sơ nào</h3>
          <p className="text-sm text-slate-500">
            {activeTab === 'pending' 
              ? 'Tuyệt vời! Bạn đã hoàn thành duyệt toàn bộ hồ sơ được giao.' 
              : 'Bạn chưa thực hiện duyệt hồ sơ nào trên hệ thống.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-[8px]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#f9fafb] border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-3 px-4 w-[10%]">Mã đơn</th>
                <th className="py-3 px-4 w-[40%]">Tiêu đề đề xuất</th>
                <th className="py-3 px-4 w-[20%]">Loại đề xuất</th>
                <th className="py-3 px-4 w-[15%]">Người đề xuất</th>
                {activeTab === 'processed' && <th className="py-3 px-4 w-[15%]">Trạng thái đơn</th>}
                <th className="py-3 px-4 text-right w-[15%]">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/60 transition-all align-middle">
                  <td className="py-3 px-4 font-mono text-slate-450">#{req.id}</td>
                  <td className="py-3 px-4 font-bold text-slate-850 truncate max-w-xs" title={req.title}>{req.title}</td>
                  <td className="py-3 px-4 text-slate-600">{req.requestTypeName}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{req.requesterName}</td>
                  {activeTab === 'processed' && (
                    <td className="py-3 px-4">
                      {getStatusBadge(req.status)}
                    </td>
                  )}
                  <td className="py-3 px-4 text-right">
                    <button 
                      onClick={() => navigate(`/requests/${req.id}`)} 
                      className={`px-3 py-1.5 border rounded-[8px] transition-all inline-flex items-center gap-1 font-bold text-[10px] ${
                        activeTab === 'pending'
                          ? 'bg-[#2563eb]/10 border-[#2563eb]/20 text-[#2563eb] hover:bg-[#2563eb]/20'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{activeTab === 'pending' ? 'Xử lý hồ sơ' : 'Xem chi tiết'}</span>
                      {activeTab === 'pending' && <ArrowRight className="w-3 h-3" />}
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

export default PendingApprovals;
