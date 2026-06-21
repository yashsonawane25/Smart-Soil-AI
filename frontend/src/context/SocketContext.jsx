import React, { createContext, useContext, useEffect, useState, useRef } from 'react';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [telemetry, setTelemetry] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  const connect = () => {
    // Determine socket URL based on current host
    const isSecure = window.location.protocol === 'https:';
    const wsProto = isSecure ? 'wss:' : 'ws:';
    const host = window.location.hostname === 'localhost' ? 'localhost:8000' : window.location.host;
    const wsUrl = `${wsProto}//${host}/api/ws/telemetry`;

    console.log(`🔌 Connecting to WebSocket: ${wsUrl}`);
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('✅ WebSocket Connected!');
      setIsConnected(true);
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        
        if (payload.event === 'telemetry') {
          console.log('📊 WebSocket Telemetry Recieved:', payload);
          setTelemetry(payload);
          
          // If the payload contains newly triggered alerts, append them
          if (payload.alerts && payload.alerts.length > 0) {
            setAlerts((prev) => {
              // De-duplicate alerts
              const newAlertIds = new Set(payload.alerts.map(a => a.id));
              const filteredPrev = prev.filter(a => !newAlertIds.has(a.id));
              return [...payload.alerts, ...filteredPrev];
            });
          }
        } else if (payload.event === 'alert_resolved') {
          // If an alert is resolved, remove/update its state
          setAlerts((prev) => 
            prev.map(a => a.id === payload.alert_id ? { ...a, status: 'resolved' } : a)
          );
        }
      } catch (e) {
        // Fallback for string events e.g. keepalives
        if (event.data !== 'pong') {
          console.error('⚠️ WebSocket parse error:', e);
        }
      }
    };

    ws.onclose = () => {
      console.log('⚠️ WebSocket closed. Reconnecting in 3 seconds...');
      setIsConnected(false);
      reconnectTimeoutRef.current = setTimeout(() => {
        connect();
      }, 3000);
    };

    ws.onerror = (err) => {
      console.error('❌ WebSocket error:', err);
      ws.close();
    };

    socketRef.current = ws;
  };

  useEffect(() => {
    connect();

    // Echo Ping keepalive every 15 seconds to prevent proxy timeouts
    const pingInterval = setInterval(() => {
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.send('ping');
      }
    }, 15000);

    return () => {
      clearInterval(pingInterval);
      if (socketRef.current) {
        socketRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  return (
    <SocketContext.Provider value={{ telemetry, alerts, setAlerts, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
