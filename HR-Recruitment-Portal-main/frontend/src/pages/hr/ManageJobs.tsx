import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { 
  FolderKanban, 
  Mail, 
  FileText, 
  ExternalLink, 
  Check, 
  X, 
  Loader2, 
  Users,
  Search
} from 'lucide-react';
import { 
  getJobs, 
  getJobApplicants, 
  updateApplicationStatus
} from '../../api/api';
import type { MockApplication } from '../../api/api';
import { JobCard } from '../../components/JobCard';
import type { Job } from '../../components/JobCard';
import { Modal } from '../../components/Modal';
import { useToastStore } from '../../store/useToastStore';
import { JobCardSkeleton } from '../../components/LoaderSkeletons';

export const ManageJobs: React.FC = () => {
  const { addToast } = useToastStore();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobApplicantsMap, setJobApplicantsMap] = useState<Record<number, MockApplication[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Applicant Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [selectedJobApplicants, setSelectedJobApplicants] = useState<MockApplication[]>([]);
  const [isApplicantsLoading, setIsApplicantsLoading] = useState(false);

  const fetchJobsAndApplicants = async () => {
    try {
      setIsLoading(true);
      const jobsList = await getJobs();
      setJobs(jobsList);

      // Fetch applicants for each job to show count badges
      const applicantsMap: Record<number, MockApplication[]> = {};
      for (const job of jobsList) {
        try {
          const list = await getJobApplicants(job.id);
          applicantsMap[job.id] = list;
        } catch (e) {
          applicantsMap[job.id] = [];
        }
      }
      setJobApplicantsMap(applicantsMap);
    } catch (error) {
      console.error("Failed to load jobs", error);
      addToast("Failed to retrieve jobs inventory", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobsAndApplicants();
  }, []);

  const handleDeleteJob = (jobId: number) => {
    // Delete from state (mocking backend delete action since endpoint is read/create only)
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
    addToast("Job posting removed (mocked)", "info");
  };

  const handleOpenApplicants = async (job: Job) => {
    setSelectedJob(job);
    setIsModalOpen(true);
    setIsApplicantsLoading(true);

    try {
      const list = await getJobApplicants(job.id);
      setSelectedJobApplicants(list);
      // Update map count
      setJobApplicantsMap((prev) => ({ ...prev, [job.id]: list }));
    } catch (e) {
      console.error(e);
      addToast("Could not retrieve applicant lists", "error");
    } finally {
      setIsApplicantsLoading(false);
    }
  };

  const handleStatusChange = async (appId: number, status: 'Accepted' | 'Rejected' | 'Reviewing') => {
    try {
      await updateApplicationStatus(appId, status);
      addToast(`Status updated to ${status}`, "success");

      // Update local modal list
      setSelectedJobApplicants((prev) =>
        prev.map((app) => (app.id === appId ? { ...app, status } : app))
      );

      // Re-fetch mapping counts silently
      if (selectedJob) {
        const list = await getJobApplicants(selectedJob.id);
        setJobApplicantsMap((prev) => ({ ...prev, [selectedJob.id]: list }));
      }
    } catch (e) {
      console.error(e);
      addToast("Failed to update status", "error");
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'Accepted':
        return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40';
      case 'Rejected':
        return 'text-rose-600 bg-rose-50 dark:bg-rose-950/20 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40';
      case 'Reviewing':
        return 'text-amber-600 bg-amber-50 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40';
      case 'Applied':
      default:
        return 'text-blue-600 bg-blue-50 dark:bg-blue-950/20 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40';
    }
  };

  // Filter jobs based on search query
  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.skills.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div>
        <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-800 dark:text-slate-100">
          Manage Job Postings
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review details, track applicants, and adjust vacancy visibility.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title or required skill..."
            className="input-premium pl-10"
          />
        </div>
      </div>

      {/* Jobs Feed Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <JobCardSkeleton />
          <JobCardSkeleton />
          <JobCardSkeleton />
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="glass-card p-12 text-center flex flex-col items-center justify-center gap-4">
          <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-400">
            <FolderKanban className="h-8 w-8" />
          </div>
          <div>
            <p className="font-semibold text-slate-700 dark:text-slate-300">No matching jobs found</p>
            <p className="text-xs text-slate-400 mt-1">Try refining your search keywords or create a new job opening.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                role="HR"
                applicantsCount={jobApplicantsMap[job.id]?.length || 0}
                onActionClick={() => handleOpenApplicants(job)}
                onDeleteClick={() => handleDeleteJob(job.id)}
                actionLabel="View Applicants"
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Applicants View Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedJob ? `Applicants: ${selectedJob.title}` : 'Job Applicants'}
      >
        {isApplicantsLoading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
          </div>
        ) : selectedJobApplicants.length === 0 ? (
          <div className="py-8 text-center flex flex-col items-center justify-center gap-2">
            <Users className="h-8 w-8 text-slate-400" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No applications yet</p>
            <p className="text-xs text-slate-400">We will notify you when candidates apply for this vacancy.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {selectedJobApplicants.map((app) => (
              <div
                key={app.id}
                className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20 flex flex-col gap-3"
              >
                {/* Header: Candidate Identity & Resume */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h5 className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                      {app.user_fullname}
                    </h5>
                    <span className="text-xs text-slate-400 dark:text-slate-500 inline-flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {app.user_email}
                    </span>
                  </div>

                  {/* Resume button */}
                  {app.resume_link && (
                    <a
                      href={app.resume_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-850 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-all"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Resume</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                {/* Cover Letter */}
                {app.cover_letter && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 border-l-2 border-slate-200 dark:border-slate-800 pl-3 py-0.5 leading-relaxed italic">
                    "{app.cover_letter}"
                  </p>
                )}

                {/* Footer status selection */}
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-900/60">
                  <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getStatusClass(app.status)}`}>
                    {app.status}
                  </span>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleStatusChange(app.id, 'Reviewing')}
                      disabled={app.status === 'Reviewing'}
                      className="px-2.5 py-1 text-xs font-semibold text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/20 rounded-md transition-colors"
                    >
                      Review
                    </button>
                    <button
                      onClick={() => handleStatusChange(app.id, 'Accepted')}
                      disabled={app.status === 'Accepted'}
                      className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 rounded-md transition-colors"
                      title="Shortlist/Accept"
                    >
                      <Check className="h-4.5 w-4.5" />
                    </button>
                    <button
                      onClick={() => handleStatusChange(app.id, 'Rejected')}
                      disabled={app.status === 'Rejected'}
                      className="p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-md transition-colors"
                      title="Reject"
                    >
                      <X className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageJobs;
