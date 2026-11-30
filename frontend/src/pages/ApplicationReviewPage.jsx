import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import AiReviewPanel from '../components/AiReviewPanel';
import DocumentViewer from '../components/DocumentViewer';
import FieldComparisonTable from '../components/FieldComparisonTable';
import CorrectionModal from '../components/CorrectionModal';
import DecisionPanel from '../components/DecisionPanel';
import AuditTrailPanel from '../components/AuditTrailPanel';
import {
  correctOcrField,
  getApplicationById,
  submitDecision,
} from '../services/employeeService';

export default function ApplicationReviewPage() {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeDocType, setActiveDocType] = useState('aadhaar');
  const [editTarget, setEditTarget] = useState(null);
  const [savingCorrection, setSavingCorrection] = useState(false);
  const [submittingDecision, setSubmittingDecision] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await getApplicationById(id);
        if (active) setApplication(data);
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || err.message || 'Failed to load application');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleSaveCorrection = async (payload) => {
    setSavingCorrection(true);
    try {
      const updated = await correctOcrField(application._id, payload);
      setApplication(updated);
      setEditTarget(null);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save correction');
    } finally {
      setSavingCorrection(false);
    }
  };

  const handleSubmitDecision = async (payload) => {
    setSubmittingDecision(true);
    try {
      const updated = await submitDecision(application._id, payload);
      setApplication(updated);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to submit decision');
    } finally {
      setSubmittingDecision(false);
    }
  };

  const isFinalized =
    application?.status === 'APPROVED' || application?.status === 'REJECTED';

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/employee/dashboard"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg bg-white border border-slate-200"
            >
              ← Back to Queue
            </Link>
            <div>
              <h1 className="text-xl font-semibold text-slate-900">
                {application?.applicantDetails?.fullName || 'Application Review'}
              </h1>
              <p className="text-xs font-mono text-slate-500">{id}</p>
            </div>
          </div>

          {application && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">Name Match:</span>
              <StatusBadge
                value={application.validationSummary?.crossDocumentChecks?.nameMatch}
              />
              <span className="text-xs text-slate-500 ml-2">DOB Match:</span>
              <StatusBadge
                value={application.validationSummary?.crossDocumentChecks?.dobMatch}
              />
              <span className="ml-2">
                <StatusBadge value={application.status} />
              </span>
            </div>
          )}
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading application details...
          </div>
        ) : application ? (
          <>
            <AiReviewPanel aiReview={application.aiReview} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-6">
                <DocumentViewer
                  documents={application.documents}
                  activeDocType={activeDocType}
                  onSelectDocType={setActiveDocType}
                />

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs text-sm">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">
                    Applicant Submitted Details
                  </h3>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                    <div>
                      <dt className="text-slate-500">Full Name</dt>
                      <dd className="font-medium text-slate-900">
                        {application.applicantDetails?.fullName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">DOB</dt>
                      <dd className="font-mono text-slate-900">
                        {application.applicantDetails?.dob}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Aadhaar Number</dt>
                      <dd className="font-mono text-slate-900">
                        {application.applicantDetails?.aadhaarNumber}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">PAN Number</dt>
                      <dd className="font-mono text-slate-900">
                        {application.applicantDetails?.panNumber}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-slate-500">Address</dt>
                      <dd className="text-slate-800">
                        {application.applicantDetails?.address || '—'}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <FieldComparisonTable
                  docType={activeDocType}
                  documentData={application.documents?.[activeDocType]}
                  applicantDetails={application.applicantDetails}
                  onEditField={setEditTarget}
                  disabled={isFinalized}
                />

                <DecisionPanel
                  application={application}
                  onSubmitDecision={handleSubmitDecision}
                  submitting={submittingDecision}
                />

                <AuditTrailPanel auditTrail={application.auditTrail} />
              </div>
            </div>
          </>
        ) : null}
      </main>

      <CorrectionModal
        target={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={handleSaveCorrection}
        saving={savingCorrection}
      />
    </div>
  );
}
