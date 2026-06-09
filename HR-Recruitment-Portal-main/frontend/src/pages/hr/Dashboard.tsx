import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  Users, 
  UserCheck, 
  PlusCircle, 
  ExternalLink, 
  Check, 
  X,
  FileText,
  Clock
} from 'lucide-react';
import { getJobs, getAllApplicationsForHR, updateApplicationStatus } from '../../api/api';
import type { MockApplication } from '../../api/api';
import { useToastStore } from '../../store/useToastStore';
import { StatsSkeleton, ApplicationRowSkeleton } from '../../components/LoaderSkeletons';

export const HRDashboard: React.FC = () => {
  const { addToast } = useToastStore();
  const [stats, setStats] = useState({ activeJobs: 0, totalApps: 0, acceptedApps: 0 });
  const [recentApps, setRecentApps] = useState<MockApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const jobs = await getJobs();
      const apps = await getAllApplicationsForHR();

      const activeJobsCount = jobs.length;
      const totalAppsCount = apps.length;
      const acceptedCount = apps.filter(a => a.status === 'Accepted').length;

      setStats({
        activeJobs: activeJobsCount,
        totalApps: totalAppsCount,
        acceptedApps: acceptedCount
      });

      // Sort recent applications (newest first)
      const sortedApps = [...apps].sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setRecentApps(sortedApps.slice(0, 5));
    } catch (error) {
      console.error("Error loading dashboard data", error);
      addToast("Failed to load recruitment data", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleStatusUpdate = async (appId: number, status: 'Accepted' | 'Rejected') => {
    try {
      await updateApplicationStatus(appId, status);
      addToast(`Application marked as ${status}`, "success");
      // Reload dashboard stats
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      addToast("Failed to update status", "error");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Accepted':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">Accepted</span>;
      case 'Rejected':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40">Rejected</span>;
      case 'Reviewing':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">Reviewing</span>;
      case 'Applied':
      default:
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40">Applied</span>;
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* 1. Header info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-800 dark:text-slate-100">
            Recruitment Overview
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Analyze postings, manage candidate submissions, and make decisions.
          </p>
        </div>
        <Link
          to="/hr/create-job"
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-sm shadow-md hover:shadow-glow flex items-center gap-2 transition-all shrink-0"
        >
          <PlusCircle className="h-4.5 w-4.5" />
          <span>Create New Job</span>
        </Link>
      </div>

      {/* 2. Analytics Cards row */}
      {isLoading ? (
        <StatsSkeleton />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Active Postings */}
          <div className="glass-card p-6 flex items-center justify-between">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Active Job Postings
              </span>
              <span className="font-display font-extrabold text-3xl text-slate-800 dark:text-slate-50">
                {stats.activeJobs}
              </span>
            </div>
            <div className="p-3 bg-brand-50 dark:bg-brand-950/20 border border-brand-100 dark:border-brand-900/40 rounded-xl text-brand-600 dark:text-brand-400">
              <Briefcase className="h-6 w-6" />
            </div>
          </div>

          {/* Card 2: Total Applications */}
          <div className="glass-card p-6 flex items-center justify-between">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Total Applicants
              </span>
              <span className="font-display font-extrabold text-3xl text-slate-800 dark:text-slate-50">
                {stats.totalApps}
              </span>
            </div>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 rounded-xl text-indigo-600 dark:text-indigo-400">
              <Users className="h-6 w-6" />
            </div>
          </div>

          {/* Card 3: Accepted Offers */}
          <div className="glass-card p-6 flex items-center justify-between">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Hired Candidates
              </span>
              <span className="font-display font-extrabold text-3xl text-slate-800 dark:text-slate-50">
                {stats.acceptedApps}
              </span>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-xl text-emerald-600 dark:text-emerald-400">
              <UserCheck className="h-6 w-6" />
            </div>
          </div>
        </div>
      )}

      {/* 3. Recent Applications List section */}
      <div className="glass-card p-6 md:p-8 flex flex-col gap-6">
        <div>
          <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100">
            Recent Candidate Applications
          </h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Review submission materials, cover letters, and toggle candidate status.
          </p>
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-4">
            <ApplicationRowSkeleton />
            <ApplicationRowSkeleton />
          </div>
        ) : recentApps.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center gap-3">
            <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-400">
              <Users className="h-8 w-8" />
            </div>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">No applications received yet</p>
            <p className="text-xs text-slate-400 dark:text-slate-500">Jobs you create will receive applications here.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {recentApps.map((app) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col lg:flex-row justify-between lg:items-center gap-4 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/20 hover:bg-slate-50/60 dark:hover:bg-slate-900/40 transition-colors"
              >
                {/* Applicant Bio & Target Job */}
                <div className="flex-1 flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                      {app.user_fullname}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      ({app.user_email})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                    <span>Applied for:</span>
                    <span className="text-brand-600 dark:text-brand-400 font-semibold">{app.job_title}</span>
                  </div>
                  {app.cover_letter && (
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 border-l-2 border-slate-200 dark:border-slate-800 pl-3 leading-relaxed italic line-clamp-1 hover:line-clamp-none transition-all">
                      "{app.cover_letter}"
                    </p>
                  )}
                </div>

                {/* Actions & Status */}
                <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 shrink-0">
                  {/* Date Submitted */}
                  <span className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    {new Date(app.created_at).toLocaleDateString()}
                  </span>

                  {/* Status Tag */}
                  {getStatusBadge(app.status)}

                  {/* Resume Link */}
                  {app.resume_link && (
                    <a
                      href={app.resume_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold border border-slate-200/60 dark:border-slate-750 transition-all"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Resume</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}

                  {/* Quick HR Operations */}
                  {app.status === 'Applied' && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleStatusUpdate(app.id, 'Accepted')}
                        className="p-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors"
                        title="Accept Application"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(app.id, 'Rejected')}
                        className="p-1.5 bg-rose-500 hover:bg-rose-600 text-white rounded-lg transition-colors"
                        title="Reject Application"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HRDashboard;
