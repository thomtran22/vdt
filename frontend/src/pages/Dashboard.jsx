import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { LogOut, FileText, ClipboardCheck, Network, User2, LayoutDashboard, Settings, Users } from 'lucide-react';

function Dashboard({ children }) {
  const { user, logout } = useContext(AuthContext);

  const [stats, setStats] = useState({ created: 0, pending: 0, processed: 0 });
  const [statsLoading, setStatsLoading] = useState(true);

  const getRoleLabel = (role) => {
    const labels = {
      ADMIN: 'Quản trị viên',
      EMPLOYEE: 'Nhân viên',
      DEPARTMENT_LEADER: 'Trưởng phòng bộ phận',
      HR_SPECIALIST: 'Chuyên viên Nhân sự',
      HR_MANAGER: 'Trưởng phòng Nhân sự',
      DIRECTOR: 'Giám đốc / CEO'
    };
    return labels[role] || role;
  };

  useEffect(() => {
    if (children) return;

    const fetchStats = async () => {
      try {
        if (user?.role === 'ADMIN') {
          // ADMIN: Thống kê toàn hệ thống
          const res = await api.get('/requests');
          const all = res.data;
          const pending = all.filter(r => r.status === 'PENDING').length;
          const processed = all.filter(r => r.status === 'APPROVED' || r.status === 'REJECTED').length;
          
          setStats({
            created: all.length,
            pending: pending,
            processed: processed
          });
        } else {
          // NHÂN VIÊN/QUẢN LÝ: Thống kê cá nhân
          const [createdRes, pendingRes, processedRes] = await Promise.all([
            api.get('/requests?filter=mine'),
            api.get('/requests?filter=pending'),
            api.get('/requests?filter=processed')
          ]);
          setStats({
            created: createdRes.data.length,
            pending: pendingRes.data.length,
            processed: processedRes.data.length
          });
        }
      } catch (err) {
        console.error('Lỗi tải thống kê hoạt động:', err);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchStats();
  }, [children, user]);

  const isLinkActive = (path) => {
    return window.location.pathname === path;
  };

  const getNavLinkClass = (path) => {
    const base = "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all font-medium text-sm ";
    if (isLinkActive(path)) {
      return base + "bg-[#2563eb]/10 text-[#2563eb] border border-[#2563eb]/20";
    }
    return base + "text-slate-600 hover:text-[#1f2937] hover:bg-slate-100";
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] text-[#1f2937] flex font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-[#e5e7eb] flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center gap-3 px-2">
            <div>
              <h1 className="font-extrabold text-lg text-[#ee0033]">
                V-Office
              </h1>
              <p className="text-[11px] text-slate-400 font-medium leading-none mt-1">Hệ thống phê duyệt nội bộ</p>
            </div>
          </div>
          <hr className="border-slate-200/60 my-5" />

          <nav className="space-y-2">
            <a href="/" className={getNavLinkClass('/')}>
              <LayoutDashboard className="w-5 h-5" />
              <span>Dashboard</span>
            </a>

            {/* CHỈ HIỂN THỊ TẠO ĐƠN VÀ ĐỀ XUẤT ĐÃ TẠO CHO TÀI KHOẢN KHÔNG PHẢI ADMIN */}
            {user?.role !== 'ADMIN' && (
              <>
                <a href="/requests/new" className={getNavLinkClass('/requests/new')}>
                  <FileText className="w-5 h-5" />
                  <span>Tạo đề xuất</span>
                </a>
                <a href="/requests/mine" className={getNavLinkClass('/requests/mine')}>
                  <FileText className="w-5 h-5" />
                  <span>Đề xuất đã tạo</span>
                </a>
              </>
            )}

            {['DEPARTMENT_LEADER', 'HR_SPECIALIST', 'HR_MANAGER', 'DIRECTOR'].includes(user?.role) && (
              <a href="/approvals" className={getNavLinkClass('/approvals')}>
                <ClipboardCheck className="w-5 h-5" />
                <span>Đề xuất đến</span>
              </a>
            )}

            <a href="/departments" className={getNavLinkClass('/departments')}>
              <Network className="w-5 h-5" />
              <span>Quản trị đơn vị</span>
            </a>

            {user?.role === 'ADMIN' && (
              <>
                <a href="/users-management" className={getNavLinkClass('/users-management')}>
                  <Users className="w-5 h-5" />
                  <span>Quản lý nhân sự</span>
                </a>
                <a href="/workflows" className={getNavLinkClass('/workflows')}>
                  <Settings className="w-5 h-5" />
                  <span>Cấu hình quy trình</span>
                </a>
              </>
            )}
          </nav>
        </div>

        {/* Thông tin User ở chân Sidebar */}
        <div className="bg-[#f9fafb] border border-[#e5e7eb] p-4 rounded-2xl flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-200 flex items-center justify-center text-slate-600">
              <User2 className="w-5 h-5" />
            </div>
            <div className="overflow-hidden">
              <h4 className="font-bold text-sm text-[#1f2937] truncate">{user?.fullName}</h4>
              <p className="text-xs text-slate-500 truncate">{getRoleLabel(user?.role)}</p>
              <p className="text-[10px] text-slate-400 truncate">{user?.departmentName}</p>
            </div>
          </div>

          <button onClick={logout} className="w-full flex items-center justify-center gap-2 py-2 bg-red-50 hover:bg-red-100 active:scale-95 transition-all text-red-600 text-xs font-bold rounded-xl border border-red-200">
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* KHU VỰC HIỂN THỊ CHÍNH */}
      <main className="flex-1 p-8 overflow-y-auto">
        {children || (
          <div className="w-full space-y-8">
            {/* Khung Thông tin cá nhân */}
            <div className="bg-white border border-[#e5e7eb] rounded-[12px] p-8 shadow-md">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 bg-[#f9fafb] border border-[#e5e7eb] rounded-[8px]">
                  <span className="text-slate-500 text-xs uppercase tracking-wider block mb-1.5">Vị trí hiện tại</span>
                  <span className="text-[#2563eb] font-bold text-base">{getRoleLabel(user?.role)}</span>
                </div>
                <div className="p-5 bg-[#f9fafb] border border-[#e5e7eb] rounded-[8px]">
                  <span className="text-slate-500 text-xs uppercase tracking-wider block mb-1.5">Phòng ban trực thuộc</span>
                  <span className="text-indigo-600 font-bold text-base">{user?.departmentName || 'Chưa phân phòng ban'}</span>
                </div>
              </div>
            </div>

            {/* Bảng thống kê Đề xuất */}
            <div>
              <h3 className="text-sm font-bold text-slate-500 tracking-wider mb-4 px-1">
                {user?.role === 'ADMIN' ? 'Thống kê toàn hệ thống' : 'Thống kê hoạt động đề xuất'}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Đề xuất đã tạo / Tổng đề xuất hệ thống */}
                <div className="bg-white border border-[#e5e7eb] rounded-[12px] p-6 shadow-sm flex flex-col justify-between h-36 hover:shadow-md transition-all">
                    <h4 className="text-slate-500 text-xs font-semibold tracking-wider">
                      {user?.role === 'ADMIN' ? 'Tổng đề xuất hệ thống' : 'Đề xuất đã tạo'}
                    </h4>
                  {statsLoading ? (
                    <div className="w-5 h-5 border-2 border-[#2563eb] border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <div className="text-3xl font-extrabold text-[#1f2937] mt-4">{stats.created}</div>
                  )}
                </div>

                {/* Đề xuất chờ xử lý / Đề xuất đang chờ duyệt */}
                <div className="bg-white border border-amber-200 rounded-[12px] p-6 shadow-sm flex flex-col justify-between h-36 hover:border-amber-300 transition-all">
                    <h4 className="text-amber-600 text-xs font-semibold tracking-wider">
                      {user?.role === 'ADMIN' ? 'Đề xuất đang chờ duyệt' : 'Đề xuất chờ xử lý'}
                    </h4>
                  {statsLoading ? (
                    <div className="w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <div className="text-3xl font-extrabold text-amber-500 mt-4">{stats.pending}</div>
                  )}
                </div>

                {/* Đề xuất đã xử lý / Đề xuất đã hoàn tất */}
                <div className="bg-white border border-emerald-200 rounded-[12px] p-6 shadow-sm flex flex-col justify-between h-36 hover:border-emerald-300 transition-all">
                    <h4 className="text-emerald-600 text-xs font-semibold tracking-wider">
                      {user?.role === 'ADMIN' ? 'Đề xuất đã hoàn tất' : 'Đề xuất đã xử lý'}
                    </h4>
                  {statsLoading ? (
                    <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <div className="text-3xl font-extrabold text-emerald-400 mt-4">{stats.processed}</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
