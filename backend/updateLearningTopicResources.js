
const dns = require("dns");
dns.setServers(["10.167.46.38"]);

require("dotenv").config();

const mongoose = require("mongoose");
const LearningTopic = require("./models/LearningTopic");
const learningTopicData = require("./data/learningTopicData");

const updateLearningResources = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully.");

    // Prepare all topic titles
    const topicTitles = learningTopicData.map(
      (topic) => topic.title
    );

    // Check that all existing topics are present BEFORE updating
    const existingTopics = await LearningTopic.find({
      category: "Web Development",
      title: { $in: topicTitles },
    }).select("_id title category");

    if (existingTopics.length !== learningTopicData.length) {
      const existingTitles = new Set(
        existingTopics.map((topic) => topic.title)
      );

      const missingTopics = learningTopicData
        .filter((topic) => !existingTitles.has(topic.title))
        .map((topic) => topic.title);

      console.error("Update cancelled. Some topics are missing:");
      console.error(missingTopics);

      return;
    }

    // Update only the resources field.
    // Existing topic IDs and student progress remain unchanged.
    for (const topicData of learningTopicData) {
      await LearningTopic.updateOne(
        {
          title: topicData.title,
          category: topicData.category,
        },
        {
          $set: {
            resources: topicData.resources,
          },
        }
      );

      console.log(`Updated resources: ${topicData.title}`);
    }

    console.log("\nSuccessfully updated all learning resources.");
    console.log(`Total topics updated: ${learningTopicData.length}`);
  } catch (error) {
    console.error("Resource update failed:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected.");
  }
};

updateLearningResources();
