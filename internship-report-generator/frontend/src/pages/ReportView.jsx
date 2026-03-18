import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import toast from 'react-hot-toast';

const isNonEmptyObject = (val) => (
  val && typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length > 0
);

const humanizeKey = (key = '') => key
  .replace(/_/g, ' ')
  .replace(/([a-z])([A-Z])/g, '$1 $2')
  .replace(/^./, (c) => c.toUpperCase());

const getCoverSettings = (content = {}) => {
  const raw = content?.__cover;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { logoCount: 2, logos: [] };
  }

  const parsedCount = Number(raw.logoCount);
  const logoCount = Number.isFinite(parsedCount)
    ? Math.max(0, Math.min(4, parsedCount))
    : 2;

  const logos = Array.isArray(raw.logos) ? raw.logos.filter((v) => typeof v === 'string') : [];
  return { logoCount, logos };
};

const getLayoutSettings = (content = {}, report = null) => {
  const raw = content?.__layout;
  const defaults = {
    showHeader: true,
    showFooter: true,
    headerLeft: report?.user?.name || 'Internship Report',
    headerRight: report?.projectTitle || report?.major?.name || 'Project',
    footerText: 'Prepared as part of internship academic submission',
    logoPosition: 'top',
  };

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return defaults;
  }

  return {
    showHeader: raw.showHeader !== false,
    showFooter: raw.showFooter !== false,
    headerLeft: typeof raw.headerLeft === 'string' ? raw.headerLeft : defaults.headerLeft,
    headerRight: typeof raw.headerRight === 'string' ? raw.headerRight : defaults.headerRight,
    footerText: typeof raw.footerText === 'string' ? raw.footerText : defaults.footerText,
    logoPosition: ['top', 'below-title', 'bottom'].includes(raw.logoPosition) ? raw.logoPosition : defaults.logoPosition,
  };
};

const getSectionImagesMap = (content = {}) => {
  const raw = content?.__sectionImages;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }

  const output = {};
  Object.entries(raw).forEach(([key, images]) => {
    if (!Array.isArray(images)) return;
    output[key] = images
      .filter((img) => img && typeof img === 'object')
      .map((img) => ({
        src: typeof img.src === 'string' ? img.src : '',
        caption: typeof img.caption === 'string' ? img.caption : '',
        placement: img.placement === 'after' ? 'after' : 'before',
      }))
      .filter((img) => img.src);
  });

  return output;
};

const getFilenameFromDisposition = (headerValue) => {
  if (!headerValue || typeof headerValue !== 'string') return null;
  const match = headerValue.match(/filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i);
  const encoded = match?.[1];
  const plain = match?.[2];
  if (encoded) {
    try {
      return decodeURIComponent(encoded);
    } catch {
      return encoded;
    }
  }
  return plain || null;
};

