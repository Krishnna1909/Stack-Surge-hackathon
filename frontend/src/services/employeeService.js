import api from './api';
import { MOCK_APPLICATIONS } from '../data/mockApplications';

const DEMO_STORAGE_KEY = 'finbridge_demo_mode';
const DEMO_DATA_KEY = 'finbridge_demo_applications';

export function isDemoMode() {
  return localStorage.getItem(DEMO_STORAGE_KEY) === 'true';
}

export function enableDemoMode() {
  localStorage.setItem(DEMO_STORAGE_KEY, 'true');
  localStorage.setItem(
    DEMO_DATA_KEY,
    JSON.stringify(MOCK_APPLICATIONS)
  );
  localStorage.setItem(
    'finbridge_user',
    JSON.stringify({
      _id: 'emp_demo_01',
      name: 'Krishna (Employee)',
      email: 'employee@finbridge.test',
      role: 'employee',
    })
  );
  localStorage.setItem('finbridge_token', 'demo-jwt-token');
}

export function disableDemoMode() {
  localStorage.removeItem(DEMO_STORAGE_KEY);
  localStorage.removeItem(DEMO_DATA_KEY);
}

function getDemoApps() {
  try {
    const raw = localStorage.getItem(DEMO_DATA_KEY);
    return raw ? JSON.parse(raw) : MOCK_APPLICATIONS;
  } catch {
    return MOCK_APPLICATIONS;
  }
}

function saveDemoApps(apps) {
  localStorage.setItem(DEMO_DATA_KEY, JSON.stringify(apps));
}

export async function loginEmployee(email, password) {
  const { data } = await api.post('/auth/login', { email, password });
  if (data.token) {
    localStorage.setItem('finbridge_token', data.token);
  }
  if (data.user) {
    localStorage.setItem('finbridge_user', JSON.stringify(data.user));
  }
  disableDemoMode();
  return data;
}

export function logoutEmployee() {
  localStorage.removeItem('finbridge_token');
  localStorage.removeItem('finbridge_user');
  disableDemoMode();
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem('finbridge_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function getApplications(params = {}) {
  if (isDemoMode()) {
    let apps = getDemoApps();
    if (params.status && params.status !== 'ALL') {
      apps = apps.filter((a) => a.status === params.status);
    }
    if (params.priority && params.priority !== 'ALL') {
      apps = apps.filter((a) => a.aiReview?.reviewPriority === params.priority);
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      apps = apps.filter(
        (a) =>
          a.applicantDetails.fullName.toLowerCase().includes(q) ||
          a._id.toLowerCase().includes(q)
      );
    }
    return apps;
  }

  const { data } = await api.get('/employee/applications', { params });
  return Array.isArray(data) ? data : data.applications || [];
}

export async function getApplicationById(id) {
  if (isDemoMode()) {
    const apps = getDemoApps();
    const found = apps.find((a) => a._id === id);
    if (!found) throw new Error('Application not found');
    return found;
  }

  const { data } = await api.get(`/employee/applications/${id}`);
  return data.application || data;
}

export async function correctOcrField(applicationId, { docType, field, newValue, reason }) {
  if (isDemoMode()) {
    const apps = getDemoApps();
    const idx = apps.findIndex((a) => a._id === applicationId);
    if (idx === -1) throw new Error('Application not found');

    const app = { ...apps[idx] };
    const doc = { ...app.documents[docType] };
    const prevValue = doc.fields[field]?.currentValue || '';

    doc.fields = {
      ...doc.fields,
      [field]: {
        ...doc.fields[field],
        currentValue: newValue,
        corrected: true,
        correctionReason: reason,
        correctedAt: new Date().toISOString(),
      },
    };
    app.documents = { ...app.documents, [docType]: doc };
    app.auditTrail = [
      {
        _id: `audit_${Date.now()}`,
        action: 'OCR_FIELD_CORRECTED',
        actorRole: 'employee',
        docType,
        field,
        previousValue: prevValue,
        newValue,
        reason,
        timestamp: new Date().toISOString(),
      },
      ...(app.auditTrail || []),
    ];

    apps[idx] = app;
    saveDemoApps(apps);
    return app;
  }

  const { data } = await api.patch(`/employee/applications/${applicationId}/correct`, {
    docType,
    field,
    newValue,
    reason,
  });
  return data.application || data;
}

export async function submitDecision(applicationId, { status, reason }) {
  if (isDemoMode()) {
    const apps = getDemoApps();
    const idx = apps.findIndex((a) => a._id === applicationId);
    if (idx === -1) throw new Error('Application not found');

    const app = { ...apps[idx] };
    const prevStatus = app.status;
    app.status = status;
    app.decision = {
      status,
      reason: reason || '',
      decidedAt: new Date().toISOString(),
    };
    app.auditTrail = [
      {
        _id: `audit_${Date.now()}`,
        action: `DECISION_${status}`,
        actorRole: 'employee',
        docType: '',
        field: 'status',
        previousValue: prevStatus,
        newValue: status,
        reason: reason || 'Final employee decision',
        timestamp: new Date().toISOString(),
      },
      ...(app.auditTrail || []),
    ];

    apps[idx] = app;
    saveDemoApps(apps);
    return app;
  }

  const { data } = await api.post(`/employee/applications/${applicationId}/decision`, {
    status,
    reason,
  });
  return data.application || data;
}
