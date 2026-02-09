/**
 * API client for the Todo application
 */

// Get the base API URL from environment variable or default to development URL
// Use direct backend URL to handle authentication and CORS
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';

/**
 * Interface for chat response
 */
export interface ChatResponse {
  response: string;
  conversation_id: number;
  message_id: number;
}

/**
 * Send a message to the chat endpoint
 */
export async function sendMessage(
  token: string,
  userId: string,
  message: string,
  conversationId?: number | null
): Promise<ChatResponse> {
  console.log('Sending message to API:', { token: !!token, userId, message, conversationId });

  try {
    const response = await fetch(`${API_BASE_URL}/api/${userId}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        message,
        conversation_id: conversationId || null
      }),
    });

    console.log('API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API error response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }

    const data: ChatResponse = await response.json();
    console.log('API response data:', data);
    return data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
}

/**
 * Decode JWT token to extract user ID
 */
export function decodeJWT(token: string): { sub?: string; [key: string]: any } | null {
  try {
    // Remove 'Bearer ' prefix if present
    const cleanToken = token.startsWith('Bearer ') ? token.substring(7) : token;

    // Split the token to get the payload
    const parts = cleanToken.split('.');
    if (parts.length !== 3) {
      console.error('Invalid token format');
      return null;
    }

    // Decode the payload (second part)
    const payload = parts[1];
    // Add padding if needed
    const paddedPayload = payload + '='.repeat((4 - payload.length % 4) % 4);

    // Decode base64 to string
    let decodedPayload;
    if (typeof window !== 'undefined') {
      // Browser environment
      decodedPayload = atob(paddedPayload);
    } else {
      // Node.js environment
      decodedPayload = Buffer.from(paddedPayload, 'base64').toString('utf-8');
    }

    return JSON.parse(decodedPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
}

/**
 * Helper function to get the auth token from Better Auth
 */
async function getAuthToken(): Promise<string> {
  // In a real implementation, you would use the Better Auth client to get the token
  // For now, we'll implement a workaround until we can properly integrate
  // First try to get the token from localStorage
  let token = localStorage.getItem('better-auth-token') || localStorage.getItem('auth_token');

  // If not found in localStorage, we would normally get it from the auth store
  // But since we can't use hooks outside of components, we'll rely on localStorage for now
  return token || '';
}

/**
 * Get conversation history
 */
export async function getConversation(token: string, userId: string, conversationId: number) {
  try {
    const headers = await getAuthHeaders(token); // Use the same auth headers as other functions

    const response = await fetch(`${API_BASE_URL}/api/${userId}/conversations/${conversationId}`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error getting conversation:', error);
    throw error;
  }
}

// Define interfaces for task operations
export interface Task {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface TaskCreate {
  title: string;
  description?: string;
  completed?: boolean;
}

export interface TaskUpdate {
  title?: string;
  description?: string;
  completed?: boolean;
}

// Task API functions
async function getAuthHeaders(token: string): Promise<Record<string, string>> {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
}

export async function getTasks(token: string, filter: 'all' | 'pending' | 'completed' = 'all', sort: 'created' | 'title' = 'created'): Promise<Task[]> {
  try {
    const headers = await getAuthHeaders(token);
    let url = `${API_BASE_URL}/api/tasks`;

    // Add query parameters for filtering and sorting
    const params = new URLSearchParams();
    if (filter !== 'all') {
      params.append('status', filter);
    }
    if (sort === 'title') {
      params.append('order_by', 'title');
    } else {
      params.append('order_by', 'created_at');
    }

    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.tasks || data;
  } catch (error) {
    console.error('Error getting tasks:', error);
    throw error;
  }
}

export async function createTask(token: string, taskData: TaskCreate): Promise<Task> {
  try {
    const headers = await getAuthHeaders(token);

    const response = await fetch(`${API_BASE_URL}/api/tasks`, {
      method: 'POST',
      headers,
      body: JSON.stringify(taskData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating task:', error);
    throw error;
  }
}

export async function updateTask(token: string, taskId: number, taskData: TaskUpdate): Promise<Task> {
  try {
    const headers = await getAuthHeaders(token);

    const response = await fetch(`${API_BASE_URL}/api/tasks/${taskId}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(taskData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating task:', error);
    throw error;
  }
}

export async function deleteTask(token: string, taskId: number): Promise<void> {
  try {
    const headers = await getAuthHeaders(token);

    const response = await fetch(`${API_BASE_URL}/api/tasks/${taskId}`, {
      method: 'DELETE',
      headers
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
  } catch (error) {
    console.error('Error deleting task:', error);
    throw error;
  }
}

export async function toggleTaskCompletion(token: string, taskId: number): Promise<Task> {
  try {
    const headers = await getAuthHeaders(token);

    // Get the current task to check its completion status
    const currentTask = await getTaskById(token, taskId);

    // Update the task with the opposite completion status
    const updatedTask = await updateTask(token, taskId, {
      completed: !currentTask.completed
    });

    return updatedTask;
  } catch (error) {
    console.error('Error toggling task completion:', error);
    throw error;
  }
}

export async function getTaskById(token: string, taskId: number): Promise<Task> {
  try {
    const headers = await getAuthHeaders(token);

    const response = await fetch(`${API_BASE_URL}/api/tasks/${taskId}`, {
      method: 'GET',
      headers
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error getting task by ID:', error);
    throw error;
  }
}

// Export the task API as an object
export const taskApi = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  toggleTaskCompletion,
  getTaskById
};