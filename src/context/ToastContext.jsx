import { createContext, useCallback, useContext, useState } from 'react';

const Ctx = createContext(null);
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((message, color = '#323232') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, color }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2200);
  }, []);
  return (
    <Ctx.Provider value={toast}>
      {children}
      <div className="toasts">{toasts.map((t) => <div key={t.id} className="toast" style={{ background: t.color }}>{t.message}</div>)}</div>
    </Ctx.Provider>
  );
}
export const useToast = () => useContext(Ctx);
