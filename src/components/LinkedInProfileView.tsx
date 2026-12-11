import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Globe, 
  ExternalLink, 
  CheckCircle2, 
  MoreHorizontal, 
  MessageSquare, 
  Download, 
  Search, 
  Home, 
  Users, 
  Briefcase, 
  Bell, 
  Edit3,
  Plus,
  Share2
} from 'lucide-react';
import { CandidateProfile } from '../types';

interface LinkedInProfileViewProps {
  candidate: CandidateProfile;
  onEditCandidate: (candidate: CandidateProfile) => void;
  onOpenCvModal: () => void;
  targetRole?: string;
}

export const LinkedInProfileView: React.FC<LinkedInProfileViewProps> = ({
  candidate,
  onEditCandidate,
  onOpenCvModal,
  targetRole
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedCandidate, setEditedCandidate] = useState<CandidateProfile>(candidate);

  const handleSaveEdit = () => {
    onEditCandidate(editedCandidate);
    setIsEditing(false);
  };

  return (
    <div className="flex-1 min-h-0 bg-[#f3f2ef] overflow-y-auto custom-scrollbar flex flex-col relative">
      {/* LinkedIn Mini Navigation Bar Simulation */}
      <div className="bg-white border-b border-slate-200 px-6 py-2 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-[#0a66c2] text-white flex items-center justify-center font-bold text-lg select-none">
            in
          </div>
          <div className="relative hidden sm:block">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              readOnly
              value={candidate.name}
              className="bg-[#edf3f8] text-xs pl-9 pr-4 py-2 rounded-full w-60 text-slate-700 focus:outline-none cursor-default"
            />
          </div>
        </div>

        <div className="flex items-center gap-6 text-slate-500 text-[11px]">
          <div className="hidden md:flex flex-col items-center cursor-pointer hover:text-slate-900">
            <Home className="w-4 h-4" />
            <span>Home</span>
          </div>
          <div className="hidden md:flex flex-col items-center cursor-pointer hover:text-slate-900">
            <Users className="w-4 h-4" />
            <span>My Network</span>
          </div>
          <div className="hidden md:flex flex-col items-center cursor-pointer hover:text-slate-900">
            <Briefcase className="w-4 h-4" />
            <span>Jobs</span>
          </div>
          <div className="hidden md:flex flex-col items-center cursor-pointer hover:text-slate-900">
            <MessageSquare className="w-4 h-4" />
            <span>Messaging</span>
          </div>
          <div className="flex flex-col items-center text-[#0a66c2] font-semibold border-b-2 border-[#0a66c2] pb-0.5">
            <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[10px] text-slate-600 font-bold">
              {candidate.name.charAt(0)}
            </div>
            <span>Profile</span>
          </div>
        </div>
      </div>

      {/* Main Profile Canvas */}
      <div className="max-w-4xl w-full mx-auto p-4 md:p-6 space-y-4">
        {/* Profile Card */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs relative">
          {/* Banner */}
          <div className="h-32 sm:h-44 bg-gradient-to-r from-slate-800 via-slate-700 to-indigo-900 relative">
            <div className="absolute top-3 right-3 flex items-center gap-2">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="px-3 py-1 bg-white/90 hover:bg-white text-slate-800 text-xs font-semibold rounded-md shadow-xs transition-colors flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
              </button>
            </div>
          </div>

          {/* Profile Details Container */}
          <div className="px-6 pb-6 pt-0 relative">
            {/* Avatar */}
            <div className="-mt-16 sm:-mt-20 mb-3 flex items-end justify-between">
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full border-4 border-white bg-slate-900 text-white flex items-center justify-center text-3xl sm:text-4xl font-bold shadow-md select-none font-display">
                {candidate.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-600">
                <Building2 className="w-4 h-4 text-slate-500" />
                <span>{candidate.currentCompany}</span>
              </div>
            </div>

            {/* Name, Headline, Location */}
            {isEditing ? (
              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">CANDIDATE NAME</label>
                  <input
                    type="text"
                    value={editedCandidate.name}
                    onChange={(e) => setEditedCandidate({ ...editedCandidate, name: e.target.value })}
                    className="w-full text-sm font-semibold p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">HEADLINE</label>
                  <input
                    type="text"
                    value={editedCandidate.headline}
                    onChange={(e) => setEditedCandidate({ ...editedCandidate, headline: e.target.value })}
                    className="w-full text-xs p-2 border rounded"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">CURRENT ROLE</label>
                    <input
                      type="text"
                      value={editedCandidate.currentRole}
                      onChange={(e) => setEditedCandidate({ ...editedCandidate, currentRole: e.target.value })}
                      className="w-full text-xs p-2 border rounded"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">CURRENT COMPANY</label>
                    <input
                      type="text"
                      value={editedCandidate.currentCompany}
                      onChange={(e) => setEditedCandidate({ ...editedCandidate, currentCompany: e.target.value })}
                      className="w-full text-xs p-2 border rounded"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">LOCATION</label>
                  <input
                    type="text"
                    value={editedCandidate.location}
                    onChange={(e) => setEditedCandidate({ ...editedCandidate, location: e.target.value })}
                    className="w-full text-xs p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">ABOUT / SUMMARY</label>
                  <textarea
                    rows={4}
                    value={editedCandidate.about}
                    onChange={(e) => setEditedCandidate({ ...editedCandidate, about: e.target.value })}
                    className="w-full text-xs p-2 border rounded"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveEdit}
                    className="px-4 py-2 bg-slate-900 text-white rounded text-xs font-semibold"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 bg-slate-200 text-slate-700 rounded text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {candidate.name}
                  </h1>
                  <span className="text-xs text-slate-400 font-normal">1st</span>
                </div>

                <p className="text-sm text-slate-800 mt-1 leading-snug">
                  {candidate.headline}
                </p>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-2">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {candidate.location}
                  </span>
                  <span aria-hidden="true">·</span>
                  <a href={candidate.linkedinUrl} className="text-[#0a66c2] font-semibold hover:underline flex items-center gap-1">
                    <span>Contact info</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#0a66c2] font-semibold hover:underline">500+ connections</span>
                </div>

                {/* Simulated Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 mt-4 pt-1">
                  <button className="px-4 py-1.5 bg-[#0a66c2] hover:bg-[#004182] text-white rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-xs">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Send InMail</span>
                  </button>
                  <button 
                    onClick={onOpenCvModal}
                    className="px-4 py-1.5 bg-white hover:bg-slate-100 text-[#0a66c2] border border-[#0a66c2] rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{candidate.cvUploaded ? 'CV Attached' : 'Attach CV'}</span>
                  </button>
                  <button className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-600 border border-slate-300 rounded-full text-xs font-semibold transition-colors">
                    More
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* About Section */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-3 font-display">
            About
          </h2>
          <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
            {candidate.about}
          </p>
        </div>

        {/* Experience Section */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 font-display">
              Experience
            </h2>
            <span className="text-xs text-slate-500">
              {candidate.experiences.length} positions
            </span>
          </div>

          <div className="space-y-6">
            {candidate.experiences.map((exp, idx) => (
              <div key={exp.id || idx} className="flex gap-4 group">
                <div className="w-10 h-10 rounded bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 text-slate-700 font-bold text-sm">
                  <Building2 className="w-5 h-5 text-slate-600" />
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="text-sm font-bold text-slate-900 leading-snug">
                    {exp.title}
                  </div>
                  <div className="text-xs font-medium text-slate-700">
                    {exp.company}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span>{exp.dates}</span>
                    {exp.location && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{exp.location}</span>
                      </>
                    )}
                  </div>

                  {exp.description && exp.description.length > 0 && (
                    <ul className="mt-2 space-y-1 list-disc pl-4 text-xs text-slate-600 leading-relaxed">
                      {exp.description.map((bullet, bIdx) => (
                        <li key={bIdx}>{bullet}</li>
                      ))}
                    </ul>
                  )}

                  {exp.skills && exp.skills.length > 0 && (
                    <div className="pt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-700">Skills:</span>
                      {exp.skills.map((skill, sIdx) => (
                        <span key={sIdx} className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px]">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Education Section */}
        {candidate.education && candidate.education.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-4 font-display">
              Education
            </h2>
            <div className="space-y-4">
              {candidate.education.map((edu, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="w-10 h-10 rounded bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5 text-slate-600" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {edu.school}
                    </div>
                    <div className="text-xs text-slate-700">
                      {edu.degree}
                    </div>
                    {edu.dates && (
                      <div className="text-xs text-slate-500">
                        {edu.dates}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skills & Certifications */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-3 font-display">
            Skills & Endorsements
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {candidate.skills.map((s, idx) => (
              <span key={idx} className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1 rounded-full font-medium transition-colors">
                {s}
              </span>
            ))}
          </div>

          {candidate.certifications && candidate.certifications.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-800 block mb-2">Licenses & Certifications</span>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {candidate.certifications.map((cert, cIdx) => (
                  <li key={cIdx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{cert}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
