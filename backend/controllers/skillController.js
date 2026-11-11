
const Skill = require("../models/Skill");

// @desc    Add a new skill
// @route   POST /api/skills
const addSkill = async (req, res) => {
  try {
    const { skillName, category, proficiency } = req.body;

    if (!skillName || !category || !proficiency) {
      return res.status(400).json({
        message: "Please provide all skill details.",
      });
    }

    const existingSkill = await Skill.findOne({
      student: req.user._id,
      skillName: { $regex: `^${skillName.trim()}$`, $options: "i" },
    });

    if (existingSkill) {
      return res.status(400).json({
        message: "You have already added this skill.",
      });
    }

    const skill = await Skill.create({
      student: req.user._id,
      skillName: skillName.trim(),
      category: category.trim(),
      proficiency,
    });

    res.status(201).json({
      message: "Skill added successfully!",
      skill,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add skill.",
      error: error.message,
    });
  }
};

// @desc    Get all skills of logged-in student
// @route   GET /api/skills
const getMySkills = async (req, res) => {
  try {
    const skills = await Skill.find({
      student: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: skills.length,
      skills,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch skills.",
      error: error.message,
    });
  }
};

// @desc    Update a skill
// @route   PUT /api/skills/:id
const updateSkill = async (req, res) => {
  try {
    const { skillName, category, proficiency } = req.body;

    const skill = await Skill.findOne({
      _id: req.params.id,
      student: req.user._id,
    });

    if (!skill) {
      return res.status(404).json({
        message: "Skill not found.",
      });
    }

    if (skillName !== undefined) {
      if (!skillName.trim()) {
        return res.status(400).json({
          message: "Skill name cannot be empty.",
        });
      }
      skill.skillName = skillName.trim();
    }

    if (category !== undefined) {
      if (!category.trim()) {
        return res.status(400).json({
          message: "Category cannot be empty.",
        });
      }
      skill.category = category.trim();
    }

    if (proficiency !== undefined) {
      if (!["Beginner", "Intermediate", "Advanced"].includes(proficiency)) {
        return res.status(400).json({
          message: "Invalid proficiency level.",
        });
      }
      skill.proficiency = proficiency;
    }

    await skill.save();

    res.status(200).json({
      message: "Skill updated successfully!",
      skill,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update skill.",
      error: error.message,
    });
  }
};

// @desc    Delete a skill
// @route   DELETE /api/skills/:id
const deleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findOneAndDelete({
      _id: req.params.id,
      student: req.user._id,
    });

    if (!skill) {
      return res.status(404).json({
        message: "Skill not found.",
      });
    }

    res.status(200).json({
      message: "Skill deleted successfully!",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete skill.",
      error: error.message,
    });
  }
};

module.exports = {
  addSkill,
  getMySkills,
  updateSkill,
  deleteSkill,
};
