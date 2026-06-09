import React, { useState, useEffect, useMemo } from 'react';
import { 
  Briefcase, 
  Search, 
  FileText, 
  Mail, 
  User, 
  Loader2, 
  ChevronRight, 
  Sparkles
} from 'lucide-react';
import { jwtDecode } from 'jwt-decode';
import { getJobs, getMyApplications, applyToJob } from '../../api/api';
import type { MockApplication } from '../../api/api';
import { JobCard } from '../../components/JobCard';
import type { Job } from '../../components/JobCard';
import { Modal } from '../../components/Modal';
import { useToastStore } from '../../store/useToastStore';
import { JobCardSkeleton } from '../../components/LoaderSkeletons';

// FIX #7: Safe user extraction from JWT
const getUserFromToken = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const decoded: any = jwtDecode(token);
    return {
      email: decoded.email || decoded.sub || '',
      role: decoded.user_metadata?.role || decoded.role || '',
      id: decoded.sub || 0,
    };
  } catch {
    return null;
  }
};

export const CandidateDashboard: React.FC = () => {
  const user = useMemo(() => getUserFromToken(), []);
  const { addToast } = useToastStore();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [myApplications, setMyApplications] = useState<MockApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Apply Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [fullName, setFullName] = useState('');
  const [resumeLink, setResumeLink] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchJobsAndApplications = async () => {
    try {
      setIsLoading(true);
      const jobsList = await getJobs();
      setJobs(jobsList);

      const applicationsList = await getMyApplications();
      setMyApplications(applicationsList);
    } catch (error) {
      console.error(error);
      addToast("Failed to retrieve vacancy listings", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobsAndApplications();
  }, []);

  const handleOpenApplyModal = (job: Job) => {
    setSelectedJob(job);
    // Autofill name from email username if available, or just email
    const namePart = user?.email.split('@')[0] || '';
    setFullName(namePart ? namePart.charAt(0).toUpperCase() + namePart.slice(1) : '');
    setResumeLink('');
    setCoverLetter('');
    setIsModalOpen(true);
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    if (!resumeLink.trim() || !resumeLink.startsWith('http')) {
      addToast("Please provide a valid resume URL (starting with http/https)", "error");
      return;
    }

    setIsSubmitting(true);

    try {
      await applyToJob({
        job_id: selectedJob.id,
        job_title: selectedJob.title,
        cover_letter: coverLetter,
        resume_link: resumeLink,
        fullname: fullName || 'Candidate',
        email: user?.email || '',
      });

      addToast(`Applied for ${selectedJob.title} successfully!`, "success");
      setIsModalOpen(false);

      // Refresh applications lists
      const applicationsList = await getMyApplications();
      setMyApplications(applicationsList);
    } catch (err) {
      console.error(err);
      addToast("Could not submit application. Try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper to determine if applicant has already applied to a job
  const getApplicationForJob = (jobId: number) => {
    return myApplications.find((app) => app.job_id === jobId);
  };

  // Filter jobs based on search query
  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.skills.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Dashboard Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <span>Welcome, {user?.email.split('@')[0]}</span>
            <Sparkles className="h-5 w-5 text-brand-500 animate-pulse-slow hidden sm:inline" />
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Discover technical roles, apply, and monitor recruitment stages.
          </p>
        </div>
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
            placeholder="Search jobs by title, description, or skills..."
            className="input-premium pl-10"
          />
        </div>
      </div>

      {/* Job Listings Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <JobCardSkeleton />
          <JobCardSkeleton />
          <JobCardSkeleton />
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="glass-card p-12 text-center flex flex-col items-center justify-center gap-4">
          <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-400">
            <Briefcase className="h-8 w-8" />
          </div>
          <div>
            <p className="font-semibold text-slate-700 dark:text-slate-300">No jobs available right now</p>
            <p className="text-xs text-slate-400 mt-1">Check back later or adjust search terms.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map((job) => {
            const app = getApplicationForJob(job.id);
            const isApplied = !!app;
            return (
              <JobCard
                key={job.id}
                job={job}
                role="Candidate"
                isApplied={isApplied}
                applicationStatus={app?.status}
                onActionClick={() => handleOpenApplyModal(job)}
                actionLabel={isApplied ? 'Applied' : 'Apply Now'}
              />
            );
          })}
        </div>
      )}

      {/* Apply Modal popup */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedJob ? `Apply for ${selectedJob.title}` : 'Submit Application'}
      >
        <form onSubmit={handleApplySubmit} className="flex flex-col gap-4">
          {/* Full Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                <User className="h-4 w-4" />
              </span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your name"
                className="input-premium pl-10"
              />
            </div>
          </div>

          {/* Email (read-only autofilled from JWT) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                readOnly
                value={user?.email || ''}
                className="input-premium pl-10 bg-slate-100 dark:bg-slate-950/60 text-slate-450 border-slate-200 dark:border-slate-800 cursor-not-allowed"
              />
            </div>
          </div>

          {/* Resume Link */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Resume URL (Google Drive, Dropbox, etc.)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                <FileText className="h-4 w-4" />
              </span>
              <input
                type="url"
                required
                value={resumeLink}
                onChange={(e) => setResumeLink(e.target.value)}
                placeholder="https://drive.google.com/file/..."
                className="input-premium pl-10"
              />
            </div>
          </div>

          {/* Cover Letter */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Cover Letter (Optional)
            </label>
            <textarea
              rows={4}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Tell us why you are a great fit for this role..."
              className="input-premium resize-none text-sm leading-relaxed"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold text-sm shadow-md hover:shadow-glow flex items-center justify-center gap-2 group transition-all"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin text-white" />
            ) : (
              <>
                <span>Submit Application</span>
                <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default CandidateDashboard;
