import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/Button';
import { toast } from 'react-toastify';
import { ArrowLeft, Sparkles } from 'lucide-react';
import Input from '../components/Input';

const NewTitle: React.FC = () => {
  const [titleText, setTitleText] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleText.trim()) return;

    setLoading(true);
    try {
      const response = await api.post('/titles', { title_text: titleText });
      const { status } = response.data;

      if (status === 'ACCEPTED') {
        toast.success('Title Accepted!');
      } else {
        toast.warning('Title Flagged for similarity.');
      }
      navigate('/titles');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit title');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <button
        className="btn btn-secondary"
        onClick={() => navigate(-1)}
        style={{ marginBottom: '1.5rem', gap: '0.4rem' }}
      >
        <ArrowLeft size={15} /> Back
      </button>

      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Submit New Title</h1>
          <p style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>
            Enter your research title below to run a similarity check.
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <Input
                label="Project / Paper Title"
                value={titleText}
                onChange={(e) => setTitleText(e.target.value)}
                placeholder="Enter the full title here…"
                required
                disabled={loading}
                autoFocus
              />
              <p style={{ marginTop: '0.4rem', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                We compare this against our entire database of approved titles.
              </p>
            </div>

            <Button
              type="submit"
              isLoading={loading}
              style={{ alignSelf: 'flex-start', gap: '0.4rem' }}
            >
              <Sparkles size={15} />
              Verify &amp; Submit
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NewTitle;
