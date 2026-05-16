import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Trash2, FileText, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

interface Title {
  id: string;
  user_id: string;
  title_text: string;
  status: 'ACCEPTED' | 'FLAGGED' | 'PENDING';
  similarity_score: number;
  created_at: string;
}

const TitleList: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [titles, setTitles] = useState<Title[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const [selectedTitles, setSelectedTitles] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'ACCEPTED' | 'FLAGGED'>('ALL');

  const isAdmin = (user as any)?.role === 'ADMIN';

  useEffect(() => { fetchTitles(); }, []);

  const fetchTitles = async () => {
    try {
      const response = await api.get('/titles');
      setTitles(response.data);
    } catch {
      toast.error('Failed to load titles');
    } finally {
      setLoading(false);
    }
  };

  const deleteTitle = async (id: string) => {
    if (!confirm('Are you sure you want to delete this title?')) return;
    setDeleteLoading(id);
    try {
      await api.delete(`/titles/${id}`);
      setTitles(prev => prev.filter(t => t.id !== id));
      setSelectedTitles(prev => prev.filter(tid => tid !== id));
      toast.success('Title deleted');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete title');
    } finally {
      setDeleteLoading(null);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedTitles(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedTitles([]);
    } else {
      setSelectedTitles(filtered.map(t => t.id));
    }
    setSelectAll(!selectAll);
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selectedTitles.length} titles?`)) return;
    try {
      await api.post('/titles/bulk-delete', { ids: selectedTitles });
      setTitles(prev => prev.filter(t => !selectedTitles.includes(t.id)));
      setSelectedTitles([]);
      setSelectAll(false);
      toast.success('Selected titles deleted');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Bulk delete failed');
    }
  };

  const filtered = titles
    .filter(t => filter === 'ALL' || t.status === filter)
    .filter(t => search === '' || t.title_text.toLowerCase().includes(search.toLowerCase()));

  if (loading) {
    return (
      <div className="page-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)' }}>
        <span className="spinner" />
        Loading titles…
      </div>
    );
  }

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Header */}
      <div className="page-header" style={{ marginBottom: '2.5rem' }}>
        <div className="page-header-left">
          <h1 style={{ fontSize: '1.75rem' }}>Submitted Titles</h1>
          <p style={{ fontSize: '1rem', marginTop: '0.25rem' }}>History of all your similarity checks.</p>
        </div>
        <Link to="/titles/new">
          <button className="btn btn-primary" style={{ padding: '0.6rem 1.25rem' }}>
            <Plus size={16} /> New Title
          </button>
        </Link>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div style={{ position: 'relative', flex: 1, maxWidth: 420 }}>
          <Search size={16} style={{
            position: 'absolute', left: '0.875rem', top: '50%',
            transform: 'translateY(-50%)', color: 'var(--text-tertiary)',
            pointerEvents: 'none',
          }} />
          <input
            className="search-input"
            style={{ paddingLeft: '2.75rem', width: '100%', height: '2.5rem' }}
            placeholder="Search titles…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={e => setFilter(e.target.value as typeof filter)}
          style={{
            padding: '0.5rem 0.75rem',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.875rem',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            color: 'var(--text-primary)',
          }}
        >
          <option value="ALL">All Status</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="FLAGGED">Flagged</option>
        </select>

        {/* Bulk delete (admin) */}
        {isAdmin && selectedTitles.length > 0 && (
          <button className="btn btn-danger" onClick={handleBulkDelete}>
            <Trash2 size={14} /> Delete ({selectedTitles.length})
          </button>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="table-card" style={{ padding: '3rem', textAlign: 'center' }}>
          <FileText size={40} style={{ color: 'var(--text-tertiary)', opacity: 0.4, marginBottom: '1rem' }} />
          <p style={{ marginBottom: '1rem' }}>
            {search || filter !== 'ALL' ? 'No titles match your filters.' : 'No titles submitted yet.'}
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/titles/new')}>
            <Plus size={14} /> Submit First Title
          </button>
        </div>
      ) : (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                {isAdmin && (
                  <th style={{ width: 40 }}>
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={handleSelectAll}
                      style={{ cursor: 'pointer', accentColor: 'var(--accent-primary)' }}
                    />
                  </th>
                )}
                <th>Title</th>
                <th>Status</th>
                <th>Similarity</th>
                <th>Date-Time</th>
                <th style={{ width: 60 }} />
              </tr>
            </thead>
            <tbody>
              {filtered.map(title => {
                const canDelete = isAdmin || title.user_id === user?.id;
                return (
                  <tr key={title.id}>
                    {isAdmin && (
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedTitles.includes(title.id)}
                          onChange={() => toggleSelect(title.id)}
                          style={{ cursor: 'pointer', accentColor: 'var(--accent-primary)' }}
                        />
                      </td>
                    )}
                    <td style={{ maxWidth: 360 }}>
                      <div className="truncate" style={{ fontWeight: 500 }}>
                        {title.title_text}
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${title.status === 'ACCEPTED' ? 'success' : 'error'}`}>
                        {title.status}
                      </span>
                    </td>
                    <td>
                      {title.similarity_score >= 0 ? (
                        <span style={{
                          fontWeight: 600,
                          fontSize: '0.85rem',
                          color: title.status === 'ACCEPTED' ? 'var(--success)' : 'var(--error)',
                        }}>
                          {(title.similarity_score * 100).toFixed(1)}%
                        </span>
                      ) : '—'}
                    </td>
                    <td style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                      {(() => {
                        const date = new Date(title.created_at);
                        const day = String(date.getDate()).padStart(2, '0');
                        const month = String(date.getMonth() + 1).padStart(2, '0');
                        const year = date.getFullYear();
                        let hours = date.getHours();
                        const minutes = String(date.getMinutes()).padStart(2, '0');
                        const ampm = hours >= 12 ? 'PM' : 'AM';
                        hours = hours % 12;
                        hours = hours ? hours : 12;
                        return `${day}/${month}/${year} • ${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
                      })()}
                    </td>
                    <td>
                      {canDelete && (
                        <button
                          className="btn btn-icon btn-danger"
                          onClick={() => deleteTitle(title.id)}
                          disabled={deleteLoading === title.id}
                          title="Delete title"
                        >
                          {deleteLoading === title.id
                            ? <span className="spinner" style={{ width: 14, height: 14 }} />
                            : <Trash2 size={14} />
                          }
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TitleList;
