// Authentication System
const users = JSON.parse(localStorage.getItem("users")) || [];
const ADMIN_EMAIL = "admin@aniwel.com";
const ADMIN_PASSWORD = btoa("admin123");

function saveToCSV() {
  const csvContent = users.map(user => {
    // Exclude sensitive data from CSV
    const { password, ...safeData } = user;
    return `${safeData.id},${safeData.email},${new Date(parseInt(safeData.id)).toISOString()}`;
  }).join('\n');

  const header = "ID,Email,Created At\n";
  const blob = new Blob([header + csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'users.csv';
  a.click();
  window.URL.revokeObjectURL(url);
}

function signup(email, password, isAdmin = false) {
  if (users.some(user => user.email === email)) {
      throw new Error("Email already exists");
  }

  const hashedPassword = btoa(password); // Simple base64 encoding (use bcrypt in production)

  const user = {
      id: Date.now().toString(),
      email,
      password: hashedPassword,
      isAdmin: isAdmin, // Set isAdmin property based on the parameter
      securityQuestion: "",
      securityAnswer: "",
      isPasswordReset: false
  };

  users.push(user);
  localStorage.setItem("users", JSON.stringify(users));

  // Automatically log in the new user
  sessionStorage.setItem("currentUser", JSON.stringify(user));
  return user;
}

//login function
function login(email, password, isAdmin = false) {
  const hashedPassword = btoa(password);
  
  // First check if it's an admin login attempt
  if (isAdmin) {
    // Check hardcoded admin credentials (backward compatibility)
    if (email === ADMIN_EMAIL && btoa(password) === ADMIN_PASSWORD) {
      const adminUser = { id: 'admin', email: ADMIN_EMAIL, isAdmin: true };
      sessionStorage.setItem("currentUser", JSON.stringify(adminUser));
      return adminUser;
    }
    
    // Check if any user with this email is marked as admin
    const adminUser = users.find(user => 
      user.email === email && 
      user.password === hashedPassword && 
      user.isAdmin
    );
    
    if (adminUser) {
      sessionStorage.setItem("currentUser", JSON.stringify(adminUser));
      return adminUser;
    }
    
    throw new Error("Invalid admin credentials");
  }

  // Regular user login
  const user = users.find(user => user.email === email && user.password === hashedPassword);
  
  if (!user) {
    throw new Error("Invalid credentials");
  }

  sessionStorage.setItem("currentUser", JSON.stringify(user));
  return user;
}

function logout() {
  sessionStorage.removeItem("currentUser");
}

function getCurrentUser() {
  // Get current user from sessionStorage using the auth.js function
  return JSON.parse(sessionStorage.getItem("currentUser"));
}

function setSecurityQuestion(email, question, answer) {
  const userIndex = users.findIndex(user => user.email === email);
  if (userIndex === -1) {
    throw new Error("User not found");
  }

  users[userIndex].securityQuestion = question;
  users[userIndex].securityAnswer = btoa(answer.toLowerCase());
  localStorage.setItem("users", JSON.stringify(users));
}

function verifySecurityAnswer(email, answer) {
  const user = users.find(user => user.email === email);
  if (!user) {
    throw new Error("User not found");
  }

  if (!user.securityQuestion || !user.securityAnswer) {
    throw new Error("Security question not set");
  }

  return btoa(answer.toLowerCase()) === user.securityAnswer;
}

function resetPassword(email, newPassword) {
  const userIndex = users.findIndex(user => user.email === email);
  if (userIndex === -1) {
    throw new Error("User not found");
  }

  users[userIndex].password = btoa(newPassword);
  users[userIndex].isPasswordReset = true;
  localStorage.setItem("users", JSON.stringify(users));
}

function getSecurityQuestion(email) {
  const user = users.find(user => user.email === email);
  if (!user) {
    throw new Error("User not found");
  }
  return user.securityQuestion || "";
}