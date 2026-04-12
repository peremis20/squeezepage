import React, { useState } from 'react';
import { ArrowLeft, Eye, Code2, FileText, ExternalLink, Copy, Check } from 'lucide-react';
import type { BlogPost } from '../types';
import { exportAsHTML } from '../utils/export';

interface BlogPreviewProps {
  post: BlogPost;
  onBack: () => void;
}

const BlogPreview: React.FC<BlogPreviewProps> = ({ post, onBack }) => {
  const [mode, setMode] = useState<'preview' | 'html' | 'source'>('preview');
  const [copied, setCopied] = useState(false);

  const fullHtml = exportAsHTML(post);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullHtml);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Eye className="w-6 h-6 text-indigo-600" />
              Blog Preview
            </h2>
            <p className="text-gray-500 text-sm">{post.selectedTitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Toggle */}
          <div className="bg-gray-100 rounded-lg p-0.5 flex">
            {[
              { id: 'preview' as const, label: 'Preview', icon: Eye },
              { id: 'html' as const, label: 'HTML', icon: Code2 },
              { id: 'source' as const, label: 'Markdown', icon: FileText },
            ].map(m => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  mode === m.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <m.icon className="w-3.5 h-3.5" />
                {m.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleCopy}
            className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            title="Copy HTML"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-gray-600" />}
          </button>
        </div>
      </div>

      {/* SERP Preview */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6 shadow-sm">
        <div className="text-xs font-medium text-gray-500 mb-2">Google SERP Preview</div>
        <div className="max-w-xl">
          <div className="text-blue-800 text-lg hover:underline cursor-pointer leading-snug">
            {post.seoMetadata?.metaTitle || post.selectedTitle}
          </div>
          <div className="text-emerald-700 text-sm mt-1">
            yourdomain.com ›  blog › {post.selectedKeyword?.keyword?.toLowerCase().replace(/\s+/g, '-')}
          </div>
          <div className="text-gray-600 text-sm mt-1 leading-relaxed">
            {post.seoMetadata?.metaDescription || 'No meta description generated.'}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {mode === 'preview' && (
          <div className="p-8 max-w-3xl mx-auto">
            <article>
              <h1 className="text-3xl font-bold text-gray-900 mb-6 leading-tight">{post.selectedTitle}</h1>

              <div className="flex items-center gap-4 mb-8 text-sm text-gray-500 border-b border-gray-100 pb-4">
                <span>{new Date(post.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                <span>{post.content.split(/\s+/).filter(Boolean).length.toLocaleString()} words</span>
                <span>{Math.ceil(post.content.split(/\s+/).filter(Boolean).length / 200)} min read</span>
              </div>

              {/* Render markdown-like content */}
              <div className="prose prose-lg max-w-none text-gray-800 leading-relaxed">
                {post.content.split('\n').map((line, i) => {
                  if (line.startsWith('### ')) {
                    return <h3 key={i} className="text-xl font-bold text-gray-900 mt-8 mb-3">{line.replace('### ', '')}</h3>;
                  }
                  if (line.startsWith('## ')) {
                    return <h2 key={i} className="text-2xl font-bold text-gray-900 mt-10 mb-4 pb-2 border-b border-gray-100">{line.replace('## ', '')}</h2>;
                  }
                  if (line.startsWith('# ')) {
                    return <h1 key={i} className="text-3xl font-bold text-gray-900 mt-10 mb-4">{line.replace('# ', '')}</h1>;
                  }
                  if (line.startsWith('- ')) {
                    return <li key={i} className="ml-6 mb-1 text-gray-700">{line.replace('- ', '')}</li>;
                  }
                  if (line.match(/^\d+\. /)) {
                    return <li key={i} className="ml-6 mb-1 text-gray-700 list-decimal">{line.replace(/^\d+\. /, '')}</li>;
                  }
                  if (line.startsWith('**') && line.endsWith('**')) {
                    return <p key={i} className="font-bold text-gray-900 mb-2">{line.replace(/\*\*/g, '')}</p>;
                  }
                  if (line.trim() === '') return <br key={i} />;
                  return <p key={i} className="mb-3">{line}</p>;
                })}
              </div>

              {/* Comparison Tables */}
              {post.comparisonTables.length > 0 && (
                <div className="mt-8 space-y-6">
                  {post.comparisonTables.map((table, idx) => (
                    <div key={idx} className="overflow-x-auto rounded-lg border border-gray-200">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-indigo-50">
                            {table.headers.map((h, i) => (
                              <th key={i} className="px-4 py-3 text-left font-semibold text-indigo-900">{h}</th>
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
                </div>
              )}

              {/* FAQs */}
              {post.faqs.length > 0 && (
                <div className="mt-10">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-2 border-b border-gray-100">
                    Frequently Asked Questions
                  </h2>
                  <div className="space-y-4">
                    {post.faqs.map((faq, idx) => (
                      <div key={idx} className="bg-gray-50 rounded-lg p-5">
                        <h3 className="font-semibold text-gray-900 text-lg mb-2">{faq.question}</h3>
                        <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* External Links */}
              {post.externalLinks.length > 0 && (
                <div className="mt-8 p-5 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-3">Sources & References</h4>
                  <ul className="space-y-1.5">
                    {post.externalLinks.map((link, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-blue-700">
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{link.anchorText}</span>
                        <span className="text-blue-400">- {link.source}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          </div>
        )}

        {mode === 'html' && (
          <pre className="p-6 text-xs text-gray-700 overflow-auto max-h-[700px] bg-gray-50 font-mono leading-relaxed">
            {fullHtml}
          </pre>
        )}

        {mode === 'source' && (
          <pre className="p-6 text-sm text-gray-800 overflow-auto max-h-[700px] bg-gray-50 font-mono leading-relaxed whitespace-pre-wrap">
            {post.content}
          </pre>
        )}
      </div>
    </div>
  );
};

export default BlogPreview;
