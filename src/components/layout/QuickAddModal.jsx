import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getLocalDateString } from '../../lib/trackerCalculations';
import { GOAL_THEMES } from '../../lib/catHabitEngine';

export function QuickAddModal({ isOpen, onClose }) {
  const { addTask, addHabit } = useApp();

  const [type, setType] = useState('task'); // task | habit
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [visibility, setVisibility] = useState('shared');
  const [category, setCategory] = useState('productivity');
  const [habitCategory, setHabitCategory] = useState('health');
  const [targetDaysPerWeek, setTargetDaysPerWeek] = useState(7);
  const [dueDate, setDueDate] = useState(getLocalDateString());

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (type === 'task') {
      await addTask({
        title: title.trim(),
        priority,
        visibility,
        category,
        dueDate,
        isRecurring: false,
      });
    } else {
      const theme = GOAL_THEMES[habitCategory] || GOAL_THEMES.health;
      await addHabit({
        title: title.trim(),
        category: habitCategory,
        icon: theme.defaultHabitIcon,
        color: theme.accentColor,
        targetDaysPerWeek: Number(targetDaysPerWeek) || 7,
        visibility,
      });
    }

    setTitle('');
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-dialog">
        <div className="modal-header">
          <div className="modal-title">✨ Quick Add to Café</div>
          <button className="modal-close-btn" onClick={onClose}><X size={16} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className={`user-switch-btn ${type === 'task' ? 'active' : ''}`}
                style={{ flex: 1, padding: '8px', fontSize: '13px' }}
                onClick={() => setType('task')}
              >
                📋 To-Do Task
              </button>
              <button
                type="button"
                className={`user-switch-btn ${type === 'habit' ? 'active' : ''}`}
                style={{ flex: 1, padding: '8px', fontSize: '13px' }}
                onClick={() => setType('habit')}
              >
                🌱 Daily Habit
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">{type === 'task' ? 'Task Title' : 'Habit Name'}</label>
              <input
                type="text"
                className="form-input"
                placeholder={type === 'task' ? 'e.g. Finish study flashcards' : 'e.g. 15-min Morning Walk'}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Visibility</label>
                <select
                  className="form-select"
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value)}
                >
                  <option value="shared">Shared with Partner ♡</option>
                  <option value="personal">Personal (Private to me)</option>
                </select>
              </div>

              {type === 'task' ? (
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select
                    className="form-select"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="urgent">Urgent Priority 🔥</option>
                  </select>
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label">Habit Pillar (Shapes Cat)</label>
                  <select
                    className="form-select"
                    value={habitCategory}
                    onChange={(e) => setHabitCategory(e.target.value)}
                  >
                    {Object.values(GOAL_THEMES).map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.emoji} {g.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {type === 'task' ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="productivity">Productivity 📋</option>
                    <option value="study">Study &amp; Work 📚</option>
                    <option value="health">Health &amp; Wellness 💧</option>
                    <option value="finance">Money ☕</option>
                    <option value="personal">Personal 🌿</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Due Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label">Target Days / Week</label>
                <select
                  className="form-select"
                  value={targetDaysPerWeek}
                  onChange={(e) => setTargetDaysPerWeek(Number(e.target.value))}
                >
                  {[3, 4, 5, 6, 7].map((d) => (
                    <option key={d} value={d}>{d} days per week</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-pixel-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-pixel-primary">
              <Plus size={14} /> Add {type === 'task' ? 'Task' : 'Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
