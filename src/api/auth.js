
const DUMMY_USERS = [
  { email: "jane.doe@gmail.com",   password: "user123",  firstName: "Jane",  lastName: "Doe",   phone: "+1 234 567 8900" },
  { email: "mark.smith@gmail.com", password: "pass456",  firstName: "Mark",  lastName: "Smith", phone: "+1 987 654 3210" },
  { email: "sara.jones@gmail.com", password: "hello789", firstName: "Sara",  lastName: "Jones", phone: "+44 7911 123456" },
];

const DUMMY_ADMINS = [
  { adminId: "ADMIN001", adminName: "Alice Reeves", email: "alice@nexauth.com", password: "admin123" },
  { adminId: "ADMIN002", adminName: "Bob Carter",   email: "bob@nexauth.com",   password: "admin456" },
];

// In-memory store for newly registered users (resets on page refresh)
const registeredUsers = [];

// ─────────────────────────────────────────────
//  HELPER
// ─────────────────────────────────────────────
const delay = (ms = 800) => new Promise((res) => setTimeout(res, ms)); // simulate network latency

// ─────────────────────────────────────────────
//  API
// ─────────────────────────────────────────────
const api = {

  /**
   * Register a new user.
   * Fails if the email is already taken.
   */
  userRegister: async (formData) => {
    await delay();

    const exists =
      DUMMY_USERS.find((u) => u.email === formData.email) ||
      registeredUsers.find((u) => u.email === formData.email);

    if (exists) {
      throw new Error("An account with this email already exists. Try logging in.");
    }

    registeredUsers.push({
      email:     formData.email,
      password:  formData.password,
      firstName: formData.firstName || "New",
      lastName:  formData.lastName  || "User",
      phone:     formData.phone     || "",
    });

    return {
      message: `🎉 Welcome, ${formData.firstName || "there"}! Your account has been created. You can now log in.`,
    };
  },

  /**
   * Log in an existing user.
   * Checks both seed data and newly registered users.
   */
  userLogin: async (formData) => {
    await delay();

    const allUsers = [...DUMMY_USERS, ...registeredUsers];
    const user = allUsers.find((u) => u.email === formData.email);

    if (!user) {
      throw new Error("No account found with that email. Please register first.");
    }
    if (user.password !== formData.password) {
      throw new Error("Incorrect password. Please try again.");
    }

    return {
      token: `user-token-${Date.now()}`,
      dashboard: {
        greeting:  `👋 Welcome back, ${user.firstName}!`,
        name:      `${user.firstName} ${user.lastName}`,
        email:     user.email,
        phone:     user.phone || "Not provided",
        role:      "Customer",
        lastLogin: new Date().toLocaleString(),
        message:   `You're now signed into the NexAuth customer portal. Have a great session, ${user.firstName}!`,
      },
    };
  },

  /**
   * Log in as admin.
   * Verifies adminId, email AND password all match.
   */
  adminLogin: async (formData) => {
    await delay();

    const admin = DUMMY_ADMINS.find((a) => a.adminId === formData.adminId);

    if (!admin) {
      throw new Error("Admin ID not recognised. Check your credentials.");
    }
    if (admin.email !== formData.email) {
      throw new Error("Email does not match the Admin ID provided.");
    }
    if (admin.password !== formData.password) {
      throw new Error("Incorrect password. Access denied.");
    }

    return {
      token: `admin-token-${Date.now()}`,
      dashboard: {
        greeting:    `🛡️ Access granted, ${admin.adminName}!`,
        name:        admin.adminName,
        email:       admin.email,
        adminId:     admin.adminId,
        role:        "Administrator",
        lastLogin:   new Date().toLocaleString(),
        message:     `You have full admin privileges. Welcome to the NexAuth restricted dashboard.`,
        stats: {
          totalUsers:   DUMMY_USERS.length + registeredUsers.length,
          newToday:     registeredUsers.length,
          activeAdmins: DUMMY_ADMINS.length,
        },
      },
    };
  },
};

export default api;
