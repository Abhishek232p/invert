import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

export function Profile() {
  const { user, updateProfile } = useAuth()
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [avatar, setAvatar] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      setName(user.name)
      setBio(user.bio)
      setAvatar(user.avatar)
    }
  }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')
    setError('')
    setLoading(true)

    try {
      await updateProfile({ name, bio, avatar })
      setMessage('Profile updated successfully')
    } catch (err: any) {
      setError('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  if (!user) return <div>Loading...</div>

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="page-title">Profile</h1>
      </header>
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit} className="profile-form">
            {message && <div className="success-message">{message}</div>}
            {error && <div className="error-message">{error}</div>}
            
            <div className="form-group">
              <label>Avatar URL</label>
              <div className="avatar-preview">
                <img src={avatar} alt="Profile" className="avatar-img" />
              </div>
              <input
                type="text"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={user.email}
                disabled
                className="form-input disabled"
              />
            </div>

            <div className="form-group">
              <label>Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="form-input"
                rows={4}
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
