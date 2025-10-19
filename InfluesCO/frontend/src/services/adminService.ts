import api from './api';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'brand' | 'admin';
  is_active: boolean;
  is_verified: boolean;
  profile_image?: string;
  created_at: string;
}

export interface UserListResponse {
  users: User[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface UserUpdateRequest {
  full_name?: string;
  is_active?: boolean;
  is_verified?: boolean;
  role?: 'brand' | 'admin';
}

export interface Channel {
  id: string;
  channel_id: string;
  title: string;
  subscriber_count: string;
  video_count: string;
  view_count: string;
  description: string;
  thumbnail_url: string;
  published_at: string;
  country?: string;
  cluster_id?: number;
}

export interface ChannelListResponse {
  channels: Channel[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface AdminStats {
  total_users: number;
  total_brands: number;
  total_admins: number;
  active_users: number;
  inactive_users: number;
  total_channels: number;
}

// User Management
export const getAllUsers = async (
  page: number = 1,
  pageSize: number = 10,
  search?: string,
  role?: 'brand' | 'admin',
  isActive?: boolean
): Promise<UserListResponse> => {
  const params = new URLSearchParams({
    page: page.toString(),
    page_size: pageSize.toString(),
  });

  if (search) params.append('search', search);
  if (role) params.append('role', role);
  if (isActive !== undefined) params.append('is_active', isActive.toString());

  const response = await api.get(`/admin/users?${params.toString()}`);
  return response.data;
};

export const getUserById = async (userId: string): Promise<User> => {
  const response = await api.get(`/admin/users/${userId}`);
  return response.data;
};

export const updateUser = async (
  userId: string,
  data: UserUpdateRequest
): Promise<User> => {
  const response = await api.put(`/admin/users/${userId}`, data);
  return response.data;
};

export const deleteUser = async (userId: string): Promise<void> => {
  await api.delete(`/admin/users/${userId}`);
};

// Channel Management
export const getAllChannels = async (
  page: number = 1,
  pageSize: number = 20,
  search?: string
): Promise<ChannelListResponse> => {
  const params = new URLSearchParams({
    page: page.toString(),
    page_size: pageSize.toString(),
  });

  if (search) params.append('search', search);

  const response = await api.get(`/admin/channels?${params.toString()}`);
  return response.data;
};

export const deleteChannel = async (channelId: string): Promise<void> => {
  await api.delete(`/admin/channels/${channelId}`);
};

// Stats
export const getAdminStats = async (): Promise<AdminStats> => {
  const response = await api.get('/admin/stats');
  return response.data;
};

// Workflow History
export interface WorkflowHistory {
  id: string;
  workflow_name: string;
  run_timestamp_utc: string;
  status: string;
  message: string;
}

export interface WorkflowHistoryListResponse {
  workflows: WorkflowHistory[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export const getWorkflowHistory = async (
  page: number = 1,
  pageSize: number = 50,
  statusFilter?: string,
  workflowNameFilter?: string
): Promise<WorkflowHistoryListResponse> => {
  const params = new URLSearchParams({
    page: page.toString(),
    page_size: pageSize.toString(),
  });

  if (statusFilter) params.append('status_filter', statusFilter);
  if (workflowNameFilter) params.append('workflow_name_filter', workflowNameFilter);

  const response = await api.get(`/admin/workflows?${params.toString()}`);
  return response.data;
};

// Clustering Models
export interface KMeansRun {
  run_uuid: string;
  start_time: string;
  status: string;
  k_value: number;
  silhouette_score: number;
  model_path: string;
}

export interface ActiveModelResponse {
  active_model_path: string;
}

export interface UpdateActiveModelRequest {
  model_path: string;
}

export const getKMeansRuns = async (): Promise<KMeansRun[]> => {
  const response = await api.get('/api/experiments/kmeans-runs');
  return response.data;
};

export const getActiveModel = async (): Promise<ActiveModelResponse> => {
  const response = await api.get('/api/models/kmeans/active');
  return response.data;
};

export const updateActiveModel = async (
  data: UpdateActiveModelRequest
): Promise<ActiveModelResponse> => {
  const response = await api.put('/api/models/kmeans/active', data);
  return response.data;
};

// Time Series Accuracy
export interface AccuracyMetrics {
  subscriber_mape: number;
  subscriber_mae: number;
  view_mape: number;
  view_mae: number;
  total_channels: number;
}

export const getAccuracyMetrics = async (): Promise<AccuracyMetrics> => {
  const response = await api.get('/api/accuracy/overall');
  return response.data;
};
