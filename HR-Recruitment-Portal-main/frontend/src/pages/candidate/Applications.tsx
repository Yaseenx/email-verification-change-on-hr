import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Clock, FileText, ExternalLink, ArrowRight, CheckCircle2 } from 'lucide-react';
import { getMyApplications } from '../../api/api';
import type { MockApplication } from '../../api/api';
import { useToastStore } from '../../store/useToastStore';
import { ApplicationRowSkeleton } from '../../components/LoaderSkeletons';

export const CandidateApplications: React.FC = () => {
  const { addToast } = useToastStore();
  const [applications, setApplications] = useState<MockApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setIsLoading(true);
        const data = await getMyApplications();
        // Sort newest first
        const sorted = [...data].sort((a, b) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setApplications(sorted);
      } catch (error) {
        console.error(error);
        addToast("Failed to load your applications history", "error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Accepted':
        return (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40 inline-flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Shortlisted / Accepted</span>
          </span>
        );
      case 'Rejected':
        return (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40">
            Rejected
          </span>
        );
      case 'Reviewing':
        return (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
            Under Review
          </span>
        );
      case 'Applied':
      default:
        return (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40">
            Submitted
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-800 dark:text-slate-100">
          Your Applications
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Track the screening and hiring phases for roles you've applied to.
          
        </p>
      </div>

      {/* Applications list */}
      {isLoading ? (
        <div className="flex flex-col gap-4">
          <ApplicationRowSkeleton />
          <ApplicationRowSkeleton />
          <ApplicationRowSkeleton />
        </div>
      ) : applications.length === 0 ? (
        <div className="glass-card p-12 text-center flex flex-col items-center justify-center gap-4">
          <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-400">
            <Users className="h-8 w-8" />
          </div>
          <div>
            <p className="font-semibold text-slate-700 dark:text-slate-300">No applications submitted yet</p>
            <p className="text-xs text-slate-400 mt-1">You haven't applied for any roles yet. Let's find your dream job!</p>
          </div>
          <Link
            to="/candidate/dashboard"
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-sm shadow-md hover:shadow-glow flex items-center gap-1.5 transition-all"
          >
            <span>Browse Job Listings</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {applications.map((app) => (
            <motion.div
              key={app.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6 flex flex-col md:flex-row justify-between md:items-center gap-4 hover:border-slate-300 dark:hover:border-slate-850 transition-all duration-300"
            >
              {/* Application Target Info */}
              <div className="flex-1 flex flex-col gap-2 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-display font-bold text-base md:text-lg text-slate-800 dark:text-slate-50">
                    {app.job_title}
                  </h4>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 dark:text-slate-500 font-medium">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Applied on: {new Date(app.created_at).toLocaleDateString()}
                  </span>
                  {app.resume_link && (
                    <a
                      href={app.resume_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 hover:text-brand-500 transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Submitted Resume</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                {app.cover_letter && (
                  <div className="mt-3 p-3 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/60 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      Your Cover Letter:
                    </span>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed italic">
                      "{app.cover_letter}"
                    </p>
                  </div>
                )}
              </div>

              {/* Status Indicator */}
              <div className="shrink-0 flex items-center md:justify-end">
                {getStatusBadge(app.status)}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CandidateApplications;