export default function ReportView() {
  const { id } = useParams();
  const nav = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [content, setContent] = useState({});
  const [sections, setSections] = useState([]);
  const [activeTab, setActiveTab] = useState('edit'); // 'edit' | 'preview'
  const [previewPdfUrl, setPreviewPdfUrl] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');

  // Poll for report status
  useEffect(() => {
    let interval;

    const fetchReport = async () => {
      try {
        const { data } = await API.get(`/reports/${id}`);
        setReport(data);

        if (data.status === 'generated' || data.status === 'edited' || data.status === 'final') {
          const edited = isNonEmptyObject(data.editedContent) ? data.editedContent : null;
          const generated = isNonEmptyObject(data.generatedContent) ? data.generatedContent : null;
          const finalContent = edited || generated || {};

          const majorSections = Array.isArray(data.major?.reportSections)
            ? data.major.reportSections.filter((s) => s?.key)
            : [];

          const fallbackSections = Object.keys(finalContent)
            .filter((key) => !key.startsWith('__'))
            .map((key) => ({
            key,
            title: humanizeKey(key),
            description: '',
            }));

          setContent(finalContent);
          setSections(majorSections.length ? majorSections : fallbackSections);
          clearInterval(interval);
        }

        if (data.status === 'error') {
          clearInterval(interval);
        }
      } catch (err) {
        toast.error('Failed to load report');
        clearInterval(interval);
      }
      setLoading(false);
    };

    fetchReport();
    interval = setInterval(fetchReport, 3000); // poll every 3s

    return () => clearInterval(interval);
  }, [id]);

  const updateSection = (key, value) => {
    setContent(prev => ({ ...prev, [key]: value }));
  };

  const { logoCount, logos } = getCoverSettings(content);
  const layout = getLayoutSettings(content, report);
  const sectionImagesMap = getSectionImagesMap(content);

  const updateLogoCount = (value) => {
    const nextCount = Math.max(0, Math.min(4, Number(value) || 0));
    setContent((prev) => {
      const current = getCoverSettings(prev);
      return {
        ...prev,
        __cover: {
          ...current,
          logoCount: nextCount,
          logos: current.logos.slice(0, nextCount),
        },
      };
    });
  };

  const updateLayout = (partial) => {
    setContent((prev) => {
      const current = getLayoutSettings(prev, report);
      return {
        ...prev,
        __layout: {
          ...current,
          ...partial,
        },
      };
    });
  };

  const updateLogoFile = (index, file) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;

      setContent((prev) => {
        const current = getCoverSettings(prev);
        const nextLogos = [...current.logos];
        nextLogos[index] = dataUrl;
        return {
          ...prev,
          __cover: {
            ...current,
            logoCount: current.logoCount,
            logos: nextLogos.slice(0, current.logoCount),
          },
        };
      });
    };
    reader.onerror = () => {
      toast.error('Logo upload failed');
    };
    reader.readAsDataURL(file);
  };

  const removeLogoFile = (index) => {
    setContent((prev) => {
      const current = getCoverSettings(prev);
      const nextLogos = [...current.logos];
      nextLogos[index] = '';
      return {
        ...prev,
        __cover: {
          ...current,
          logos: nextLogos,
        },
      };
    });
  };

  const uploadSectionImage = (sectionKey, file) => {
    if (!file || !sectionKey) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;

      setContent((prev) => {
        const currentMap = getSectionImagesMap(prev);
        const currentList = Array.isArray(currentMap[sectionKey]) ? [...currentMap[sectionKey]] : [];
        currentList.push({ src: dataUrl, caption: '', placement: 'before' });

        return {
          ...prev,
          __sectionImages: {
            ...currentMap,
            [sectionKey]: currentList,
          },
        };
      });
    };
    reader.onerror = () => toast.error('Image upload failed');
    reader.readAsDataURL(file);
  };

  const updateSectionImageMeta = (sectionKey, imageIndex, patch) => {
    setContent((prev) => {
      const currentMap = getSectionImagesMap(prev);
      const currentList = Array.isArray(currentMap[sectionKey]) ? [...currentMap[sectionKey]] : [];
      if (!currentList[imageIndex]) return prev;

      currentList[imageIndex] = { ...currentList[imageIndex], ...patch };

      return {
        ...prev,
        __sectionImages: {
          ...currentMap,
          [sectionKey]: currentList,
        },
      };
    });
  };

  const removeSectionImage = (sectionKey, imageIndex) => {
    setContent((prev) => {
      const currentMap = getSectionImagesMap(prev);
      const currentList = Array.isArray(currentMap[sectionKey]) ? [...currentMap[sectionKey]] : [];
      const nextList = currentList.filter((_, idx) => idx !== imageIndex);

      return {
        ...prev,
        __sectionImages: {
          ...currentMap,
          [sectionKey]: nextList,
        },
      };
    });
  };

  const saveContent = async () => {
    setSaving(true);
    try {
      await API.put(`/reports/${id}/content`, { editedContent: content });
      toast.success('Saved! ✅');
    } catch (err) {
      toast.error('Save failed');
    }
    setSaving(false);
  };

  useEffect(() => {
    if (!report || loading) return undefined;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setPreviewLoading(true);
      setPreviewError('');
      try {
        const { data: blob } = await API.post(
          `/reports/${id}/pdf-preview`,
          { editedContent: content },
          { responseType: 'blob' }
        );

        if (cancelled) return;
        const nextUrl = URL.createObjectURL(blob);
        setPreviewPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return nextUrl;
        });
      } catch (err) {
        if (!cancelled) {
          const message = err?.response?.data?.message || err?.message || 'Failed to render PDF preview';
          setPreviewError(message);
        }
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    }, 700);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [id, report, content, loading]);

  useEffect(() => {
    return () => {
      if (previewPdfUrl) {
        URL.revokeObjectURL(previewPdfUrl);
      }
    };
  }, [previewPdfUrl]);

  const downloadPDF = async () => {
    try {
      const { data: blob, headers } = await API.post(`/reports/${id}/pdf-preview`, {
        editedContent: content,
      }, {
        responseType: 'blob',
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const serverFilename = getFilenameFromDisposition(headers?.['content-disposition']);
      a.download = serverFilename || `${report?.projectTitle || report?.major?.name || 'Internship'}_Report.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('PDF downloaded! 📥');
    } catch (err) {
      toast.error(`PDF generation failed${err?.message ? `: ${err.message}` : ''}`);
      console.error(err);
    }
  };

  /* ── LOADING STATE ── */
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-600 animate-spin" />
          </div>
          <p className="text-gray-500 font-medium">Loading report...</p>
        </div>
      </div>
    );
  }

  /* ── GENERATING STATE ── */
  if (report?.status === 'generating' || report?.status === 'pending') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="card text-center max-w-md mx-auto">
          <div className="text-6xl mb-4 animate-bounce">🤖</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">AI is writing your report...</h2>
          <p className="text-gray-500 mb-4">This usually takes 30-60 seconds. Don't close this page!</p>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full animate-pulse" style={{ width: '60%' }} />
          </div>
          <p className="text-xs text-gray-400 mt-4">Auto-refreshing every 3 seconds...</p>
        </div>
      </div>
    );
  }

  /* ── ERROR STATE ── */
  if (report?.status === 'error') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="card text-center max-w-md mx-auto">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-xl font-bold text-red-600 mb-2">Generation Failed</h2>
          <p className="text-gray-500 mb-4">{report.errorMessage || 'Something went wrong. Try again.'}</p>
          <button onClick={() => nav('/new-report')} className="btn-primary">Try Again</button>
        </div>
      </div>
    );
  }

  /* ── MAIN VIEW: EDIT + PREVIEW ── */
  return (
    <div className="max-w-full mx-auto p-4">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-3">
        <div>
          <h1 className="page-title text-xl">Internship Report</h1>
          <p className="text-sm text-gray-400">{report?.major?.name || 'Major'} • {report?.projectTitle || 'Untitled Project'}</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Mobile tab switcher */}
          <div className="flex sm:hidden bg-gray-100 rounded-lg p-1">
            <button onClick={() => setActiveTab('edit')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${activeTab === 'edit' ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}>
              ✏️ Edit
            </button>
            <button onClick={() => setActiveTab('preview')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${activeTab === 'preview' ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}>
              👁️ Preview
            </button>
          </div>
          <button onClick={saveContent} disabled={saving} className="btn-primary text-sm">
            {saving ? 'Saving...' : '💾 Save'}
          </button>
          <button onClick={downloadPDF} className="btn-secondary text-sm">📥 PDF</button>
        </div>
      </div>

      {/* Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" style={{ minHeight: '80vh' }}>

        {/* LEFT — Editable */}
        <div className={`space-y-4 overflow-y-auto pr-2 ${activeTab === 'preview' ? 'hidden sm:block' : ''}`}
          style={{ maxHeight: '82vh' }}>
          <div className="bg-indigo-50 rounded-xl p-3 text-center text-sm text-indigo-600 font-medium">
            ✏️ Edit sections below — Preview updates live →
          </div>

          <div className="card">
            <h3 className="text-sm font-bold text-gray-700 mb-3">Cover Logos</h3>
            <div className="mb-3">
              <label className="block text-xs text-gray-500 mb-1">How many logos to show in PDF cover?</label>
              <select
                value={logoCount}
                onChange={(e) => updateLogoCount(e.target.value)}
                className="input-field text-sm"
              >
                <option value={0}>0</option>
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
                <option value={4}>4</option>
              </select>
            </div>

            {Array.from({ length: logoCount }).map((_, index) => (
              <div key={index} className="mb-4 border border-gray-200 rounded-lg p-3">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Logo {index + 1}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => updateLogoFile(index, e.target.files?.[0])}
                  className="block w-full text-xs text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-indigo-50 file:text-indigo-700"
                />

                {logos[index] && (
                  <div className="mt-3 flex items-center gap-3">
                    <img src={logos[index]} alt={`Logo ${index + 1}`} className="h-12 w-20 object-contain border rounded bg-white" />
                    <button
                      type="button"
                      onClick={() => removeLogoFile(index)}
                      className="text-xs px-2 py-1 rounded border border-red-200 text-red-600 hover:bg-red-50"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            ))}

            <p className="text-xs text-gray-400">
              If no uploaded logo is provided, cover falls back to college and industry logos when available.
            </p>
          </div>

          <div className="card">
            <h3 className="text-sm font-bold text-gray-700 mb-3">PDF Super Controls</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={layout.showHeader}
                  onChange={(e) => updateLayout({ showHeader: e.target.checked })}
                />
                Show Header
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={layout.showFooter}
                  onChange={(e) => updateLayout({ showFooter: e.target.checked })}
                />
                Show Footer
              </label>
            </div>

            <div className="mb-3">
              <label className="block text-xs text-gray-500 mb-1">Header Left Text</label>
              <input
                value={layout.headerLeft}
                onChange={(e) => updateLayout({ headerLeft: e.target.value })}
                className="input-field text-sm"
                placeholder="Left side header text"
              />
            </div>

            <div className="mb-3">
              <label className="block text-xs text-gray-500 mb-1">Header Right Text</label>
              <input
                value={layout.headerRight}
                onChange={(e) => updateLayout({ headerRight: e.target.value })}
                className="input-field text-sm"
                placeholder="Right side header text"
              />
            </div>

            <div className="mb-3">
              <label className="block text-xs text-gray-500 mb-1">Footer Text</label>
              <input
                value={layout.footerText}
                onChange={(e) => updateLayout({ footerText: e.target.value })}
                className="input-field text-sm"
                placeholder="Footer text"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1">Cover Logo Position</label>
              <select
                value={layout.logoPosition}
                onChange={(e) => updateLayout({ logoPosition: e.target.value })}
                className="input-field text-sm"
              >
                <option value="top">Top (before title)</option>
                <option value="below-title">Below title</option>
                <option value="bottom">Bottom (after details)</option>
              </select>
            </div>
          </div>

          {sections.length === 0 && (
            <div className="card text-center text-gray-500 py-8">
              No section template found for this major. Generate report again after setting major sections.
            </div>
          )}

          {sections.map(sec => (
            <div key={sec.key} className="card">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                {sec.title}
              </label>
              <textarea
                value={content[sec.key] || ''}
                onChange={(e) => updateSection(sec.key, e.target.value)}
                className="input-field min-h-[120px] text-sm leading-relaxed"
                placeholder={`Write ${sec.title} content here...`}
              />

              <div className="mt-4 border-t pt-3">
                <label className="block text-xs font-semibold text-gray-600 mb-2">
                  Add Internship Images in this section
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    uploadSectionImage(sec.key, e.target.files?.[0]);
                    e.target.value = '';
                  }}
                  className="block w-full text-xs text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-indigo-50 file:text-indigo-700"
                />

                {(sectionImagesMap[sec.key] || []).map((img, idx) => (
                  <div key={`${sec.key}-img-${idx}`} className="mt-3 border border-gray-200 rounded-lg p-3">
                    <img src={img.src} alt={`Section ${sec.title} visual ${idx + 1}`} className="w-full max-h-52 object-contain bg-white border rounded" />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                      <select
                        value={img.placement}
                        onChange={(e) => updateSectionImageMeta(sec.key, idx, { placement: e.target.value })}
                        className="input-field text-sm"
                      >
                        <option value="before">Place before text</option>
                        <option value="after">Place after text</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => removeSectionImage(sec.key, idx)}
                        className="text-xs px-2 py-2 rounded border border-red-200 text-red-600 hover:bg-red-50"
                      >
                        Remove Image
                      </button>
                    </div>

                    <input
                      value={img.caption || ''}
                      onChange={(e) => updateSectionImageMeta(sec.key, idx, { caption: e.target.value })}
                      className="input-field text-sm mt-2"
                      placeholder="Optional image caption"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* RIGHT — Live Preview */}
        <div className={`${activeTab === 'edit' ? 'hidden sm:block' : ''}`} style={{ height: '82vh' }}>
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden h-full"
            style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="h-full bg-gray-50 p-4">
              {previewLoading && (
                <div className="h-full flex items-center justify-center text-sm text-gray-500">
                  Rendering PDF preview...
                </div>
              )}

              {!previewLoading && previewError && (
                <div className="h-full flex items-center justify-center p-6 text-sm text-red-600 text-center">
                  {previewError}
                </div>
              )}

              {!previewLoading && !previewError && previewPdfUrl && (
                <iframe
                  title="PDF Preview"
                  src={previewPdfUrl}
                  className="w-full h-full bg-white rounded-lg border border-gray-200"
                />
              )}

              {!previewLoading && !previewError && !previewPdfUrl && (
                <div className="h-full flex items-center justify-center text-sm text-gray-500">
                  Preview will appear here.
                </div>
              )}
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}