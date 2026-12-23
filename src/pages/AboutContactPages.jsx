import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Mail, Phone, MapPin, Award, Sprout } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const STORY_IMG = '/src/assets/images/story_greenhouse_hands_1794836999485.jpg';

export function AboutPage() {
  return (
    <div className="bg-[#F8F6EF] pb-16">
      <section className="bg-[#10291F] text-[#F8F6EF] py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          <p className="text-xs uppercase tracking-widest text-[#A0B49A] font-medium">Our Botanical Heritage</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold mt-2 text-balance">
            Cultivating Quiet Living Sanctuaries
          </h1>
          <p className="mt-4 text-base text-[#EEECE1]/85 leading-relaxed">
            Founded in Ahmedabad, GreenRoots bridges traditional organic horticulture with contemporary indoor living.
            Every plant in our conservatory is raised in peat-free substrates and acclimated for real home lighting.
          </p>
        </div>
      </section>

      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 rounded-xl overflow-hidden border border-[#D8CEB9]">
          <img
            src={STORY_IMG}
            alt="GreenRoots Conservatory Care"
            referrerPolicy="no-referrer"
            className="w-full aspect-[4/3] object-cover"
          />
        </div>
        <div className="lg:col-span-6 space-y-5">
          <h2 className="font-serif text-3xl font-semibold text-[#10291F]">From Conservatory to Your Living Room</h2>
          <p className="text-sm sm:text-base text-[#292D29]/80 leading-relaxed">
            Most commercial nurseries rush foliage straight from high-humidity shade houses into shipping boxes. At
            GreenRoots, every Monstera, Peace Lily, and Olive sapling undergoes a 14-day light acclimation phase before
            traveling in breathable biodegradable moisture sleeves.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-lg">
              <Sprout className="w-5 h-5 text-[#173D2C] mb-2" />
              <h3 className="font-semibold text-sm text-[#10291F]">Heirloom Non-GMO Seeds</h3>
              <p className="text-xs text-[#292D29]/75 mt-1">
                Batch-tested for germination vitality and sealed in recyclable kraft sleeves.
              </p>
            </div>
            <div className="p-4 bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-lg">
              <Award className="w-5 h-5 text-[#173D2C] mb-2" />
              <h3 className="font-semibold text-sm text-[#10291F]">Artisan Terracotta &amp; Clay</h3>
              <p className="text-xs text-[#292D29]/75 mt-1">
                Porous stoneware vessels handcrafted by regional ceramicists for root aeration.
              </p>
            </div>
          </div>
          <Link
            to="/shop"
            className="inline-block px-6 py-3 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md hover:bg-[#10291F]"
          >
            Explore the Collection
          </Link>
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/contact', form);
      showToast(data.message, 'success');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to send message.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F8F6EF] py-14">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mb-10">
          <h1 className="font-serif text-4xl font-semibold text-[#10291F]">Contact Botanical Concierge</h1>
          <p className="mt-2 text-sm sm:text-base text-[#292D29]/75">
            Questions about plant care, bulk landscaping orders, or delivery status? Reach our horticultural team.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-[#10291F] text-[#F8F6EF] rounded-xl p-8 space-y-6">
            <div className="flex items-center gap-2">
              <Leaf className="w-5 h-5 text-[#A0B49A]" />
              <span className="font-serif text-xl font-semibold">GreenRoots Nursery</span>
            </div>
            <div className="space-y-4 text-sm text-[#EEECE1]/85">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#A0B49A] shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-[#F8F6EF]">Phone Support</p>
                  <p>+91 98765 43210 (Mon–Sat, 9 AM – 6 PM IST)</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#A0B49A] shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-[#F8F6EF]">Email</p>
                  <p>support@greenroots.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#A0B49A] shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-[#F8F6EF]">Conservatory Address</p>
                  <p>42 Botanical Avenue, Navrangpura, Ahmedabad, Gujarat 380009</p>
                </div>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-[#FFFFFF] border border-[#D8CEB9] rounded-xl p-8 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Subject</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Order inquiry, plant guidance, or studio gifting"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Message</label>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-[#173D2C] hover:bg-[#10291F] text-[#F8F6EF] text-sm font-medium rounded-md"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
