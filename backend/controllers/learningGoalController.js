
const LearningGoal = require("../models/LearningGoal");

// @desc    Add a new learning goal
// @route   POST /api/learning-goals
const addLearningGoal = async (req, res) => {
  try {
    const { title, description, category, targetDate } = req.body;

    if (!title || !category) {
      return res.status(400).json({
        message: "Goal title and category are required.",
      });
    }

    if (
      targetDate &&
      Number.isNaN(Date.parse(targetDate))
    ) {
      return res.status(400).json({
        message: "Please provide a valid target date.",
      });
    }

    const goal = await LearningGoal.create({
      student: req.user._id,
      title,
      description,
      category,
      targetDate: targetDate || null,
    });

    return res.status(201).json({
      message: "Learning goal added successfully!",
      goal,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Unable to add learning goal.",
    });
  }
};


// @desc    Get all learning goals of logged-in student
// @route   GET /api/learning-goals
const getMyLearningGoals = async (req, res) => {
  try {
    const goals = await LearningGoal.find({
      student: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      count: goals.length,
      goals,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Unable to fetch learning goals.",
    });
  }
};


// @desc    Update a learning goal
// @route   PUT /api/learning-goals/:id
const updateLearningGoal = async (req, res) => {
  try {
    const { title, description, category, targetDate, progress, status } =
      req.body;

    const goal = await LearningGoal.findOne({
      _id: req.params.id,
      student: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        message: "Learning goal not found.",
      });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          message: "Goal title cannot be empty.",
        });
      }
      goal.title = title.trim();
    }

    if (description !== undefined) {
      goal.description = description;
    }

    if (category !== undefined) {
      goal.category = category;
    }

    if (targetDate !== undefined) {
      if (
        targetDate &&
        Number.isNaN(Date.parse(targetDate))
      ) {
        return res.status(400).json({
          message: "Please provide a valid target date.",
        });
      }
      goal.targetDate = targetDate || null;
    }

    if (progress !== undefined) {
      if (
        !Number.isFinite(progress) ||
        progress < 0 ||
        progress > 100
      ) {
        return res.status(400).json({
          message: "Progress must be between 0 and 100.",
        });
      }
      goal.progress = progress;

      if (progress === 100) {
        goal.status = "Completed";
      } else if (progress > 0) {
        goal.status = "In Progress";
      } else {
        goal.status = "Not Started";
      }
    }

    if (status !== undefined) {
      if (!["Not Started", "In Progress", "Completed"].includes(status)) {
        return res.status(400).json({
          message: "Invalid learning goal status.",
        });
      }

      goal.status = status;

      if (status === "Completed") {
        goal.progress = 100;
      } else if (status === "Not Started") {
        goal.progress = 0;
      }
    }

    await goal.save();

    return res.status(200).json({
      message: "Learning goal updated successfully!",
      goal,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Unable to update learning goal.",
    });
  }
};


// @desc    Delete a learning goal
// @route   DELETE /api/learning-goals/:id
const deleteLearningGoal = async (req, res) => {
  try {
    const goal = await LearningGoal.findOneAndDelete({
      _id: req.params.id,
      student: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        message: "Learning goal not found.",
      });
    }

    return res.status(200).json({
      message: "Learning goal deleted successfully!",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Unable to delete learning goal.",
    });
  }
};


module.exports = {
  addLearningGoal,
  getMyLearningGoals,
  updateLearningGoal,
  deleteLearningGoal,
};
