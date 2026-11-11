
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  addSkill,
  getMySkills,
  updateSkill,
  deleteSkill,
} = require("../controllers/skillController");

// All routes require student authentication
router.use(protect);

router.post("/", addSkill);
router.get("/", getMySkills);
router.put("/:id", updateSkill);
router.delete("/:id", deleteSkill);

module.exports = router;
