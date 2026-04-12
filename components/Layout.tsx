import React from 'react';
import { AppView } from '../types';
import {
  LayoutDashboard, PenTool, Layers, Settings, Search,
  FileText, Sparkles, ChevronRight
} from 'lucide-react';

interface LayoutProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  blogCount: number;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { view: AppView.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
  { view: AppView.CREATE_BLOG, label: 'Create Blog', icon: PenTool },
  { view: AppView.TOPIC_CLUSTERS, label: 'Topic Clusters', icon: Layers },
];

const Layout: React.FC<LayoutProps> = ({ currentView, onNavigate, blogCount, children }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col fixed h-full z-20">
        {/* Logo */}
        <div className="p-5 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">SEO Blog</h1>
              <p className="text-xs text-slate-400">Creator Studio</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map(({ view, label, icon: Icon }) => (
            <button
              key={view}
              onClick={() => onNavigate(view)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                currentView === view
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-4.5 h-4.5" />
              <span className="flex-1 text-left">{label}</span>
              {view === AppView.DASHBOARD && blogCount > 0 && (
                <span className="text-xs bg-slate-700 px-2 py-0.5 rounded-full">{blogCount}</span>
              )}
              {currentView === view && <ChevronRight className="w-4 h-4 opacity-60" />}
            </button>
          ))}
        </nav>

        {/* Quick Actions */}
        <div className="p-3 border-t border-slate-700">
          <button
            onClick={() => onNavigate(AppView.CREATE_BLOG)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors shadow-lg shadow-indigo-600/20"
          >
            <PenTool className="w-4 h-4" />
            New Blog Post
          </button>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700">
          <div className="text-xs text-slate-500">
            <p>Powered by Gemini AI</p>
            <p className="mt-0.5">SEO Blog Creator v1.0</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64">
        {children}
      </main>
    </div>
  );
};

export default Layout;
