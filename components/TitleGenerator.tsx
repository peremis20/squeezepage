import React, { useState, useEffect } from 'react';
import { Type, Loader2, Sparkles, ArrowRight, ArrowLeft, Star, RefreshCw, Edit3, Check, X } from 'lucide-react';
import type { BlogPost, TitleSuggestion } from '../types';
import { generateTitles } from '../utils/gemini';

interface TitleGeneratorProps {
  post: BlogPost;
  onUpdate: (updates: Partial<BlogPost>) => void;
  onNext: () => void;
  onPrev: () => void;
}

const TitleGenerator: React.FC<TitleGeneratorProps> = ({ post, onUpdate, onNext, onPrev }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editingTitle, setEditingTitle] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [customTitle, setCustomTitle] = useState('');

  const keyword = post.selectedKeyword?.keyword || '';
  const niche = post.niche || '';

  useEffect(() => {
    if (post.titleSuggestions.length === 0 && keyword) {
      handleGenerate();
    }
  }, []);

  const handleGenerate = async () => {
    if (!keyword) return;
    setLoading(true);
    setError('');
    try {
      const titles = await generateTitles(keyword, niche);
      onUpdate({ titleSuggestions: titles });
    } catch (err: any) {
      setError(err.message || 'Failed to generate titles');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTitle = (title: string) => {
    onUpdate({ selectedTitle: title });
    setEditingTitle(title);
  };

  const handleCustomTitle = () => {
    if (customTitle.trim()) {
      onUpdate({ selectedTitle: customTitle.trim() });
      setEditingTitle(customTitle.trim());
      setIsEditing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-600 bg-emerald-50';
    if (score >= 70) return 'text-amber-600 bg-amber-50';
    return 'text-red-600 bg-red-50';
  };

  const getTitleLength = (title: string) => {
    const len = title.length;
    if (len <= 60) return { label: `${len}/60`, color: 'text-emerald-600' };
    if (len <= 70) return { label: `${len}/60`, color: 'text-amber-600' };
    return { label: `${len}/60`, color: 'text-red-600' };
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Type className="w-6 h-6 text-indigo-600" />
          Step 2: Title Generation
        </h2>
        <p className="text-gray-500 mt-1">
          Create an SEO-optimized title with your keyword: <span className="font-semibold text-indigo-600">"{keyword}"</span>
        </p>
      </div>

      {/* Actions Bar */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              Regenerate Titles
            </>
          )}
        </button>
        <button
          onClick={() => setIsEditing(true)}
          className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
        >
          <Edit3 className="w-4 h-4" />
          Write Custom Title
        </button>
      </div>

      {/* Custom Title Input */}
      {isEditing && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">Custom Title</label>
          <div className="flex gap-3">
            <input
              type="text"
              value={customTitle}
              onChange={e => setCustomTitle(e.target.value)}
              placeholder={`Include "${keyword}" in your title...`}
              className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
            />
            <button onClick={handleCustomTitle} className="p-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg">
              <Check className="w-4 h-4" />
            </button>
            <button onClick={() => setIsEditing(false)} className="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg">
              <X className="w-4 h-4" />
            </button>
          </div>
          {customTitle && (
            <div className="mt-2 flex items-center gap-3 text-xs">
              <span className={getTitleLength(customTitle).color}>
                {getTitleLength(customTitle).label} characters
              </span>
              {!customTitle.toLowerCase().includes(keyword.toLowerCase()) && (
                <span className="text-amber-600">Warning: keyword not found in title</span>
              )}
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 mb-6 shadow-sm text-center">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
          <p className="text-gray-600 font-medium">Generating SEO-optimized titles...</p>
          <p className="text-gray-400 text-sm mt-1">Analyzing search intent and power words</p>
        </div>
      )}

      {/* Title Suggestions */}
      {!loading && post.titleSuggestions.length > 0 && (
        <div className="space-y-3 mb-6">
          {post.titleSuggestions
            .sort((a, b) => b.score - a.score)
            .map((suggestion, idx) => (
            <div
              key={idx}
              onClick={() => handleSelectTitle(suggestion.title)}
              className={`bg-white rounded-xl border p-4 shadow-sm cursor-pointer transition-all duration-200 hover:shadow-md ${
                post.selectedTitle === suggestion.title
                  ? 'border-indigo-500 ring-2 ring-indigo-200 bg-indigo-50/50'
                  : 'border-gray-200 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium">
                      {suggestion.type}
                    </span>
                    <span className={`text-xs ${getTitleLength(suggestion.title).color}`}>
                      {getTitleLength(suggestion.title).label} chars
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{suggestion.title}</h3>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className={`text-lg font-bold px-3 py-1 rounded-lg ${getScoreColor(suggestion.score)}`}>
                    {suggestion.score}
                  </div>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${i < Math.round(suggestion.score / 20) ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
              {post.selectedTitle === suggestion.title && (
                <div className="mt-3 pt-3 border-t border-indigo-200 flex items-center gap-2 text-indigo-700 text-sm">
                  <Sparkles className="w-4 h-4" />
                  Selected — this title will be used for your blog post
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Selected Title Preview */}
      {post.selectedTitle && (
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-200 p-5 mb-6">
          <div className="text-xs font-medium text-indigo-600 mb-1">SERP Preview</div>
          <div className="text-blue-700 text-xl font-medium hover:underline cursor-pointer">
            {post.selectedTitle}
          </div>
          <div className="text-emerald-700 text-sm mt-1">
            yourdomain.com/blog/{keyword.toLowerCase().replace(/\s+/g, '-')}
          </div>
          <div className="text-gray-600 text-sm mt-1">
            Discover everything you need to know about {keyword}. This comprehensive guide covers tips, best practices, and expert insights...
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={onPrev}
          className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Keywords
        </button>
        {post.selectedTitle && (
          <button
            onClick={onNext}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm"
          >
            Continue to Writing
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default TitleGenerator;
