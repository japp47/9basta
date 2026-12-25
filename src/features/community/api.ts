import { apiRequest } from '@/api/client';
import { ENDPOINTS, withParams } from '@/api/endpoints';
import { CommunityBuildListSchema, CommunityBuildSchema, type BuildSort, type CommunityBuild, type ShareBuildRequest } from './schemas';

export function fetchBuilds(sort: BuildSort, signal?: AbortSignal): Promise<CommunityBuild[]> {
  return apiRequest(`${ENDPOINTS.BUILDS}?sort=${sort}`, CommunityBuildListSchema, { signal });
}

export function shareBuild(body: ShareBuildRequest): Promise<CommunityBuild> {
  return apiRequest(ENDPOINTS.BUILDS, CommunityBuildSchema, { method: 'POST', body });
}

export function upvoteBuild(buildId: string): Promise<CommunityBuild> {
  return apiRequest(withParams(ENDPOINTS.BUILD_UPVOTES, { buildId }), CommunityBuildSchema, { method: 'POST' });
}
