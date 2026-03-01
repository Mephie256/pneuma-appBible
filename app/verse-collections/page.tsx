'use client';

import { useState, useEffect } from 'react';
import { Plus, BookMarked, Trash2, Edit2, X } from 'lucide-react';

interface Collection {
  id: number;
  name: string;
  description: string;
  verse_count: number;
  created_at: string;
}

interface Verse {
  id: number;
  book: string;
  chapter: number;
  verse: number;
  text: string;
  added_at: string;
}

export default function VerseCollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null);
  const [verses, setVerses] = useState<Verse[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isAddVerseModalOpen, setIsAddVerseModalOpen] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [newCollectionDescription, setNewCollectionDescription] = useState('');
  const [newVerse, setNewVerse] = useState({ book: '', chapter: '', verse: '', text: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCollections();
  }, []);

  useEffect(() => {
    if (selectedCollection) {
      fetchVerses(selectedCollection.id);
    }
  }, [selectedCollection]);

  const fetchCollections = async () => {
    try {
      const response = await fetch('/api/verse-collections?userEmail=demo@example.com');
      const data = await response.json();
      setCollections(data.collections || []);
    } catch (error) {
      console.error('Error fetching collections:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVerses = async (collectionId: number) => {
    try {
      const response = await fetch(`/api/verse-collections/${collectionId}/verses`);
      const data = await response.json();
      setVerses(data.verses || []);
    } catch (error) {
      console.error('Error fetching verses:', error);
    }
  };

  const createCollection = async () => {
    if (!newCollectionName.trim()) return;

    try {
      const response = await fetch('/api/verse-collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCollectionName,
          description: newCollectionDescription,
          userEmail: 'demo@example.com'
        })
      });

      if (response.ok) {
        setNewCollectionName('');
        setNewCollectionDescription('');
        setIsCreateModalOpen(false);
        fetchCollections();
      }
    } catch (error) {
      console.error('Error creating collection:', error);
    }
  };

  const deleteCollection = async (id: number) => {
    if (!confirm('Are you sure you want to delete this collection?')) return;

    try {
      await fetch(`/api/verse-collections?id=${id}`, { method: 'DELETE' });
      fetchCollections();
      if (selectedCollection?.id === id) {
        setSelectedCollection(null);
        setVerses([]);
      }
    } catch (error) {
      console.error('Error deleting collection:', error);
    }
  };

  const addVerseToCollection = async () => {
    if (!selectedCollection || !newVerse.book || !newVerse.chapter || !newVerse.verse) return;

    try {
      const response = await fetch(`/api/verse-collections/${selectedCollection.id}/verses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVerse)
      });

      if (response.ok) {
        setNewVerse({ book: '', chapter: '', verse: '', text: '' });
        setIsAddVerseModalOpen(false);
        fetchVerses(selectedCollection.id);
        fetchCollections();
      }
    } catch (error) {
      console.error('Error adding verse:', error);
    }
  };

  const removeVerse = async (verseId: number) => {
    if (!selectedCollection) return;

    try {
      await fetch(`/api/verse-collections/${selectedCollection.id}/verses?verseId=${verseId}`, {
        method: 'DELETE'
      });
      fetchVerses(selectedCollection.id);
      fetchCollections();
    } catch (error) {
      console.error('Error removing verse:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 flex items-center justify-center">
        <div className="text-amber-900">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-amber-900 mb-2">Verse Collections</h1>
          <p className="text-amber-700">Organize and save your favorite Bible verses</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Collections List */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-amber-900">My Collections</h2>
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="p-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>

              <div className="space-y-2">
                {collections.length === 0 ? (
                  <p className="text-amber-600 text-sm">No collections yet. Create one to get started!</p>
                ) : (
                  collections.map(collection => (
                    <div
                      key={collection.id}
                      onClick={() => setSelectedCollection(collection)}
                      className={`p-4 rounded-lg cursor-pointer transition-all ${
                        selectedCollection?.id === collection.id
                          ? 'bg-amber-100 border-2 border-amber-600'
                          : 'bg-amber-50 hover:bg-amber-100'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-amber-900">{collection.name}</h3>
                          <p className="text-sm text-amber-600 mt-1">{collection.description}</p>
                          <p className="text-xs text-amber-500 mt-2">
                            {collection.verse_count} {collection.verse_count === 1 ? 'verse' : 'verses'}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteCollection(collection.id);
                          }}
                          className="p-1 text-red-500 hover:bg-red-50 rounded"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Verses in Collection */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              {selectedCollection ? (
                <>
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h2 className="text-2xl font-semibold text-amber-900">{selectedCollection.name}</h2>
                      <p className="text-amber-600 mt-1">{selectedCollection.description}</p>
                    </div>
                    <button
                      onClick={() => setIsAddVerseModalOpen(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                    >
                      <Plus size={20} />
                      Add Verse
                    </button>
                  </div>

                  <div className="space-y-4">
                    {verses.length === 0 ? (
                      <p className="text-amber-600 text-center py-8">No verses in this collection yet.</p>
                    ) : (
                      verses.map(verse => (
                        <div key={verse.id} className="p-4 bg-amber-50 rounded-lg">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <BookMarked size={16} className="text-amber-600" />
                                <span className="font-semibold text-amber-900">
                                  {verse.book} {verse.chapter}:{verse.verse}
                                </span>
                              </div>
                              {verse.text && <p className="text-amber-800 italic">{verse.text}</p>}
                            </div>
                            <button
                              onClick={() => removeVerse(verse.id)}
                              className="p-1 text-red-500 hover:bg-red-50 rounded ml-4"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-16 text-amber-600">
                  <BookMarked size={48} className="mx-auto mb-4 opacity-50" />
                  <p>Select a collection to view its verses</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Create Collection Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-amber-900">Create New Collection</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-amber-600 hover:text-amber-800">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-amber-900 mb-1">Collection Name *</label>
                <input
                  type="text"
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  placeholder="e.g., Verses of Hope"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-amber-900 mb-1">Description</label>
                <textarea
                  value={newCollectionDescription}
                  onChange={(e) => setNewCollectionDescription(e.target.value)}
                  className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  placeholder="Describe your collection..."
                  rows={3}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-amber-300 text-amber-700 rounded-lg hover:bg-amber-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={createCollection}
                  className="flex-1 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Verse Modal */}
      {isAddVerseModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-amber-900">Add Verse</h3>
              <button onClick={() => setIsAddVerseModalOpen(false)} className="text-amber-600 hover:text-amber-800">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-amber-900 mb-1">Book *</label>
                <input
                  type="text"
                  value={newVerse.book}
                  onChange={(e) => setNewVerse({ ...newVerse, book: e.target.value })}
                  className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  placeholder="e.g., John"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-amber-900 mb-1">Chapter *</label>
                  <input
                    type="number"
                    value={newVerse.chapter}
                    onChange={(e) => setNewVerse({ ...newVerse, chapter: e.target.value })}
                    className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    placeholder="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-amber-900 mb-1">Verse *</label>
                  <input
                    type="number"
                    value={newVerse.verse}
                    onChange={(e) => setNewVerse({ ...newVerse, verse: e.target.value })}
                    className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    placeholder="1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-amber-900 mb-1">Verse Text (Optional)</label>
                <textarea
                  value={newVerse.text}
                  onChange={(e) => setNewVerse({ ...newVerse, text: e.target.value })}
                  className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  placeholder="Enter the verse text..."
                  rows={3}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setIsAddVerseModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-amber-300 text-amber-700 rounded-lg hover:bg-amber-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={addVerseToCollection}
                  className="flex-1 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
