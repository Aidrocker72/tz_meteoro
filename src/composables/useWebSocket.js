import { ref, onMounted, onUnmounted } from 'vue';

const wsUrl = 'ws://localhost:3001';
let wsConnection = null;
const reconnectInterval = 5000; 
let reconnectTimer = null;

export const useWebSocket = () => {
  const isConnected = ref(false);
  const connectionStatus = ref('disconnected'); 

  const connect = () => {
    if (wsConnection && (wsConnection.readyState === WebSocket.OPEN || wsConnection.readyState === WebSocket.CONNECTING)) {
      return;
    }

    try {
      wsConnection = new WebSocket(wsUrl);

      wsConnection.onopen = () => {
        console.log('WebSocket соединение установлено');
        isConnected.value = true;
        connectionStatus.value = 'connected';
        
        if (reconnectTimer) {
          clearTimeout(reconnectTimer);
          reconnectTimer = null;
        }
      };

      wsConnection.onclose = (event) => {
        console.log('WebSocket соединение закрыто', event.code, event.reason);
        isConnected.value = false;
        connectionStatus.value = 'disconnected';
        
        
        if (!event.wasClean) {
          console.log(`Попытка переподключения через ${reconnectInterval / 1000} сек...`);
          reconnectTimer = setTimeout(() => {
            connect();
          }, reconnectInterval);
        }
      };

      wsConnection.onerror = (error) => {
        console.error('Ошибка WebSocket:', error);
        isConnected.value = false;
        connectionStatus.value = 'disconnected';
      };

      wsConnection.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('Получено WebSocket сообщение:', data);
          
          
          const customEvent = new CustomEvent(data.event, { detail: data.payload });
          window.dispatchEvent(customEvent);
          
          
          const wsEvent = new CustomEvent('websocketMessage', { detail: data });
          window.dispatchEvent(wsEvent);
        } catch (error) {
          console.error('Ошибка при обработке WebSocket сообщения:', error);
        }
      };
    } catch (error) {
      console.error('Ошибка при создании WebSocket соединения:', error);
      isConnected.value = false;
      connectionStatus.value = 'disconnected';
      
      
      reconnectTimer = setTimeout(() => {
        connect();
      }, reconnectInterval);
    }
  };

  const disconnect = () => {
    if (wsConnection) {
      wsConnection.close();
      wsConnection = null;
    }
    
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    
    isConnected.value = false;
    connectionStatus.value = 'disconnected';
  };

  const sendMessage = (event, payload) => {
    if (wsConnection && wsConnection.readyState === WebSocket.OPEN) {
      const message = JSON.stringify({ event, payload });
      wsConnection.send(message);
      return true;
    } else {
      console.warn('WebSocket не подключен. Не удалось отправить сообщение:', { event, payload });
      return false;
    }
  };

  
  const getConnectionState = () => {
    if (!wsConnection) return WebSocket.CLOSED;
    return wsConnection.readyState;
  };

  onMounted(() => {
    connect();
  });

  onUnmounted(() => {
    disconnect();
  });

  return {
    connect,
    disconnect,
    sendMessage,
    isConnected,
    connectionStatus,
    getConnectionState
  };
};