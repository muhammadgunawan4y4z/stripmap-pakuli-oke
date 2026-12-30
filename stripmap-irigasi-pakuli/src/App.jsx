import React, { useState, useMemo } from 'react';
import {
  MapPin,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Ruler,
  Download,
  Camera,
  X,
  BarChart3,
  Layers,
  FileText,
  AlertCircle,
  Lock,
  Unlock,
  ListPlus
} from 'lucide-react';

// --- KONSTANTA DATA RUAS AWAL D.I. PAKULI (Sesuai Excel & Shop Drawing) ---
const INITIAL_RUAS_LIST = [
  { id: 1, nama: 'BP 1 - BP 2', panjang: 151.27, b: 110, h: 110, td: 30, tl: 30 },
  { id: 2, nama: 'BP 1 - BP 1 Kn', panjang: 1521.48, b: 100, h: 97, td: 30, tl: 30 },
  { id: 3, nama: 'BP 2 - BP 3', panjang: 265.86, b: 110, h: 110, td: 30, tl: 30 },
  { id: 4, nama: 'BP 3 - BP 4', panjang: 559.0, b: 120, h: 100, td: 30, tl: 30 },
  { id: 5, nama: 'BP 4 - BP 5', panjang: 378.83, b: 120, h: 90, td: 30, tl: 30 },
  { id: 6, nama: 'BP 5 - BP 6', panjang: 100.63, b: 100, h: 80, td: 30, tl: 30 },
  { id: 7, nama: 'BP 6 - BP 7', panjang: 186.33, b: 100, h: 80, td: 30, tl: 30 },
  { id: 8, nama: 'BP 7 - BP 8', panjang: 119.07, b: 80, h: 80, td: 30, tl: 30 },
  { id: 9, nama: 'BP 8 - BP 9', panjang: 153.29, b: 75, h: 80, td: 30, tl: 30 },
  { id: 10, nama: 'BP 8a - BBM 1', panjang: 98.51, b: 60, h: 70, td: 30, tl: 30 },
  { id: 11, nama: 'BP 7 - BP 7 Kn', panjang: 516.25, b: 40, h: 60, td: 20, tl: 30 }
];

const CELL_SCALE = 25; // 1 kotak = 25 meter

const ITEM_LIST = [
  'Pembongkaran',
  'Galian',
  'Pas. lantai',
  'Pas. kiri',
  'Pas. kanan',
  'Plesteran'
];

// --- JADWAL MINGGU 1–12 (Sesuai PDF Kurva S) ---
const JADWAL_MINGGU = [
  { minggu: 1, tanggal: '4 Nov - 10 Nov 2026', rencana: 8.124, kumulatif: 8.124 },
  { minggu: 2, tanggal: '11 Nov - 17 Nov 2026', rencana: 6.008, kumulatif: 14.131 },
  { minggu: 3, tanggal: '18 Nov - 24 Nov 2026', rencana: 6.008, kumulatif: 20.139 },
  { minggu: 4, tanggal: '25 Nov - 01 Des 2026', rencana: 14.279, kumulatif: 34.418 },
  { minggu: 5, tanggal: '02 Des - 08 Des 2026', rencana: 6.044, kumulatif: 40.461 },
  { minggu: 6, tanggal: '09 Des - 15 Des 2026', rencana: 6.008, kumulatif: 46.469 },
  { minggu: 7, tanggal: '16 Des - 22 Des 2026', rencana: 6.008, kumulatif: 52.477 },
  { minggu: 8, tanggal: '23 Des - 29 Des 2026', rencana: 14.339, kumulatif: 66.816 },
  { minggu: 9, tanggal: '30 Des - 05 Jan 2027', rencana: 6.044, kumulatif: 72.860 },
  { minggu: 10, tanggal: '06 Jan - 12 Jan 2027', rencana: 6.008, kumulatif: 78.868 },
  { minggu: 11, tanggal: '13 Jan - 19 Jan 2027', rencana: 6.008, kumulatif: 84.876 },
  { minggu: 12, tanggal: '20 Jan - 26 Jan 2027', rencana: 15.124, kumulatif: 100.0 }
];

// --- HELPER FORMATTER ---
const formatMeter = (num) =>
  Number(num || 0).toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

const formatPersen = (num) =>
  `${Number(num || 0).toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}%`;

/**
 * Menghitung volume pasangan batu (m3), plesteran (m2), dan bongkaran (m3) secara terpisah.
 */
function calcVolumeTerpisah(item, panjangM, bCm, hCm, tdCm, tlCm, koefBongkaran = 0.25) {
  const L = Number(panjangM) || 0;
  const B = (Number(bCm) || 0) / 100;
  const H = (Number(hCm) || 0) / 100;
  const td = (Number(tdCm) || 0) / 100;
  const tl = (Number(tlCm) || 0) / 100;
  const kBongkar = Number(koefBongkaran) || 0;

  if (item === 'Pembongkaran') {
    return {
      pasBatu: 0,
      plesteran: 0,
      bongkaran: Number((kBongkar * L).toFixed(3))
    };
  }

  if (item === 'Galian') {
    return { pasBatu: 0, plesteran: 0, bongkaran: 0 };
  }

  if (item === 'Plesteran') {
    const volPlesteran = (B + 2 * H + 2 * td) * L;
    return {
      pasBatu: 0,
      plesteran: Number(volPlesteran.toFixed(3)),
      bongkaran: 0
    };
  }

  // Untuk item pasangan batu (Pas. lantai, Pas. kiri, Pas. kanan)
  const bOut = B + 2 * td;
  const areaLantai = bOut * tl;
  const areaDindingSatuSisi = td * H;

  let volPasBatu = 0;
  if (item === 'Pas. lantai') {
    volPasBatu = areaLantai * L;
  } else if (item === 'Pas. kiri' || item === 'Pas. kanan') {
    volPasBatu = areaDindingSatuSisi * L;
  } else {
    volPasBatu = (areaLantai + 2 * areaDindingSatuSisi) * L;
  }

  return {
    pasBatu: Number(volPasBatu.toFixed(3)),
    plesteran: 0,
    bongkaran: 0
  };
}

