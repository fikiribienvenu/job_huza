export interface WeightedScoreInput {
  skillsScore: number;
  experienceScore: number;
  educationScore: number;
}

const WEIGHTS = { skills: 0.5, experience: 0.35, education: 0.15 };

export function calculateOverallScore(input: WeightedScoreInput): number {
  const score =
    input.skillsScore * WEIGHTS.skills +
    input.experienceScore * WEIGHTS.experience +
    input.educationScore * WEIGHTS.education;
  return Math.round(score);
}

export function getRecommendation(
  score: number
): 'strong_yes' | 'yes' | 'maybe' | 'no' {
  if (score >= 80) return 'strong_yes';
  if (score >= 65) return 'yes';
  if (score >= 45) return 'maybe';
  return 'no';
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'green';
  if (score >= 65) return 'blue';
  if (score >= 45) return 'yellow';
  return 'red';
}
