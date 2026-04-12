import React, { useState, useCallback, useEffect } from 'react';
import { AppView, BlogStep, createEmptyBlogPost } from './types';
import type { BlogPost, TopicCluster } from './types';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import StepIndicator from './components/StepIndicator';
import KeywordResearch from './components/KeywordResearch';
import TitleGenerator from './components/TitleGenerator';
import BlogWriter from './components/BlogWriter';
import SEOOptimizer from './components/SEOOptimizer';
import ExportPanel from './components/ExportPanel';
import BlogPreview from './components/BlogPreview';
import TopicClusters from './components/TopicClusters';

const STORAGE_KEY = 'seo-blog-creator-data';

function loadFromStorage(): { posts: BlogPost[]; clusters: TopicCluster[] } {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      return {
        posts: parsed.posts || [],
        clusters: parsed.clusters || [],
      };
    }
  } catch { /* ignore */ }
  return { posts: [], clusters: [] };
}

function saveToStorage(posts: BlogPost[], clusters: TopicCluster[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ posts, clusters }));
  } catch { /* ignore */ }
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [posts, setPosts] = useState<BlogPost[]>(() => loadFromStorage().posts);
  const [clusters, setClusters] = useState<TopicCluster[]>(() => loadFromStorage().clusters);
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<BlogStep>(BlogStep.KEYWORD_RESEARCH);
  const [completedSteps, setCompletedSteps] = useState<Set<BlogStep>>(new Set());

  // Persist to localStorage
  useEffect(() => {
    saveToStorage(posts, clusters);
  }, [posts, clusters]);

  const activePost = posts.find(p => p.id === activePostId) || null;

  const updateActivePost = useCallback((updates: Partial<BlogPost>) => {
    setPosts(prev => prev.map(p =>
      p.id === activePostId ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
    ));
  }, [activePostId]);

  const handleCreateNew = useCallback(() => {
    const newPost = createEmptyBlogPost();
    setPosts(prev => [newPost, ...prev]);
    setActivePostId(newPost.id);
    setCurrentStep(BlogStep.KEYWORD_RESEARCH);
    setCompletedSteps(new Set());
    setCurrentView(AppView.CREATE_BLOG);
  }, []);

  const handleEditPost = useCallback((postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    setActivePostId(postId);

    // Determine which step to start on based on post state
    const completed = new Set<BlogStep>();
    let step = BlogStep.KEYWORD_RESEARCH;

    if (post.selectedKeyword) {
      completed.add(BlogStep.KEYWORD_RESEARCH);
      step = BlogStep.TITLE_GENERATION;
    }
    if (post.selectedTitle) {
      completed.add(BlogStep.TITLE_GENERATION);
      step = BlogStep.BLOG_WRITING;
    }
    if (post.content) {
      completed.add(BlogStep.BLOG_WRITING);
      step = BlogStep.SEO_OPTIMIZATION;
    }
    if (post.seoScore) {
      completed.add(BlogStep.SEO_OPTIMIZATION);
      step = BlogStep.EXPORT;
    }
    if (post.status === 'optimized' || post.status === 'published') {
      completed.add(BlogStep.EXPORT);
    }

    setCompletedSteps(completed);
    setCurrentStep(step);
    setCurrentView(AppView.CREATE_BLOG);
  }, [posts]);

  const handlePreviewPost = useCallback((postId: string) => {
    setActivePostId(postId);
    setCurrentView(AppView.PREVIEW_BLOG);
  }, []);

  const handleDeletePost = useCallback((postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
    setClusters(prev => prev.map(c => ({
      ...c,
      postIds: c.postIds.filter(id => id !== postId),
      pillarPostId: c.pillarPostId === postId ? null : c.pillarPostId,
    })));
    if (activePostId === postId) {
      setActivePostId(null);
      setCurrentView(AppView.DASHBOARD);
    }
  }, [activePostId]);

  const handleNextStep = useCallback(() => {
    setCompletedSteps(prev => new Set([...prev, currentStep]));
    setCurrentStep(prev => Math.min(prev + 1, BlogStep.EXPORT) as BlogStep);
  }, [currentStep]);

  const handlePrevStep = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, BlogStep.KEYWORD_RESEARCH) as BlogStep);
  }, []);

  const handleNavigate = useCallback((view: AppView) => {
    setCurrentView(view);
    if (view === AppView.CREATE_BLOG && !activePostId) {
      handleCreateNew();
    }
  }, [activePostId, handleCreateNew]);

  return (
    <Layout
      currentView={currentView}
      onNavigate={handleNavigate}
      blogCount={posts.length}
    >
      {/* Dashboard */}
      {currentView === AppView.DASHBOARD && (
        <Dashboard
          posts={posts}
          clusters={clusters}
          onCreateNew={handleCreateNew}
          onEditPost={handleEditPost}
          onPreviewPost={handlePreviewPost}
          onDeletePost={handleDeletePost}
          onViewClusters={() => setCurrentView(AppView.TOPIC_CLUSTERS)}
        />
      )}

      {/* Blog Creation Workflow */}
      {currentView === AppView.CREATE_BLOG && activePost && (
        <>
          <StepIndicator
            currentStep={currentStep}
            completedSteps={completedSteps}
            onStepClick={setCurrentStep}
          />

          {currentStep === BlogStep.KEYWORD_RESEARCH && (
            <KeywordResearch
              post={activePost}
              onUpdate={updateActivePost}
              onNext={handleNextStep}
            />
          )}

          {currentStep === BlogStep.TITLE_GENERATION && (
            <TitleGenerator
              post={activePost}
              onUpdate={updateActivePost}
              onNext={handleNextStep}
              onPrev={handlePrevStep}
            />
          )}

          {currentStep === BlogStep.BLOG_WRITING && (
            <BlogWriter
              post={activePost}
              onUpdate={updateActivePost}
              onNext={handleNextStep}
              onPrev={handlePrevStep}
              existingPosts={posts}
            />
          )}

          {currentStep === BlogStep.SEO_OPTIMIZATION && (
            <SEOOptimizer
              post={activePost}
              onUpdate={updateActivePost}
              onNext={handleNextStep}
              onPrev={handlePrevStep}
            />
          )}

          {currentStep === BlogStep.EXPORT && (
            <ExportPanel
              post={activePost}
              onPrev={handlePrevStep}
              onPreview={() => setCurrentView(AppView.PREVIEW_BLOG)}
            />
          )}
        </>
      )}

      {/* Blog Preview */}
      {currentView === AppView.PREVIEW_BLOG && activePost && (
        <BlogPreview
          post={activePost}
          onBack={() => {
            if (activePost.seoScore) {
              setCurrentStep(BlogStep.EXPORT);
              setCurrentView(AppView.CREATE_BLOG);
            } else {
              setCurrentView(AppView.DASHBOARD);
            }
          }}
        />
      )}

      {/* Topic Clusters */}
      {currentView === AppView.TOPIC_CLUSTERS && (
        <TopicClusters
          posts={posts}
          clusters={clusters}
          onUpdateClusters={setClusters}
          onBack={() => setCurrentView(AppView.DASHBOARD)}
          onEditPost={handleEditPost}
        />
      )}
    </Layout>
  );
};

export default App;
