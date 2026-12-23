import React from 'react';
import { Link } from 'react-router-dom';
import { X, Scale } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../services/api';
import { BotanicalImage } from './BotanicalImage';

export function CompareModal() {
  const { compareList, toggleCompare, isCompareOpen, setIsCompareOpen, addToCart } = useCart();

  if (!isCompareOpen || compareList.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10291F]/60 backdrop-blur-xs p-4">
      <div className="bg-[#F8F6EF] border border-[#D8CEB9] rounded-xl max-w-4xl w-full max-h-[88vh] overflow-y-auto shadow-2xl">
        <div className="px-6 py-4 bg-[#FFFFFF] border-b border-[#D8CEB9] flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-[#173D2C]" />
            <h3 className="font-serif text-xl font-semibold text-[#10291F]">Compare Botanicals ({compareList.length})</h3>
          </div>
          <button
            type="button"
            onClick={() => setIsCompareOpen(false)}
            className="p-2 rounded-md hover:bg-[#EEECE1]"
            aria-label="Close comparison"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#D8CEB9]">
                <th className="text-left py-3 pr-4 font-medium text-[#292D29]/70 w-36">Attribute</th>
                {compareList.map((p) => (
                  <th key={p._id} className="text-left py-3 px-3 min-w-[200px]">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => toggleCompare(p)}
                        className="absolute top-1 right-1 bg-[#FFFFFF]/90 p-1 rounded-full border border-[#D8CEB9]"
                        aria-label={`Remove ${p.name}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <div className="aspect-[4/3] rounded-md overflow-hidden mb-2 bg-[#EEECE1]">
                        <BotanicalImage src={p.images?.[0]} alt={p.name} />
                      </div>
                      <Link
                        to={`/product/${p.slug}`}
                        onClick={() => setIsCompareOpen(false)}
                        className="font-semibold text-[#10291F] hover:underline"
                      >
                        {p.name}
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8CEB9]/60">
              <tr>
                <td className="py-3 pr-4 font-medium text-[#292D29]/70">Price</td>
                {compareList.map((p) => (
                  <td key={p._id} className="py-3 px-3 font-semibold text-[#10291F] tabular-nums">
                    {formatINR(p.price)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#292D29]/70">Category</td>
                {compareList.map((p) => (
                  <td key={p._id} className="py-3 px-3">
                    {p.categoryName}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#292D29]/70">Light / Season</td>
                {compareList.map((p) => (
                  <td key={p._id} className="py-3 px-3">
                    {p.plantSpecs?.sunlight || p.seedSpecs?.sowingSeason || p.supplySpecs?.usage || 'Versatile'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#292D29]/70">Watering / Sprout</td>
                {compareList.map((p) => (
                  <td key={p._id} className="py-3 px-3">
                    {p.plantSpecs?.wateringFrequency || p.seedSpecs?.germinationPeriod || p.supplySpecs?.material || '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#292D29]/70">Difficulty / Rating</td>
                {compareList.map((p) => (
                  <td key={p._id} className="py-3 px-3 tabular-nums">
                    {p.plantSpecs?.difficulty ? `${p.plantSpecs.difficulty} · ` : ''}
                    {p.rating} ★
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#292D29]/70">Action</td>
                {compareList.map((p) => (
                  <td key={p._id} className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => addToCart(p, 1)}
                      className="w-full py-2 px-3 bg-[#173D2C] text-[#F8F6EF] text-xs font-medium rounded-md hover:bg-[#10291F]"
                    >
                      Add to Cart
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
