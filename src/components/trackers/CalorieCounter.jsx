import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Settings2, Lock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calculateCalorieSummary, calculateBmiAndCalories } from '../../lib/trackerCalculations';

export function CalorieCounter() {
  const { state, updateCalorieGoal, addCalorieEntry, deleteCalorieEntry } = useApp();
  const calorieLog = state.calorieLog || { dailyGoal: 2000, targetMode: 'custom', entries: [] };

  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [mealType, setMealType] = useState('breakfast');
  const [proteinG, setProteinG] = useState('');
  const [carbsG, setCarbsG] = useState('');
  const [fatG, setFatG] = useState('');

  const [editingGoal, setEditingGoal] = useState(false);
  const [targetMode, setTargetMode] = useState(calorieLog.targetMode || 'custom');
  const [goalInput, setGoalInput] = useState(String(calorieLog.dailyGoal || 2000));
  const [heightCm, setHeightCm] = useState(calorieLog.heightCm ? String(calorieLog.heightCm) : '');
  const [weightKg, setWeightKg] = useState(calorieLog.weightKg ? String(calorieLog.weightKg) : '');
  const [age, setAge] = useState(calorieLog.age ? String(calorieLog.age) : '25');
  const [sex, setSex] = useState(calorieLog.sex || 'female');
  const [activityLevel, setActivityLevel] = useState(calorieLog.activityLevel || 'moderate');
  const [weightGoal, setWeightGoal] = useState(calorieLog.weightGoal || 'maintain');

  useEffect(() => {
    setTargetMode(calorieLog.targetMode || 'custom');
    setGoalInput(String(calorieLog.dailyGoal || 2000));
    setHeightCm(calorieLog.heightCm ? String(calorieLog.heightCm) : '');
    setWeightKg(calorieLog.weightKg ? String(calorieLog.weightKg) : '');
    setAge(calorieLog.age ? String(calorieLog.age) : '25');
    setSex(calorieLog.sex || 'female');
    setActivityLevel(calorieLog.activityLevel || 'moderate');
    setWeightGoal(calorieLog.weightGoal || 'maintain');
  }, [
    calorieLog.targetMode,
    calorieLog.dailyGoal,
    calorieLog.heightCm,
    calorieLog.weightKg,
    calorieLog.age,
    calorieLog.sex,
    calorieLog.activityLevel,
    calorieLog.weightGoal,
  ]);

  const summary = calculateCalorieSummary(calorieLog.entries, calorieLog.dailyGoal);

  const bmiPreview = useMemo(
    () =>
      calculateBmiAndCalories({
        weightKg,
        heightCm,
        age,
        sex,
        activityLevel,
        weightGoal,
      }),
    [weightKg, heightCm, age, sex, activityLevel, weightGoal]
  );

  const savedBmiInfo = useMemo(() => {
    if (calorieLog.targetMode !== 'bmi') return null;
    return calculateBmiAndCalories({
      weightKg: calorieLog.weightKg,
      heightCm: calorieLog.heightCm,
      age: calorieLog.age,
      sex: calorieLog.sex,
      activityLevel: calorieLog.activityLevel,
      weightGoal: calorieLog.weightGoal,
    });
  }, [calorieLog]);

  const handleAddFood = async (e) => {
    e.preventDefault();
    if (!foodName.trim() || !calories) return;

    await addCalorieEntry({
      foodName: foodName.trim(),
      calories: Number(calories),
      mealType,
      proteinG: Number(proteinG) || 0,
      carbsG: Number(carbsG) || 0,
      fatG: Number(fatG) || 0,
    });

    setFoodName('');
    setCalories('');
    setProteinG('');
    setCarbsG('');
    setFatG('');
  };

  const handleSaveGoal = async (e) => {
    e.preventDefault();
    if (targetMode === 'bmi') {
      if (!bmiPreview) return;
      await updateCalorieGoal({
        dailyGoal: bmiPreview.recommendedCalories,
        targetMode: 'bmi',
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        age: Number(age) || 25,
        sex,
        activityLevel,
        weightGoal,
      });
    } else {
      await updateCalorieGoal({
        dailyGoal: Number(goalInput) || 2000,
        targetMode: 'custom',
      });
    }
    setEditingGoal(false);
  };

  const mealLabels = {
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    dinner: 'Dinner',
    snack: 'Snack',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Daily Summary Card */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>🥗</span> Daily Calorie Counter
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            {savedBmiInfo && (
              <span className="badge-tag shared">
                BMI {savedBmiInfo.bmi} ({savedBmiInfo.bmiCategory})
              </span>
            )}
            <span className="badge-tag personal">
              <Lock size={10} /> Private
            </span>
            <button
              type="button"
              className="btn-pixel-secondary"
              style={{ fontSize: '11px', padding: '4px 10px' }}
              onClick={() => setEditingGoal(!editingGoal)}
            >
              <Settings2 size={12} /> {editingGoal ? 'Close' : 'Target & BMI'}
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>Consumed</div>
            <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '24px', color: 'var(--color-espresso-brown)' }}>
              {summary.consumed} kcal
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>
              Daily Target {calorieLog.targetMode === 'bmi' ? '(BMI)' : '(Custom)'}
            </div>
            <div style={{ fontFamily: 'var(--font-pixel-heading)', fontSize: '24px', color: 'var(--text-main)' }}>
              {summary.dailyGoal} kcal
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>
              {summary.overGoal ? 'Over Target' : 'Remaining'}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-pixel-heading)',
                fontSize: '24px',
                color: summary.overGoal ? '#D90429' : '#2E7D32',
              }}
            >
              {summary.overGoal ? `+${summary.consumed - summary.dailyGoal}` : summary.remaining} kcal
            </div>
          </div>
        </div>

        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{
              width: `${summary.pct}%`,
              background: summary.overGoal ? '#D90429' : 'var(--color-sage-green)',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '14px', fontSize: '12px', color: 'var(--text-muted)' }}>
          <span>Protein: <strong>{summary.proteinG.toFixed(0)}g</strong></span>
          <span>•</span>
          <span>Carbs: <strong>{summary.carbsG.toFixed(0)}g</strong></span>
          <span>•</span>
          <span>Fat: <strong>{summary.fatG.toFixed(0)}g</strong></span>
        </div>

        {editingGoal && (
          <form
            onSubmit={handleSaveGoal}
            style={{
              marginTop: '16px',
              paddingTop: '16px',
              borderTop: '2px dashed var(--border-soft)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            {/* Opt-in BMI vs Opt-out Custom Target */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--color-espresso-brown)' }}>
                How would you like to set your calorie target?
              </span>
              <div className="user-switch-pill">
                <button
                  type="button"
                  className={`user-switch-btn ${targetMode === 'custom' ? 'active' : ''}`}
                  onClick={() => setTargetMode('custom')}
                >
                  Custom Target (Opt out of BMI)
                </button>
                <button
                  type="button"
                  className={`user-switch-btn ${targetMode === 'bmi' ? 'active' : ''}`}
                  onClick={() => setTargetMode('bmi')}
                >
                  Calculate via BMI
                </button>
              </div>
            </div>

            {targetMode === 'custom' ? (
              <div style={{ display: 'flex', gap: '10px', alignItems: 'end', flexWrap: 'wrap' }}>
                <div className="form-group" style={{ maxWidth: '220px' }}>
                  <label className="form-label">Your Daily Calorie Target (kcal)</label>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    className="form-input"
                    value={goalInput}
                    onChange={(e) => setGoalInput(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-pixel-primary" style={{ height: '42px' }}>
                  Save Custom Target
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
                  <div className="form-group">
                    <label className="form-label">Height (cm)</label>
                    <input
                      type="number"
                      min="80"
                      max="250"
                      className="form-input"
                      placeholder="165"
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Weight (kg)</label>
                    <input
                      type="number"
                      min="25"
                      max="300"
                      step="0.1"
                      className="form-input"
                      placeholder="60"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Age</label>
                    <input
                      type="number"
                      min="12"
                      max="110"
                      className="form-input"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sex</label>
                    <select className="form-select" value={sex} onChange={(e) => setSex(e.target.value)}>
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Activity</label>
                    <select className="form-select" value={activityLevel} onChange={(e) => setActivityLevel(e.target.value)}>
                      <option value="sedentary">Sedentary</option>
                      <option value="light">Light (1-3d/wk)</option>
                      <option value="moderate">Moderate (3-5d/wk)</option>
                      <option value="active">Active (6-7d/wk)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Goal</label>
                    <select className="form-select" value={weightGoal} onChange={(e) => setWeightGoal(e.target.value)}>
                      <option value="lose">Lose Weight</option>
                      <option value="maintain">Maintain</option>
                      <option value="gain">Gain Weight</option>
                    </select>
                  </div>
                </div>

                {bmiPreview && (
                  <div style={{ background: 'var(--color-cream-light)', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-soft)', fontSize: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <span>
                      BMI: <strong>{bmiPreview.bmi}</strong> ({bmiPreview.bmiCategory}) • Maintenance: <strong>{bmiPreview.tdee} kcal</strong> • Recommended: <strong>{bmiPreview.recommendedCalories} kcal/day</strong>
                    </span>
                    <button type="submit" className="btn-pixel-primary" style={{ fontSize: '11px', padding: '6px 12px' }}>
                      Apply &amp; Save Target
                    </button>
                  </div>
                )}
              </div>
            )}
          </form>
        )}
      </div>

      {/* Log Meal Card */}
      <div className="pixel-card">
        <div className="pixel-card-header">
          <div className="pixel-card-title">
            <span>🍽️</span> Log Meal or Snack (+5 🐾)
          </div>
        </div>

        <form
          onSubmit={handleAddFood}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', alignItems: 'end' }}
        >
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Food / Meal</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Avocado toast & iced latte"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Calories (kcal)</label>
            <input
              type="number"
              min="0"
              className="form-input"
              placeholder="350"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Meal</label>
            <select
              className="form-select"
              value={mealType}
              onChange={(e) => setMealType(e.target.value)}
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snack">Snack</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Protein (g, opt)</label>
            <input
              type="number"
              min="0"
              className="form-input"
              placeholder="0"
              value={proteinG}
              onChange={(e) => setProteinG(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Carbs (g, opt)</label>
            <input
              type="number"
              min="0"
              className="form-input"
              placeholder="0"
              value={carbsG}
              onChange={(e) => setCarbsG(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Fat (g, opt)</label>
            <input
              type="number"
              min="0"
              className="form-input"
              placeholder="0"
              value={fatG}
              onChange={(e) => setFatG(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-pixel-primary" style={{ height: '42px', justifyContent: 'center' }}>
            <Plus size={15} /> Log Food
          </button>
        </form>

        {/* Today's Entries */}
        <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h4 style={{ fontSize: '13px', color: 'var(--color-espresso-brown)' }}>Today’s Food Log</h4>
          {calorieLog.entries.length === 0 ? (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', padding: '12px 0' }}>
              No meals logged today yet.
            </div>
          ) : (
            calorieLog.entries.map((entry) => (
              <div
                key={entry.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  background: 'var(--color-cream-light)',
                  borderRadius: '10px',
                  border: '1px solid var(--border-soft)',
                  fontSize: '13px',
                }}
              >
                <div>
                  <strong>{entry.foodName}</strong>
                  <span className="badge-tag" style={{ marginLeft: '8px', fontSize: '10px', background: '#FFF' }}>
                    {mealLabels[entry.mealType] || entry.mealType}
                  </span>
                  {(entry.proteinG > 0 || entry.carbsG > 0 || entry.fatG > 0) && (
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '8px' }}>
                      P {entry.proteinG}g • C {entry.carbsG}g • F {entry.fatG}g
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontWeight: '800', color: 'var(--color-espresso-brown)' }}>
                    {entry.calories} kcal
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteCalorieEntry(entry.id)}
                    style={{ color: '#D90429', opacity: 0.6 }}
                    title="Delete entry"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
