// ---------------------------------------------------------------------------
// API client — all authFetch() calls to the Express backend live here
// ---------------------------------------------------------------------------

import { authFetch } from '@/lib/auth';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

// ── Types matching backend responses ─────────────────────────────────────────

export interface ApiStats {
  totalLeads: number;
  emailsFound: number;
  emailsSent: number;
  emailsOpened: number;
  unsubscribed: number;
}

export type CampaignStatus = 'draft' | 'sending' | 'completed' | 'failed';

export interface ApiCampaign {
  _id: string;
  name: string;
  projectId: { _id: string; name: string; slug: string } | string;
  totalRecipients?: number;
  sentCount: number;
  failedCount?: number;
  lastSendError?: string | null;
  openedCount: number;
  unsubscribedCount?: number;
  status: CampaignStatus;
  createdAt: string;
  updatedAt?: string;
  sentAt?: string | null;
}

export interface DashboardStatsResponse {
  stats: ApiStats;
  recentCampaigns: ApiCampaign[];
}

export interface PerformanceDay {
  date: string;
  sent: number;
  opened: number;
}

export interface RecentCampaignItem {
  _id: string;
  name: string;
  projectName: string;
  projectId?: { _id: string; name: string; slug?: string } | string;
  status: string;
  sentCount: number;
  openedCount: number;
  unsubscribedCount: number;
  openRate: number;
  sentAt?: string;
  createdAt?: string;
}

// ── Fetch helpers ─────────────────────────────────────────────────────────────

export async function fetchDashboardStats(project: string): Promise<DashboardStatsResponse> {
  const qs = project && project !== 'all' ? `?project=${encodeURIComponent(project)}` : '';
  const url = `${API_BASE}/api/dashboard/stats${qs}`;
  const res = await authFetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to fetch dashboard stats: ${res.status}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error ?? 'Unknown API error');
  return json.data as DashboardStatsResponse;
}

export async function getDashboardPerformance(projectId?: string, days = 14): Promise<PerformanceDay[]> {
  const params = new URLSearchParams();
  if (days) params.set('days', String(days));
  if (projectId && projectId !== 'all') params.set('projectId', projectId);
  const qs = params.toString() ? `?${params.toString()}` : '';
  const url = `${API_BASE}/api/dashboard/performance${qs}`;
  const res = await authFetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to fetch performance: ${res.status}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.message ?? json.error ?? 'Failed to fetch performance');
  return json.data as PerformanceDay[];
}

export async function getRecentCampaigns(projectId?: string, limit = 5): Promise<RecentCampaignItem[]> {
  const params = new URLSearchParams();
  if (limit) params.set('limit', String(limit));
  if (projectId && projectId !== 'all') params.set('projectId', projectId);
  const qs = params.toString() ? `?${params.toString()}` : '';
  const url = `${API_BASE}/api/dashboard/recent-campaigns${qs}`;
  const res = await authFetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to fetch recent campaigns: ${res.status}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.message ?? json.error ?? 'Failed to fetch recent campaigns');
  return json.data as RecentCampaignItem[];
}

export async function fetchProjects() {
  const res = await authFetch(`${API_BASE}/api/projects`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to fetch projects: ${res.status}`);
  const json = await res.json();
  return json.data;
}

export async function fetchCampaigns(project?: string) {
  const qs = project && project !== 'all' ? `?project=${encodeURIComponent(project)}` : '';
  const res = await authFetch(`${API_BASE}/api/campaigns${qs}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to fetch campaigns: ${res.status}`);
  const json = await res.json();
  return json.data as ApiCampaign[];
}

// ── Project API functions ─────────────────────────────────────────────────────

export interface Project {
  _id: string;
  name: string;
  senderEmail: string;
  senderName?: string;
  niche?: string;
  websiteUrl?: string;
  smtpHost: string;
  smtpPort: number;
  smtpUser?: string;
  smtpPassword?: string;
  sendingMethod: 'smtp' | 'brevo_api' | 'resend_api';
  emailApiAccountId?: string;
  createdAt: string;
}

export async function getProjects(): Promise<Project[]> {
  try {
    const res = await authFetch(`${API_BASE}/api/projects`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to fetch projects: ${res.status}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to fetch projects');
    return json.data;
  } catch (error) {
    console.error('Error fetching projects:', error);
    throw error;
  }
}

export async function getProject(id: string): Promise<Project> {
  try {
    const res = await authFetch(`${API_BASE}/api/projects/${id}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to fetch project: ${res.status}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to fetch project');
    return json.data;
  } catch (error) {
    console.error('Error fetching project:', error);
    throw error;
  }
}

