import React, { useState, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Copy, Check, Printer, Download, Plus, ExternalLink, Sparkles } from 'lucide-react';
import { useHotel } from '../../context/HotelContext';
import { Room } from '../../types';

export const QRStudio: React.FC = () => {
  const { state, addRoom, pushToast, setActiveRoomId } = useHotel();
  const [selectedId, setSelectedId] = useState<string>(state.activeRoomId);
  const [copied, setCopied] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newNum, setNewNum] = useState('');
  const [newType, setNewType] = useState<Room['type']>('Deluxe');
  const [newGuest, setNewGuest] = useState('');
  const qrWrapRef = useRef<HTMLDivElement>(null);

  const room = state.rooms.find((r) => r.id === selectedId) ?? state.rooms[0];

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const qrUrl = `${baseUrl}/guest?room=${encodeURIComponent(room.number)}`;

  const copyLink = () => {
    navigator.clipboard?.writeText(qrUrl).catch(() => {});
    setCopied(true);
    pushToast('QR Room Link Copied', `Ready to share for Room ${room.number}`, 'sage');
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadPNG = () => {
    const canvas = qrWrapRef.current?.querySelector('canvas');
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.hotelName.replace(/\s+/g, '-')}-Room-${room.number}-QR.png`;
    a.click();
    pushToast('QR Downloaded', `Saved PNG for Room ${room.number}`, 'gold');
  };

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNum.trim()) return;
    addRoom({
      number: newNum.trim(),
      name: `${newType} Room ${newNum.trim()}`,
      floor: 'Custom Floor',
      type: newType,
      guestName: newGuest.trim() || 'Demo Guest',
      checkIn: 'Today',
      checkOut: '29 Dec',
      status: 'occupied',
      adults: 2,
    });
    setNewNum('');
    setNewGuest('');
    setShowAdd(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Room Selector & Add */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-2xl font-bold text-espresso">
              Dynamic Room & Outlet QR Codes
            </h3>
            <p className="text-xs text-muted mt-0.5">
              Each QR opens the Guest Portal pre-authenticated to that exact room or cabana
            </p>
          </div>
          <button
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-4 py-2 text-xs font-semibold text-ivory hover:bg-charcoal"
          >
            <Plus className="h-3.5 w-3.5" /> Add Room / Table
          </button>
        </div>

        {showAdd && (
          <form
            onSubmit={handleAddRoom}
            className="rounded-2xl border border-gold/40 bg-gold-soft/40 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <input
              type="text"
              placeholder="Room / Table #"
              value={newNum}
              onChange={(e) => setNewNum(e.target.value)}
              className="rounded-xl border border-sand bg-white px-3 py-2 text-xs"
              required
            />
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as Room['type'])}
              className="rounded-xl border border-sand bg-white px-3 py-2 text-xs"
            >
              <option value="Deluxe">Deluxe</option>
              <option value="Executive Suite">Executive Suite</option>
              <option value="Presidential">Presidential</option>
              <option value="Cabana">Cabana</option>
              <option value="Spa Suite">Spa Suite</option>
            </select>
            <input
              type="text"
              placeholder="Guest Name (opt)"
              value={newGuest}
              onChange={(e) => setNewGuest(e.target.value)}
              className="rounded-xl border border-sand bg-white px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="rounded-xl bg-espresso text-gold-light text-xs font-bold uppercase tracking-wider py-2"
            >
              Create QR
            </button>
          </form>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {state.rooms.map((r) => {
            const active = r.id === room.id;
            return (
              <button
                key={r.id}
                onClick={() => {
                  setSelectedId(r.id);
                  setActiveRoomId(r.id);
                }}
                className={`rounded-2xl border p-3 text-left transition-all ${
                  active
                    ? 'border-espresso bg-espresso text-ivory shadow-md'
                    : 'border-sand bg-white text-espresso hover:border-gold'
                }`}
              >
                <p className={`font-mono text-base font-bold ${active ? 'text-gold-light' : ''}`}>
                  {r.number}
                </p>
                <p className={`text-[10px] truncate mt-0.5 ${active ? 'text-white/70' : 'text-muted'}`}>
                  {r.type}
                </p>
                <p className={`text-[10px] truncate mt-1 font-medium ${active ? 'text-white/90' : 'text-charcoal'}`}>
                  {r.guestName}
                </p>
              </button>
            );
          })}
        </div>

        {/* Direct Link & Quick Actions */}
        <div className="rounded-2xl border border-sand bg-white p-4 space-y-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            Direct Guest URL for Room {room.number}
          </p>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={qrUrl}
              className="flex-1 rounded-xl border border-sand bg-ivory px-3 py-2 text-[11px] font-mono text-charcoal truncate"
            />
            <button
              onClick={copyLink}
              className="inline-flex items-center gap-1 rounded-xl bg-cream border border-sand px-3 py-2 text-xs font-semibold text-espresso hover:bg-sand"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-sage" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <a
              href={qrUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-xl bg-gold-soft border border-gold/40 px-3 py-2 text-xs font-semibold text-gold-dark hover:bg-gold hover:text-espresso transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Open
            </a>
          </div>
          <p className="text-[11px] text-muted">
            💡 <strong>Live Tip for Demos:</strong> Open the link in a second tab — any food order or
            towel request syncs instantaneously with the Kitchen & Housekeeping panels via BroadcastChannel!
          </p>
        </div>
      </div>

      {/* Right: Printable Luxury Acrylic Tent Card Preview */}
      <div className="lg:col-span-5 flex flex-col items-center gap-4">
        <div
          id="printable-qr-card"
          ref={qrWrapRef}
          className="w-full max-w-[340px] rounded-[28px] border-2 border-gold/60 bg-ivory p-7 text-center shadow-elevated relative overflow-hidden"
        >
          <div className="absolute inset-2.5 rounded-[20px] border border-gold/30 pointer-events-none" />
          <div className="relative z-10 flex flex-col items-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-espresso text-gold-light font-serif text-xl font-bold mb-2">
              A
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-gold-dark">
              {state.hotelName}
            </p>
            <h4 className="font-serif text-3xl font-bold text-espresso mt-1 leading-tight">
              In-Suite Concierge
            </h4>
            <p className="text-[11px] text-muted mt-1 max-w-[220px]">
              Scan to order gourmet dining, fresh towels, soap, cleaning & valet
            </p>

            <div className="my-5 rounded-2xl border border-sand bg-white p-4 shadow-inner">
              <QRCodeCanvas
                value={qrUrl}
                size={180}
                bgColor="#FFFFFF"
                fgColor="#1A1714"
                level="M"
                includeMargin={false}
              />
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-espresso px-4 py-1.5 text-gold-light">
              <Sparkles className="h-3.5 w-3.5" />
              <span className="font-mono text-xs font-bold tracking-widest uppercase">
                ROOM {room.number}
              </span>
            </div>

            <div className="mt-4 pt-3 border-t border-sand w-full text-[10px] text-muted space-y-0.5">
              <p>
                Wi-Fi: <strong className="text-espresso font-mono">{state.wifiNetwork}</strong>
              </p>
              <p>
                Key: <strong className="text-espresso font-mono">{state.wifiPassword}</strong>
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={downloadPNG}
            className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-white px-4 py-2 text-xs font-semibold text-espresso shadow-sm hover:border-gold"
          >
            <Download className="h-3.5 w-3.5" /> Download QR PNG
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-4 py-2 text-xs font-semibold text-ivory shadow-sm hover:bg-charcoal"
          >
            <Printer className="h-3.5 w-3.5" /> Print Tent Card
          </button>
        </div>
      </div>
    </div>
  );
};
