import { Router } from "express";

const router = Router();

// Demo users (mirrors frontend quick roles)
const demoUsers = {
  Admin: { id: 1, name: "Admin User", role: "Admin", email: "admin@nyakiamo.io" },
  Finance: { id: 2, name: "Finance User", role: "Finance", email: "finance@nyakiamo.io" },
  Procurement: { id: 3, name: "Procurement User", role: "Procurement", email: "procurement@nyakiamo.io" },
  Viewer: { id: 4, name: "Viewer User", role: "Viewer", email: "viewer@nyakiamo.io" },
};

router.post("/login", (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) return res.status(400).json({ message: "Email and password required" });

  // Demo check: accept demo password "demo1234" for known emails
  if (password === "demo1234") {
    const user = Object.values(demoUsers).find((u) => u.email === email) || demoUsers.Admin;
    return res.json({ user, token: `demo-token-${user.id}` });
  }

  return res.status(401).json({ message: "Invalid credentials" });
});

export default router;
