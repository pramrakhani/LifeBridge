// Firebase configuration for demo purposes
// In a real app, you would use actual Firebase credentials

export const firebaseConfig = {
  apiKey: "demo-api-key",
  authDomain: "lifebridge-demo.firebaseapp.com",
  databaseURL: "https://lifebridge-demo.firebaseio.com",
  projectId: "lifebridge-demo",
  storageBucket: "lifebridge-demo.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};

// Mock Firebase functions for demo
export const mockFirebase = {
  // Mock database operations
  database: {
    ref: (path) => ({
      on: (event, callback) => {
        // Mock real-time listener
        console.log(`Mock listener on ${path} for ${event}`);
        return () => console.log(`Mock listener off ${path}`);
      },
      set: (data) => {
        console.log(`Mock set data on ${path}:`, data);
        return Promise.resolve();
      },
      push: (data) => {
        console.log(`Mock push data on ${path}:`, data);
        return Promise.resolve({ key: 'mock-key-' + Date.now() });
      },
      update: (data) => {
        console.log(`Mock update data on ${path}:`, data);
        return Promise.resolve();
      },
      remove: () => {
        console.log(`Mock remove data on ${path}`);
        return Promise.resolve();
      }
    })
  },
  
  // Mock authentication
  auth: {
    currentUser: {
      uid: 'current-user-id',
      displayName: 'Alex Johnson',
      email: 'alex@example.com'
    }
  }
};

export default mockFirebase;
