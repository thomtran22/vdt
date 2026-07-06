import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogIn, ShieldAlert, User, Lock } from 'lucide-react';

function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(username, password);
    setLoading(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] flex items-center justify-center p-[20px] font-sans">
      <div className="bg-white w-full max-w-[400px] rounded-[12px] shadow-lg p-[35px] border border-[#e5e7eb]">

        <div className="text-center mb-[30px]">
          <h2 className="text-[24px] font-[700] text-[#1f2937]">
            ĐĂNG NHẬP
          </h2>
        </div>

        {/* Khung cảnh báo lỗi */}
        {error && (
          <div className="mb-[20px] p-3 bg-red-50 border border-red-200 text-red-700 text-[13px] rounded-[8px] flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-[2px]" />
            <span>{error}</span>
          </div>
        )}

        {/* Form đăng nhập */}
        <form onSubmit={handleSubmit} className="space-y-[20px]">
          <div>
            <label className="block text-[13px] font-[600] text-[#374151] mb-1.5" htmlFor="username">
              Tên đăng nhập
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#9ca3af]">
                <User className="w-4 h-4" />
              </span>
              <input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-[#f9fafb] border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] text-[14px] rounded-[8px] pl-9 pr-4 py-2.5 outline-none transition-all placeholder:text-[#9ca3af]"
                placeholder="Nhập tên đăng nhập"
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-[600] text-[#374151] mb-1.5" htmlFor="password">
              Mật khẩu
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#9ca3af]">
                <Lock className="w-4 h-4" />
              </span>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#f9fafb] border border-[#d1d5db] focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] text-[#1f2937] text-[14px] rounded-[8px] pl-9 pr-4 py-2.5 outline-none transition-all placeholder:text-[#9ca3af]"
                placeholder="Nhập mật khẩu"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[14px] font-[700] py-2.5 px-4 rounded-[8px] transition-all active:scale-[0.98] shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none mt-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Đăng nhập</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
