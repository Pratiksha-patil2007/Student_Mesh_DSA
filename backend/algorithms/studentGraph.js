
const calculateMatchScore = (mentorSkills, studentGoals) => {
  const mentorSkillMap = new Map();

  // Step 1: Store mentor skills in a Hash Map
  mentorSkills.forEach((skill) => {
    mentorSkillMap.set(
      skill.skillName.trim().toLowerCase(),
      skill.proficiency
    );
  });

  // Step 2: Find matching skills
  const matchedSkills = [];

  studentGoals.forEach((goal) => {
    const skillName = goal.title.trim().toLowerCase();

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
