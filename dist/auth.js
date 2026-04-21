import { clearSession, getPasswordHash, getUsers, saveSession, saveUsers } from "./storage.js";
import { setCurrentUser } from "./state.js";
export function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
export function signup(name, email, password) {
    if (!name.trim())
        return { success: false, message: "Name is required." };
    if (!validateEmail(email))
        return { success: false, message: "Please enter a valid email." };
    if (password.length < 8)
        return { success: false, message: "Password must be at least 8 characters." };
    const users = getUsers();
    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
        return { success: false, message: "An account with this email already exists." };
    }
    const user = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: normalizedEmail,
        passwordHash: getPasswordHash(password),
        createdAt: new Date().toISOString()
    };
    saveUsers([...users, user]);
    return { success: true, message: "Account created successfully. Please login." };
}
export function login(email, password) {
    if (!email.trim() || !password.trim()) {
        return { success: false, message: "Email and password are required." };
    }
    if (!validateEmail(email)) {
        return { success: false, message: "Please enter a valid email." };
    }
    const users = getUsers();
    const normalizedEmail = email.trim().toLowerCase();
    const user = users.find((candidate) => candidate.email.toLowerCase() === normalizedEmail);
    if (!user || user.passwordHash !== getPasswordHash(password)) {
        return { success: false, message: "Invalid credentials." };
    }
    saveSession(user.id);
    setCurrentUser(user);
    return { success: true, message: "Login successful." };
}
export function logout() {
    clearSession();
    setCurrentUser(null);
}
