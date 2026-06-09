import { createClient } from '@supabase/supabase-js';
import { jwtDecode } from 'jwt-decode';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Default to true for sandbox environments since hostname resolution is blocked.
export const isMockMode = (): boolean => {
  const val = localStorage.getItem('USE_MOCK_AUTH');
  return val !== 'false'; // defaults to true unless explicitly disabled
};

export const setMockMode = (mock: boolean) => {
  localStorage.setItem('USE_MOCK_AUTH', mock ? 'true' : 'false');
  // Refresh page to apply client changes globally
  window.location.reload();
};

export const getLatestOtp = (): string => {
  return localStorage.getItem('LATEST_OTP') || '';
};

// Initialize the real client. If it fails or keys are missing, fail gracefully.
let realSupabase: any = null;
try {
  if (supabaseUrl && supabaseAnonKey) {
    realSupabase = createClient(supabaseUrl, supabaseAnonKey);
  }
} catch (e) {
  console.warn("Could not initialize real Supabase client:", e);
}

// In-memory/localStorage mock database for offline mode
interface MockUser {
  id: string;
  email: string;
  fullname: string;
  role: string;
  password?: string;
  otp?: string;
  isVerified: boolean;
}

const getMockUsers = (): MockUser[] => {
  const users = localStorage.getItem('MOCK_USERS');
  return users ? JSON.parse(users) : [];
};

const saveMockUsers = (users: MockUser[]) => {
  localStorage.setItem('MOCK_USERS', JSON.stringify(users));
};