export async function createProject(data: Partial<Project>): Promise<Project> {
  try {
    const res = await authFetch(`${API_BASE}/api/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`Failed to create project: ${res.status}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to create project');
    return json.data;
  } catch (error) {
    console.error('Error creating project:', error);
    throw error;
  }
}

export async function updateProject(id: string, data: Partial<Project>): Promise<Project> {
  try {
    const res = await authFetch(`${API_BASE}/api/projects/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`Failed to update project: ${res.status}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to update project');
    return json.data;
  } catch (error) {
    console.error('Error updating project:', error);
    throw error;
  }
}

export async function deleteProject(id: string): Promise<void> {
  try {
    const res = await authFetch(`${API_BASE}/api/projects/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error(`Failed to delete project: ${res.status}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to delete project');
  } catch (error) {
    console.error('Error deleting project:', error);
    throw error;
  }
}

// ── Template API functions ─────────────────────────────────────────────────────

export interface Template {
  _id: string;
  name: string;
  subject: string;
  body: string;
  variables: string[];
  createdAt: string;
  updatedAt: string;
}

export async function getTemplates(): Promise<Template[]> {
  try {
    const res = await authFetch(`${API_BASE}/api/templates`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to fetch templates: ${res.status}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to fetch templates');
    return json.data;
  } catch (error) {
    console.error('Error fetching templates:', error);
    throw error;
  }
}

export async function getTemplate(id: string): Promise<Template> {
  try {
    const res = await authFetch(`${API_BASE}/api/templates/${id}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to fetch template: ${res.status}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to fetch template');
    return json.data;
  } catch (error) {
    console.error('Error fetching template:', error);
    throw error;
  }
}

export async function createTemplate(data: Partial<Template>): Promise<Template> {
  try {
    const res = await authFetch(`${API_BASE}/api/templates`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) {
      throw new Error(json.message || `Failed to create template: ${res.status}`);
    }
    return json.data;
  } catch (error) {
    console.error('Error creating template:', error);
    throw error;
  }
}

export async function updateTemplate(id: string, data: Partial<Template>): Promise<Template> {
  try {
    const res = await authFetch(`${API_BASE}/api/templates/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) {
      throw new Error(json.message || `Failed to update template: ${res.status}`);
    }
    return json.data;
  } catch (error) {
    console.error('Error updating template:', error);
    throw error;
  }
}

export async function deleteTemplate(id: string): Promise<void> {
  try {
    const res = await authFetch(`${API_BASE}/api/templates/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error(`Failed to delete template: ${res.status}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to delete template');
  } catch (error) {
    console.error('Error deleting template:', error);
    throw error;
  }
}

// ── Batch and Lead API functions ──────────────────────────────────────────────

export interface Lead {
  _id: string;
  batchId: string;
  company: string;
  city: string;
  website: string;
  email: string;
  status: 'Valid' | 'Invalid' | 'Unsubscribed';
  emailVerified?: boolean;
  emailVerifyNote?: string;
  createdAt: string;
}

export interface Batch {
  _id: string;
  name: string;
  source: 'CSV Import' | 'Lead Finder Agent';
  leadCount: number;
  sendableLeadCount?: number;
  projectId?: { _id: string; name: string } | string;
  createdAt: string;
}

export interface BatchesResponse {
  batches: Batch[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface LeadsResponse {
  leads: Lead[];
  batch: Batch;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface ImportCsvResponse {
  message: string;
  batch: Batch;
  leadsImported: number;
  validLeads: number;
  invalidLeads: number;
}

export async function getBatches(page: number = 1, limit: number = 15): Promise<BatchesResponse> {
  try {
    const res = await authFetch(`${API_BASE}/api/batches?page=${page}&limit=${limit}`, { 
      cache: 'no-store' 
    });
    if (!res.ok) throw new Error(`Failed to fetch batches: ${res.status}`);
    const json = await res.json();
    return json as BatchesResponse;
  } catch (error) {
    console.error('Error fetching batches:', error);
    throw error;
  }
}

export async function getBatchLeads(batchId: string, page: number = 1, limit: number = 15): Promise<LeadsResponse> {
  try {
    const res = await authFetch(`${API_BASE}/api/leads/batch/${batchId}?page=${page}&limit=${limit}`, { 
      cache: 'no-store' 
    });
    if (!res.ok) throw new Error(`Failed to fetch batch leads: ${res.status}`);
    const json = await res.json();
    return json as LeadsResponse;
  } catch (error) {
    console.error('Error fetching batch leads:', error);
    throw error;
  }
}

export async function updateLead(
  leadId: string,
  data: Partial<Pick<Lead, 'company' | 'city' | 'website' | 'email'>>
): Promise<{ message: string; lead: Lead }> {
  const res = await authFetch(`${API_BASE}/api/leads/${leadId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || `Failed to update lead: ${res.status}`);
  return json;
}

export async function deleteLead(leadId: string): Promise<{ message: string; deletedLead: Lead }> {
  const res = await authFetch(`${API_BASE}/api/leads/${leadId}`, { method: 'DELETE' });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || `Failed to delete lead: ${res.status}`);
  return json;
}

export async function verifyBatchEmails(batchId: string): Promise<{
  message: string;
  verified: number;
  failed: number;
  total: number;
  sendableLeadCount: number;
}> {
  const res = await authFetch(`${API_BASE}/api/batches/${batchId}/verify-emails`, { method: 'POST' });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || `Verify failed: ${res.status}`);
  return json;
}

export async function deleteBatch(batchId: string): Promise<{ message: string; deletedBatch: Batch; deletedLeadsCount: number }> {
  try {
    const res = await authFetch(`${API_BASE}/api/batches/${batchId}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error(`Failed to delete batch: ${res.status}`);
    const json = await res.json();
    return json;
  } catch (error) {
    console.error('Error deleting batch:', error);
    throw error;
  }
}

export async function importCsv(file: File): Promise<ImportCsvResponse> {
  try {
    const formData = new FormData();
    formData.append('csvFile', file);

    const res = await authFetch(`${API_BASE}/api/batches/import-csv`, {
      method: 'POST',
      body: formData, // Don't set Content-Type header for multipart/form-data
    });
    
    if (!res.ok) throw new Error(`Failed to import CSV: ${res.status}`);
    const json = await res.json();
    return json as ImportCsvResponse;
  } catch (error) {
    console.error('Error importing CSV:', error);
    throw error;
  }
}

// ── Email API Account functions ──────────────────────────────────────────────

export interface EmailApiAccount {
  _id: string;
  name: string;
  provider: 'brevo' | 'resend';
  apiKey: string;
  keyType?: 'api' | 'smtp' | 'unknown';
  createdAt: string;
}

export async function getEmailApiAccounts(): Promise<EmailApiAccount[]> {
  try {
    const res = await authFetch(`${API_BASE}/api/email-api-accounts`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to fetch email API accounts: ${res.status}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to fetch email API accounts');
    return json.data;
  } catch (error) {
    console.error('Error fetching email API accounts:', error);
    throw error;
  }
}

export async function getEmailApiAccount(id: string): Promise<EmailApiAccount> {
  try {
    const res = await authFetch(`${API_BASE}/api/email-api-accounts/${id}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to fetch email API account: ${res.status}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to fetch email API account');
    return json.data;
  } catch (error) {
    console.error('Error fetching email API account:', error);
    throw error;
  }
}

export async function createEmailApiAccount(data: Partial<EmailApiAccount>): Promise<EmailApiAccount> {
  try {
    const res = await authFetch(`${API_BASE}/api/email-api-accounts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) {
      throw new Error(json.message || `Failed to create email API account (${res.status})`);
    }
    return json.data;
  } catch (error) {
    console.error('Error creating email API account:', error);
    throw error;
  }
}

export async function updateEmailApiAccount(id: string, data: Partial<EmailApiAccount>): Promise<EmailApiAccount> {
  try {
    const res = await authFetch(`${API_BASE}/api/email-api-accounts/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.message || `Failed to update email API account (${res.status})`);
    if (!json.success) throw new Error(json.message || 'Failed to update email API account');
    return json.data;
  } catch (error) {
    console.error('Error updating email API account:', error);
    throw error;
  }
}

export async function deleteEmailApiAccount(id: string): Promise<void> {
  try {
    const res = await authFetch(`${API_BASE}/api/email-api-accounts/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error(`Failed to delete email API account: ${res.status}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to delete email API account');
  } catch (error) {
    console.error('Error deleting email API account:', error);
    throw error;
  }
}

export interface AutomationFinderConfig {
  country: string;
  city: string;
  allCities: boolean;
  niches: string[];
  leadsPerDay: number;
}

export interface ApiAutomation {
  _id: string;
  name: string;
  // null when the referenced Project/Template has been deleted
  projectId: { _id: string; name: string; senderEmail: string } | string | null;
  templateId: { _id: string; name: string; subject: string } | string | null;
  dailyLimit: number;
  scheduledTime: string; // "HH:mm"
  status: 'active' | 'paused';
  lastRunAt: string | null;
  lastRunSentCount: number;
  createdAt: string;
  leadSource?: 'existing' | 'finder';
  finder?: AutomationFinderConfig;
  lastRunFoundCount?: number;
  lastRunFinderStatus?: 'ok' | 'failed' | 'skipped';
  lastRunFinderMessage?: string;
  emailGapSeconds?: number;
  partCount?: number;
  partGapMinutes?: number;
  splitFindSend?: boolean;
  finderScheduleTimes?: string[];
  readyToSendCount?: number;
  lastFinderRunAt?: string | null;
  lastSendRunAt?: string | null;
}

export async function getAutomations(): Promise<ApiAutomation[]> {
  try {
    const res = await authFetch(`${API_BASE}/api/automations`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to fetch automations: ${res.status}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to fetch automations');
    return json.data as ApiAutomation[];
  } catch (error) {
    console.error('Error fetching automations:', error);
    throw error;
  }
}

export interface CreateAutomationPayload {
  name: string;
  projectId: string;
  templateId: string;
  dailyLimit: number;
  scheduledTime: string;
  status?: 'active' | 'paused';
  leadSource: 'existing' | 'finder';
  finder?: AutomationFinderConfig;
  emailGapSeconds?: number;
  partCount?: number;
  partGapMinutes?: number;
  splitFindSend?: boolean;
  finderScheduleTimes?: string[];
}

export async function runAutomationNow(
  id: string,
  phase: 'finder' | 'send' | 'all' = 'all'
): Promise<ApiAutomation> {
  const res = await authFetch(`${API_BASE}/api/automations/${id}/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phase }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success) {
    throw new Error(json.message || `Failed to run automation (${res.status})`);
  }
  return json.data as ApiAutomation;
}

export async function createAutomation(data: CreateAutomationPayload): Promise<ApiAutomation> {
  try {
    const res = await authFetch(`${API_BASE}/api/automations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Failed to create automation: ${res.status}`);
    }
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to create automation');
    return json.data as ApiAutomation;
  } catch (error) {
    console.error('Error creating automation:', error);
    throw error;
  }
}

export async function updateAutomation(
  id: string,
  data: Partial<CreateAutomationPayload> & { status?: 'active' | 'paused' }
): Promise<ApiAutomation> {
  try {
    const res = await authFetch(`${API_BASE}/api/automations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Failed to update automation: ${res.status}`);
    }
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to update automation');
    return json.data as ApiAutomation;
  } catch (error) {
    console.error('Error updating automation:', error);
    throw error;
  }
}

export async function deleteAutomation(id: string): Promise<void> {
  try {
    const res = await authFetch(`${API_BASE}/api/automations/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Failed to delete automation: ${res.status}`);
    }
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to delete automation');
  } catch (error) {
    console.error('Error deleting automation:', error);
    throw error;
  }
}

// ── Lead Finder API functions ─────────────────────────────────────────────────

export interface MultiNicheSearchPayload {
  projectId:  string;
  country:    string;
  city:       string;   // empty string = search entire country (All Cities mode)
  niches:     string[];
  totalLeads: number;
}

/** Per-round stats returned by the backend in job.rounds[] */
export interface MultiNicheRoundStats {
  round:      number;
  candidates: number;
  scraped:    number;
  validFound: number;
  saved:      number;   // cumulative saved after this round
  remaining:  number;
  elapsedSec: number;
}

export interface NicheBreakdown {
  niche:        string;
  validFound:   number;
  totalChecked: number;
  exhausted?:   boolean;
}

/** Per-niche resolved search terms returned in the summary */
export interface SearchTermInfo {
  niche:  string;    // original niche as the user typed it
  terms:  string[];  // local-language TomTom search words
  source: 'builtin' | 'cache' | 'ai' | 'fallback';
}

/** Shape returned by GET /status/:jobId while running and when done for multi_niche jobs */
export interface MultiNicheJobStatus {
  type:        'multi_niche';
  status:      'running' | 'done' | 'error';
  startedAt:   string;
  finishedAt:  string | null;
  params:      MultiNicheSearchPayload;
  progress:    MultiNicheJobProgress;
  savedSoFar:  number;
  rounds:      MultiNicheRoundStats[];
  batchId?:    string;    // present as soon as first lead is saved
  batchName?:  string;
  result?:     MultiNicheSearchResult;
  error?:      string;
}

export interface MultiNicheJobProgress {
  round:           number;
  phase:           string;   // 'collecting' | 'scraping' | 'round_done' | 'starting'
  currentNiche:    string;
  savedSoFar:      number;
  target:          number;
  roundCandidates: number;
  roundScraped:    number;
  roundValid:      number;
}

export interface MultiNicheSearchResult {
  batchId:            string | null;
  batchName:          string | null;
  totalFound:         number;
  validCount:         number;
  checkedCount:       number;
  tomtomCallCount:    number;
  stopReason:         string | null;
  rounds:             MultiNicheRoundStats[];
  totalElapsedSec:    number;
  fetchErrorCounts?:  Record<string, number>;
  perNicheBreakdown:  NicheBreakdown[];
  /** Resolved search terms per niche (translation info). Added in v2. */
  searchTerms?:       SearchTermInfo[];
}

/**
 * POST /api/lead-finder/multi-niche-search
 * Starts the search job and returns the jobId immediately (HTTP 202).
 */
export async function triggerMultiNicheSearch(
  payload: MultiNicheSearchPayload,
): Promise<{ jobId: string }> {
  const res = await authFetch(`${API_BASE}/api/lead-finder/multi-niche-search`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      err.details ? err.details.join(' ') : err.error || `Request failed: ${res.status}`,
    );
  }
  return res.json();
}

/**
 * GET /api/lead-finder/status/:jobId  (multi-niche variant)
 * Returns the current status of a running or finished multi-niche job.
 */
export async function pollMultiNicheJob(jobId: string): Promise<MultiNicheJobStatus> {
  const res = await authFetch(`${API_BASE}/api/lead-finder/status/${encodeURIComponent(jobId)}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Status check failed: ${res.status}`);
  }
  return res.json();
}

/**
 * POST /api/lead-finder/multi-niche-search/:jobId/stop
 * Graceful stop — finishes current scrape batch, saves found leads, completes.
 */
export async function stopMultiNicheSearch(
  jobId: string,
): Promise<{ success: boolean; message: string; savedSoFar: number; batchId?: string }> {
  const res = await authFetch(
    `${API_BASE}/api/lead-finder/multi-niche-search/${encodeURIComponent(jobId)}/stop`,
    { method: 'POST' },
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Stop failed: ${res.status}`);
  }
  return res.json();
}

// Keep old pollLeadFinderJob as an alias so any other callers don't break
/** @deprecated Use pollMultiNicheJob for multi-niche jobs */
export async function pollLeadFinderJob(jobId: string): Promise<MultiNicheJobStatus> {
  return pollMultiNicheJob(jobId);
}

// ── Smart Search API functions ────────────────────────────────────────────────

export interface SmartSearchParsedParams {
  country:    string;
  city:       string | null;
  niche:      string;
  criteria:   string | null;
  leadsCount: number;
  nicheTerms?: string[];
  cities?:     string[];
}

export interface SmartSearchLead {
  company: string;
  city:    string;
  website: string;
  email:   string;
  niche:   string;
  score:   number;  // 0-100 quality score from AI
  reason:  string;
}

export interface RejectedLead {
  company: string;
  city:    string;
  website: string;
  email:   string;
  niche:   string;
  score:   number;
  reason:  string;
  signals: {
    hasSSL?:            boolean | null;
    sslError?:          boolean;
    hasMobileViewport?: boolean | null;
    copyrightYear?:     number | null;
    doctype?:           string | null;
    jqueryVersion?:     string | null;
    usesTableLayout?:   boolean | null;
    hasDeprecatedTags?: boolean | null;
    hasMediaQueries?:   boolean | null;
  };
  fetchError?: { code: string; message: string } | null;
}

export interface SmartSearchSummary {
  candidatesFound:    number;
  homepagesChecked:   number;
  passedPrefilter:    number;
  withEmail:          number;
  matched:            number;
  rejected?:          number;
  threshold?:         number;
  fetchErrorCounts?:  Record<string, number>;
  tomtomCallCount:    number;
  stoppedEarlyReason: string | null;
  totalElapsedSec?:   number;
}

export interface SmartSearchProgress {
  stage:             string;
  detail:            string;
  total?:            number;
  homepagesChecked?: number;
  passedPrefilter?:  number;
  withEmail?:        number;
  candidatesFound?:  number;
}

export interface SmartJobStatus {
  type:         'smart';
  status:       'running' | 'done' | 'error';
  stage:        string;
  startedAt:    string;
  finishedAt:   string | null;
  params:       { projectId: string; instructionText: string; leadsCount: number; strictness: string };
  parsedParams: SmartSearchParsedParams | null;
  progress:     SmartSearchProgress;
  results?:     SmartSearchLead[];   // present while running too (partial)
  rejected?:    RejectedLead[];      // present only when done
  summary?:     SmartSearchSummary;
  error?:       string;
  saved?:       boolean;
}

/**
 * POST /api/lead-finder/smart-search
 * Starts a smart search job, returns { jobId } immediately (HTTP 202).
 */
export async function startSmartSearch(payload: {
  projectId:       string;
  instructionText: string;
  leadsCount:      number;
  strictness:      string;
}): Promise<{ jobId: string }> {
  const res = await authFetch(`${API_BASE}/api/lead-finder/smart-search`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      err.details ? err.details.join(' ') : err.error || `Request failed: ${res.status}`,
    );
  }
  return res.json();
}

/**
 * GET /api/lead-finder/status/:jobId  (smart-search variant)
 * Same endpoint, typed for the smart job response shape.
 */
export async function getSmartSearchStatus(jobId: string): Promise<SmartJobStatus> {
  const res = await authFetch(`${API_BASE}/api/lead-finder/status/${encodeURIComponent(jobId)}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Status check failed: ${res.status}`);
  }
  return res.json();
}

/**
 * POST /api/lead-finder/smart-search/:jobId/save
 * Saves selected leads from a completed smart search job to a new Batch.
 */
export async function saveSmartSearch(
  jobId: string,
  selectedEmails: string[],
): Promise<{ success: boolean; batchId: string; batchName: string; savedCount: number }> {
  const res = await authFetch(`${API_BASE}/api/lead-finder/smart-search/${encodeURIComponent(jobId)}/save`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ selectedEmails }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Save failed: ${res.status}`);
  }
  return res.json();
}

/**
 * POST /api/lead-finder/smart-search/:jobId/stop
 * Requests a graceful stop; pipeline finishes current batch and completes with partial results.
 */
export async function stopSmartSearch(jobId: string): Promise<{ success: boolean; message: string }> {
  const res = await authFetch(`${API_BASE}/api/lead-finder/smart-search/${encodeURIComponent(jobId)}/stop`, {
    method: 'POST',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Stop failed: ${res.status}`);
  }
  return res.json();
}
