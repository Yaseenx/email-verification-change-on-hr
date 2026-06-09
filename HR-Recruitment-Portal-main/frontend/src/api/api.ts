import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

// Uses Vite proxy: /api → http://127.0.0.1:8000 (avoids CORS)
const api = axios.create({
  baseURL: '/api',
});

// FIX #6: Token injection from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor: Catch 401 Unauthorized globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn("Unauthorized! Logging out...");
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ----------------------------------------------------
// LOCAL STORAGE MOCK DATABASE (FALLBACK FOR APPLICATIONS)
// ----------------------------------------------------
export interface MockApplication {
  id: number;
  user_id: number;
  user_email: string;
  user_fullname: string;
  job_id: number;
  job_title: string;
  cover_letter: string;
  resume_link: string;
  status: 'Applied' | 'Reviewing' | 'Accepted' | 'Rejected';
  created_at: string;
}

const getMockApplications = (): MockApplication[] => {
  const data = localStorage.getItem('tf_applications');
  return data ? JSON.parse(data) : [];
};

const saveMockApplications = (apps: MockApplication[]) => {
  localStorage.setItem('tf_applications', JSON.stringify(apps));
};

// ----------------------------------------------------
// HELPER: get current user from token
// ----------------------------------------------------
const getCurrentUser = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const decoded: any = jwtDecode(token);
    return {
      email: decoded.email || decoded.sub || '',
      role: decoded.user_metadata?.role || decoded.role || '',
      id: decoded.sub || 999,
    };
  } catch {
    return null;
  }
};

// ----------------------------------------------------
// API FUNCTIONS
// ----------------------------------------------------

// Auth APIs
export const loginUser = async (email: string, password: string) => {
  const params = new URLSearchParams();
  params.append('username', email);
  params.append('password', password);

  const response = await api.post('/login', params, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
  return response.data; // returns { access_token: string, token_type: "bearer" }
};

export const registerUser = async (userData: any) => {
  // expects { fullname, email, password, role }
  const response = await api.post('/register', userData);
  return response.data;
};

export const verifyEmail = async (email: string, code: string) => {
  const response = await api.post('/verify-email', { email, code });
  return response.data;
};

export const resendVerificationCode = async (email: string) => {
  const response = await api.post('/resend-code', { email });
  return response.data;
};

// Jobs APIs
export const getJobs = async () => {
  const response = await api.get('/jobs');
  return response.data;
};

export const createJob = async (jobData: { title: string; description: string; skills: string }) => {
  // jobData: { title, description, skills (comma separated string) }
  const response = await api.post('/jobs', jobData);
  return response.data;
};

// Fallback Applications APIs
export const applyToJob = async (applicationData: {
  job_id: number;
  job_title: string;
  cover_letter: string;
  resume_link: string;
  fullname: string;
  email: string;
}) => {
  const currentUser = getCurrentUser();
  const userId = currentUser?.id || 999;
  const userEmail = currentUser?.email || applicationData.email;
  const userFullname = applicationData.fullname || 'Candidate';

  // Try saving to backend `/apply` first
  try {
    const payload = {
      job_id: applicationData.job_id,
      cover_letter: applicationData.cover_letter,
    };
    await api.post('/apply', payload);
    console.log("Successfully saved application to backend API");
  } catch (err) {
    console.warn("Backend /apply endpoint failed or unavailable. Falling back to local storage.", err);
  }

  // Always sync with local storage mock database to show candidate details on HR Dashboard
  const apps = getMockApplications();
  const newApp: MockApplication = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    user_id: userId,
    user_email: userEmail,
    user_fullname: userFullname,
    job_id: applicationData.job_id,
    job_title: applicationData.job_title,
    cover_letter: applicationData.cover_letter,
    resume_link: applicationData.resume_link,
    status: 'Applied',
    created_at: new Date().toISOString(),
  };

  apps.push(newApp);
  saveMockApplications(apps);

  return { success: true, message: "Application submitted successfully", application: newApp };
};

export const getMyApplications = async () => {
  const currentUser = getCurrentUser();
  if (!currentUser) return [];

  // Try backend first
  try {
    const response = await api.get('/my-applications');
    if (response.data && response.data.applications) {
      return response.data.applications;
    }
  } catch (err) {
    console.warn("Backend /my-applications failed or unavailable. Using local fallback.", err);
  }

  // Fallback to local applications list filtered by user_id
  const apps = getMockApplications();
  return apps.filter((app) => app.user_id === currentUser.id);
};

export const getJobApplicants = async (jobId: number) => {
  // Try backend first
  try {
    const response = await api.get(`/job/${jobId}/applications`);
    if (response.data && response.data.applications) {
      return response.data.applications;
    }
  } catch (err) {
    console.warn(`Backend job applicants for job ${jobId} unavailable. Using local fallback.`, err);
  }

  // Fallback to local applications list filtered by job_id
  const apps = getMockApplications();
  return apps.filter((app) => app.job_id === jobId);
};

export const getAllApplicationsForHR = async () => {
  // Gather applications for all jobs managed by HR
  // Since we don't have job author validation on backend, we return all mock applications
  return getMockApplications();
};

export const updateApplicationStatus = async (appId: number, status: 'Applied' | 'Reviewing' | 'Accepted' | 'Rejected') => {
  // Try backend first
  try {
    await api.put(`/application/${appId}/status`, {}, { params: { status } });
    console.log("Successfully updated application status on backend");
  } catch (err) {
    console.warn(`Backend status update for ${appId} unavailable. Using local fallback.`, err);
  }

  // Local storage sync
  const apps = getMockApplications();
  const updatedApps = apps.map((app) => {
    if (app.id === appId) {
      return { ...app, status };
    }
    return app;
  });
  saveMockApplications(updatedApps);
  return { success: true, message: `Status updated to ${status}` };
};

export default api;
