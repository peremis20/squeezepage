import React, { useState } from 'react';
import {
  Layers, Plus, ArrowLeft, X, Star, FileText, Link2,
  ChevronDown, ChevronRight, Trash2
} from 'lucide-react';
import type { BlogPost, TopicCluster } from '../types';

interface TopicClustersProps {
  posts: BlogPost[];
  clusters: TopicCluster[];
  onUpdateClusters: (clusters: TopicCluster[]) => void;
  onBack: () => void;
  onEditPost: (postId: string) => void;
}

const TopicClusters: React.FC<TopicClustersProps> = ({
  posts, clusters, onUpdateClusters, onBack, onEditPost
}) => {
  const [showCreate, setShowCreate] = useState(false);
  const [newClusterName, setNewClusterName] = useState('');
  const [expandedCluster, setExpandedCluster] = useState<string | null>(null);
  const [assigningPost, setAssigningPost] = useState<string | null>(null);

  const handleCreateCluster = () => {
    if (!newClusterName.trim()) return;
    const cluster: TopicCluster = {
      id: crypto.randomUUID(),
      name: newClusterName.trim(),
      pillarPostId: null,
      postIds: [],
      keywords: [],
    };
    onUpdateClusters([...clusters, cluster]);
    setNewClusterName('');
    setShowCreate(false);
    setExpandedCluster(cluster.id);
  };

  const handleDeleteCluster = (clusterId: string) => {
    onUpdateClusters(clusters.filter(c => c.id !== clusterId));
  };

  const handleAddPostToCluster = (clusterId: string, postId: string) => {
    onUpdateClusters(clusters.map(c =>
      c.id === clusterId
        ? { ...c, postIds: [...c.postIds.filter(id => id !== postId), postId] }
        : { ...c, postIds: c.postIds.filter(id => id !== postId) }
    ));
    setAssigningPost(null);
  };

  const handleSetPillar = (clusterId: string, postId: string) => {
    onUpdateClusters(clusters.map(c =>
      c.id === clusterId ? { ...c, pillarPostId: c.pillarPostId === postId ? null : postId } : c
    ));
  };

  const handleRemovePostFromCluster = (clusterId: string, postId: string) => {
    onUpdateClusters(clusters.map(c =>
      c.id === clusterId
        ? { ...c, postIds: c.postIds.filter(id => id !== postId), pillarPostId: c.pillarPostId === postId ? null : c.pillarPostId }
        : c
    ));
  };

  const unclusteredPosts = posts.filter(
    p => !clusters.some(c => c.postIds.includes(p.id))
  );

  const getPost = (id: string) => posts.find(p => p.id === id);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Layers className="w-6 h-6 text-purple-600" />
              Topic Clusters
            </h2>
            <p className="text-gray-500 mt-1">Group related posts to build topical authority and strengthen internal linking</p>
          </div>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Cluster
        </button>
      </div>

      {/* Create Cluster Form */}
      {showCreate && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6 shadow-sm">
          <div className="flex gap-3">
            <input
              type="text"
              value={newClusterName}
              onChange={e => setNewClusterName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreateCluster()}
              placeholder="Cluster name (e.g., 'AI Productivity Tools', 'Home Fitness Basics')"
              className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900"
              autoFocus
            />
            <button
              onClick={handleCreateCluster}
              disabled={!newClusterName.trim()}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Create
            </button>
            <button
              onClick={() => setShowCreate(false)}
              className="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Cluster List */}
      {clusters.length === 0 && !showCreate && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 shadow-sm text-center">
          <Layers className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Topic Clusters Yet</h3>
          <p className="text-gray-500 text-sm mb-4 max-w-md mx-auto">
            Create topic clusters to group related blog posts. This helps search engines understand your site's topical authority and improves internal linking.
          </p>
          <button
            onClick={() => setShowCreate(true)}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create First Cluster
          </button>
        </div>
      )}

      <div className="space-y-4 mb-8">
        {clusters.map(cluster => {
          const clusterPosts = cluster.postIds.map(getPost).filter(Boolean) as BlogPost[];
          const isExpanded = expandedCluster === cluster.id;

          return (
            <div key={cluster.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandedCluster(isExpanded ? null : cluster.id)}
              >
                <div className="flex items-center gap-3">
                  {isExpanded ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
                  <Layers className="w-5 h-5 text-purple-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">{cluster.name}</h3>
                    <p className="text-xs text-gray-500">{clusterPosts.length} posts • {cluster.pillarPostId ? '1 pillar' : 'No pillar post'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={e => { e.stopPropagation(); setAssigningPost(cluster.id); }}
                    className="text-xs px-3 py-1.5 bg-purple-100 text-purple-700 hover:bg-purple-200 rounded-lg font-medium transition-colors"
                  >
                    <Plus className="w-3 h-3 inline mr-1" />
                    Add Post
                  </button>
                  <button
                    onClick={e => { e.stopPropagation(); handleDeleteCluster(cluster.id); }}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Assign Post Dropdown */}
              {assigningPost === cluster.id && (
                <div className="px-4 pb-4 border-t border-gray-100 pt-3">
                  <p className="text-xs font-medium text-gray-500 mb-2">Select a post to add:</p>
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {posts.filter(p => !cluster.postIds.includes(p.id)).map(p => (
                      <button
                        key={p.id}
                        onClick={() => handleAddPostToCluster(cluster.id, p.id)}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-purple-50 text-sm text-gray-700 transition-colors"
                      >
                        {p.selectedTitle || 'Untitled'} {p.selectedKeyword && <span className="text-purple-500">({p.selectedKeyword.keyword})</span>}
                      </button>
                    ))}
                    {posts.filter(p => !cluster.postIds.includes(p.id)).length === 0 && (
                      <p className="text-xs text-gray-400 px-3 py-2">All posts are already in this cluster</p>
                    )}
                  </div>
                  <button
                    onClick={() => setAssigningPost(null)}
                    className="mt-2 text-xs text-gray-500 hover:text-gray-700"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {/* Cluster Posts */}
              {isExpanded && clusterPosts.length > 0 && (
                <div className="border-t border-gray-100">
                  {clusterPosts.map(p => (
                    <div key={p.id} className="px-4 py-3 flex items-center justify-between hover:bg-gray-50 border-b border-gray-50 last:border-0">
                      <div className="flex items-center gap-3">
                        {cluster.pillarPostId === p.id ? (
                          <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                        ) : (
                          <FileText className="w-4 h-4 text-gray-400" />
                        )}
                        <div>
                          <span className="text-sm font-medium text-gray-900">{p.selectedTitle || 'Untitled'}</span>
                          {cluster.pillarPostId === p.id && (
                            <span className="ml-2 text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">Pillar</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleSetPillar(cluster.id, p.id)}
                          className={`p-1.5 rounded transition-colors ${
                            cluster.pillarPostId === p.id
                              ? 'text-amber-500 hover:bg-amber-50'
                              : 'text-gray-400 hover:text-amber-500 hover:bg-amber-50'
                          }`}
                          title="Set as pillar content"
                        >
                          <Star className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEditPost(p.id)}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                          title="Edit"
                        >
                          <Link2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleRemovePostFromCluster(cluster.id, p.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Remove from cluster"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {isExpanded && clusterPosts.length === 0 && (
                <div className="border-t border-gray-100 p-6 text-center text-gray-400 text-sm">
                  No posts in this cluster yet. Click "Add Post" to assign blog posts.
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Unclustered Posts */}
      {unclusteredPosts.length > 0 && (
        <div className="bg-amber-50 rounded-xl border border-amber-200 p-5">
          <h4 className="font-semibold text-amber-900 mb-3 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Unclustered Posts ({unclusteredPosts.length})
          </h4>
          <div className="space-y-2">
            {unclusteredPosts.map(p => (
              <div key={p.id} className="flex items-center gap-3 text-sm">
                <FileText className="w-4 h-4 text-amber-500" />
                <span className="text-amber-900">{p.selectedTitle || 'Untitled'}</span>
                {p.selectedKeyword && (
                  <span className="text-xs text-amber-600">({p.selectedKeyword.keyword})</span>
                )}
              </div>
            ))}
          </div>
          <p className="text-xs text-amber-700 mt-3">
            Assign these posts to topic clusters to improve your site's topical authority and internal linking structure.
          </p>
        </div>
      )}
    </div>
  );
};

export default TopicClusters;
