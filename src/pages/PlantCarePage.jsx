import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Droplets,
  Sun,
  Mountain,
  Sprout,
  Plus,
  CheckCircle2,
  Trash2,
  Calendar,
  BookOpen,
  Flower2,
} from 'lucide-react';
import { api, formatDate } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BotanicalImage } from '../components/BotanicalImage';

export function PlantCarePage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('library');
  const [guides, setGuides] = useState([]);
  const [guideCategory, setGuideCategory] = useState('All');

  const [myPlants, setMyPlants] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [catalogPlants, setCatalogPlants] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newPlant, setNewPlant] = useState({
    productId: '',
    nickname: '',
    species: '',
    location: 'Living Room Window',
    wateringIntervalDays: 7,
    fertilizingIntervalDays: 30,
    sunlight: 'Bright Indirect Light',
    notes: '',
  });

  useEffect(() => {
    api
      .get('/plant-care/guides')
      .then((res) => setGuides(res.data.guides || []))
      .catch(() => {});

    api
      .get('/products?type=plant&limit=20')
      .then((res) => setCatalogPlants(res.data.products || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    api
      .get('/plant-care/my-garden')
      .then((res) => {
        setMyPlants(res.data.plants || []);
        setReminders(res.data.reminders || []);
      })
      .catch(() => {});
  }, [user]);

  const handleSelectCatalogPlant = (productId) => {
    const found = catalogPlants.find((p) => p._id === productId);
    if (!found) {
      setNewPlant((prev) => ({ ...prev, productId: '' }));
      return;
    }
    setNewPlant((prev) => ({
      ...prev,
      productId: found._id,
      nickname: found.name,
      species: found.name,
      sunlight: found.plantSpecs?.sunlight || 'Bright Indirect Light',
      wateringIntervalDays: 7,
    }));
  };

  const handleAddPlant = async (e) => {
    e.preventDefault();
    try {
      const selected = catalogPlants.find((p) => p._id === newPlant.productId);
      const { data } = await api.post('/plant-care/my-garden', {
        ...newPlant,
        image: selected?.images?.[0] || '',
      });
      setMyPlants(data.plants || []);
      setReminders(data.reminders || []);
      setShowAddForm(false);
      setNewPlant({
        productId: '',
        nickname: '',
        species: '',
        location: 'Living Room Window',
        wateringIntervalDays: 7,
        fertilizingIntervalDays: 30,
        sunlight: 'Bright Indirect Light',
        notes: '',
      });
      showToast('Added to My Garden with automated care reminders!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to add plant.', 'error');
    }
  };

  const handleCompleteReminder = async (id) => {
    try {
      const { data } = await api.put(`/plant-care/reminders/${id}/complete`);
      setReminders(data.reminders || []);
      showToast('Task completed! Next recurring reminder scheduled.', 'success');
    } catch {
      showToast('Unable to update reminder.', 'error');
    }
  };

  const handleDeletePlant = async (id) => {
    try {
      const { data } = await api.delete(`/plant-care/my-garden/${id}`);
      setMyPlants(data.plants || []);
      setReminders(data.reminders || []);
      showToast('Removed plant from My Garden.', 'info');
    } catch {
      showToast('Unable to remove plant.', 'error');
    }
  };

  const guideCategories = ['All', ...Array.from(new Set(guides.map((g) => g.category)))];
  const visibleGuides = guideCategory === 'All' ? guides : guides.filter((g) => g.category === guideCategory);
  const upcomingReminders = reminders.filter((r) => !r.completed);
  const completedReminders = reminders.filter((r) => r.completed).slice(0, 5);

  return (
    <div className="bg-[#F8F6EF] min-h-screen pb-16">
      {/* Header Banner */}
      <section className="bg-[#10291F] text-[#F8F6EF] py-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold">Plant Care Assistant</h1>
            <p className="mt-2 text-sm sm:text-base text-[#EEECE1]/85 max-w-xl">
              Botanical care encyclopedias, seasonal sunlight &amp; soil guidance, and personalized watering schedules
              for your home sanctuary.
            </p>
          </div>

          <div className="inline-flex p-1 bg-[#173D2C] rounded-lg border border-[#A0B49A]/30 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors inline-flex items-center gap-2 ${
                activeTab === 'library' ? 'bg-[#F8F6EF] text-[#10291F]' : 'text-[#EEECE1] hover:text-[#FFFFFF]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Care Library</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('garden')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors inline-flex items-center gap-2 ${
                activeTab === 'garden' ? 'bg-[#F8F6EF] text-[#10291F]' : 'text-[#EEECE1] hover:text-[#FFFFFF]'
              }`}
            >
              <Flower2 className="w-4 h-4" />
              <span>My Garden ({myPlants.length})</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {activeTab === 'library' ? (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2">
              {guideCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGuideCategory(cat)}
                  className={`px-4 py-2 text-xs font-medium rounded-md border transition-colors ${
                    guideCategory === cat
                      ? 'bg-[#173D2C] text-[#F8F6EF] border-[#173D2C]'
                      : 'bg-[#FFFFFF] text-[#292D29] border-[#D8CEB9] hover:bg-[#EEECE1]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {visibleGuides.map((guide) => (
                <article
                  key={guide.id}
                  className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12">
                    <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-[#EEECE1]">
                      <BotanicalImage src={guide.image} alt={guide.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="sm:col-span-7 p-6 space-y-3">
                      <p className="text-xs font-medium text-[#173D2C]">
                        {guide.category} · {guide.readTime}
                      </p>
                      <h2 className="font-serif text-xl font-semibold text-[#10291F] leading-snug">{guide.title}</h2>
                      <p className="text-xs text-[#292D29]/80 leading-relaxed">{guide.summary}</p>
                    </div>
                  </div>

                  <div className="p-6 pt-4 border-t border-[#D8CEB9]/60 bg-[#F8F6EF]/50 space-y-4">
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="flex items-start gap-2">
                        <Droplets className="w-4 h-4 text-[#173D2C] shrink-0" />
                        <div>
                          <span className="font-semibold text-[#10291F] block">Watering</span>
                          <span className="text-[#292D29]/75">{guide.watering}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Sun className="w-4 h-4 text-[#173D2C] shrink-0" />
                        <div>
                          <span className="font-semibold text-[#10291F] block">Sunlight</span>
                          <span className="text-[#292D29]/75">{guide.sunlight}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Mountain className="w-4 h-4 text-[#173D2C] shrink-0" />
                        <div>
                          <span className="font-semibold text-[#10291F] block">Soil</span>
                          <span className="text-[#292D29]/75">{guide.soil}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Sprout className="w-4 h-4 text-[#173D2C] shrink-0" />
                        <div>
                          <span className="font-semibold text-[#10291F] block">Fertilizer</span>
                          <span className="text-[#292D29]/75">{guide.fertilizer}</span>
                        </div>
                      </div>
                    </div>

                    <ul className="space-y-1.5 text-xs text-[#292D29]/85 pt-2 border-t border-[#D8CEB9]/50">
                      {guide.steps.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-mono font-semibold text-[#173D2C]">0{idx + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : !user ? (
          <div className="bg-[#FFFFFF] border border-[#D8CEB9] rounded-xl p-12 text-center max-w-xl mx-auto">
            <Sprout className="w-10 h-10 text-[#173D2C] mx-auto mb-3" />
            <h2 className="font-serif text-2xl font-semibold text-[#10291F]">Sign In to Track Your Garden</h2>
            <p className="mt-2 text-sm text-[#292D29]/75">
              Save your indoor &amp; patio plants, configure watering schedules, and receive persistent care task
              reminders.
            </p>
            <Link
              to="/login"
              className="mt-6 inline-block px-6 py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md"
            >
              Sign In to My Garden
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT: My Plants */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold text-[#10291F]">My Sanctuary Plants</h2>
                <button
                  type="button"
                  onClick={() => setShowAddForm((v) => !v)}
                  className="px-4 py-2 bg-[#173D2C] text-[#F8F6EF] text-xs font-medium rounded-md inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Plant</span>
                </button>
              </div>

              {showAddForm && (
                <form
                  onSubmit={handleAddPlant}
                  className="bg-[#FFFFFF] border border-[#D8CEB9] rounded-xl p-6 space-y-4"
                >
                  <h3 className="font-serif text-lg font-semibold text-[#10291F]">Add a Plant to My Garden</h3>
                  <div>
                    <label className="block text-xs font-medium text-[#292D29]/75 mb-1">
                      Quick Fill from Catalog (Optional)
                    </label>
                    <select
                      value={newPlant.productId}
                      onChange={(e) => handleSelectCatalogPlant(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                    >
                      <option value="">Choose a GreenRoots plant...</option>
                      {catalogPlants.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Nickname</label>
                      <input
                        type="text"
                        required
                        value={newPlant.nickname}
                        onChange={(e) => setNewPlant({ ...newPlant, nickname: e.target.value })}
                        placeholder="e.g. Balcony Monstera"
                        className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Species</label>
                      <input
                        type="text"
                        required
                        value={newPlant.species}
                        onChange={(e) => setNewPlant({ ...newPlant, species: e.target.value })}
                        placeholder="Monstera Deliciosa"
                        className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Room / Location</label>
                      <input
                        type="text"
                        value={newPlant.location}
                        onChange={(e) => setNewPlant({ ...newPlant, location: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#292D29]/75 mb-1">
                        Watering Frequency (Days)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={newPlant.wateringIntervalDays}
                        onChange={(e) => setNewPlant({ ...newPlant, wateringIntervalDays: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md tabular-nums"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md hover:bg-[#10291F]"
                  >
                    Save Plant &amp; Schedule Reminders
                  </button>
                </form>
              )}

              {myPlants.length === 0 ? (
                <div className="bg-[#FFFFFF] border border-[#D8CEB9] rounded-xl p-10 text-center">
                  <p className="font-serif text-lg text-[#10291F]">No plants added yet</p>
                  <p className="text-sm text-[#292D29]/70 mt-1">
                    Click “Add Plant” above to create your personalized watering schedule.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {myPlants.map((plant) => (
                    <div
                      key={plant._id}
                      className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl overflow-hidden flex flex-col"
                    >
                      <div className="aspect-[16/10] bg-[#EEECE1]">
                        <BotanicalImage src={plant.image} alt={plant.nickname} />
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-serif text-lg font-semibold text-[#10291F]">{plant.nickname}</h3>
                            <button
                              type="button"
                              onClick={() => handleDeletePlant(plant._id)}
                              className="p-1 text-[#292D29]/45 hover:text-[#B91C1C]"
                              aria-label="Remove plant"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-xs text-[#173D2C]">{plant.species} · {plant.location}</p>
                        </div>
                        <div className="pt-2 border-t border-[#D8CEB9]/50 text-xs text-[#292D29]/75 flex justify-between">
                          <span>Water every {plant.wateringIntervalDays} days</span>
                          <span>{plant.sunlight}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT: Upcoming Care Tasks */}
            <aside className="lg:col-span-5 bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6 space-y-5">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#173D2C]" />
                <h2 className="font-serif text-xl font-semibold text-[#10291F]">Upcoming Care Tasks</h2>
              </div>

              {upcomingReminders.length === 0 ? (
                <p className="text-sm text-[#292D29]/70">All scheduled care tasks are up to date.</p>
              ) : (
                <div className="space-y-3">
                  {upcomingReminders.map((rem) => (
                    <div
                      key={rem._id}
                      className="p-3.5 rounded-lg bg-[#F8F6EF] border border-[#D8CEB9]/70 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#10291F]">
                          {rem.taskType} · {rem.plantName}
                        </p>
                        <p className="text-xs text-[#292D29]/65">
                          Due {formatDate(rem.dueDate)} · Every {rem.frequencyDays} days
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCompleteReminder(rem._id)}
                        className="px-3 py-1.5 bg-[#173D2C] hover:bg-[#10291F] text-[#F8F6EF] text-xs font-medium rounded-md inline-flex items-center gap-1 shrink-0"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Done</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {completedReminders.length > 0 && (
                <div className="pt-4 border-t border-[#D8CEB9]/60">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#292D29]/60 mb-2">
                    Recently Completed
                  </p>
                  <div className="space-y-1.5 text-xs text-[#292D29]/70">
                    {completedReminders.map((r) => (
                      <div key={r._id} className="flex justify-between">
                        <span>
                          ✓ {r.taskType} — {r.plantName}
                        </span>
                        <span>{formatDate(r.completedAt || r.dueDate)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
