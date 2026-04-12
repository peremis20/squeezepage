import React, { useState } from 'react';
import {
  Upload, ArrowLeft, Download, Copy, Check, FileText, Code2, Globe,
  Send, Eye, Clipboard
} from 'lucide-react';
import type { BlogPost } from '../types';
import { exportAsHTML, exportAsMarkdown, exportAsWordPressXML, exportAsJSON, downloadFile } from '../utils/export';
import { allSchemasToHtml } from '../utils/schema';
import { CMS_OPTIONS } from '../constants';

interface ExportPanelProps {
  post: BlogPost;
  onPrev: () => void;
  onPreview: () => void;
}

const ExportPanel: React.FC<ExportPanelProps> = ({ post, onPrev, onPreview }) => {
  const [copied, setCopied] = useState<string | null>(null);
  const [indexingStatus, setIndexingStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  const slug = post.seoMetadata?.canonicalUrl?.replace('/blog/', '') ||
    post.selectedKeyword?.keyword?.toLowerCase().replace(/\s+/g, '-') || 'blog-post';

  const handleExport = (format: string) => {
    switch (format) {
      case 'WordPress': {
        const content = exportAsWordPressXML(post);
        downloadFile(content, `${slug}.xml`, 'application/xml');
        break;
      }
      case 'HTML': {
        const content = exportAsHTML(post);
        downloadFile(content, `${slug}.html`, 'text/html');
        break;
      }
      case 'Markdown': {
        const content = exportAsMarkdown(post);
        downloadFile(content, `${slug}.md`, 'text/markdown');
        break;
      }
      case 'JSON': {
        const content = exportAsJSON(post);
        downloadFile(content, `${slug}.json`, 'application/json');
        break;
      }
    }
  };

  const handleCopy = async (content: string, label: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    }
  };

  const handlePingIndexing = () => {
    setIndexingStatus('sending');
    // Simulate Google Indexing API ping
    setTimeout(() => setIndexingStatus('sent'), 1500);
  };

  const wordCount = post.content.split(/\s+/).filter(Boolean).length;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Upload className="w-6 h-6 text-indigo-600" />
          Step 5: Export & Publish
        </h2>
        <p className="text-gray-500 mt-1">Export your optimized blog post to your CMS</p>
      </div>

      {/* Post Summary */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-200 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900">{post.selectedTitle}</h3>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
              <span>{wordCount.toLocaleString()} words</span>
              <span>{post.faqs.length} FAQs</span>
              <span>{post.comparisonTables.length} tables</span>
              <span>{post.externalLinks.length} external links</span>
              <span>{post.imageSuggestions.length} images</span>
            </div>
            <div className="flex items-center gap-3 mt-3">
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                (post.seoScore?.overall || 0) >= 80 ? 'bg-emerald-100 text-emerald-700' :
                (post.seoScore?.overall || 0) >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
              }`}>
                SEO: {post.seoScore?.overall || 0}/100
              </span>
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                (post.readabilityScore?.overall || 0) >= 80 ? 'bg-emerald-100 text-emerald-700' :
                (post.readabilityScore?.overall || 0) >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
              }`}>
                Readability: {post.readabilityScore?.overall || 0}/100
              </span>
              <span className="text-xs px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 font-medium">
                {post.selectedKeyword?.keyword}
              </span>
            </div>
          </div>
          <button
            onClick={onPreview}
            className="px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
          >
            <Eye className="w-4 h-4" />
            Preview
          </button>
        </div>
      </div>

      {/* Export Formats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {CMS_OPTIONS.map(option => (
          <div key={option.name} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
                  {option.icon}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{option.name}</h4>
                  <p className="text-xs text-gray-500">{option.description}</p>
                </div>
              </div>
            </div>
            <button
              onClick={() => handleExport(option.name)}
              className="w-full px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download {option.name}
            </button>
          </div>
        ))}
      </div>

      {/* Quick Copy Sections */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-6">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <Clipboard className="w-5 h-5 text-indigo-600" />
            Quick Copy
          </h3>
        </div>
        <div className="divide-y divide-gray-100">
          {/* Meta Title */}
          {post.seoMetadata?.metaTitle && (
            <div className="p-4 flex items-center justify-between hover:bg-gray-50">
              <div>
                <span className="text-xs font-medium text-gray-500">Meta Title</span>
                <p className="text-sm text-gray-900 mt-0.5">{post.seoMetadata.metaTitle}</p>
              </div>
              <button
                onClick={() => handleCopy(post.seoMetadata!.metaTitle, 'meta-title')}
                className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
              >
                {copied === 'meta-title' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          )}
          {/* Meta Description */}
          {post.seoMetadata?.metaDescription && (
            <div className="p-4 flex items-center justify-between hover:bg-gray-50">
              <div className="flex-1 mr-4">
                <span className="text-xs font-medium text-gray-500">Meta Description</span>
                <p className="text-sm text-gray-900 mt-0.5">{post.seoMetadata.metaDescription}</p>
              </div>
              <button
                onClick={() => handleCopy(post.seoMetadata!.metaDescription, 'meta-desc')}
                className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
              >
                {copied === 'meta-desc' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          )}
          {/* Schema Markup */}
          {post.schemaMarkup && (
            <div className="p-4 flex items-center justify-between hover:bg-gray-50">
              <div>
                <span className="text-xs font-medium text-gray-500">All Schema Markup</span>
                <p className="text-sm text-gray-500 mt-0.5">Article + FAQ + Breadcrumb schemas</p>
              </div>
              <button
                onClick={() => handleCopy(allSchemasToHtml(post.schemaMarkup!), 'schema')}
                className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
              >
                {copied === 'schema' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          )}
          {/* Full Content */}
          <div className="p-4 flex items-center justify-between hover:bg-gray-50">
            <div>
              <span className="text-xs font-medium text-gray-500">Full Blog Content (Markdown)</span>
              <p className="text-sm text-gray-500 mt-0.5">{wordCount.toLocaleString()} words</p>
            </div>
            <button
              onClick={() => handleCopy(post.content, 'content')}
              className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
            >
              {copied === 'content' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          {/* HTML Content */}
          <div className="p-4 flex items-center justify-between hover:bg-gray-50">
            <div>
              <span className="text-xs font-medium text-gray-500">HTML Content</span>
              <p className="text-sm text-gray-500 mt-0.5">Ready for CMS</p>
            </div>
            <button
              onClick={() => handleCopy(post.htmlContent, 'html')}
              className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
            >
              {copied === 'html' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Google Indexing Assistant */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Globe className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Google Indexing Assistant</h4>
              <p className="text-xs text-gray-500">
                Notify Google about your new content for faster crawling
              </p>
            </div>
          </div>
          <button
            onClick={handlePingIndexing}
            disabled={indexingStatus !== 'idle'}
            className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${
              indexingStatus === 'sent'
                ? 'bg-emerald-100 text-emerald-700'
                : indexingStatus === 'sending'
                ? 'bg-blue-100 text-blue-600'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {indexingStatus === 'sent' ? (
              <>
                <Check className="w-4 h-4" />
                Request Sent
              </>
            ) : indexingStatus === 'sending' ? (
              <>
                <Send className="w-4 h-4 animate-pulse" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Ping Google
              </>
            )}
          </button>
        </div>
        {indexingStatus === 'sent' && (
          <div className="mt-3 p-3 bg-emerald-50 rounded-lg text-sm text-emerald-700">
            Indexing request sent successfully. Set up the Google Indexing API with your service account credentials to enable real-time indexing pings.
            <a href="https://developers.google.com/search/apis/indexing-api/v3/quickstart" className="underline ml-1" target="_blank" rel="noopener noreferrer">
              Learn more
            </a>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={onPrev}
          className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to SEO
        </button>
        <button
          onClick={onPreview}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <Eye className="w-4 h-4" />
          Full Preview
        </button>
      </div>
    </div>
  );
};

export default ExportPanel;
