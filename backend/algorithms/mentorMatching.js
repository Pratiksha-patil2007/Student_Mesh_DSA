
const normalizeSkillName = (value) => {
  return value
    .trim()
    .toLowerCase()
    .replace(
      /^(learn|learning|study|master|understand|practice)\s+/,
      ""
    );
};

const calculateMatchScore = (mentorSkills, studentGoals) => {
  const mentorSkillMap = new Map();

  // Step 1: Store mentor skills in a Hash Map
  mentorSkills.forEach((skill) => {
    const skillName = normalizeSkillName(skill.skillName);

    mentorSkillMap.set(skillName, skill.proficiency);
  });

  // Step 2: Find matching skills
  const matchedSkills = [];

  studentGoals.forEach((goal) => {
    const skillName = normalizeSkillName(goal.title);

    if (mentorSkillMap.has(skillName)) {
      matchedSkills.push({
        skill: goal.title,
        proficiency: mentorSkillMap.get(skillName),
      });
    }
  });

  // Step 3: Calculate matching percentage
  const score =
    studentGoals.length > 0
      ? Math.round(
          (matchedSkills.length / studentGoals.length) * 100
        )
      : 0;

  return {
    score,
    matchedSkills,
  };
};

module.exports = { calculateMatchScore };
