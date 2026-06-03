import { Router } from "express";

const router = Router();

router.post("/greeting", (req, res) => {
  const { name } = req.body as { name?: string };
  if (!name) return res.status(400).json({ message: "Name required" });
  return res.json({ greeting: `Hello, ${name}!` });
});

export default router;
