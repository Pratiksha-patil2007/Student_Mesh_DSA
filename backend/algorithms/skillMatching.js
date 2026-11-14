
const normalizeSkillName = (value) => {
  return value
    .trim()
    .toLowerCase()
    .replace(
      /^(learn|learning|study|master|understand|practice)\s+/,
      ""
    )
    .replace(/\s+/g, " ");
};

// Convert a student's skills into a searchable Hash Map
const createSkillMap = (skills) => {
  const skillMap = new Map();

  skills.forEach((skill) => {
    const skillName = normalizeSkillName(skill.skillName);

    if (!skillMap.has(skillName)) {
      skillMap.set(skillName, {
        skillName: skill.skillName,
        category: skill.category,
        proficiency: skill.proficiency,
      });
    }
  });

  return skillMap;
};

// Find which learning goals are supported by another student's skills
const findCompatibleSkills = (learningGoals, availableSkills) => {
  const matchedSkills = [];
  const matchedSet = new Set();

  learningGoals.forEach((goal) => {
    const goalName = normalizeSkillName(goal.title);

    if (
      availableSkills.has(goalName) &&
      !matchedSet.has(goalName)
    ) {
      matchedSet.add(goalName);

      const matchedSkill = availableSkills.get(goalName);

      matchedSkills.push({
        skill: goal.title,
        proficiency: matchedSkill.proficiency,
      });
    }
  });

  return matchedSkills;
};

// Calculate two-way peer-learning compatibility
const calculateSkillMatch = (
  currentStudent,
  otherStudent
) => {
  const currentSkillMap = createSkillMap(
    currentStudent.skills
  );

  const otherSkillMap = createSkillMap(
    otherStudent.skills
  );

  // Skills the other student can teach the current student
  const skillsToLearn = findCompatibleSkills(
    currentStudent.learningGoals,
    otherSkillMap
  );

  // Skills the current student can teach the other student
  const skillsToTeach = findCompatibleSkills(
    otherStudent.learningGoals,
    currentSkillMap
  );

  const learningScore =
    currentStudent.learningGoals.length > 0
      ? (skillsToLearn.length /
          currentStudent.learningGoals.length) * 100
      : 0;

  const teachingScore =
    otherStudent.learningGoals.length > 0
      ? (skillsToTeach.length /
          otherStudent.learningGoals.length) * 100
      : 0;

  const matchScore = Math.round(
    (learningScore + teachingScore) / 2
  );

  return {
    matchScore,
    learningScore: Math.round(learningScore),
    teachingScore: Math.round(teachingScore),
    skillsToLearn,
    skillsToTeach,
  };
};

module.exports = {
  createSkillMap,
  findCompatibleSkills,
  calculateSkillMatch,
};