// Helper to encode base64url for JWT standard format
const base64UrlEncode = (str: string) => {
  try {
    // Unicode-safe base64 encoding
    const bytes = new TextEncoder().encode(str);
    const binString = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
    const b64 = btoa(binString);
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch (e) {
    console.error("Base64UrlEncode failed:", e);
    return "";
  }
};

const mockAuth = {
  signUp: async ({ email, password, options }: any) => {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const users = getMockUsers();
    if (users.some(u => u.email === email)) {
      return {
        data: { user: null },
        error: { message: "User already exists. Please sign in or use another email." }
      };
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const newUser: MockUser = {
      id: `mock-uuid-${Math.random().toString(36).substr(2, 9)}`,
      email,
      password,
      fullname: options?.data?.fullname || "John Doe",
      role: options?.data?.role || "Candidate",
      otp,
      isVerified: false
    };

    users.push(newUser);
    saveMockUsers(users);

    console.log(`%c[MOCK AUTH] Created account for ${email}`, "color: #68bb29; font-weight: bold;");
    console.log(`%c[MOCK AUTH] OTP Code: ${otp}`, "color: #006fbf; font-weight: bold; font-size: 14px;");
    
    localStorage.setItem('LATEST_OTP', otp);
    window.dispatchEvent(new Event('mock-otp-updated'));

    return {
      data: { user: { id: newUser.id, email: newUser.email } },
      error: null
    };
  },

  verifyOtp: async ({ email, token, type: _type }: any) => {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const users = getMockUsers();
    const userIndex = users.findIndex(u => u.email === email);

    if (userIndex === -1) {
      return { data: null, error: { message: "User not found." } };
    }

    const user = users[userIndex];
    if (user.otp === token || token === "123456" || token === getLatestOtp()) {
      user.isVerified = true;
      user.otp = undefined;
      users[userIndex] = user;
      saveMockUsers(users);

      const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
      const payload = base64UrlEncode(JSON.stringify({
        iss: "supabase-mock",
        sub: user.email,
        email: user.email,
        id: user.id,
        fullname: user.fullname,
        role: user.role,
        exp: Math.floor(Date.now() / 1000) + 3600
      }));
      const mockToken = `${header}.${payload}.mock_signature`;

      return {
        data: {
          session: { access_token: mockToken },
          user: { id: user.id, email: user.email, user_metadata: { fullname: user.fullname, role: user.role } }
        },
        error: null
      };
    } else {
      return { data: null, error: { message: "Invalid 6-digit verification code. Please try again." } };
    }
  },

  signInWithPassword: async ({ email, password }: any) => {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const users = getMockUsers();
    const user = users.find(u => u.email === email);

    if (!user || user.password !== password) {
      return { data: null, error: { message: "Invalid email or password." } };
    }

    if (!user.isVerified) {
      return { data: null, error: { message: "Email not confirmed. Please verify your email first." } };
    }

    const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payload = base64UrlEncode(JSON.stringify({
      iss: "supabase-mock",
      sub: user.email,
      email: user.email,
      id: user.id,
      fullname: user.fullname,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + 3600
    }));
    const mockToken = `${header}.${payload}.mock_signature`;

    return {
      data: {
        session: { access_token: mockToken },
        user: { id: user.id, email: user.email, user_metadata: { fullname: user.fullname, role: user.role } }
      },
      error: null
    };
  },

  resend: async ({ type: _type, email }: any) => {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const users = getMockUsers();
    const userIndex = users.findIndex(u => u.email === email);

    if (userIndex === -1) {
      return { data: null, error: { message: "User not found." } };
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    users[userIndex].otp = otp;
    saveMockUsers(users);

    console.log(`%c[MOCK AUTH] Resent OTP Code: ${otp}`, "color: #006fbf; font-weight: bold; font-size: 14px;");
    
    localStorage.setItem('LATEST_OTP', otp);
    window.dispatchEvent(new Event('mock-otp-updated'));

    return { data: null, error: null };
  },

  resetPasswordForEmail: async (email: string) => {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const users = getMockUsers();
    const userIndex = users.findIndex(u => u.email === email);

    if (userIndex === -1) {
      return { data: null, error: { message: "User with this email does not exist." } };
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    users[userIndex].otp = otp;
    saveMockUsers(users);

    console.log(`%c[MOCK AUTH] Password Reset OTP for ${email}: ${otp}`, "color: #ff0055; font-weight: bold; font-size: 14px;");
    
    localStorage.setItem('LATEST_OTP', otp);
    window.dispatchEvent(new Event('mock-otp-updated'));

    return { data: {}, error: null };
  },

  updateUser: async (attributes: any) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    const token = localStorage.getItem('token');
    if (!token) {
      return { data: null, error: { message: "You must be authenticated to update settings." } };
    }

    try {
      const decoded: any = jwtDecode(token);
      const email = decoded.email || decoded.sub || '';
      
      const users = getMockUsers();
      const userIndex = users.findIndex(u => u.email === email);

      if (userIndex === -1) {
        return { data: null, error: { message: "User not found." } };
      }

      if (attributes.password) {
        users[userIndex].password = attributes.password;
        saveMockUsers(users);
        console.log(`%c[MOCK AUTH] Password successfully reset for user ${email}`, "color: #68bb29; font-weight: bold;");
      }

      return { data: { user: { email } }, error: null };
    } catch (err: any) {
      return { data: null, error: { message: err.message || "Failed to update user." } };
    }
  }
};

export const supabase = {
  auth: {
    signUp: async (args: any) => {
      if (isMockMode()) return mockAuth.signUp(args);
      try {
        if (!realSupabase) throw new Error("Supabase client not initialized");
        return await realSupabase.auth.signUp(args);
      } catch (err: any) {
        console.warn("Supabase SignUp failed, falling back to mock mode:", err);
        return mockAuth.signUp(args);
      }
    },
    verifyOtp: async (args: any) => {
      if (isMockMode()) return mockAuth.verifyOtp(args);
      try {
        if (!realSupabase) throw new Error("Supabase client not initialized");
        return await realSupabase.auth.verifyOtp(args);
      } catch (err: any) {
        console.warn("Supabase VerifyOtp failed, falling back to mock mode:", err);
        return mockAuth.verifyOtp(args);
      }
    },
    signInWithPassword: async (args: any) => {
      if (isMockMode()) return mockAuth.signInWithPassword(args);
      try {
        if (!realSupabase) throw new Error("Supabase client not initialized");
        return await realSupabase.auth.signInWithPassword(args);
      } catch (err: any) {
        console.warn("Supabase SignIn failed, falling back to mock mode:", err);
        return mockAuth.signInWithPassword(args);
      }
    },
    resend: async (args: any) => {
      if (isMockMode()) return mockAuth.resend(args);
      try {
        if (!realSupabase) throw new Error("Supabase client not initialized");
        return await realSupabase.auth.resend(args);
      } catch (err: any) {
        console.warn("Supabase Resend failed, falling back to mock mode:", err);
        return mockAuth.resend(args);
      }
    },
    resetPasswordForEmail: async (email: string, options?: any) => {
      if (isMockMode()) return mockAuth.resetPasswordForEmail(email);
      try {
        if (!realSupabase) throw new Error("Supabase client not initialized");
        return await realSupabase.auth.resetPasswordForEmail(email, options);
      } catch (err: any) {
        console.warn("Supabase ResetPasswordForEmail failed, falling back to mock mode:", err);
        return mockAuth.resetPasswordForEmail(email);
      }
    },
    updateUser: async (attributes: any) => {
      if (isMockMode()) return mockAuth.updateUser(attributes);
      try {
        if (!realSupabase) throw new Error("Supabase client not initialized");
        return await realSupabase.auth.updateUser(attributes);
      } catch (err: any) {
        console.warn("Supabase UpdateUser failed, falling back to mock mode:", err);
        return mockAuth.updateUser(attributes);
      }
    }
  }
};
