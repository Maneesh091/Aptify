import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import UserAvatar from './UserAvatar.jsx';

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

// Modal allowing logged-in students and admins to preview, upload, or remove their photo.
export default function ProfilePhotoModal({ open, onClose }) {
  const { user, uploadAvatar, removeAvatar } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) {
      setSelectedFile(null);
      setPreviewUrl('');
      setError('');
      return;
    }
    const onEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!open || !user) return null;

  function handleFileChange(e) {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME.includes(file.type)) {
      setError('Please select a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Image must be 2 MB or smaller.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSave() {
    if (!selectedFile) return;
    setBusy(true);
    setError('');
    try {
      await uploadAvatar(selectedFile);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove() {
    setBusy(true);
    setError('');
    try {
      await removeAvatar();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="surface-card animate-modal w-full max-w-md rounded-3xl p-6"
        style={{ boxShadow: 'var(--shadow-float)' }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">Profile Photo</h3>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Upload a JPG, PNG, or WebP image (max 2 MB).
            </p>
          </div>
          <button type="button" onClick={onClose} className="btn-secondary !h-8 !px-3 !text-xs">
            Close
          </button>
        </div>

        <div className="mt-6 flex flex-col items-center gap-4">
          <UserAvatar name={user.name} avatar={previewUrl || user.avatar} size="xl" />
          <div className="text-center">
            <p className="text-sm font-semibold text-[var(--text-primary)]">{user.name}</p>
            <p className="text-xs text-[var(--text-secondary)]">{user.email}</p>
          </div>

          <label className="btn-secondary cursor-pointer !h-9 !px-4 !text-xs">
            <span>{selectedFile ? 'Choose Another File' : 'Choose Image'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>

        {error && (
          <div
            className="mt-4 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
            style={{ borderColor: 'var(--danger)', backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
          {user.avatar ? (
            <button
              type="button"
              disabled={busy}
              onClick={handleRemove}
              className="cursor-pointer text-xs font-semibold transition hover:opacity-80 disabled:opacity-50"
              style={{ color: 'var(--danger)' }}
            >
              Remove Photo
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="btn-secondary !h-9 !px-3.5 !text-xs">
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedFile || busy}
              onClick={handleSave}
              className="btn-primary !h-9 !px-4 !text-xs"
            >
              {busy ? 'Saving...' : 'Save Photo'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
