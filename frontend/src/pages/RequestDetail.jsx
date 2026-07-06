import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Download, FileText, Layers, Clock, Check, X, RotateCcw, Eye } from 'lucide-react';

function RequestDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const fetchDetail = async () => {
    try {
      const response = await api.get(`/requests/${id}`);
      setDetail(response.data);
    } catch (error) {
      console.error('Lỗi khi tải chi tiết đơn:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleDecision = async (action) => {
    if (!comment.trim()) {
      alert('Vui lòng nhập ý kiến phê duyệt trước khi đưa ra quyết định!');
      return;
    }

    setSubmitting(true);
    try {
      await api.post(`/requests/${id}/decisions`, {
        action,
        comment
      });

      setActionSuccess(`Đã thực hiện quyết định phê duyệt thành công!`);
      setComment('');
      
      setTimeout(() => {
        setActionSuccess('');
        fetchDetail();
      }, 1500);
    } catch (error) {
      console.error('Lỗi khi gửi quyết định:', error);
      alert('Không thể thực hiện phê duyệt. Có thể do lỗi đường truyền hoặc phân quyền.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewAttachment = async () => {
    try {
      // Gọi API lấy file bằng Axios để đính kèm Token JWT tự động
      const response = await api.get(`/requests/${detail.id}/attachments/${detail.attachment.id}`, {
        responseType: 'blob'
      });
      // response.data đã là một đối tượng Blob với Content-Type chính xác từ Server
      const fileURL = URL.createObjectURL(response.data);
      // Mở file trên tab mới của trình duyệt
      window.open(fileURL, '_blank');
    } catch (error) {
      console.error('Lỗi khi tải file xem trực tuyến:', error);
      alert('Không thể mở tệp tin trực tuyến. Vui lòng kiểm tra lại quyền truy cập hoặc file đính kèm.');
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      PENDING: 'Đang chờ duyệt',
      APPROVED: 'Đã phê duyệt',
      REJECTED: 'Bị từ chối',
      RETURNED: 'Bị trả lại'
    };
    return labels[status] || status;
  };

  const getActionStyle = (action) => {
    const styles = {
      APPROVED: 'text-emerald-700 bg-emerald-50 border-emerald-250',
      REJECTED: 'text-red-700 bg-red-50 border-red-250',
      RETURNED: 'text-blue-700 bg-blue-50 border-blue-250',
    };
    return styles[action] || 'text-slate-600 bg-slate-100 border-slate-200';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-4 border-[#2563eb] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const attributes = detail ? JSON.parse(detail.formData).attributes : {};

  // Hàm chuyển đổi nhãn các trường động từ CamelCase/Snake_case sang nhãn có dấu hoặc in hoa chữ đầu
  const formatFieldLabel = (key) => {
    const fieldMap = {
      job_title: 'Vị trí tuyển dụng',
      quantity: 'Số lượng cần tuyển',
      salary_min: 'Mức lương tối thiểu',
      salary_max: 'Mức lương tối đa',
      reason_type: 'Lý do tuyển dụng',
      target_date: 'Hạn chót đi làm',
      leave_type: 'Loại nghỉ phép',
      start_date: 'Từ ngày',
      end_date: 'Đến ngày',
      reason: 'Lý do cụ thể'
    };
    return fieldMap[key] || key.charAt(0).toUpperCase() + key.slice(1).replace('_', ' ');
  };

  // Hàm format giá trị (nếu là số tiền thì format có dấu phẩy)
  const formatFieldValue = (key, value) => {
    if ((key.includes('salary') || key.includes('amount')) && !isNaN(value) && value !== '') {
      return Number(value).toLocaleString('vi-VN') + ' VNĐ';
    }
    return value;
  };

  return (
    <div className="w-full bg-white border border-slate-200 rounded-[12px] p-8 shadow-md grid grid-cols-1 lg:grid-cols-3 gap-8 text-[#1f2937]">
      {/* 2 CỘT TRÁI: CHI TIẾT ĐƠN */}
      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-200 pb-6">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-[8px] transition-all">
            <ArrowLeft className="w-5 h-5 text-slate-500" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-800">{detail.title}</h2>
            <p className="text-xs text-slate-500">Mã đơn: #{detail.id} | Người tạo: {detail.requesterName}</p>
          </div>
        </div>

        {/* Thông tin biểu mẫu động */}
        <div className="bg-[#f9fafb] border border-slate-250 p-6 rounded-[8px]">
          <h3 className="text-sm font-bold text-[#2563eb] uppercase tracking-wider mb-4 flex items-center gap-2">
            <Layers className="w-4 h-4" />
            <span>Chi tiết thông tin đề xuất</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            {Object.keys(attributes).map((key) => (
              <div key={key} className="border-b border-slate-100 pb-2">
                <span className="text-slate-400 block text-xs font-semibold uppercase">{formatFieldLabel(key)}</span>
                <span className="font-semibold text-slate-800 text-sm">{formatFieldValue(key, attributes[key])}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tải JD đính kèm */}
        {detail.attachment && (
          <div className="bg-[#f9fafb] border border-slate-250 p-6 rounded-[8px] flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden mr-4">
              <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center shrink-0 text-slate-500">
                <FileText className="w-5 h-5" />
              </div>
              <div className="overflow-hidden">
                <h4 className="font-semibold text-sm text-slate-800 truncate">{detail.attachment.fileName}</h4>
                <p className="text-xs text-slate-400">{(detail.attachment.fileSize / 1024).toFixed(1)} KB | {detail.attachment.contentType}</p>
              </div>
            </div>
            <button
              onClick={handleViewAttachment}
              className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-50 active:scale-95 transition-all text-xs font-semibold rounded-[8px] text-[#2563eb] border border-[#2563eb]/20 shrink-0 shadow-sm"
            >
              <Eye className="w-4 h-4" />
              <span>Xem trực tuyến</span>
            </button>
          </div>
        )}

        {/* KHU VỰC PHÊ DUYỆT CỦA CẤP DUYỆT HIỆN TẠI */}
        {detail.isApprover && (
          <div className="bg-blue-50/50 border border-blue-200 p-6 rounded-[8px] space-y-4">
            <h3 className="text-sm font-bold text-[#2563eb] uppercase tracking-wider">
              Hành động phê duyệt của bạn
            </h3>
            
            {actionSuccess ? (
              <p className="text-emerald-600 font-semibold text-sm italic">{actionSuccess}</p>
            ) : (
              <>
                <div>
                  <label className="block text-slate-555 text-xs mb-2 font-semibold">Ý kiến phê duyệt (Bắt buộc)</label>
                  <textarea
                    rows="3"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full bg-white border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] rounded-[8px] p-3 outline-none transition-all text-sm resize-none"
                    placeholder="Nhập ý kiến phê duyệt hoặc lý do từ chối..."
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => handleDecision('APPROVED')}
                    disabled={submitting}
                    className="flex-1 min-w-[120px] py-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs font-bold rounded-[8px] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-sm"
                  >
                    <Check className="w-4 h-4" />
                    <span>Duyệt đơn</span>
                  </button>
                  <button
                    onClick={() => handleDecision('RETURNED')}
                    disabled={submitting}
                    className="flex-1 min-w-[120px] py-2.5 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white text-xs font-bold rounded-[8px] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Yêu cầu sửa</span>
                  </button>
                  <button
                    onClick={() => handleDecision('REJECTED')}
                    disabled={submitting}
                    className="flex-1 min-w-[120px] py-2.5 bg-red-600 hover:bg-red-500 active:scale-95 text-white text-xs font-bold rounded-[8px] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-sm"
                  >
                    <X className="w-4 h-4" />
                    <span>Từ chối đơn</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* 1 CỘT PHẢI: TIMELINE LỊCH SỬ DUYỆT */}
      <div className="space-y-6">
        <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-wider mb-2 flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>Timeline phê duyệt</span>
        </h3>

        <div className="bg-[#f9fafb] border border-slate-200 p-6 rounded-[8px] relative">
          <div className="mb-6 flex justify-between items-center">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Trạng thái</span>
            <span className="text-sm font-bold text-[#2563eb]">{getStatusLabel(detail.status)}</span>
          </div>

          <div className="relative pl-6 border-l border-slate-200 space-y-8">
            {detail.history.map((hist) => (
              <div key={hist.id} className="relative">
                <div className="absolute -left-[31px] top-0 w-[18px] h-[18px] rounded-full bg-white border-2 border-indigo-600 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></div>
                </div>
                
                <div>
                  <span className="text-[10px] text-slate-400 block mb-1">
                    {new Date(hist.processedAt).toLocaleString('vi-VN')}
                  </span>
                  <h4 className="font-bold text-xs text-[#1f2937]">{hist.stepName}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Người duyệt: {hist.approverName}</p>
                  
                  <div className="mt-2 flex flex-col gap-1 items-start">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getActionStyle(hist.action)}`}>
                      {hist.action === 'APPROVED' ? 'Đã duyệt' : hist.action === 'REJECTED' ? 'Từ chối' : 'Trả lại'}
                    </span>
                    <p className="text-xs text-slate-650 bg-white p-2.5 rounded-[8px] border border-slate-200 mt-1 w-full italic">
                      "{hist.comment}"
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {detail.status === 'PENDING' && (
              <div className="relative">
                <div className="absolute -left-[31px] top-0 w-[18px] h-[18px] rounded-full bg-white border-2 border-amber-500 flex items-center justify-center animate-pulse">
                  <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
                </div>
                <div>
                  <span className="text-[10px] text-amber-600 font-bold block mb-1 uppercase tracking-wider">Đang chờ xử lý</span>
                  <h4 className="font-bold text-xs text-slate-800">{detail.currentStepName}</h4>
                  <p className="text-xs text-slate-500 mt-1">Đơn đang nằm ở cấp duyệt này.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default RequestDetail;
