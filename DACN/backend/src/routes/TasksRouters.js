import express from "express"; 

import { createTask, deleteTask, getAllTasks, updateTask } from "../controllers/tasksControllers.js";

// --- Sửa dòng 4 ---
// Cũ: const router = experess.Router();
// Mới:
const router = express.Router();

router.get("/", getAllTasks);
router.post("/", createTask);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

export default router;