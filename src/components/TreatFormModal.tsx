import React, { useState, useRef } from 'react';
import { 
  X, 
  ArrowLeft,
  Sparkles, 
  Plus, 
  Trash2, 
  ChefHat, 
  Clock, 
  Calendar, 
  Loader2,
  AlertCircle,
  Upload,
  Image as ImageIcon,
  RotateCcw,
  Check
} from 'lucide-react';
import { Treat, TreatCategory, Difficulty, IngredientCategory } from '../types/treat';
import { optimizeImage } from '../utils/imageOptimizer';

interface TreatFormModalProps {
  initialTreat?: Treat | null;
  onClose: () => void;
  onSave: (treat: Treat) => void;
  targetInitialDate?: string;
}

export const TreatFormModal: React.FC<TreatFormModalProps> = ({
  initialTreat,
  onClose,
  onSave,
  targetInitialDate,
}) => {
  const [title, setTitle] = useState(initialTreat?.title || '');
  const [description, setDescription] = useState(initialTreat?.description || '');
  const [image, setImage] = useState<string>(initialTreat?.image || '/src/assets/images/treat_confetti_cupcakes_1792273446720.jpg');
  const [category, setCategory] = useState<TreatCategory>(initialTreat?.category || 'Cakes & Cupcakes');
  const [difficulty, setDifficulty] = useState<Difficulty>(initialTreat?.difficulty || 'Fun Challenge');
  const [prepTimeMin, setPrepTimeMin] = useState(initialTreat?.prepTimeMin || 20);
  const [bakeTimeMin, setBakeTimeMin] = useState(initialTreat?.bakeTimeMin || 18);
  const [servings, setServings] = useState(initialTreat?.baseServings || 12);
  const [targetDate, setTargetDate] = useState(initialTreat?.targetDate || targetInitialDate || '');
  const [targetOccasion, setTargetOccasion] = useState(initialTreat?.targetOccasion || '');
  const [chefTip, setChefTip] = useState(initialTreat?.chefTip || '');
  const [daughterNotes, setDaughterNotes] = useState(initialTreat?.daughterNotes || '');
  const [isFavorite, setIsFavorite] = useState(initialTreat?.isFavorite || false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [ingredients, setIngredients] = useState(initialTreat?.ingredients || [
    { id: '1', name: 'All-purpose flour', amount: 2, unit: 'cups', category: 'Flour & Dry' as IngredientCategory },
    { id: '2', name: 'Granulated sugar', amount: 1, unit: 'cup', category: 'Sugars' as IngredientCategory },
    { id: '3', name: 'Unsalted butter', amount: 0.5, unit: 'cup', category: 'Dairy & Eggs' as IngredientCategory },
  ]);

  const [steps, setSteps] = useState(initialTreat?.steps || [
    { id: 's1', title: 'Prep & Preheat', instruction: 'Preheat oven to 350°F (175°C) and prepare pan with parchment or liners.', durationMin: 5, isTimerStep: false },
    { id: 's2', title: 'Mix Batter / Dough', instruction: 'Cream butter and sugar until fluffy, then fold in dry ingredients.', durationMin: 10, isTimerStep: false },
    { id: 's3', title: 'Bake to Golden Perfection', instruction: 'Bake until golden and a toothpick inserted in center comes out clean.', durationMin: 18, isTimerStep: true },
  ]);

  // AI Generator state
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Handle Photo Upload (optimizes camera/local image to compact data URL)
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, JPEG, WEBP).');
      return;
    }

    try {
      const optimized = await optimizeImage(file, { maxWidth: 1200, maxHeight: 1200, quality: 0.82 });
      setImage(optimized);
    } catch (err) {
      console.error('Failed to optimize photo', err);
    }
  };

  const handleGenerateWithAI = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    setGenError(null);

    try {
      const res = await fetch('/api/generate-treat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt,
          occasion: targetOccasion || 'Family treat',
          difficulty,
        }),
      });

      const data = await res.json();
      if (data.treat) {
        const t = data.treat;
        setTitle(t.title || title);
        setDescription(t.description || description);
        if (t.category) setCategory(t.category);
        if (t.difficulty) setDifficulty(t.difficulty);
        if (t.prepTimeMin) setPrepTimeMin(t.prepTimeMin);
        if (t.bakeTimeMin) setBakeTimeMin(t.bakeTimeMin);
        if (t.servings) setServings(t.servings);
        if (t.chefTip) setChefTip(t.chefTip);
        if (t.ingredients?.length) setIngredients(t.ingredients);
        if (t.steps?.length) setSteps(t.steps);
      }
    } catch (err: any) {
      console.error(err);
      setGenError('Could not generate treat right now, but you can continue filling out manually!');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddIngredient = () => {
    setIngredients([
      ...ingredients,
      {
        id: `ing-${Date.now()}`,
        name: '',
        amount: 1,
        unit: 'cup',
        category: 'Flour & Dry',
        inPantry: false,
      },
    ]);
  };

  const handleRemoveIngredient = (idx: number) => {
    setIngredients(ingredients.filter((_, i) => i !== idx));
  };

  const handleUpdateIngredient = (idx: number, field: string, value: any) => {
    const updated = [...ingredients];
    updated[idx] = { ...updated[idx], [field]: value };
    setIngredients(updated);
  };

  const handleAddStep = () => {
    setSteps([
      ...steps,
      {
        id: `step-${Date.now()}`,
        title: `Step ${steps.length + 1}`,
        instruction: '',
        durationMin: 10,
        isTimerStep: false,
      },
    ]);
  };

  const handleRemoveStep = (idx: number) => {
    setSteps(steps.filter((_, i) => i !== idx));
  };

  const handleUpdateStep = (idx: number, field: string, value: any) => {
    const updated = [...steps];
    updated[idx] = { ...updated[idx], [field]: value };
    setSteps(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newTreat: Treat = {
      id: initialTreat?.id || `treat-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || 'A homemade treat recipe from K. K. Café.',
      image: image || '/src/assets/images/treat_confetti_cupcakes_1792273446720.jpg',
      status: initialTreat?.status || 'planned',
      category,
      difficulty,
      targetDate: targetDate || undefined,
      targetOccasion: targetOccasion.trim() || undefined,
      prepTimeMin: Number(prepTimeMin) || 15,
      bakeTimeMin: Number(bakeTimeMin) || 20,
      servings: Number(servings) || 12,
      baseServings: Number(servings) || 12,
      currentMultiplier: initialTreat?.currentMultiplier || 1,
      equipment: initialTreat?.equipment || ['Mixing bowl', 'Whisk', 'Baking pan', 'Parchment paper'],
      tags: initialTreat?.tags || ['Homemade', 'K. K. Café'],
      ingredients,
      steps,
      chefTip: chefTip.trim() || 'Bake with love and have fun in the kitchen!',
      daughterNotes: daughterNotes.trim(),
      reviews: initialTreat?.reviews || [],
      bakeCount: initialTreat?.bakeCount || 0,
      isFavorite,
    };

    onSave(newTreat);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 duration-150 flex flex-col">
        
        {/* Header with Prominent Back and Visible Close Buttons */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-4 sm:px-6 py-3.5 border-b border-stone-100 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 active:scale-95 text-stone-800 rounded-xl text-xs font-bold transition-all cursor-pointer border border-stone-200 shadow-2xs"
            title="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-stone-700 stroke-[2.5]" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2 min-w-0 flex-1 px-1">
            <ChefHat className="w-5 h-5 text-pink-600 shrink-0" />
            <h3 className="text-base sm:text-lg font-bold text-stone-900 font-display truncate">
              {initialTreat ? 'Edit Recipe Book Entry' : 'Create New Recipe Book Entry'}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-stone-100 hover:bg-rose-50 text-stone-700 hover:text-rose-600 border border-stone-200 hover:border-rose-200 transition-colors cursor-pointer shadow-2xs"
            title="Close"
            aria-label="Close form"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* 1. Recipe Photo Upload Section */}
          <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
            <label className="block text-xs font-bold text-stone-900 uppercase tracking-wider font-display">
              Add your own Treats Photo!
            </label>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Photo Preview */}
              <div className="w-32 h-32 rounded-2xl overflow-hidden bg-stone-200 border-2 border-stone-300 relative group shrink-0 shadow-inner">
                {image ? (
                  <img
                    src={image}
                    alt="Recipe preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-stone-400">
                    <ImageIcon className="w-8 h-8 mb-1" />
                    <span className="text-[10px]">No Photo</span>
                  </div>
                )}
              </div>

              {/* Upload controls */}
              <div className="flex-1 space-y-2 text-center sm:text-left">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoUpload}
                  accept="image/*"
                  className="hidden"
                />
                
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-pink-600 hover:bg-pink-700 rounded-xl shadow-2xs transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Add your own Treats Photo!</span>
                  </button>

                  {image && (
                    <button
                      type="button"
                      onClick={() => setImage('/src/assets/images/treat_confetti_cupcakes_1792273446720.jpg')}
                      className="px-3 py-2 text-xs font-semibold text-stone-600 bg-white hover:bg-stone-100 border border-stone-200 rounded-xl transition-colors cursor-pointer"
                    >
                      Reset to Default
                    </button>
                  )}
                </div>

                <p className="text-[11px] text-stone-500">
                  Select a photo of your freshly baked treat from your phone, tablet, or computer (PNG, JPG).
                </p>

                {/* Quick gallery presets */}
                <div className="flex items-center gap-1.5 pt-1">
                  <span className="text-[10px] text-stone-400 font-medium">Or choose bakery preset:</span>
                  {[
                    { label: 'Cupcakes', path: '/src/assets/images/treat_confetti_cupcakes_1792273446720.jpg' },
                    { label: 'Brownies', path: '/src/assets/images/treat_fudge_brownies_1792273446850.jpg' },
                    { label: 'Cookies', path: '/src/assets/images/treat_chocolate_chip_cookies_1792273447387.jpg' },
                    { label: 'Tarts', path: '/src/assets/images/treat_strawberry_tart_1792273447339.jpg' },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setImage(p.path)}
                      className="text-[10px] px-2 py-0.5 bg-white border border-stone-200 text-stone-700 hover:border-pink-300 rounded-md cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* AI Recipe Generator Box */}
          <div className="p-4 bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 rounded-2xl border border-pink-200/80 space-y-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-pink-600" />
              <span className="text-xs font-bold text-pink-900 uppercase tracking-wide">
                Ask Chef KK AI to Draft Recipe Details
              </span>
            </div>
            <p className="text-xs text-stone-600">
              Type an idea (e.g. &ldquo;Rainbow Unicorn Blondies&rdquo;) and let AI pre-fill the ingredients and steps for you!
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Describe your treat idea..."
                className="flex-1 px-3 py-2 text-xs border border-stone-300 rounded-xl bg-white focus:outline-hidden focus:ring-2 focus:ring-pink-500"
              />
              <button
                type="button"
                onClick={handleGenerateWithAI}
                disabled={isGenerating || !aiPrompt.trim()}
                className="px-4 py-2 text-xs font-semibold text-white bg-pink-600 hover:bg-pink-700 disabled:opacity-50 rounded-xl shadow-2xs transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{isGenerating ? 'Drafting...' : 'Auto-Generate'}</span>
              </button>
            </div>
            {genError && (
              <p className="text-[11px] text-amber-800 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {genError}
              </p>
            )}
          </div>

          {/* 2. Recipe Name & Key Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Recipe Name *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. KK's Pink Velvet Cupcakes"
                required
                className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-pink-500 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TreatCategory)}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl bg-white"
              >
                <option value="Cakes & Cupcakes">Cakes & Cupcakes</option>
                <option value="Cookies & Bars">Cookies & Bars</option>
                <option value="Pastries & Tarts">Pastries & Tarts</option>
                <option value="Chilled & No-Bake">Chilled & No-Bake</option>
                <option value="Candy & Confections">Candy & Confections</option>
                <option value="Breads & Buns">Breads & Buns</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl bg-white"
              >
                <option value="Super Easy">Super Easy</option>
                <option value="Fun Challenge">Fun Challenge</option>
                <option value="Master Baker">Master Baker</option>
              </select>
            </div>

            {/* Preparation Time */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Preparation Time (minutes) *
              </label>
              <input
                type="number"
                value={prepTimeMin}
                onChange={(e) => setPrepTimeMin(Number(e.target.value))}
                min={0}
                required
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl tabular-nums"
              />
            </div>

            {/* Cooking / Baking Time */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Cooking / Baking Time (minutes) *
              </label>
              <input
                type="number"
                value={bakeTimeMin}
                onChange={(e) => setBakeTimeMin(Number(e.target.value))}
                min={0}
                required
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Servings / Yield
              </label>
              <input
                type="number"
                value={servings}
                onChange={(e) => setServings(Number(e.target.value))}
                min={1}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Special Occasion (Optional)
              </label>
              <input
                type="text"
                value={targetOccasion}
                onChange={(e) => setTargetOccasion(e.target.value)}
                placeholder="e.g. Birthday Party, Movie Night"
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Recipe Summary / Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="What makes this treat so tasty?"
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl"
              />
            </div>
          </div>

          {/* 3. Ingredients List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-stone-900 uppercase tracking-wider block font-display">
                Ingredients List ({ingredients.length} items) *
              </label>
              <button
                type="button"
                onClick={handleAddIngredient}
                className="flex items-center gap-1 text-xs font-semibold text-pink-600 hover:text-pink-700 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Ingredient</span>
              </button>
            </div>

            <div className="space-y-2">
              {ingredients.map((ing, idx) => (
                <div key={ing.id || idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={ing.name}
                    onChange={(e) => handleUpdateIngredient(idx, 'name', e.target.value)}
                    placeholder="Ingredient name (e.g. All-purpose flour)"
                    className="flex-1 px-3 py-1.5 text-xs border border-stone-300 rounded-lg"
                    required
                  />
                  <input
                    type="number"
                    step="0.05"
                    value={ing.amount}
                    onChange={(e) => handleUpdateIngredient(idx, 'amount', Number(e.target.value))}
                    className="w-16 px-2 py-1.5 text-xs border border-stone-300 rounded-lg text-center tabular-nums"
                    required
                  />
                  <input
                    type="text"
                    value={ing.unit}
                    onChange={(e) => handleUpdateIngredient(idx, 'unit', e.target.value)}
                    placeholder="cups/tbsp"
                    className="w-20 px-2 py-1.5 text-xs border border-stone-300 rounded-lg"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveIngredient(idx)}
                    className="p-1.5 text-stone-400 hover:text-rose-600 cursor-pointer"
                    title="Remove ingredient"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Step-by-Step Instructions */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-stone-900 uppercase tracking-wider block font-display">
                Step-by-Step Instructions ({steps.length} steps) *
              </label>
              <button
                type="button"
                onClick={handleAddStep}
                className="flex items-center gap-1 text-xs font-semibold text-pink-600 hover:text-pink-700 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Step</span>
              </button>
            </div>

            <div className="space-y-3">
              {steps.map((st, idx) => (
                <div key={st.id || idx} className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={st.title}
                      onChange={(e) => handleUpdateStep(idx, 'title', e.target.value)}
                      placeholder={`Step ${idx + 1} Title (e.g. Cream Butter)`}
                      className="flex-1 px-2.5 py-1 text-xs border border-stone-300 rounded-lg bg-white font-semibold"
                    />
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-stone-500 font-medium">Timer:</span>
                      <input
                        type="number"
                        value={st.durationMin}
                        onChange={(e) => handleUpdateStep(idx, 'durationMin', Number(e.target.value))}
                        placeholder="Mins"
                        className="w-16 px-2 py-1 text-xs border border-stone-300 rounded-lg bg-white text-center tabular-nums"
                      />
                      <span className="text-[10px] text-stone-400">min</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveStep(idx)}
                      className="p-1 text-stone-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <textarea
                    value={st.instruction}
                    onChange={(e) => handleUpdateStep(idx, 'instruction', e.target.value)}
                    placeholder="Describe step instructions clearly for your baker..."
                    rows={2}
                    className="w-full px-2.5 py-1.5 text-xs border border-stone-300 rounded-lg bg-white"
                    required
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 5. Chef Tip & Personal Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Chef KK&apos;s Secret Pro Tip
              </label>
              <textarea
                value={chefTip}
                onChange={(e) => setChefTip(e.target.value)}
                rows={2}
                placeholder="e.g. Chill dough 15 mins for chewier cookies..."
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Personal Decorating Notes
              </label>
              <textarea
                value={daughterNotes}
                onChange={(e) => setDaughterNotes(e.target.value)}
                rows={2}
                placeholder="e.g. Use heart sprinkles, mom loves pink frosting..."
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl"
              />
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-xs font-bold text-white bg-pink-600 hover:bg-pink-700 active:bg-pink-800 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Save to Recipe Book
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
