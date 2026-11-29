
const mongoose = require("mongoose");
const dns = require("dns");

dns.setServers(["10.167.46.38"]);

require("dotenv").config();

const LearningTopic = require("./models/LearningTopic");
const learningTopicData = require("./data/learningTopicData");

const seedLearningTopics = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully.");

    // Remove existing topics from this category
    await LearningTopic.deleteMany({
      category: "Web Development",
    });

    // Create a map to store topic names and their MongoDB IDs
    const topicMap = new Map();

    // Step 1: Create topics without prerequisites
    for (const item of learningTopicData) {
      const topic = await LearningTopic.create({
        title: item.title,
        category: item.category,
        description: item.description,
        estimatedHours: item.estimatedHours,
        prerequisites: [],
      });

      topicMap.set(item.title, topic._id);
    }

    // Step 2: Connect prerequisite references
    for (const item of learningTopicData) {
      const prerequisiteIds = item.prerequisites.map(
        (name) => {
          const prerequisiteId = topicMap.get(name);

          if (!prerequisiteId) {
            throw new Error(
              `Prerequisite not found: ${name}`
            );
          }

          return prerequisiteId;
        }
      );

      await LearningTopic.findOneAndUpdate(
        {
          title: item.title,
          category: item.category,
        },
        {
          $set: {
            prerequisites: prerequisiteIds,
          },
        }
      );
    }

    console.log(
      `Successfully seeded ${learningTopicData.length} learning topics.`
    );

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);

    await mongoose.disconnect();
    process.exit(1);
  }
};

seedLearningTopics();
