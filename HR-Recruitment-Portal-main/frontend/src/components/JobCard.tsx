import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Hammer, Users, Trash2, ArrowUpRight } from 'lucide-react';

export interface Job {
  id: number;
  title: string;
  description: string;
  skills: string; // Comma-separated string
  created_by: number;
}

interface JobCardProps {
  job: Job;
  role: 'HR' | 'Candidate';
  onActionClick: () => void; // Candidate: apply, HR: manage applicants
  onDeleteClick?: () => void; // HR: delete job posting
  actionLabel?: string;
  applicantsCount?: number;
  isApplied?: boolean;
  applicationStatus?: string;
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  role,
  onActionClick,
  onDeleteClick,
  actionLabel,
  applicantsCount,
  isApplied,
  applicationStatus
}) => {
  // Parse skills
  const skillsList = job.skills
    ? job.skills.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Accepted':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
      case 'Rejected':
        return 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 border-rose-200 dark:border-rose-800';
      case 'Reviewing':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border-amber-200 dark:border-amber-800';
      case 'Applied':
      default:
        return 'bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400 border-blue-200 dark:border-blue-800';
    }
  };

  return (
    <motion.div
      layout
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="glass-card p-6 flex flex-col justify-between gap-5 relative overflow-hidden group hover:border-slate-300 dark:hover:border-slate-800 transition-all duration-300"
    >
      {/* Accent hover glow */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-brand-500/10 to-indigo-500/0 rounded-bl-full pointer-events-none group-hover:from-brand-500/20 transition-all" />

      <div className="flex flex-col gap-3">
        {/* Title and Job Icon */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-brand-50 dark:bg-brand-950/35 border border-brand-100 dark:border-brand-900/40 rounded-xl text-brand-600 dark:text-brand-400 shrink-0">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-base md:text-lg text-slate-800 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                {job.title}
              </h4>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                Job ID: #{job.id}
              </span>
            </div>
          </div>

          {/* Status Badge (Candidate Only) */}
          {role === 'Candidate' && isApplied && applicationStatus && (
            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${getStatusColor(applicationStatus)}`}>
              {applicationStatus}
            </span>
          )}
        </div>

        {/* Description */}
        <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
          {job.description}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {/* Skills Chips */}
        {skillsList.length > 0 && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
              <Hammer className="h-3.5 w-3.5" />
              <span>Required Skills</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {skillsList.map((skill) => (
                <span
                  key={skill}
                  className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-800 text-slate-600 dark:text-slate-400 rounded-md text-xs font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* HR-specific applicants counter */}
        {role === 'HR' && typeof applicantsCount === 'number' && (
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Users className="h-4 w-4 text-slate-400" />
            <span>{applicantsCount} {applicantsCount === 1 ? 'Applicant' : 'Applicants'}</span>
          </div>
        )}

        {/* Bottom Actions footer */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/40">
          
          {/* Main Action (Apply / View candidates) */}
          <button
            onClick={onActionClick}
            disabled={role === 'Candidate' && isApplied}
            className={`flex-1 py-2 px-4 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-1.5 ${
              role === 'Candidate' && isApplied
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200/40 dark:border-slate-800/60 cursor-not-allowed'
                : 'bg-brand-600 hover:bg-brand-700 text-white shadow-sm hover:shadow-glow'
            }`}
          >
            <span>{actionLabel || (role === 'HR' ? 'View Applicants' : 'Apply Now')}</span>
            {(!isApplied || role === 'HR') && <ArrowUpRight className="h-4 w-4" />}
          </button>

          {/* HR Trash Action */}
          {role === 'HR' && onDeleteClick && (
            <button
              onClick={onDeleteClick}
              className="p-2 rounded-xl border border-rose-500/10 text-rose-500 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all duration-300"
              title="Delete Job Posting"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default JobCard;
