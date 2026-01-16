import { createApp, ref } from 'vue';

const toastState = {
  toasts: [] as Array<{ id: number; title: string; message: string; type: string }>
};

const updateToastDisplay = () => {
  const toastContainer = document.getElementById('toast-container');
  if (!toastContainer) return;
  

  toastContainer.innerHTML = '';
  

  toastState.toasts.forEach(toast => {
    const toastEl = document.createElement('div');
    toastEl.className = `p-4 rounded-md shadow-lg max-w-sm w-full ${
      toast.type === 'success' ? 'bg-green-100 border border-green-200 text-green-800' :
      toast.type === 'error' ? 'bg-red-100 border border-red-200 text-red-800' :
      toast.type === 'warning' ? 'bg-yellow-100 border border-yellow-200 text-yellow-800' :
      'bg-blue-100 border border-blue-200 text-blue-800'
    }`;
    
    toastEl.innerHTML = `
      <div class="flex items-start">
        <div class="flex-1">
          <p class="text-sm font-medium">${toast.title}</p>
          <p class="mt-1 text-sm opacity-90">${toast.message}</p>
        </div>
        <button class="ml-4 flex-shrink-0 text-gray-400 hover:text-gray-500 remove-toast-btn" data-id="${toast.id}">
          <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
          </svg>
        </button>
      </div>
    `;

    
    
    toastContainer.appendChild(toastEl);

    document.body.appendChild(toastContainer);
  });
  

  const closeButtons = toastContainer.querySelectorAll('.remove-toast-btn');
  closeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = Number((e.currentTarget as HTMLElement).dataset.id);
      removeToast(id);
    });
  });
};

const removeToast = (id: number) => {
  const index = toastState.toasts.findIndex(t => t.id === id);
  if (index !== -1) {
    toastState.toasts.splice(index, 1);
    updateToastDisplay();
  }
};

export const initToasts = () => {

  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'fixed top-4 right-4 z-50 space-y-2';
    toastContainer.style = 'top: 0;'
    document.body.appendChild(toastContainer);
  }
  

  updateToastDisplay();
};

export const useToast = () => {
  let toastId = 0;
  
  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info', title?: string) => {
    const id = ++toastId;
    
  
    const toastTitle = title || 
      (type === 'success' ? 'Успешно' : 
       type === 'error' ? 'Ошибка' : 
       type === 'warning' ? 'Внимание' : 'Информация');
    
    toastState.toasts.push({
      id,
      title: toastTitle,
      message,
      type
    });
    
  
    updateToastDisplay();
    
  
    setTimeout(() => {
      const index = toastState.toasts.findIndex(t => t.id === id);
      if (index !== -1) {
        toastState.toasts.splice(index, 1);
        updateToastDisplay();
      }
    }, 5000);
  };
  
  return {
    showToast
  };
};