/**
 * Menggabungkan interval [start, end] yang tumpang tindih/bersebelahan.
 */
function mergeIntervals(intervals) {
  if (!intervals.length) return [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged = [[sorted[0][0], sorted[0][1]]];
  for (let i = 1; i < sorted.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = sorted[i];
    if (curr[0] <= prev[1]) {
      prev[1] = Math.max(prev[1], curr[1]);
    } else {
      merged.push([curr[0], curr[1]]);
    }
  }
  return merged;
}

/**
 * Menghitung irisan dari 3 daftar interval (Pas. lantai, Pas. kiri, Pas. kanan)
 * untuk menentukan panjang STA yang sudah lengkap ketiganya.
 */
function intersectThreeIntervalLists(listA, listB, listC) {
  const intersectTwo = (a, b) => {
    const res = [];
    for (const [s1, e1] of a) {
      for (const [s2, e2] of b) {
        const start = Math.max(s1, s2);
        const end = Math.min(e1, e2);
        if (end > start) res.push([start, end]);
      }
    }
    return res;
  };
  const ab = intersectTwo(mergeIntervals(listA), mergeIntervals(listB));
  const abc = intersectTwo(ab, mergeIntervals(listC));
  return abc.reduce((sum, [s, e]) => sum + (e - s), 0);
}

/**
 * Komponen Preview Penampang Melintang Saluran (SVG Dinamis)
 */
function CrossSectionSVG({ b, h, td, tl }) {
  const B = Math.max(20, Number(b) || 100);
  const H = Math.max(20, Number(h) || 100);
  const TD = Math.max(10, Number(td) || 30);
  const TL = Math.max(10, Number(tl) || 30);

  const bOut = B + 2 * TD;
  const hOut = H + TL;

  const viewW = 240;
  const viewH = 140;
  const scale = Math.min((viewW - 60) / bOut, (viewH - 45) / hOut);

  const drawW = bOut * scale;
  const drawH = hOut * scale;
  const x0 = (viewW - drawW) / 2;
  const y0 = 18;

  const tdPx = TD * scale;
  const tlPx = TL * scale;
  const bPx = B * scale;
  const hPx = H * scale;

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-2 flex flex-col items-center">
      <svg viewBox={`0 0 ${viewW} ${viewH}`} className="w-full max-w-[260px] h-auto">
        {/* Dinding & Lantai Pasangan Batu (U-shape) */}
        <path
          d={`M ${x0} ${y0}
              H ${x0 + tdPx}
              V ${y0 + hPx}
              H ${x0 + tdPx + bPx}
              V ${y0}
              H ${x0 + drawW}
              V ${y0 + drawH}
              H ${x0}
              Z`}
          fill="#cbd5e1"
          stroke="#475569"
          strokeWidth="1.5"
        />
        {/* Highlight Tebal Lantai */}
        <rect
          x={x0}
          y={y0 + hPx}
          width={drawW}
          height={tlPx}
          fill="#fde68a"
          stroke="#d97706"
          strokeWidth="1.2"
          opacity="0.85"
        />
        {/* Garis Plesteran Biru di Bagian Dalam */}
        <path
          d={`M ${x0 + tdPx} ${y0} V ${y0 + hPx} H ${x0 + tdPx + bPx} V ${y0}`}
          fill="none"
          stroke="#0284c7"
          strokeWidth="2.5"
        />
        {/* Label Dimensi */}
        <text x={viewW / 2} y={y0 + hPx / 2} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">
          B = {B} cm
        </text>
        <text x={viewW / 2} y={y0 + hPx / 2 + 13} textAnchor="middle" fontSize="9" fill="#334155">
          H = {H} cm
        </text>
        <text x={viewW / 2} y={y0 + hPx + tlPx / 2 + 3} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#92400e">
          tl = {TL} cm
        </text>
        <text x={x0 + tdPx / 2} y={y0 - 5} textAnchor="middle" fontSize="8" fill="#475569">
          {TD}
        </text>
        <text x={x0 + drawW - tdPx / 2} y={y0 - 5} textAnchor="middle" fontSize="8" fill="#475569">
          {TD}
        </text>
      </svg>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('stripmap');
  const [selectedMinggu, setSelectedMinggu] = useState(2);

  // State Daftar Ruas (bisa ditambah/dihapus di tab Kelola Ruas)
  const [ruasList, setRuasList] = useState(INITIAL_RUAS_LIST);
  const totalPanjangSaluran = useMemo(
    () => ruasList.reduce((sum, r) => sum + Number(r.panjang || 0), 0),
    [ruasList]
  );

  // State Proteksi Password "123"
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Form Tambah Ruas Baru
  const [newRuasNama, setNewRuasNama] = useState('');
  const [newRuasPanjang, setNewRuasPanjang] = useState('');
  const [newRuasB, setNewRuasB] = useState(100);
  const [newRuasH, setNewRuasH] = useState(100);
  const [newRuasTd, setNewRuasTd] = useState(30);
  const [newRuasTl, setNewRuasTl] = useState(30);
  const [ruasError, setRuasError] = useState('');

  // Data Opname tersimpan di state lokal (siap disinkronkan ke cloud)
  const [opnameList, setOpnameList] = useState([
    {
      id: 'sample-1',
      ruasId: 1,
      item: 'Pas. lantai',
      staDari: 0,
      staSampai: 50,
      minggu: 1,
      panjang: 50,
      b: 110,
      h: 110,
      td: 30,
      tl: 30,
      volPasBatu: 25.5,
      volPlesteran: 0,
      volBongkaran: 0,
      keterangan: 'Contoh selesai M1',
      fotos: []
    },
    {
      id: 'sample-2',
      ruasId: 1,
      item: 'Pas. kiri',
      staDari: 0,
      staSampai: 50,
      minggu: 1,
      panjang: 50,
      b: 110,
      h: 110,
      td: 30,
      tl: 30,
      volPasBatu: 16.5,
      volPlesteran: 0,
      volBongkaran: 0,
      keterangan: 'Contoh selesai M1',
      fotos: []
    },
    {
      id: 'sample-3',
      ruasId: 1,
      item: 'Pas. kanan',
      staDari: 0,
      staSampai: 25,
      minggu: 2,
      panjang: 25,
      b: 110,
      h: 110,
      td: 30,
      tl: 30,
      volPasBatu: 8.25,
      volPlesteran: 0,
      volBongkaran: 0,
      keterangan: 'Contoh lengkap M2 (0-25m)',
      fotos: []
    }
  ]);

  // State Form Input Opname
  const [formRuasId, setFormRuasId] = useState(INITIAL_RUAS_LIST[0].id);
  const [formItem, setFormItem] = useState(ITEM_LIST[0]);
  const [formStaDari, setFormStaDari] = useState('');
  const [formStaSampai, setFormStaSampai] = useState('');
  const [formMinggu, setFormMinggu] = useState(selectedMinggu);
  const [formKeterangan, setFormKeterangan] = useState('');
  const [formError, setFormError] = useState('');

  // State Dimensi Aktual Lapangan (cm) & Koefisien Bongkaran
  const [dimB, setDimB] = useState(INITIAL_RUAS_LIST[0].b);
  const [dimH, setDimH] = useState(INITIAL_RUAS_LIST[0].h);
  const [dimTd, setDimTd] = useState(INITIAL_RUAS_LIST[0].td);
  const [dimTl, setDimTl] = useState(INITIAL_RUAS_LIST[0].tl);
  const [dimKoefBongkaran, setDimKoefBongkaran] = useState(0.25);

  // State Multi-Foto Bukti Tebal Lantai
  const [formFotos, setFormFotos] = useState([]);
  const [lightboxFoto, setLightboxFoto] = useState(null);

  // Verifikasi Password Edit
  const handleUnlockSubmit = (e) => {
    e.preventDefault();
    if (passwordInput === '123') {
      setIsUnlocked(true);
      setShowAuthModal(false);
      setPasswordInput('');
      setAuthError('');
    } else {
      setAuthError('Password salah! Silakan masukkan password yang benar.');
    }
  };

  // Handler saat ruas berubah -> isi otomatis dimensi tipikal Shop Drawing
  const handleRuasChange = (newRuasId) => {
    const id = Number(newRuasId);
    setFormRuasId(id);
    const ruas = ruasList.find((r) => r.id === id);
    if (ruas) {
      setDimB(ruas.b);
      setDimH(ruas.h);
      setDimTd(ruas.td);
      setDimTl(ruas.tl);
    }
  };

  // Kompresi Multi-Foto via Canvas ke Base64
  const handleFotoUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxW = 800;
          const scale = Math.min(1, maxW / img.width);
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.7);
          setFormFotos((prev) => [...prev, compressed]);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleRemoveFormFoto = (index) => {
    setFormFotos((prev) => prev.filter((_, i) => i !== index));
  };

  // Estimasi volume real-time pada form input
  const formPanjang = useMemo(() => {
    const dari = parseFloat(formStaDari);
    const sampai = parseFloat(formStaSampai);
    if (isNaN(dari) || isNaN(sampai) || sampai <= dari) return 0;
    return Number((sampai - dari).toFixed(2));
  }, [formStaDari, formStaSampai]);

  const formVolume = useMemo(
    () =>
      calcVolumeTerpisah(
        formItem,
        formPanjang,
        dimB,
        dimH,
        dimTd,
        dimTl,
        dimKoefBongkaran
      ),
    [formItem, formPanjang, dimB, dimH, dimTd, dimTl, dimKoefBongkaran]
  );

  // Tambah Ruas Baru (Hanya Mode Edit)
  const handleAddRuas = (e) => {
    e.preventDefault();
    setRuasError('');
    if (!isUnlocked) {
      setShowAuthModal(true);
      return;
    }
    const nama = newRuasNama.trim();
    const panjang = parseFloat(newRuasPanjang);
    if (!nama) {
      setRuasError('Nama ruas harus diisi (contoh: BP 11 - BP 12).');
      return;
    }
    if (isNaN(panjang) || panjang <= 0) {
      setRuasError('Panjang ruas harus lebih dari 0 meter.');
      return;
    }
    const nextId = ruasList.length > 0 ? Math.max(...ruasList.map((r) => r.id)) + 1 : 1;
    const newRuas = {
      id: nextId,
      nama,
      panjang: Number(panjang.toFixed(2)),
      b: Number(newRuasB) || 100,
      h: Number(newRuasH) || 100,
      td: Number(newRuasTd) || 30,
      tl: Number(newRuasTl) || 30
    };
    setRuasList((prev) => [...prev, newRuas]);
    setNewRuasNama('');
    setNewRuasPanjang('');
  };

  const handleDeleteRuas = (id) => {
    if (!isUnlocked) {
      setShowAuthModal(true);
      return;
    }
    setRuasList((prev) => prev.filter((r) => r.id !== id));
    setOpnameList((prev) => prev.filter((o) => o.ruasId !== id));
  };

  // Tambah Data Opname (Tanpa Perlu Password)
  const handleAddOpname = (e) => {
    e.preventDefault();
    setFormError('');

    const ruas = ruasList.find((r) => r.id === Number(formRuasId));
    const dari = parseFloat(formStaDari);
    const sampai = parseFloat(formStaSampai);

    if (!ruas) {
      setFormError('Ruas tidak ditemukan.');
      return;
    }
    if (isNaN(dari) || isNaN(sampai) || dari < 0 || sampai <= dari) {
      setFormError('Rentang STA tidak valid. Pastikan STA Sampai lebih besar dari STA Dari.');
      return;
    }
    if (sampai > ruas.panjang) {
      setFormError(`STA Sampai melebihi panjang ruas ${ruas.nama} (${formatMeter(ruas.panjang)} m).`);
      return;
    }

    // Validasi tumpang tindih pada ruas & item yang sama
    const overlap = opnameList.some(
      (o) =>
        o.ruasId === ruas.id &&
        o.item === formItem &&
        Math.max(o.staDari, dari) < Math.min(o.staSampai, sampai)
    );
    if (overlap) {
      setFormError(`Rentang STA ${dari}–${sampai} m tumpang tindih dengan data ${formItem} yang sudah ada.`);
      return;
    }

    const newRecord = {
      id: `${Date.now()}`,
      ruasId: ruas.id,
      item: formItem,
      staDari: dari,
      staSampai: sampai,
      minggu: Number(formMinggu),
      panjang: Number((sampai - dari).toFixed(2)),
      b: Number(dimB),
      h: Number(dimH),
      td: Number(dimTd),
      tl: Number(dimTl),
      volPasBatu: formVolume.pasBatu,
      volPlesteran: formVolume.plesteran,
      volBongkaran: formVolume.bongkaran,
      keterangan: formKeterangan.trim(),
      fotos: formFotos
    };

    setOpnameList((prev) => [newRecord, ...prev]);
    setFormStaDari('');
    setFormStaSampai('');
    setFormKeterangan('');
    setFormFotos([]);
  };

  const handleDeleteOpname = (id) => {
    if (!isUnlocked) {
      setShowAuthModal(true);
      return;
    }
    setOpnameList((prev) => prev.filter((o) => o.id !== id));
  };

  // Perhitungan Panjang Saluran Lengkap (Pas. Lantai + Pas. Kiri + Pas. Kanan)
  const saluranLengkapStats = useMemo(() => {
    const perRuas = {};
    let totalSdLalu = 0;
    let totalMingguIni = 0;

    ruasList.forEach((r) => {
      const opsRuas = opnameList.filter((o) => o.ruasId === r.id);

      const getLengkapUpTo = (maxWeek, inclusive = true) => {
        const filterFn = (o) => (inclusive ? o.minggu <= maxWeek : o.minggu < maxWeek);
        const lantai = opsRuas
          .filter((o) => o.item === 'Pas. lantai' && filterFn(o))
          .map((o) => [Number(o.staDari), Number(o.staSampai)]);
        const kiri = opsRuas
          .filter((o) => o.item === 'Pas. kiri' && filterFn(o))
          .map((o) => [Number(o.staDari), Number(o.staSampai)]);
        const kanan = opsRuas
          .filter((o) => o.item === 'Pas. kanan' && filterFn(o))
          .map((o) => [Number(o.staDari), Number(o.staSampai)]);
        return intersectThreeIntervalLists(lantai, kiri, kanan);
      };

      const sdLalu = getLengkapUpTo(selectedMinggu, false);
      const sdIni = getLengkapUpTo(selectedMinggu, true);
      const mingguIni = Math.max(0, sdIni - sdLalu);

      perRuas[r.id] = {
        sdLalu: Number(sdLalu.toFixed(2)),
        mingguIni: Number(mingguIni.toFixed(2)),
        total: Number(sdIni.toFixed(2)),
        persen: r.panjang > 0 ? (sdIni / r.panjang) * 100 : 0
      };

      totalSdLalu += sdLalu;
      totalMingguIni += mingguIni;
    });

    return {
      perRuas,
      totalSdLalu: Number(totalSdLalu.toFixed(2)),
      totalMingguIni: Number(totalMingguIni.toFixed(2)),
      totalLengkap: Number((totalSdLalu + totalMingguIni).toFixed(2))
    };
  }, [opnameList, selectedMinggu, ruasList]);

  // Rekapitulasi per Ruas
  const rekapPerRuas = useMemo(() => {
    return ruasList.map((r) => {
      const ops = opnameList.filter((op) => op.ruasId === r.id);
      const volPasBatu = ops
        .filter((o) => o.item !== 'Pembongkaran')
        .reduce((s, o) => s + (o.volPasBatu || 0), 0);
      const volBongkaran = ops
        .filter((o) => o.item === 'Pembongkaran')
        .reduce((s, o) => s + (o.volBongkaran || 0), 0);
      const volPlesteran = ops
        .filter((o) => o.item === 'Plesteran')
        .reduce((s, o) => s + (o.volPlesteran || 0), 0);
      const lengkapInfo = saluranLengkapStats.perRuas[r.id] || {
        sdLalu: 0,
        mingguIni: 0,
        total: 0,
        persen: 0
      };
      return {
        ...r,
        panjangLengkap: lengkapInfo.total,
        volPasBatu,
        volBongkaran,
        volPlesteran,
        persen: lengkapInfo.persen
      };
    });
  }, [opnameList, saluranLengkapStats, ruasList]);

  // Export CSV Rekapitulasi
  const handleExportCSV = () => {
    const header = [
      'No',
      'Ruas Saluran',
      'Panjang Rencana (m)',
      'Lengkap Ka+Lt+Ki (m)',
      'Pas. Batu (m3)',
      'Plesteran (m2)',
      'Bongkaran (m3)',
      'Progres (%)'
    ].join(',');

    const rows = rekapPerRuas.map((r) =>
      [
        r.id,
        `"${r.nama}"`,
        r.panjang.toFixed(2),
        r.panjangLengkap.toFixed(2),
        r.volPasBatu.toFixed(3),
        r.volPlesteran.toFixed(3),
        r.volBongkaran.toFixed(3),
        r.persen.toFixed(2)
      ].join(',')
    );

    const csvContent = 'data:text/csv;charset=utf-8,' + [header, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rekap_strip_map_minggu_${selectedMinggu}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const activeJadwal = JADWAL_MINGGU.find((j) => j.minggu === selectedMinggu) || JADWAL_MINGGU[0];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-12">
      {/* Header */}
      <header className="bg-teal-800 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              Strip Map Progres Pekerjaan Irigasi
            </h1>
            <p className="text-teal-100 text-xs sm:text-sm mt-0.5">
              D.I. Pakuli — Kab. Sigi • Monitoring Mingguan (M1–M12)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Tombol Kunci / Buka Mode Edit */}
            <button
              onClick={() => (isUnlocked ? setIsUnlocked(false) : setShowAuthModal(true))}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                isUnlocked
                  ? 'bg-emerald-600 border-emerald-400 text-white hover:bg-emerald-700'
                  : 'bg-amber-500 border-amber-300 text-slate-900 hover:bg-amber-400'
              }`}
            >
              {isUnlocked ? <Unlock size={15} /> : <Lock size={15} />}
              {isUnlocked ? 'Mode Edit Aktif (Kunci)' : 'Buka Mode Edit'}
            </button>

            <div className="flex items-center gap-3 bg-teal-900/60 px-3.5 py-2 rounded-xl border border-teal-700">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-teal-200 font-semibold">
                  Pilih Minggu Aktif
                </label>
                <select
                  value={selectedMinggu}
                  onChange={(e) => setSelectedMinggu(Number(e.target.value))}
                  className="bg-transparent text-white font-bold text-sm focus:outline-none cursor-pointer"
                >
                  {JADWAL_MINGGU.map((j) => (
                    <option key={j.minggu} value={j.minggu} className="text-slate-900">
                      Minggu ke-{j.minggu} ({j.tanggal})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigasi */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto border-t border-teal-700/60">
          {[
            { id: 'stripmap', label: 'Strip Map Visual', icon: Layers },
            { id: 'input', label: 'Input Data Opname', icon: FileText },
            { id: 'ruas', label: 'Kelola Ruas', icon: ListPlus },
            { id: 'rekap', label: 'Rekap', icon: BarChart3 }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'border-amber-400 text-white bg-teal-900/40'
                    : 'border-transparent text-teal-100 hover:text-white hover:bg-teal-700/40'
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 mt-6 space-y-6">
        {/* Kartu KPI Ringkasan (3 Kolom - Progres dihitung jika Kanan + Lantai + Kiri lengkap) */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Panjang Saluran
              </span>
              <Ruler size={18} className="text-teal-600" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900">
              {formatMeter(totalPanjangSaluran)} m
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {ruasList.length} ruas • Syarat progres: Kanan + Lantai + Kiri
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Saluran Lengkap s.d. Mgg Lalu
              </span>
              <CheckCircle2 size={18} className="text-emerald-600" />
            </div>
            <div className="mt-2 text-2xl font-bold text-emerald-700">
              {formatMeter(saluranLengkapStats.totalSdLalu)} m
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Dinding Kanan + Lantai + Dinding Kiri
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Saluran Lengkap Minggu Ini
              </span>
              <Clock size={18} className="text-amber-500" />
            </div>
            <div className="mt-2 text-2xl font-bold text-amber-600">
              {formatMeter(saluranLengkapStats.totalMingguIni)} m
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Total Lengkap: {formatMeter(saluranLengkapStats.totalLengkap)} m (
              {formatPersen(
                totalPanjangSaluran > 0
                  ? (saluranLengkapStats.totalLengkap / totalPanjangSaluran) * 100
                  : 0
              )}
              )
            </p>
          </div>
        </section>

        {/* TAB 1: STRIP MAP VISUAL */}
        {activeTab === 'stripmap' && (
          <section className="space-y-4">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-slate-700">
                <strong>Skala:</strong> 1 kotak = 25 m • Periode aktif:{' '}
                <span className="font-semibold text-teal-700">
                  Minggu {activeJadwal.minggu} ({activeJadwal.tanggal})
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-emerald-500 inline-block" /> Selesai Mgg Lalu
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-amber-400 inline-block" /> Minggu Ini
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-slate-200 inline-block" /> Belum Dikerjakan
                </span>
              </div>
            </div>

            {ruasList.map((ruas) => {
              const numCells = Math.ceil(ruas.panjang / CELL_SCALE);
              const ruasOps = opnameList.filter((o) => o.ruasId === ruas.id);
              const lengkapRuas = saluranLengkapStats.perRuas[ruas.id] || {
                sdLalu: 0,
                mingguIni: 0,
                total: 0,
                persen: 0
              };

              return (
                <div
                  key={ruas.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
                >
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-teal-700" />
                      <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                        {ruas.id}. {ruas.nama}
                      </h3>
                      <span className="text-xs font-medium text-slate-500">
                        ({formatMeter(ruas.panjang)} m)
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold px-2.5 py-1 rounded-full">
                        Lengkap (Ka+Lt+Ki): {formatMeter(lengkapRuas.total)} m (
                        {lengkapRuas.persen.toFixed(1)}%)
                      </span>
                      <span className="text-xs bg-teal-50 text-teal-700 font-semibold px-2.5 py-1 rounded-full">
                        Tipikal: B={ruas.b} H={ruas.h} td={ruas.td} tl={ruas.tl} cm
                      </span>
                    </div>
                  </div>

                  <div className="p-4 overflow-x-auto">
                    <div className="min-w-[600px] space-y-2">
                      {ITEM_LIST.map((itemName) => {
                        const itemOps = ruasOps.filter((o) => o.item === itemName);
                        const sdLaluM = itemOps
                          .filter((o) => o.minggu < selectedMinggu)
                          .reduce((s, o) => s + o.panjang, 0);
                        const mggIniM = itemOps
                          .filter((o) => o.minggu === selectedMinggu)
                          .reduce((s, o) => s + o.panjang, 0);
                        const totalM = sdLaluM + mggIniM;

                        return (
                          <div key={itemName} className="flex items-center gap-3">
                            <div className="w-28 shrink-0 text-xs font-semibold text-slate-700">
                              {itemName}
                            </div>
                            <div className="flex-1 flex flex-wrap gap-1">
                              {Array.from({ length: numCells }).map((_, idx) => {
                                const cStart = idx * CELL_SCALE;
                                const cEnd = Math.min(ruas.panjang, (idx + 1) * CELL_SCALE);
                                const hitPast = itemOps.some(
                                  (o) =>
                                    o.minggu < selectedMinggu &&
                                    Math.max(o.staDari, cStart) < Math.min(o.staSampai, cEnd)
                                );
                                const hitCurrent = itemOps.some(
                                  (o) =>
                                    o.minggu === selectedMinggu &&
                                    Math.max(o.staDari, cStart) < Math.min(o.staSampai, cEnd)
                                );

                                let colorClass = 'bg-slate-200';
                                if (hitPast) colorClass = 'bg-emerald-500';
                                else if (hitCurrent) colorClass = 'bg-amber-400';

                                return (
                                  <div
                                    key={idx}
                                    title={`${itemName} | STA ${cStart}–${cEnd.toFixed(0)} m`}
                                    className={`w-5 h-5 rounded-sm ${colorClass} transition-transform hover:scale-110`}
                                  />
                                );
                              })}
                            </div>
                            <div className="w-24 shrink-0 text-right text-[11px] font-semibold tabular-nums text-slate-600">
                              {formatMeter(totalM)} m
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* TAB 2: INPUT DATA OPNAME */}
        {activeTab === 'input' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Formulir Kiri */}
            <form
              onSubmit={handleAddOpname}
              className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4 h-fit"
            >
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Plus size={18} className="text-teal-700" />
                Tambah Data Opname Lapangan
              </h2>

              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3 flex items-start gap-2">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ruas Saluran
                  </label>
                  <select
                    value={formRuasId}
                    onChange={(e) => handleRuasChange(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {ruasList.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.id}. {r.nama} ({r.panjang} m)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Item Pekerjaan
                  </label>
                  <select
                    value={formItem}
                    onChange={(e) => setFormItem(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {ITEM_LIST.map((it) => (
                      <option key={it} value={it}>
                        {it}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    STA Dari (m)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formStaDari}
                    onChange={(e) => setFormStaDari(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    STA Sampai (m)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formStaSampai}
                    onChange={(e) => setFormStaSampai(e.target.value)}
                    placeholder="25"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Minggu ke-
                  </label>
                  <select
                    value={formMinggu}
                    onChange={(e) => setFormMinggu(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-2 py-2 text-sm bg-white"
                  >
                    {JADWAL_MINGGU.map((j) => (
                      <option key={j.minggu} value={j.minggu}>
                        M{j.minggu}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Form Dinamis: Bongkaran vs Dimensi Konstruksi Saluran */}
              {formItem === 'Pembongkaran' ? (
                <div className="bg-amber-50/70 rounded-xl p-3.5 border border-amber-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-900">
                      Parameter Volume Bongkaran (Terpisah)
                    </span>
                    <span className="text-[11px] text-amber-700">Khusus Item Pembongkaran</span>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Luas Penampang / Koefisien Bongkaran (m³/m&apos;)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={dimKoefBongkaran}
                      onChange={(e) => setDimKoefBongkaran(e.target.value)}
                      className="w-full rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm font-semibold"
                    />
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">
                      Dimensi Aktual Lapangan (cm)
                    </span>
                    <span className="text-[11px] text-slate-500">Shop Drawing D.I. Pakuli</span>
                  </div>
                  <CrossSectionSVG b={dimB} h={dimH} td={dimTd} tl={dimTl} />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Lebar B (cm)
                      </label>
                      <input
                        type="number"
                        value={dimB}
                        onChange={(e) => setDimB(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Tinggi H (cm)
                      </label>
                      <input
                        type="number"
                        value={dimH}
                        onChange={(e) => setDimH(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Dinding td
                      </label>
                      <input
                        type="number"
                        value={dimTd}
                        onChange={(e) => setDimTd(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-amber-700 mb-0.5">
                        Lantai tl ★
                      </label>
                      <input
                        type="number"
                        value={dimTl}
                        onChange={(e) => setDimTl(e.target.value)}
                        className="w-full rounded-lg border border-amber-400 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-900"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Estimasi Volume Otomatis */}
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-3">
                <div className="text-xs font-bold text-teal-800 mb-2">
                  Estimasi Volume {formItem} ({formatMeter(formPanjang)} m)
                </div>
                {formItem === 'Pembongkaran' ? (
                  <div className="bg-white rounded-lg p-2.5 border border-amber-200 text-center">
                    <div className="text-[11px] text-slate-500">Volume Bongkaran (Terpisah)</div>
                    <div className="text-base font-bold text-amber-700">
                      {formVolume.bongkaran} <span className="text-xs font-normal">m³</span>
                    </div>
                  </div>
                ) : formItem === 'Plesteran' ? (
                  <div className="bg-white rounded-lg p-2.5 border border-teal-100 text-center">
                    <div className="text-[11px] text-slate-500">Volume Plesteran</div>
                    <div className="text-base font-bold text-teal-800">
                      {formVolume.plesteran} <span className="text-xs font-normal">m²</span>
                    </div>
                  </div>
                ) : formItem === 'Galian' ? (
                  <div className="bg-white rounded-lg p-2.5 border border-slate-200 text-center text-xs text-slate-500">
                    Item Galian dicatat berdasarkan panjang progres STA ({formatMeter(formPanjang)} m).
                  </div>
                ) : (
                  <div className="bg-white rounded-lg p-2.5 border border-teal-100 text-center">
                    <div className="text-[11px] text-slate-500">
                      Volume Pasangan Batu ({formItem})
                    </div>
                    <div className="text-base font-bold text-teal-800">
                      {formVolume.pasBatu} <span className="text-xs font-normal">m³</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Upload Multi-Foto Bukti Tebal Lantai */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Foto Bukti Tebal Lantai (Bisa Lebih dari 1 Foto)
                </label>
                <div className="space-y-2">
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-400 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer">
                    <Camera size={16} />
                    Pilih / Tambah Foto ({formFotos.length} dipilih)
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFotoUpload}
                      className="hidden"
                    />
                  </label>
                  {formFotos.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formFotos.map((fotoUrl, idx) => (
                        <div key={idx} className="relative">
                          <img
                            src={fotoUrl}
                            alt={`Preview ${idx + 1}`}
                            className="w-14 h-14 object-cover rounded-lg border border-slate-300 cursor-pointer"
                            onClick={() => setLightboxFoto(fotoUrl)}
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveFormFoto(idx)}
                            className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full p-0.5 shadow"
                            title="Hapus foto ini"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Keterangan / No. Foto
                </label>
                <input
                  type="text"
                  value={formKeterangan}
                  onChange={(e) => setFormKeterangan(e.target.value)}
                  placeholder="Misal: Foto tebal lantai 32 cm"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full font-semibold py-2.5 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 text-white"
              >
                <Plus size={18} />
                Simpan Data Opname
              </button>
            </form>

            {/* Tabel Riwayat Kanan */}
            <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900">
                  Riwayat Data Opname ({opnameList.length})
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                      <th className="py-2.5 px-2">Mgg</th>
                      <th className="py-2.5 px-2">Ruas</th>
                      <th className="py-2.5 px-2">Item</th>
                      <th className="py-2.5 px-2">STA (m)</th>
                      <th className="py-2.5 px-2 text-right">Volume</th>
                      <th className="py-2.5 px-2 text-center">Foto</th>
                      <th className="py-2.5 px-2 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {opnameList.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-400">
                          Belum ada data opname. Silakan tambahkan melalui formulir di sebelah kiri.
                        </td>
                      </tr>
                    ) : (
                      opnameList.map((op) => {
                        const ruas = ruasList.find((r) => r.id === op.ruasId);
                        const opFotos = Array.isArray(op.fotos)
                          ? op.fotos
                          : op.foto
                          ? [op.foto]
                          : [];
                        return (
                          <tr key={op.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-2 font-bold text-teal-700">M{op.minggu}</td>
                            <td className="py-2.5 px-2 font-medium text-slate-800">
                              {ruas ? `${ruas.id}. ${ruas.nama}` : op.ruasId}
                            </td>
                            <td className="py-2.5 px-2">{op.item}</td>
                            <td className="py-2.5 px-2 tabular-nums">
                              {op.staDari}–{op.staSampai} ({op.panjang} m)
                            </td>
                            <td className="py-2.5 px-2 text-right tabular-nums text-[11px]">
                              {op.item === 'Pembongkaran' ? (
                                <span className="font-semibold text-amber-700">
                                  Bongkaran: {op.volBongkaran ?? 0} m³
                                </span>
                              ) : op.item === 'Plesteran' ? (
                                <span className="font-semibold text-cyan-700">
                                  Plesteran: {op.volPlesteran ?? 0} m²
                                </span>
                              ) : op.item === 'Galian' ? (
                                <span className="text-slate-400">Galian ({op.panjang} m)</span>
                              ) : (
                                <span className="font-semibold text-teal-700">
                                  Pas. Batu: {op.volPasBatu ?? 0} m³
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-2 text-center">
                              {opFotos.length > 0 ? (
                                <div className="flex items-center justify-center gap-1 flex-wrap">
                                  {opFotos.map((url, idx) => (
                                    <button
                                      key={idx}
                                      onClick={() => setLightboxFoto(url)}
                                      className="inline-block rounded overflow-hidden border border-slate-300 hover:ring-2 hover:ring-teal-500"
                                      title={`Lihat Foto ${idx + 1}`}
                                    >
                                      <img
                                        src={url}
                                        alt={`Bukti ${idx + 1}`}
                                        className="w-7 h-7 object-cover"
                                      />
                                    </button>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-slate-300">-</span>
                              )}
                            </td>
                            <td className="py-2.5 px-2 text-center">
                              <button
                                onClick={() => handleDeleteOpname(op.id)}
                                className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50"
                                title="Hapus Data"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB BARU: KELOLA RUAS */}
        {activeTab === 'ruas' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddRuas}
              className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4 h-fit"
            >
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ListPlus size={18} className="text-teal-700" />
                Tambah Ruas Baru
              </h2>
              <p className="text-xs text-slate-500">
                Tambahkan ruas saluran baru beserta panjang (m) dan dimensi tipikalnya. Contoh:{' '}
                <strong>BP 11 - BP 12</strong> dengan panjang <strong>120</strong> m.
              </p>

              {ruasError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3 flex items-start gap-2">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{ruasError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Ruas
                </label>
                <input
                  type="text"
                  value={newRuasNama}
                  onChange={(e) => setNewRuasNama(e.target.value)}
                  placeholder="Contoh: BP 11 - BP 12"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Panjang Ruas (m)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.1"
                  value={newRuasPanjang}
                  onChange={(e) => setNewRuasPanjang(e.target.value)}
                  placeholder="Contoh: 120"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                    B (cm)
                  </label>
                  <input
                    type="number"
                    value={newRuasB}
                    onChange={(e) => setNewRuasB(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                    H (cm)
                  </label>
                  <input
                    type="number"
                    value={newRuasH}
                    onChange={(e) => setNewRuasH(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                    td (cm)
                  </label>
                  <input
                    type="number"
                    value={newRuasTd}
                    onChange={(e) => setNewRuasTd(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                    tl (cm)
                  </label>
                  <input
                    type="number"
                    value={newRuasTl}
                    onChange={(e) => setNewRuasTl(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className={`w-full font-semibold py-2.5 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 ${
                  isUnlocked
                    ? 'bg-teal-700 hover:bg-teal-800 text-white'
                    : 'bg-amber-400 hover:bg-amber-500 text-slate-900'
                }`}
              >
                {isUnlocked ? <Plus size={18} /> : <Lock size={16} />}
                {isUnlocked ? 'Tambahkan Ruas' : 'Buka Kunci untuk Tambah Ruas'}
              </button>
            </form>

            <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900">
                  Tabel Daftar Ruas ({ruasList.length} ruas • {formatMeter(totalPanjangSaluran)} m)
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                      <th className="py-2.5 px-3">No</th>
                      <th className="py-2.5 px-3">Nama Ruas</th>
                      <th className="py-2.5 px-3 text-right">Panjang (m)</th>
                      <th className="py-2.5 px-3 text-center">Dimensi (B/H/td/tl cm)</th>
                      <th className="py-2.5 px-3 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {ruasList.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-medium">{r.id}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{r.nama}</td>
                        <td className="py-2.5 px-3 text-right font-semibold text-teal-700">
                          {formatMeter(r.panjang)}
                        </td>
                        <td className="py-2.5 px-3 text-center text-slate-600">
                          {r.b} / {r.h} / {r.td} / {r.tl}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            onClick={() => handleDeleteRuas(r.id)}
                            className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50"
                            title="Hapus Ruas"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: REKAP (Kurva S dihilangkan sesuai permintaan) */}
        {activeTab === 'rekap' && (
          <section className="space-y-6">
            {/* Tabel Rekapitulasi per Ruas */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Rekapitulasi &amp; Volume per Ruas Saluran
                  </h2>
                  <p className="text-xs text-slate-500">
                    Volume Bongkaran dipisahkan dari volume konstruksi saluran.
                  </p>
                </div>
                <button
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-sm transition-colors"
                >
                  <Download size={15} />
                  Export CSV
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                      <th className="py-2.5 px-3">No</th>
                      <th className="py-2.5 px-3">Ruas Saluran</th>
                      <th className="py-2.5 px-3 text-right">Panjang Rencana (m)</th>
                      <th className="py-2.5 px-3 text-right">Lengkap Ka+Lt+Ki (m)</th>
                      <th className="py-2.5 px-3 text-right">Pas. Batu (m³)</th>
                      <th className="py-2.5 px-3 text-right">Plesteran (m²)</th>
                      <th className="py-2.5 px-3 text-right">Bongkaran (m³)</th>
                      <th className="py-2.5 px-3 text-right">Progres (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {rekapPerRuas.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-medium">{r.id}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{r.nama}</td>
                        <td className="py-2.5 px-3 text-right">{formatMeter(r.panjang)}</td>
                        <td className="py-2.5 px-3 text-right font-semibold text-emerald-700">
                          {formatMeter(r.panjangLengkap)}
                        </td>
                        <td className="py-2.5 px-3 text-right">{r.volPasBatu.toFixed(3)}</td>
                        <td className="py-2.5 px-3 text-right">{r.volPlesteran.toFixed(3)}</td>
                        <td className="py-2.5 px-3 text-right text-amber-700">
                          {r.volBongkaran.toFixed(3)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-teal-700">
                          {formatPersen(r.persen)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-100 border-t-2 border-slate-300 font-bold tabular-nums">
                      <td colSpan={2} className="py-2.5 px-3 text-slate-800">
                        TOTAL KESELURUHAN
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {formatMeter(totalPanjangSaluran)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-emerald-700">
                        {formatMeter(saluranLengkapStats.totalLengkap)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {rekapPerRuas.reduce((s, r) => s + r.volPasBatu, 0).toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {rekapPerRuas.reduce((s, r) => s + r.volPlesteran, 0).toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-amber-700">
                        {rekapPerRuas.reduce((s, r) => s + r.volBongkaran, 0).toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-teal-700">
                        {formatPersen(
                          totalPanjangSaluran > 0
                            ? (saluranLengkapStats.totalLengkap / totalPanjangSaluran) * 100
                            : 0
                        )}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Modal Password Edit */}
      {showAuthModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowAuthModal(false)}
        >
          <form
            onSubmit={handleUnlockSubmit}
            className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Lock size={18} className="text-amber-500" />
                Masukkan Password Edit
              </h3>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Password hanya diperlukan untuk menghapus data opname dan mengelola ruas (tambah/hapus ruas).
            </p>
            {authError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg p-2.5">
                {authError}
              </div>
            )}
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Masukkan password"
              autoFocus
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              className="w-full bg-teal-700 hover:bg-teal-800 text-white font-semibold py-2 rounded-xl text-sm transition-colors"
            >
              Buka Mode Edit
            </button>
          </form>
        </div>
      )}

      {/* Modal Lightbox Foto */}
      {lightboxFoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxFoto(null)}
        >
          <div className="relative max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setLightboxFoto(null)}
              className="absolute -top-10 right-0 text-white hover:text-amber-300 flex items-center gap-1 text-sm font-semibold"
            >
              <X size={20} /> Tutup
            </button>
            <img
              src={lightboxFoto}
              alt="Bukti Tebal Lantai"
              className="w-full h-auto max-h-[80vh] object-contain rounded-xl shadow-2xl bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}