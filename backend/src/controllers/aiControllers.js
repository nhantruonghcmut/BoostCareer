import logger from "../utils/logger.js";
import ApiError from "../utils/ApiError.js";
import {
  queryGetJobseekerDetail,
  queryGetJobDetailByUser,
  queryGetAIFeatureCache,
  queryUpsertAIFeatureCache,
} from "../models/aiModels.js";
import {
  analyzeProfileFit,
  getEmbedding as getProviderEmbedding,
} from "../services/aiProviderService.js";
import {
  getProfileLastUpdate,
  isCacheFresh,
  hasCachedAnalysis,
  getCachedAnalysis,
} from "./ai/cache.js";
import {
  formatCandidateTextOptimized,
  formatJobPostingTextForOptimalEmbedding,
} from "./ai/matchingText.js";

function cosineSimilarity(vecA, vecB) {
  if (!Array.isArray(vecA) || !Array.isArray(vecB) || vecA.length !== vecB.length) {
    throw new Error("Embedding vectors are invalid or have different dimensions");
  }

  const dot = vecA.reduce((sum, a, idx) => sum + a * vecB[idx], 0);
  const normA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const normB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  if (normA === 0 || normB === 0) return 0;
  return dot / (normA * normB);
}

const scorematchingCached = async (req, res, next) => {
  try {
    const { job_id } = req.query;
    const profile_id = req.user.id;
    if (!job_id || !profile_id) {
      return next(new ApiError("Missing job_id or profile_id", 400));
    }

    const profile_data = await queryGetJobseekerDetail(profile_id);
    const job_data = await queryGetJobDetailByUser(job_id);
    if (!profile_data || !job_data) {
      return next(new ApiError("Profile or job not found", 404));
    }

    const lastUpdateProfile = getProfileLastUpdate(profile_data);
    const cache = await queryGetAIFeatureCache(profile_id, job_id);
    if (isCacheFresh(cache, lastUpdateProfile) && cache.scorematching !== null) {
      return res.success(Number(cache.scorematching), "PhÃ¢n tÃ­ch thÃ nh cÃ´ng", 200);
    }

    const candidateText = formatCandidateTextOptimized(profile_data);
    const jobText = formatJobPostingTextForOptimalEmbedding(job_data);

    const [embedCandidate, embedJob] = await Promise.all([
      getProviderEmbedding(candidateText),
      getProviderEmbedding(jobText),
    ]);

    const rawScore = cosineSimilarity(embedCandidate, embedJob);
    const scorematchingValue = Math.max(0, Math.min(100, Math.round(rawScore * 100)));

    await queryUpsertAIFeatureCache({
      jobseeker_id: profile_id,
      job_id,
      last_update_profile: lastUpdateProfile,
      score: Number(rawScore.toFixed(6)),
      scorematching: scorematchingValue,
    });

    return res.success(scorematchingValue, "PhÃ¢n tÃ­ch thÃ nh cÃ´ng", 200);
  } catch (error) {
    logger.error(error.message);
    return next(new ApiError("Error analyzing match", 500));
  }
};

const analyzeProfileCached = async (req, res, next) => {
  try {
    const { job_id } = req.query;
    const profile_id = req.user.id;
    if (!job_id || !profile_id) {
      return next(new ApiError("Missing job_id or profile_id", 400));
    }

    const profile_data = await queryGetJobseekerDetail(profile_id);
    const job_data = await queryGetJobDetailByUser(job_id);
    if (!profile_data || !job_data) {
      return next(new ApiError("Profile or job not found", 404));
    }

    const lastUpdateProfile = getProfileLastUpdate(profile_data);
    const cache = await queryGetAIFeatureCache(profile_id, job_id);
    if (isCacheFresh(cache, lastUpdateProfile) && hasCachedAnalysis(cache)) {
      return res.success(getCachedAnalysis(cache), "PhÃ¢n tÃ­ch thÃ nh cÃ´ng", 200);
    }

    const candidateText = formatCandidateTextOptimized(profile_data);
    const jobText = formatJobPostingTextForOptimalEmbedding(job_data);
    const analysis = await analyzeProfileFit(jobText, candidateText);

    await queryUpsertAIFeatureCache({
      jobseeker_id: profile_id,
      job_id,
      last_update_profile: lastUpdateProfile,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      suggestions: analysis.suggestions,
    });

    return res.success(analysis, "PhÃ¢n tÃ­ch thÃ nh cÃ´ng", 200);
  } catch (error) {
    logger.error(error.message);
    return next(new ApiError("Error analyzing match", 500));
  }
};

export {
  scorematchingCached as scorematching,
  analyzeProfileCached as analyzeProfile
};
