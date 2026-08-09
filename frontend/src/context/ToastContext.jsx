// import React, { createContext, useCallback, useContext, useState } from 'react'

// const ToastContext = createContext(null)

// let idCounter = 0

// export function ToastProvider({ children }) {
//   const [toasts, setToasts] = useState([])

//   const dismiss = useCallback((id) => {
//     setToasts((prev) => prev.filter((t) => t.id !== id))
//   }, [])

//   const push = useCallback((message, type = 'success') => {
//     const id = ++idCounter
//     setToasts((prev) => [...prev, { id, message, type }])
//     setTimeout(() => dismiss(id), 3500)
//   }, [dismiss])

//   const toast = {
//     success: (msg) => push(msg, 'success'),
//     error: (msg) => push(msg, 'error'),
//     info: (msg) => push(msg, 'info')
//   }

//   return (
//     <ToastContext.Provider value={toast}>
//       {children}
//       <div className="toast-stack">
//         {toasts.map((t) => (
//           <div key={t.id} className={`toast toast-${t.type}`} onClick={() => dismiss(t.id)}>
//             {t.message}
//           </div>
//         ))}
//       </div>
//     </ToastContext.Provider>
//   )
// }

// export function useToast() {
//   return useContext(ToastContext)
// }


import React, { createContext, useContext, useState } from "react";

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
    const [toast, setToast] = useState(null);

    const showToast = (message) => {
        setToast(message);

        setTimeout(() => {
            setToast(null);
        }, 3000);
    };

    return (
        <ToastContext.Provider value={{ toast, showToast }}>
            {children}

            {toast && (
                <div className="toast">
                    {toast}
                </div>
            )}
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    return useContext(ToastContext);
};