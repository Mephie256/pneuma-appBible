// This is the MISSING verse rendering section that should be between lines 1604-1608
// Temporary file to show what's missing

export const VerseContentSection = () => `
          {/* Main Reading Area */}
          <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
            {verses.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p className="text-lg">No verses available for this chapter yet.</p>
                <p className="text-sm mt-2">Add verses from the admin panel.</p>
              </div>
            ) : (
              <div className="max-w-4xl mx-auto space-y-4">
                {verses.map((verse) => {
                  const isHighlighted = highlights.some(h => h.verse_id === verse.id);
                  const hasNote = notes.some(n => n.verse_id === verse.id);
                  const verseHighlight = highlights.find(h => h.verse_id === verse.id);

                  return (
                    <div
                      key={verse.id}
                      data-verse-id={verse.id}
                      data-verse-number={verse.verse_number}
                      className={\`verse-container relative group rounded-lg p-4 transition-all \${
                        isHighlighted
                          ? highlightColors[verseHighlight?.color || 'yellow']
                          : 'hover:bg-gray-50'
                      } \${
                        selectedVerses.includes(verse.id)
                          ? 'ring-2 ring-blue-400 bg-blue-50'
                          : ''
                      }\`}
                      onClick={() => handleVerseClick(verse.id)}
                    >
                      {/* Verse Number */}
                      <span className="verse-number inline-block w-8 text-sm font-semibold text-blue-600 mr-2">
                        {verse.verse_number}
                      </span>

                      {/* Verse Text */}
                      <div className="inline">
                        {language === 'english' && verse.en_text && (
                          <span
                            className="verse-text text-gray-800 leading-relaxed"
                            style={{ fontSize: \`\${fontSize}px\` }}
                            dangerouslySetInnerHTML={{ __html: verse.en_text }}
                          />
                        )}
                        {language === 'luganda' && verse.lu_text && (
                          <span
                            className="verse-text text-gray-800 leading-relaxed"
                            style={{ fontSize: \`\${fontSize}px\` }}
                            dangerouslySetInnerHTML={{ __html: verse.lu_text }}
                          />
                        )}
                        {language === 'bilingual' && (
                          <div className="space-y-2">
                            {verse.en_text && (
                              <div
                                className="verse-text text-gray-800 leading-relaxed"
                                style={{ fontSize: \`\${fontSize}px\` }}
                                dangerouslySetInnerHTML={{ __html: verse.en_text }}
                              />
                            )}
                            {verse.lu_text && (
                              <div
                                className="verse-text text-gray-700 leading-relaxed italic"
                                style={{ fontSize: \`\${fontSize - 1}px\` }}
                                dangerouslySetInnerHTML={{ __html: verse.lu_text }}
                              />
                            )}
                          </div>
                        )}
                      </div>

                      {/* Verse Actions (visible on hover) */}
                      <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                        {hasNote && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const note = notes.find(n => n.verse_id === verse.id);
                              if (note) {
                                setCurrentNote(note);
                                setShowNoteModal(true);
                              }
                            }}
                            className="p-1.5 rounded bg-yellow-100 hover:bg-yellow-200 text-yellow-700"
                            title="View note"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M13 7H7v6h6V7z" />
                              <path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5zm2 0h10v10H5V5z" clipRule="evenodd" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
`;
