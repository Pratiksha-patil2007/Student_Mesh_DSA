
/*
  StudentMesh - Learning Path Algorithm

  DSA Concepts:
  1. Directed Graph
  2. Adjacency List
  3. Hash Map (Map)
  4. Set
  5. Queue (FIFO)
  6. Topological Sorting (Kahn's Algorithm)
*/

function generateLearningPath(topics) {
  if (!Array.isArray(topics)) {
    throw new Error("Topics must be an array.");
  }

  const topicMap = new Map();
  const adjacencyList = new Map();
  const indegree = new Map();
  const level = new Map();

  // Step 1: Initialize graph
  topics.forEach((topic) => {
    const topicId = String(topic.id || "");

    if (!topicId || !topic.title) {
      throw new Error("Every topic must have an id and title.");
    }

    if (topicMap.has(topicId)) {
      throw new Error(`Duplicate topic ID: ${topicId}`);
    }

    topicMap.set(topicId, {
      ...topic,
      id: topicId,
    });

    adjacencyList.set(topicId, []);
    indegree.set(topicId, 0);
    level.set(topicId, 0);
  });

  // Step 2: Build directed graph
  topics.forEach((topic) => {
    const topicId = String(topic.id);

    const prerequisites = new Set(
      (topic.prerequisites || []).map((id) => String(id))
    );

    prerequisites.forEach((prerequisiteId) => {
      if (!topicMap.has(prerequisiteId)) {
        throw new Error(
          `Unknown prerequisite: ${prerequisiteId}`
        );
      }

      if (prerequisiteId === topicId) {
        throw new Error(
          `A topic cannot depend on itself: ${topicId}`
        );
      }

      adjacencyList.get(prerequisiteId).push(topicId);

      indegree.set(
        topicId,
        indegree.get(topicId) + 1
      );
    });
  });

  // Step 3: Initialize FIFO queue
  const queue = [];

  topics.forEach((topic) => {
    const topicId = String(topic.id);

    if (indegree.get(topicId) === 0) {
      queue.push(topicId);
    }
  });

  // Step 4: Topological Sorting
  const learningPath = [];
  let front = 0;

  while (front < queue.length) {
    const currentTopicId = queue[front++];

    learningPath.push({
      ...topicMap.get(currentTopicId),
      level: level.get(currentTopicId),
    });

    // Visit dependent topics
    for (const nextTopicId of adjacencyList.get(currentTopicId)) {
      level.set(
        nextTopicId,
        Math.max(
          level.get(nextTopicId),
          level.get(currentTopicId) + 1
        )
      );

      indegree.set(
        nextTopicId,
        indegree.get(nextTopicId) - 1
      );

      if (indegree.get(nextTopicId) === 0) {
        queue.push(nextTopicId);
      }
    }
  }

  // Step 5: Detect cycles
  const hasCycle = learningPath.length !== topics.length;

  const completedIds = new Set(
    learningPath.map((topic) => topic.id)
  );

  const unresolvedTopics = topics
    .filter((topic) => !completedIds.has(String(topic.id)))
    .map((topic) => topic.title);

  return {
    success: !hasCycle,
    hasCycle,
    totalTopics: topics.length,
    completedTopics: learningPath.length,
    learningPath: learningPath.map((topic, index) => ({
      ...topic,
      order: index + 1,
    })),
    unresolvedTopics,
  };
}

module.exports = { generateLearningPath };
