import React from 'react';
import {
  PenTool, FileText, TrendingUp, BarChart3, Clock, Trash2,
  Eye, Edit3, Search, Sparkles, Layers, ArrowRight, Target
} from 'lucide-react';
import type { BlogPost, TopicCluster } from '../types';
import { getScoreColor } from '../utils/seo';

interface DashboardProps {
  posts: BlogPost[];
  clusters: TopicCluster[];
  onCreateNew: () => void;
  onEditPost: (postId: string) => void;
  onPreviewPost: (postId: string) => void;
  onDeletePost: (postId: string) => void;
  onViewClusters: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({
  posts, clusters, onCreateNew, onEditPost, onPreviewPost, onDeletePost, onViewClusters
}) => {
  const publishedCount = posts.filter(p => p.status === 'published').length;
  const optimizedCount = posts.filter(p => p.status === 'optimized').length;
  const draftCount = posts.filter(p => p.status === 'draft').length;
  const avgSEO = posts.length > 0
    ? Math.round(posts.reduce((acc, p) => acc + (p.seoScore?.overall || 0), 0) / posts.length)
    : 0;
  const totalWords = posts.reduce((acc, p) => acc + (p.content?.split(/\s+/).filter(Boolean).length || 0), 0);

  const stats = [
    { label: 'Total Posts', value: posts.length, icon: FileText, color: 'bg-indigo-100 text-indigo-600' },
    { label: 'Avg SEO Score', value: avgSEO, icon: BarChart3, color: 'bg-emerald-100 text-emerald-600' },
    { label: 'Total Words', value: totalWords.toLocaleString(), icon: TrendingUp, color: 'bg-purple-100 text-purple-600' },
    { label: 'Topic Clusters', value: clusters.length, icon: Layers, color: 'bg-amber-100 text-amber-600' },
  ];

  const statusConfig: Record<string, { label: string; color: string }> = {
    draft: { label: 'Draft', color: 'bg-gray-100 text-gray-600' },
    optimized: { label: 'Optimized', color: 'bg-emerald-100 text-emerald-700' },
    published: { label: 'Published', color: 'bg-blue-100 text-blue-700' },
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage your SEO-optimized blog posts</p>
        </div>
        <button
          onClick={onCreateNew}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <PenTool className="w-4 h-4" />
          Create New Blog
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {stats.map(stat => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-500">{stat.label}</span>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-4.5 h-4.5" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {posts.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-16 shadow-sm text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-indigo-100 rounded-full mb-6">
            <Sparkles className="w-10 h-10 text-indigo-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Create Your First Blog Post</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            Use AI-powered keyword research, content generation, and SEO optimization to create blog posts that rank.
          </p>
          <div className="flex items-center justify-center gap-6 mb-8">
            {[
              { step: '1', label: 'Research Keywords', icon: Search },
              { step: '2', label: 'Generate Title', icon: Target },
              { step: '3', label: 'Write Content', icon: FileText },
              { step: '4', label: 'Optimize SEO', icon: BarChart3 },
            ].map((item, idx) => (
              <React.Fragment key={item.step}>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-indigo-600" />
                  </div>
                  <span className="text-xs text-gray-500">{item.label}</span>
                </div>
                {idx < 3 && <ArrowRight className="w-4 h-4 text-gray-300 mt-[-20px]" />}
              </React.Fragment>
            ))}
          </div>
          <button
            onClick={onCreateNew}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium inline-flex items-center gap-2 transition-colors shadow-lg shadow-indigo-600/20"
          >
            <PenTool className="w-4 h-4" />
            Start Creating
          </button>
        </div>
      )}

      {/* Posts Table */}
      {posts.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">All Blog Posts</h3>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="px-2 py-0.5 bg-gray-100 rounded-full">{draftCount} drafts</span>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full">{optimizedCount} optimized</span>
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">{publishedCount} published</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <th className="px-4 py-3 font-semibold text-gray-600">Title</th>
                  <th className="px-4 py-3 font-semibold text-gray-600">Keyword</th>
                  <th className="px-4 py-3 font-semibold text-gray-600">Status</th>
                  <th className="px-4 py-3 font-semibold text-gray-600">SEO</th>
                  <th className="px-4 py-3 font-semibold text-gray-600">Words</th>
                  <th className="px-4 py-3 font-semibold text-gray-600">Created</th>
                  <th className="px-4 py-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {posts.map(post => {
                  const wordCount = post.content?.split(/\s+/).filter(Boolean).length || 0;
                  const status = statusConfig[post.status] || statusConfig.draft;
                  return (
                    <tr key={post.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900 max-w-xs truncate">
                          {post.selectedTitle || 'Untitled'}
                        </div>
                        <div className="text-xs text-gray-400">{post.niche}</div>
                      </td>
                      <td className="px-4 py-3">
                        {post.selectedKeyword ? (
                          <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700 font-medium">
                            {post.selectedKeyword.keyword}
                          </span>
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {post.seoScore ? (
                          <span className={`font-semibold ${getScoreColor(post.seoScore.overall)}`}>
                            {post.seoScore.overall}/100
                          </span>
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{wordCount > 0 ? wordCount.toLocaleString() : '-'}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => onEditPost(post.id)}
                            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {post.content && (
                            <button
                              onClick={() => onPreviewPost(post.id)}
                              className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
                              title="Preview"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => onDeletePost(post.id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Topic Clusters Card */}
      {posts.length > 0 && (
        <div className="mt-6 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl border border-purple-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Layers className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Topic Clusters</h4>
                <p className="text-sm text-gray-500">
                  {clusters.length} clusters • Group related posts to build topical authority
                </p>
              </div>
            </div>
            <button
              onClick={onViewClusters}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
            >
              <Layers className="w-4 h-4" />
              Manage Clusters
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
