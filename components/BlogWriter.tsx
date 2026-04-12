import React, { useState, useEffect } from 'react';
import {
  FileText, Loader2, Sparkles, ArrowRight, ArrowLeft, RefreshCw,
  Link2, ExternalLink, ImageIcon, MessageSquare, Table2, BookOpen
} from 'lucide-react';
import type { BlogPost } from '../types';
import { writeBlogContent } from '../utils/gemini';
import { BLOG_TEMPLATES } from '../constants';

interface BlogWriterProps {
  post: BlogPost;
  onUpdate: (updates: Partial<BlogPost>) => void;
  onNext: () => void;
  onPrev: () => void;
  existingPosts: BlogPost[];
}

const BlogWriter: React.FC<BlogWriterProps> = ({ post, onUpdate, onNext, onPrev, existingPosts }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('Ultimate Guide');
  const [activeTab, setActiveTab] = useState<'content' | 'faqs' | 'links' | 'images' | 'tables'>('content');

  const keyword = post.selectedKeyword?.keyword || '';
  const title = post.selectedTitle || '';

  useEffect(() => {
    if (!post.content && keyword && title) {
      handleWrite();
    }
  }, []);

  const handleWrite = async () => {
    if (!keyword || !title) return;
    setLoading(true);
    setError('');
    try {
      const otherPosts = existingPosts
        .filter(p => p.id !== post.id && p.selectedTitle)
        .map(p => ({ title: p.selectedTitle, keyword: p.selectedKeyword?.keyword || '' }));

      const result = await writeBlogContent(title, keyword, post.niche, selectedTemplate, otherPosts);

      // Auto-generate internal links from existing posts
      const internalLinks = otherPosts.map(p => ({
        anchorText: p.keyword || p.title,
        url: `/blog/${p.keyword.toLowerCase().replace(/\s+/g, '-')}`,
        context: `Related article about ${p.keyword}`,
      }));

      onUpdate({
        content: result.content,
        htmlContent: result.htmlContent,
        faqs: result.faqs,
        comparisonTables: result.comparisonTables,
        externalLinks: result.externalLinks,
        imageSuggestions: result.imageSuggestions,
        internalLinks,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to write blog content');
    } finally {
      setLoading(false);
    }
  };

  const wordCount = post.content.split(/\s+/).filter(Boolean).length;
  const paragraphCount = post.content.split(/\n\n+/).filter(Boolean).length;
  const headingCount = (post.content.match(/^#{1,3}\s/gm) || []).length;

  const tabs = [
    { id: 'content' as const, label: 'Content', icon: FileText, count: `${wordCount} words` },
    { id: 'faqs' as const, label: 'FAQs', icon: MessageSquare, count: post.faqs.length },
    { id: 'tables' as const, label: 'Tables', icon: Table2, count: post.comparisonTables.length },
    { id: 'links' as const, label: 'Links', icon: Link2, count: post.internalLinks.length + post.externalLinks.length },
    { id: 'images' as const, label: 'Images', icon: ImageIcon, count: post.imageSuggestions.length },
  ];

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <FileText className="w-6 h-6 text-indigo-600" />
          Step 3: Blog Writing
        </h2>
        <p className="text-gray-500 mt-1">
          Writing: <span className="font-semibold text-gray-700">"{title}"</span>
        </p>
      </div>

      {/* Template Selection + Actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-gray-700">Template:</span>
          {BLOG_TEMPLATES.map(t => (
            <button
              key={t.name}
              onClick={() => setSelectedTemplate(t.name)}
              className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                selectedTemplate === t.name
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-indigo-300'
              }`}
            >
              {t.icon} {t.name}
            </button>
          ))}
          <div className="flex-1" />
          <button
            onClick={handleWrite}
            disabled={loading}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Writing...
              </>
            ) : post.content ? (
              <>
                <RefreshCw className="w-4 h-4" />
                Rewrite
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Blog
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
      )}

      {/* Loading */}
      {loading && (
        <div className="bg-white rounded-xl border border-gray-200 p-16 shadow-sm text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-4">
            <Sparkles className="w-8 h-8 text-indigo-600 animate-pulse" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Crafting Your Blog Post</h3>
          <p className="text-gray-500 text-sm">
            Writing SEO-optimized content with FAQs, tables, internal links, and image suggestions...
          </p>
          <div className="mt-6 flex justify-center gap-2">
            {['Keywords', 'Headers', 'Content', 'FAQs', 'Links'].map((step, i) => (
              <div key={step} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" style={{ animationDelay: `${i * 200}ms` }} />
                <span className="text-xs text-gray-400">{step}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Content Display */}
      {!loading && post.content && (
        <>
          {/* Stats Bar */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Words', value: wordCount.toLocaleString(), target: '1,500-2,500', ok: wordCount >= 1500 },
              { label: 'Paragraphs', value: paragraphCount, target: '15+', ok: paragraphCount >= 15 },
              { label: 'Headings', value: headingCount, target: '5+', ok: headingCount >= 5 },
              { label: 'FAQs', value: post.faqs.length, target: '5+', ok: post.faqs.length >= 5 },
            ].map(stat => (
              <div key={stat.label} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                <div className="text-xs text-gray-500 mb-1">{stat.label}</div>
                <div className={`text-xl font-bold ${stat.ok ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {stat.value}
                </div>
                <div className="text-xs text-gray-400">Target: {stat.target}</div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-6">
            <div className="border-b border-gray-200 px-4 flex items-center gap-1 overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                    activeTab === tab.id ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="p-6">
              {/* Content Tab */}
              {activeTab === 'content' && (
                <div className="prose max-w-none">
                  <div className="bg-gray-50 rounded-lg p-6 font-mono text-sm leading-relaxed text-gray-800 max-h-[600px] overflow-y-auto whitespace-pre-wrap">
                    {post.content}
                  </div>
                </div>
              )}

              {/* FAQs Tab */}
              {activeTab === 'faqs' && (
                <div className="space-y-4">
                  {post.faqs.map((faq, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-indigo-600" />
                        Q: {faq.question}
                      </h4>
                      <p className="text-gray-700 mt-2 pl-6">{faq.answer}</p>
                    </div>
                  ))}
                  {post.faqs.length === 0 && (
                    <p className="text-gray-400 text-center py-8">No FAQs generated yet</p>
                  )}
                </div>
              )}

              {/* Tables Tab */}
              {activeTab === 'tables' && (
                <div className="space-y-6">
                  {post.comparisonTables.map((table, idx) => (
                    <div key={idx} className="overflow-x-auto">
                      <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
                        <thead>
                          <tr className="bg-indigo-50">
                            {table.headers.map((h, i) => (
                              <th key={i} className="px-4 py-3 text-left font-semibold text-indigo-900 border-b border-indigo-100">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {table.rows.map((row, ri) => (
                            <tr key={ri} className="hover:bg-gray-50">
                              {row.map((cell, ci) => (
                                <td key={ci} className="px-4 py-3 text-gray-700">{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                  {post.comparisonTables.length === 0 && (
                    <p className="text-gray-400 text-center py-8">No comparison tables generated yet</p>
                  )}
                </div>
              )}

              {/* Links Tab */}
              {activeTab === 'links' && (
                <div className="space-y-6">
                  {/* Internal Links */}
                  <div>
                    <h4 className="font-semibold text-gray-900 flex items-center gap-2 mb-3">
                      <Link2 className="w-4 h-4 text-indigo-600" />
                      Internal Links ({post.internalLinks.length})
                    </h4>
                    {post.internalLinks.length > 0 ? (
                      <div className="space-y-2">
                        {post.internalLinks.map((link, idx) => (
                          <div key={idx} className="flex items-center gap-3 p-3 bg-indigo-50 rounded-lg">
                            <Link2 className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                            <div>
                              <span className="font-medium text-indigo-700">{link.anchorText}</span>
                              <span className="text-gray-500 text-sm ml-2">{link.url}</span>
                              <p className="text-gray-500 text-xs mt-0.5">{link.context}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400 text-sm">Create more blog posts to enable internal linking</p>
                    )}
                  </div>

                  {/* External Links */}
                  <div>
                    <h4 className="font-semibold text-gray-900 flex items-center gap-2 mb-3">
                      <ExternalLink className="w-4 h-4 text-emerald-600" />
                      Expert/External Links ({post.externalLinks.length})
                    </h4>
                    <div className="space-y-2">
                      {post.externalLinks.map((link, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg">
                          <ExternalLink className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                          <div>
                            <span className="font-medium text-emerald-700">{link.anchorText}</span>
                            <span className={`text-xs ml-2 px-2 py-0.5 rounded-full ${
                              link.type === 'Expert' ? 'bg-purple-100 text-purple-600' :
                              link.type === 'Study' ? 'bg-blue-100 text-blue-600' :
                              'bg-gray-100 text-gray-600'
                            }`}>{link.type}</span>
                            <p className="text-gray-500 text-xs mt-0.5">{link.source}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Images Tab */}
              {activeTab === 'images' && (
                <div className="space-y-4">
                  {post.imageSuggestions.map((img, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-4 flex gap-4">
                      <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <ImageIcon className="w-8 h-8 text-gray-300" />
                      </div>
                      <div className="flex-1">
                        <div className="text-xs text-indigo-600 font-medium mb-1">{img.placement}</div>
                        <div className="font-medium text-gray-900 text-sm">Alt: {img.altText}</div>
                        <p className="text-gray-500 text-sm mt-1">{img.description}</p>
                        <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600">
                          <span className="font-medium">AI Prompt:</span> {img.suggestedPrompt}
                        </div>
                      </div>
                    </div>
                  ))}
                  {post.imageSuggestions.length === 0 && (
                    <p className="text-gray-400 text-center py-8">No image suggestions generated yet</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={onPrev}
          className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Titles
        </button>
        {post.content && (
          <button
            onClick={onNext}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm"
          >
            Continue to SEO Optimization
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default BlogWriter;
