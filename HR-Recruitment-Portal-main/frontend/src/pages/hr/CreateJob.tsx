import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Briefcase, FileText, ArrowLeft, Loader2, Plus } from 'lucide-react';
import { createJob } from '../../api/api';
import { TagInput } from '../../components/TagInput';
import { useToastStore } from '../../store/useToastStore';

export const CreateJob: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useToastStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      addToast("Please fill in the Job Title and Description", "error");
      return;
    }

    if (skills.length === 0) {
      addToast("Please add at least one required skill tag", "error");
      return;
    }

    setIsSubmitting(true);

    try {
      const skillsStr = skills.join(', ');
      await createJob({
        title: title.trim(),
        description: description.trim(),
        skills: skillsStr
      });

      addToast("Job vacancy posted successfully!", "success");
      navigate('/hr/manage-jobs');
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.detail || "Failed to create job posting.";
      addToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Back button */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>
      </div>

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card max-w-2xl mx-auto w-full p-6 md:p-8 flex flex-col gap-6"
      >
        <div>
          <h2 className="font-display font-bold text-xl md:text-2xl text-slate-800 dark:text-slate-100">
            Post New Job Opening
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Specify technical details, job scope, and skill requirements for candidate evaluation.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Job Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Job Title
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                <Briefcase className="h-4 w-4" />
              </span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Frontend Engineer (React/TypeScript)"
                className="input-premium pl-10"
              />
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Job Description
            </label>
            <div className="relative">
              <span className="absolute top-3 left-3.5 text-slate-400 pointer-events-none">
                <FileText className="h-4 w-4" />
              </span>
              <textarea
                required
                rows={6}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe roles, responsibilities, requirements, and benefits..."
                className="input-premium pl-10 resize-none text-sm leading-relaxed"
              />
            </div>
          </div>

          {/* Skill Tag Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Required Skills
            </label>
            <TagInput
              tags={skills}
              onChange={setSkills}
              placeholder="e.g. React, TypeScript, Redux (press Enter/comma to add)"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-4 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold text-sm shadow-md hover:shadow-glow flex items-center justify-center gap-2 group transition-all"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin text-white" />
            ) : (
              <>
                <Plus className="h-4.5 w-4.5" />
                <span>Publish Vacancy</span>
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateJob;
