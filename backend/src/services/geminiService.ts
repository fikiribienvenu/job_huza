import { getGeminiModel } from '../config/gemini';
import { IJob } from '../models/Job';
import { ICandidate } from '../models/Candidate';
import ScreeningResult from '../models/ScreeningResult';
import { calculateOverallScore, getRecommendation } from '../utils/scoreCalculator';
import logger from '../utils/logger';

export async function screenCandidatesWithGemini(
  job: IJob,
  candidates: ICandidate[],
  resultId: string
): Promise<void> {
  const startTime = Date.now();

  try {
    const model = getGeminiModel();

    const jobContext = `
Job Title: ${job.title}
Company: ${job.company}
Location: ${job.location}
Type: ${job.type}
Category: ${job.category}
Required Skills: ${job.skills.join(', ')}
Experience Required: ${job.experienceYears} years
Education Level: ${job.educationLevel}
Requirements:
${job.requirements.map((r) => `- ${r}`).join('\n')}
Description: ${job.description}
    `.trim();

    const candidateList = candidates.map((c, i) => `
Candidate ${i + 1}:
- ID: ${c._id}
- Name: ${c.name}
- Email: ${c.email}
- Skills: ${c.skills.join(', ') || 'Not specified'}
- Experience: ${c.experienceYears || 0} years
- Education: ${c.education || 'Not specified'}
- Current Role: ${c.currentRole || 'Not specified'}
- Location: ${c.location || 'Not specified'}
- Resume Summary: ${(c.resumeText || '').substring(0, 500)}
    `.trim()).join('\n\n---\n\n');

    const prompt = `
You are an expert AI recruitment screener. Analyze these candidates against the job requirements and return a JSON array.

JOB REQUIREMENTS:
${jobContext}

CANDIDATES:
${candidateList}

Return ONLY a valid JSON array (no markdown, no explanation) with this exact structure for each candidate:
[
  {
    "candidateIndex": 0,
    "skillsScore": 85,
    "experienceScore": 70,
    "educationScore": 90,
    "explanation": "2-3 sentence summary of fit",
    "strengths": ["strength 1", "strength 2", "strength 3"],
    "gaps": ["gap 1", "gap 2"]
  }
]

Scoring rules:
- skillsScore (0-100): How well their skills match the required skills
- experienceScore (0-100): Years and relevance of experience  
- educationScore (0-100): Education level match
- Be objective, specific, and helpful
- strengths: 2-4 specific matching points
- gaps: 1-3 specific missing requirements (empty array if none)
    `.trim();

    const response = await model.generateContent(prompt);
    const text = response.response.text();

    // Parse JSON from response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error('Gemini did not return valid JSON array');

    const scores: any[] = JSON.parse(jsonMatch[0]);

    const candidateScores = scores.map((s: any) => {
      const candidate = candidates[s.candidateIndex];
      if (!candidate) return null;

      const overallScore = calculateOverallScore({
        skillsScore: s.skillsScore,
        experienceScore: s.experienceScore,
        educationScore: s.educationScore,
      });

      return {
        candidateId: candidate._id,
        name: candidate.name,
        email: candidate.email,
        skillsScore: s.skillsScore,
        experienceScore: s.experienceScore,
        educationScore: s.educationScore,
        overallScore,
        explanation: s.explanation,
        strengths: s.strengths || [],
        gaps: s.gaps || [],
        recommendation: getRecommendation(overallScore),
        rank: 0,
      };
    }).filter(Boolean);

    // Sort by overall score and assign ranks
    candidateScores.sort((a: any, b: any) => b.overallScore - a.overallScore);
    candidateScores.forEach((s: any, i: number) => { s.rank = i + 1; });

    await ScreeningResult.findByIdAndUpdate(resultId, {
      scores: candidateScores,
      status: 'completed',
      processingTime: Date.now() - startTime,
    });

    logger.info(`Screening completed for result ${resultId} in ${Date.now() - startTime}ms`);
  } catch (err: any) {
    logger.error('Gemini screening failed:', err);
    await ScreeningResult.findByIdAndUpdate(resultId, {
      status: 'failed',
      error: err.message,
    });
  }
}
