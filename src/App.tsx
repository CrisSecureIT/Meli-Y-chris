import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { 
  PlusCircle, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Calendar as CalendarIcon, 
  User, 
  Heart,
  ChevronDown,
  LayoutGrid,
  Filter,
  Sparkles,
  X,
  MessageSquare,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  FileText,
  Download,
  Printer,
  CheckCircle2,
  Star,
  Users,
  BrainCircuit,
  Zap,
  Target
} from 'lucide-react';
import { 
  Transaction, 
  CATEGORIAS_GASTOS, 
  CATEGORIAS_INGRESOS, 
  BILLETERAS, 
  COMPLIMENTS,
  FRASES_MOTIVADORAS,
  FRASES_GASTO,
  FRASES_ESTADO,
  RANDOM_NOTES
} from './constants';

export default function App() {
  const [registros, setRegistros] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('ahorroNeonWallets_v4');
    let data: Transaction[] = saved ? JSON.parse(saved) : [];
    
    // Si los datos están vacíos, agregamos los movimientos solicitados por el usuario
    if (data.length === 0) {
      const baseTime = Date.now();
      
      const newTransactions: Transaction[] = [
        // FONDO COMÚN (150 total -> 75 cada uno)
        {
          id: 1001,
          persona: 'Ambos',
          billetera: 'Fondo Alianza',
          fechaDia: 'Mar',
          fechaCompleta: '05 May',
          hora: '10:00',
          idSemana: '2026-05-05',
          nombreSemana: '05/05 al 11/05',
          tipo: 'ingreso',
          categoria: 'Sueldo',
          cantidad: 150,
          timestamp: baseTime,
          nota: 'Fondo de Alianza Compartido',
          fechaManual: '2026-05-05'
        },
        // APORTES INDIVIDUALES (10 cada uno para llegar a 85 de patrimonio personal)
        {
          id: 1002,
          persona: 'Melissa',
          billetera: 'Yape',
          fechaDia: 'Mar',
          fechaCompleta: '05 May',
          hora: '10:01',
          idSemana: '2026-05-05',
          nombreSemana: '05/05 al 11/05',
          tipo: 'ingreso',
          categoria: 'Sueldo',
          cantidad: 10,
          timestamp: baseTime + 1000,
          nota: 'Aporte Meli Individual',
          fechaManual: '2026-05-05'
        },
        {
          id: 1003,
          persona: 'Christian',
          billetera: 'BCP',
          fechaDia: 'Mar',
          fechaCompleta: '05 May',
          hora: '10:02',
          idSemana: '2026-05-05',
          nombreSemana: '05/05 al 11/05',
          tipo: 'ingreso',
          categoria: 'Sueldo',
          cantidad: 10,
          timestamp: baseTime + 2000,
          nota: 'Aporte Chris Individual',
          fechaManual: '2026-05-05'
        }
      ];
      data = newTransactions;
    }
    return data;
  });

  const [formData, setFormData] = useState({
    persona: 'Meli',
    fechaInicio: new Date().toISOString().split('T')[0],
    fechaManual: new Date().toISOString().split('T')[0],
    billetera: 'Yape',
    tipo: 'gasto' as 'gasto' | 'ingreso',
    categoria: CATEGORIAS_GASTOS[0],
    cantidad: '',
    nota: '',
  });

  const [filterType, setFilterType] = useState<'mes' | 'año' | 'todo'>('todo');
  const [filterValue, setFilterValue] = useState('');
  const [selectedSemana, setSelectedSemana] = useState('todas');
  const [showModal, setShowModal] = useState(false);
  const [currentFrase, setCurrentFrase] = useState({ text: '', type: 'ingreso' });
  const [currentComplimentIdx, setCurrentComplimentIdx] = useState(Math.floor(Math.random() * COMPLIMENTS.length));
  const [isGenerating, setIsGenerating] = useState(false);
  const voucherRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('ahorroNeonWallets_v4', JSON.stringify(registros));
  }, [registros]);

  const weekRange = useMemo(() => {
    if (!formData.fechaInicio) return '';
    const inicio = new Date(formData.fechaInicio + 'T00:00:00');
    const fin = new Date(inicio);
    fin.setDate(fin.getDate() + 6);
    const formato = { day: '2-digit', month: '2-digit' } as const;
    return `${inicio.toLocaleDateString('es-PE', formato)} - ${fin.toLocaleDateString('es-PE', formato)}`;
  }, [formData.fechaInicio]);

  const handleSave = () => {
    if (!formData.cantidad || !formData.fechaManual) {
      alert("⚠️ Falta el monto o la fecha para procesar.");
      return;
    }

    const ahora = new Date();
    const transDate = new Date(formData.fechaManual + 'T00:00:00');
    const diasSemanaArr = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    const horaStr = ahora.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
    const fechaCompleta = transDate.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' });
    
    const inicioDate = new Date(formData.fechaInicio + 'T00:00:00');
    const formatoCorto = { day: '2-digit', month: '2-digit' } as const;
    const idSemana = inicioDate.toISOString().split('T')[0];
    
    const finDate = new Date(inicioDate);
    finDate.setDate(finDate.getDate() + 6);
    const nombreSemana = `${inicioDate.toLocaleDateString('es-PE', formatoCorto)} al ${finDate.toLocaleDateString('es-PE', formatoCorto)}`;

    const nuevoRegistro: Transaction = {
      id: Date.now(),
      persona: formData.persona,
      billetera: formData.billetera,
      fechaDia: diasSemanaArr[transDate.getDay()],
      fechaCompleta: fechaCompleta,
      hora: horaStr,
      idSemana: idSemana,
      nombreSemana: nombreSemana,
      tipo: formData.tipo,
      categoria: formData.categoria,
      cantidad: parseFloat(formData.cantidad),
      timestamp: Date.now(),
      nota: formData.nota || 'Sin comentarios',
      fechaManual: formData.fechaManual
    };

    setRegistros(prev => [nuevoRegistro, ...prev]);
    setFormData(prev => ({ ...prev, cantidad: '', nota: '' }));

    const frases = formData.tipo === 'ingreso' ? FRASES_MOTIVADORAS : FRASES_GASTO;
    const randomFrase = frases[Math.floor(Math.random() * frases.length)];
    
    setCurrentFrase({ text: randomFrase, type: formData.tipo });
    setShowModal(true);
  };

  const generateVoucherImage = async (tx: Transaction) => {
    setIsGenerating(true);
    const element = document.getElementById(`voucher-${tx.id}`);
    if (!element) return;

    try {
      element.style.display = 'block';
      const canvas = await html2canvas(element, { 
        scale: 3, 
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true
      });
      const imgData = canvas.toDataURL('image/png');
      
      const link = document.createElement('a');
      link.href = imgData;
      link.download = `Voucher_${tx.persona}_${tx.id.toString().slice(-6)}.png`;
      link.click();
      
      element.style.display = 'none';
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateComplimentImage = async () => {
    setIsGenerating(true);
    const element = document.getElementById('love-card-download');
    if (!element) return;

    try {
      element.style.display = 'block';
      const canvas = await html2canvas(element, { scale: 3, backgroundColor: '#020617' });
      const imgData = canvas.toDataURL('image/png');
      
      const link = document.createElement('a');
      link.href = imgData;
      link.download = `Carta_Amor_Meli_${Date.now()}.png`;
      link.click();
      
      element.style.display = 'none';
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteRegistro = (id: number) => {
    // Usamos actualización funcional para evitar problemas con cierres obsoletos
    setRegistros(prev => prev.filter(r => r.id !== id));
  };

  const stats = useMemo(() => {
    let melissa = 0;
    let christian = 0;
    let total = 0;
    let totalIngresosHist = 0;
    let totalGastosHist = 0;
    let ahorroAnual = 0;
    let gastosAnuales = 0;
    const ahora = new Date();
    const añoActual = ahora.getFullYear();

    const personaData = { 
      meli: { ingresos: 0, gastos: 0, total: 0 }, 
      chris: { ingresos: 0, gastos: 0, total: 0 } 
    };

    const processTransaction = (r: Transaction) => {
      const cantidad = Number(r.cantidad) || 0;
      const value = r.tipo === 'ingreso' ? cantidad : -cantidad;
      
      const p = (r.persona || '').toLowerCase().trim();
      const belongsToMeli = p.includes('meli');
      const belongsToChris = p.includes('chris') || p.includes('christian');
      const isJoint = p.includes('ambos') || p.includes('fondo') || p.includes('común') || (belongsToMeli && belongsToChris);

      if (isJoint) {
        melissa += value / 2;
        christian += value / 2;
        personaData.meli.total += value / 2;
        personaData.chris.total += value / 2;
        if (r.tipo === 'ingreso') {
          personaData.meli.ingresos += cantidad / 2;
          personaData.chris.ingresos += cantidad / 2;
        } else {
          personaData.meli.gastos += cantidad / 2;
          personaData.chris.gastos += cantidad / 2;
        }
      } else if (belongsToMeli) {
        melissa += value;
        personaData.meli.total += value;
        if (r.tipo === 'ingreso') personaData.meli.ingresos += cantidad;
        else personaData.meli.gastos += cantidad;
      } else if (belongsToChris) {
        christian += value;
        personaData.chris.total += value;
        if (r.tipo === 'ingreso') personaData.chris.ingresos += cantidad;
        else personaData.chris.gastos += cantidad;
      }

      total += value;
      if (r.tipo === 'ingreso') totalIngresosHist += cantidad;
      else totalGastosHist += cantidad;

      const dateStr = r.fechaManual || new Date(r.timestamp).toISOString().split('T')[0];
      const fechaReg = new Date(dateStr + 'T00:00:00');
      if (fechaReg.getFullYear() === añoActual) {
        if (r.tipo === 'ingreso') ahorroAnual += cantidad;
        else gastosAnuales += cantidad;
      }
    };

    registros.forEach(processTransaction);

    let statusMsg = FRASES_ESTADO.bueno;
    const balanceAnual = ahorroAnual - gastosAnuales;
    if (balanceAnual > 30000) statusMsg = FRASES_ESTADO.excelente;
    else if (balanceAnual < 0) statusMsg = FRASES_ESTADO.critico;
    else if (balanceAnual < 5000) statusMsg = FRASES_ESTADO.alerta;

    return { 
      melissa, 
      christian, 
      total, 
      ahorroAnual, 
      gastosAnuales, 
      balanceAnual, 
      statusMsg,
      totalIngresosHist,
      totalGastosHist,
      personaData
    };
  }, [registros]);

  const filteredRegistros = useMemo(() => {
    return registros.filter(r => {
      if (filterType === 'todo') return true;
      const dateStr = r.fechaManual || new Date(r.timestamp).toISOString().split('T')[0];
      if (filterType === 'mes' && filterValue) {
        return dateStr.startsWith(filterValue);
      }
      if (filterType === 'año' && filterValue) {
        return dateStr.startsWith(filterValue);
      }
      return true;
    });
  }, [registros, filterType, filterValue]);

  const groupedRegistros = useMemo(() => {
    const groups: { [key: string]: Transaction[] } = {};
    filteredRegistros.forEach(r => {
      const dateStr = r.fechaManual || new Date(r.timestamp).toISOString().split('T')[0];
      const date = new Date(dateStr + 'T00:00:00');
      const mesAnio = date.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });
      if (!groups[mesAnio]) groups[mesAnio] = [];
      groups[mesAnio].push(r);
    });
    return groups;
  }, [filteredRegistros]);

  return (
    <div className="min-h-screen p-4 md:p-8 relative overflow-hidden">
      {/* Elementos ambientales neon */}
      <div className="fixed top-[10%] left-[5%] w-64 h-64 bg-christian/5 rounded-full blur-[120px] animate-pulse"></div>
      <div className="fixed bottom-[10%] right-[5%] w-64 h-64 bg-melissa/5 rounded-full blur-[120px] animate-pulse delay-1000"></div>
      <div className="fixed top-[40%] right-[10%] w-32 h-32 bg-christian/3 rounded-full blur-[100px] animate-floating"></div>
      <div className="fixed bottom-[40%] left-[10%] w-32 h-32 bg-melissa/3 rounded-full blur-[100px] animate-floating delay-700"></div>

      <div className="max-w-6xl mx-auto space-y-8 relative z-10">
        
        {/* Header con Efecto Neon Pro */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-12 border-b border-white/10 relative">
          <div className="absolute -left-10 top-0 w-32 h-32 bg-christian/5 blur-[100px]"></div>
          <div className="space-y-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 mb-1"
            >
              <div className="h-0.5 w-12 bg-christian shadow-[0_0_20px_#00f3ff]"></div>
              <span className="text-[11px] font-black text-christian uppercase tracking-[0.5em] neon-text-cyan">Patrimonio en Alianza</span>
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-7xl font-display font-black tracking-tighter flex flex-col md:flex-row md:items-center leading-none"
            >
              <span className="text-white drop-shadow-[0_0_25px_rgba(255,255,255,0.4)]">NUESTRO</span>
              <span className="md:ml-4 text-christian neon-text-cyan">PROYECTO</span>
            </motion.h1>
            <div className="flex items-center gap-4 mt-4">
              <div className="flex -space-x-3">
                <div className="w-10 h-10 rounded-full border-2 border-bg-dark bg-christian/10 flex items-center justify-center text-christian font-black text-xs neo-glow-cyan">C</div>
                <div className="w-10 h-10 rounded-full border-2 border-bg-dark bg-melissa/10 flex items-center justify-center text-melissa font-black text-xs neo-glow-pink">M</div>
              </div>
              <div className="space-y-0.5">
                <p className="text-white font-black text-base tracking-tight leading-none uppercase">Christian & Melissa</p>
                <div className="flex items-center gap-2">
                  <Heart size={10} className="text-melissa" />
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                    Construyendo juntos • {new Date().toLocaleDateString('es-PE', { month: 'long', year: 'numeric' })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-3">
             <div className="glass-panel px-6 py-4 md:px-8 md:py-6 border-christian/30 neo-glow-cyan flex items-center gap-4 md:gap-6 relative overflow-hidden bg-slate-900/90 group cursor-pointer hover:scale-[1.02] w-full md:w-auto">
                <div className="absolute top-0 right-0 w-2 bg-christian h-full shadow-[0_0_30px_#00f3ff]"></div>
                <div className="text-right">
                  <p className="text-[9px] md:text-[10px] font-black text-christian uppercase tracking-[0.4rem] mb-1 neon-text-cyan">Bóveda Patrimonial</p>
                  <p className="text-3xl md:text-5xl font-display font-black text-white tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
                    S/ {stats.total.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-christian text-bg-dark flex items-center justify-center shadow-[0_0_30px_rgba(0,243,255,0.5)] group-hover:rotate-12 transition-transform duration-500 shrink-0">
                  <TrendingUp size={28} className="md:w-[36px] md:h-[36px]" />
                </div>
             </div>
             <p className="text-[10px] font-bold text-christian/80 italic max-w-[300px] text-right">
               {stats.statusMsg}
             </p>
          </div>
        </header>

        {/* Consola de Inteligencia Financiera */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           <motion.div 
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             className="lg:col-span-2 glass-panel p-8 border-christian/20 bg-slate-900/40 relative overflow-hidden group"
           >
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <BrainCircuit size={80} className="text-christian" />
              </div>
              
              <div className="flex items-center gap-3 mb-6">
                <div className="flex -space-x-1">
                  <div className="w-2 h-2 rounded-full bg-christian animate-pulse"></div>
                  <div className="w-2 h-2 rounded-full bg-melissa animate-pulse delay-75"></div>
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse delay-150"></div>
                </div>
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white flex items-center gap-2">
                   ANÁLISIS DE INTELIGENCIA FINANCIERA
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-christian/10 flex items-center justify-center shrink-0 border border-christian/20">
                      <Zap size={16} className="text-christian" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-white uppercase tracking-wider mb-1">Estado del Fondo</p>
                      <p className="text-xs text-slate-400 leading-relaxed font-medium">
                        El fondo común actualmente registra <span className="text-white font-black">S/ {stats.total.toFixed(2)}</span>. 
                        Este capital representa el esfuerzo conjunto de ambos socios.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-melissa/10 flex items-center justify-center shrink-0 border border-melissa/20">
                      <Star size={16} className="text-melissa" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-white uppercase tracking-wider mb-1">Desglose Individual</p>
                      <p className="text-xs text-slate-400 leading-relaxed font-medium">
                        Melissa posee un total de <span className="text-melissa font-black">S/ {stats.melissa.toFixed(2)}</span> y Christian <span className="text-christian font-black">S/ {stats.christian.toFixed(2)}</span>, sumando fondos propios y participación compartida.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 rounded-2xl p-6 border border-white/5 space-y-4">
                   <div className="flex items-center justify-between">
                     <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Ratio de Capital</span>
                     <span className="text-[9px] font-black text-green-400 uppercase tracking-widest">Optimizado</span>
                   </div>
                   <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden flex">
                      <div 
                        className="h-full bg-melissa shadow-[0_0_10px_#ff2a6d]" 
                        style={{ width: `${(stats.melissa / stats.total) * 100 || 50}%` }}
                      ></div>
                      <div 
                        className="h-full bg-christian shadow-[0_0_10px_#0ea5e9]" 
                        style={{ width: `${(stats.christian / stats.total) * 100 || 50}%` }}
                      ></div>
                   </div>
                   <div className="flex justify-between text-[10px] font-black uppercase">
                      <span className="text-melissa">Meli {((stats.melissa / (stats.melissa + stats.christian)) * 100 || 50).toFixed(0)}%</span>
                      <span className="text-christian">Chris {((stats.christian / (stats.melissa + stats.christian)) * 100 || 50).toFixed(0)}%</span>
                   </div>
                   <p className="text-[9px] text-slate-500 font-bold italic leading-tight pt-2 border-t border-white/5">
                     * El balance se calcula integrando ingresos directos y el 50% de los movimientos etiquetados como "Fondo Común".
                   </p>
                </div>
              </div>
           </motion.div>

           <motion.div 
             initial={{ opacity: 0, scale: 0.95 }}
             whileInView={{ opacity: 1, scale: 1 }}
             className="glass-panel p-8 border-white/5 bg-slate-900/60 flex flex-col justify-between relative overflow-hidden"
           >
              <div className="absolute -bottom-6 -right-6 opacity-5 rotate-12">
                <Target size={120} className="text-white" />
              </div>
              
              <div>
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white flex items-center gap-2 mb-6">
                   <Target size={14} className="text-green-400" /> Meta Patrimonial
                </h3>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-end mb-2">
                       <p className="text-[10px] font-black text-slate-400 uppercase">Objetivo Q2</p>
                       <p className="text-sm font-black text-white">S/ 1,500.00</p>
                    </div>
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        whileInView={{ width: `${Math.min(100, (stats.total / 1500) * 100)}%` }}
                        className="h-full bg-gradient-to-r from-christian to-melissa"
                      ></motion.div>
                    </div>
                  </div>
                  
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Diferimiento</p>
                    <p className="text-xl font-display font-black text-white">S/ {Math.max(0, 1500 - stats.total).toLocaleString('es-PE', { minimumFractionDigits: 2 })}</p>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <button className="w-full py-3 rounded-xl bg-christian/10 border border-christian/20 text-christian text-[10px] font-black uppercase tracking-[0.2em] hover:bg-christian hover:text-bg-dark transition-all">
                  Generar Reporte IA
                </button>
              </div>
           </motion.div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Formulario de Registro Pro */}
          <div className="lg:col-span-5 space-y-6">
            <section className="glass-panel p-8 border-white/20 relative overflow-hidden group bg-card-bg/90">
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-christian/10 rounded-full blur-3xl group-hover:bg-christian/20 transition-all"></div>
              
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xs font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
                  <PlusCircle size={14} className="text-christian" /> Registrar Transacción
                </h2>
                <span className="text-[10px] font-black text-white/40">{weekRange}</span>
              </div>

              <div className="space-y-6">
                {/* Persona y Flujo */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-300 uppercase flex items-center gap-2 tracking-widest">
                      <User size={12} className="text-melissa" /> Responsable
                    </label>
                    <select 
                      value={formData.persona}
                      onChange={(e) => setFormData(p => ({ ...p, persona: e.target.value }))}
                      className="w-full bg-slate-800 border-2 border-white/10 rounded-xl px-4 py-3 focus:border-melissa/70 outline-none text-sm font-black text-white appearance-none cursor-pointer hover:border-white/20 transition-all"
                    >
                      <option value="Meli">Meli (Titular)</option>
                      <option value="Christian">Christian (Titular)</option>
                      <option value="Ambos">Fondo Común</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-300 uppercase flex items-center gap-2 tracking-widest">
                      <LayoutGrid size={12} className="text-christian" /> Operación
                    </label>
                    <div className="flex p-1 bg-slate-800 rounded-xl border-2 border-white/10">
                      <button 
                        onClick={() => { setFormData(p => ({ ...p, tipo: 'ingreso', categoria: CATEGORIAS_INGRESOS[0] })) }}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${formData.tipo === 'ingreso' ? 'bg-green-500 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                      >
                        AHORRO
                      </button>
                      <button 
                        onClick={() => { setFormData(p => ({ ...p, tipo: 'gasto', categoria: CATEGORIAS_GASTOS[0] })) }}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${formData.tipo === 'gasto' ? 'bg-red-500 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                      >
                        GASTO
                      </button>
                    </div>
                  </div>
                </div>

                {/* Billeteras Custom Grid */}
                <div className="space-y-3">
                  <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Canal de Movimiento</p>
                  <div className="grid grid-cols-2 xs:grid-cols-4 lg:grid-cols-4 gap-2">
                    {BILLETERAS.map(b => (
                      <button
                        key={b.id}
                        onClick={() => setFormData(p => ({ ...p, billetera: b.id }))}
                        className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${
                          formData.billetera === b.id 
                            ? 'bg-white text-slate-900 border-white shadow-[0_0_15px_rgba(255,255,255,0.2)] scale-105' 
                            : 'bg-slate-800 border-white/5 opacity-60 hover:opacity-100 hover:border-white/20'
                        }`}
                        style={{ borderBottomColor: formData.billetera === b.id ? b.color : '', borderBottomWidth: formData.billetera === b.id ? '4px' : '2px' }}
                      >
                        <span className="text-xl">{b.icon}</span>
                        <span className="text-[8px] font-black uppercase truncate w-full text-center">{b.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Monto y Calendario Diario */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Monto (S/)</label>
                    <input 
                      type="number"
                      placeholder="0.00"
                      value={formData.cantidad}
                      onChange={(e) => setFormData(p => ({ ...p, cantidad: e.target.value }))}
                      className="w-full bg-slate-800 border-2 border-white/10 rounded-xl px-4 py-3 outline-none focus:border-christian text-xl font-display font-black text-white placeholder:text-slate-600 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-2">
                      <CalendarIcon size={12} className="text-christian" /> Fecha Efectiva
                    </label>
                    <input 
                      type="date"
                      value={formData.fechaManual}
                      onChange={(e) => setFormData(p => ({ ...p, fechaManual: e.target.value }))}
                      className="w-full bg-slate-800 border-2 border-white/10 rounded-xl px-4 py-3 outline-none text-[10px] font-black uppercase text-white transition-all focus:border-christian"
                    />
                  </div>
                </div>

                {/* Categoría y Nota */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Clasificación</label>
                    <select 
                      value={formData.categoria}
                      onChange={(e) => setFormData(p => ({ ...p, categoria: e.target.value }))}
                      className="w-full bg-slate-800 border-2 border-white/10 rounded-xl px-4 py-3 outline-none text-sm font-black text-white hover:border-white/20 transition-all appearance-none cursor-pointer"
                    >
                      {(formData.tipo === 'gasto' ? CATEGORIAS_GASTOS : CATEGORIAS_INGRESOS).map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[9px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-2">
                        <FileText size={12} /> Comentario / Nota
                      </label>
                      <button 
                        onClick={() => setFormData(p => ({ ...p, nota: RANDOM_NOTES[Math.floor(Math.random() * RANDOM_NOTES.length)] }))}
                        className="text-[8px] font-black text-christian uppercase tracking-widest hover:text-white transition-colors"
                      >
                        🎲 Aleatorio
                      </button>
                    </div>
                    <input 
                      type="text"
                      placeholder="Ej: Cena de aniversario, Pago de luz..."
                      value={formData.nota}
                      onChange={(e) => setFormData(p => ({ ...p, nota: e.target.value }))}
                      className="w-full bg-slate-800 border-2 border-white/10 rounded-xl px-4 py-3 outline-none focus:border-christian text-xs font-medium text-white placeholder:text-slate-600 transition-all"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    onClick={handleSave}
                    className="w-full py-5 bg-gradient-to-r from-melissa via-red-500 to-christian text-white font-black rounded-2xl shadow-[0_10px_30px_-10px_rgba(244,63,94,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 text-xs uppercase tracking-[0.2em]"
                  >
                    <PlusCircle size={20} /> Ejecutar Operación
                  </button>
                </div>
              </div>
            </section>

            {/* Sumarios Bento */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 uppercase font-bold tracking-tighter">
               <div className="glass-panel p-6 border-l-4 border-melissa bg-slate-900/90 neo-glow-pink hover:scale-[1.05] cursor-pointer group">
                  <div className="flex justify-between items-start">
                    <p className="text-[10px] text-melissa font-black mb-1 tracking-widest uppercase neon-text-pink">Meli Total</p>
                    <Users size={12} className="text-melissa/40 group-hover:text-melissa transition-colors" />
                  </div>
                  <p className="text-2xl text-white font-display font-black">S/ {stats.melissa.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</p>
                  <p className="text-[7px] text-slate-500 font-bold mt-1 uppercase tracking-tighter">* INCLUYE 50% DE FONDO COMÚN</p>
               </div>
               <div className="glass-panel p-6 border-l-4 border-christian bg-slate-900/90 neo-glow-cyan hover:scale-[1.05] cursor-pointer group">
                  <div className="flex justify-between items-start">
                    <p className="text-[10px] text-christian font-black mb-1 tracking-widest uppercase neon-text-cyan">Chris Total</p>
                    <Users size={12} className="text-christian/40 group-hover:text-christian transition-colors" />
                  </div>
                  <p className="text-2xl text-white font-display font-black">S/ {stats.christian.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</p>
                  <p className="text-[7px] text-slate-500 font-bold mt-1 uppercase tracking-tighter">* INCLUYE 50% DE FONDO COMÚN</p>
               </div>
               
               {/* Metrics Anuales Neon */}
               <div className="glass-panel p-6 border-l-4 border-green-500 bg-slate-900/90 neo-glow-cyan hover:scale-[1.05] cursor-pointer">
                  <div className="flex items-center justify-between">
                    <p className="text-[9px] text-green-400 font-black mb-1 tracking-widest uppercase neon-text-cyan">Ahorro Real (Patrimonio)</p>
                    <ArrowDownLeft size={16} className="text-green-400" />
                  </div>
                  <p className="text-2xl text-white font-display font-black">S/ {stats.total.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</p>
                  <p className="text-[8px] text-slate-500 mt-1 font-bold">BRUTO: S/ {stats.totalIngresosHist.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</p>
               </div>
               <div className="glass-panel p-6 border-l-4 border-rose-500 bg-slate-900/90 neo-glow-pink hover:scale-[1.05] cursor-pointer">
                  <div className="flex items-center justify-between">
                    <p className="text-[9px] text-rose-400 font-black mb-1 tracking-widest uppercase neon-text-pink">Egresos Totales</p>
                    <ArrowUpRight size={16} className="text-rose-400" />
                  </div>
                  <p className="text-2xl text-white font-display font-black">S/ {stats.totalGastosHist.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</p>
                  <p className="text-[8px] text-slate-500 mt-1 font-bold">ESTE AÑO: S/ {stats.gastosAnuales.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</p>
               </div>
            </div>
          </div>

          {/* Ledger Histórico Avanzado */}
          <div className="lg:col-span-7 space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-end gap-6 px-4">
              <div className="space-y-2">
                <h3 className="text-3xl font-display font-black text-white flex items-center gap-4">
                  CANAL DE MOVIMIENTOS <div className="h-1 w-12 bg-christian rounded-full"></div>
                </h3>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Historial Auditado del Patrimonio</p>
              </div>
              
              <div className="flex items-center gap-4 bg-input-bg p-2 rounded-2xl border border-white/5">
                <div className="flex bg-black/40 p-1 rounded-xl">
                  <button 
                    onClick={() => setFilterType('todo')}
                    className={`px-4 py-2 rounded-lg text-[9px] font-black transition-all ${filterType === 'todo' ? 'bg-white text-black' : 'text-slate-500'}`}
                  >
                    TODO
                  </button>
                  <button 
                    onClick={() => { setFilterType('mes'); setFilterValue(new Date().toISOString().slice(0, 7)); }}
                    className={`px-4 py-2 rounded-lg text-[9px] font-black transition-all ${filterType === 'mes' ? 'bg-white text-black' : 'text-slate-500'}`}
                  >
                    MES
                  </button>
                  <button 
                    onClick={() => { setFilterType('año'); setFilterValue(new Date().getFullYear().toString()); }}
                    className={`px-4 py-2 rounded-lg text-[9px] font-black transition-all ${filterType === 'año' ? 'bg-white text-black' : 'text-slate-500'}`}
                  >
                    AÑO
                  </button>
                </div>
                {filterType !== 'todo' && (
                  <input 
                    type={filterType === 'mes' ? 'month' : 'number'}
                    value={filterValue}
                    onChange={(e) => setFilterValue(e.target.value)}
                    className="bg-transparent border-none py-1 px-4 text-[10px] font-black text-christian outline-none w-28 uppercase"
                  />
                )}
              </div>
            </div>

            <div className="h-[1050px] overflow-y-auto space-y-12 pr-4 custom-scrollbar">
              {Object.keys(groupedRegistros).length === 0 ? (
                <div className="glass-panel py-40 text-center flex flex-col items-center gap-6 border-dashed border-2 border-white/5">
                   <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-white/5 animate-pulse">
                     <LayoutGrid size={40} />
                   </div>
                   <p className="text-xs font-black text-slate-600 uppercase tracking-[0.3em]">No hay flujos detectados en este vector.</p>
                </div>
              ) : (
                Object.keys(groupedRegistros).sort((a, b) => b.localeCompare(a)).map(mes => (
                  <div key={mes} className="space-y-6">
                    <div className="flex items-center gap-4 px-2">
                       <div className="h-0.5 flex-1 bg-gradient-to-r from-transparent to-white/5"></div>
                       <h4 className="text-[11px] font-black text-christian uppercase tracking-[0.5em] drop-shadow-sm">{mes}</h4>
                       <div className="h-0.5 flex-1 bg-gradient-to-l from-transparent to-white/5"></div>
                    </div>
                    
                    <div className="space-y-4">
                      {groupedRegistros[mes].map((r) => {
                        const wallet = BILLETERAS.find(b => b.id === r.billetera);
                        return (
                          <motion.div 
                            key={r.id}
                            initial={{ opacity: 0, x: 10 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="glass-panel p-6 border-white/10 hover:border-white/20 transition-all group relative overflow-hidden bg-slate-800/80 shadow-lg"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between relative z-10 gap-6">
                              <div className="flex items-center gap-4 md:gap-6">
                                <div className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center font-black text-lg border-2 shrink-0 ${
                                  r.persona?.includes('Meli') ? 'bg-melissa text-white border-melissa shadow-[0_0_15px_rgba(255,42,109,0.4)]' :
                                  r.persona === 'Christian' ? 'bg-christian text-white border-christian shadow-[0_0_15px_rgba(14,165,233,0.4)]' :
                                  'bg-slate-700 text-white border-white/20'
                                }`}>
                                  {r.persona?.[0]}
                                </div>
                                <div className="min-w-0 flex-1">
                                   <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1">
                                      <span className="text-xs md:text-sm font-black text-white whitespace-nowrap">{r.fechaDia} {r.fechaCompleta}</span>
                                      <span className="text-[8px] md:text-[9px] px-2 py-0.5 bg-black/60 text-slate-300 rounded-full font-black uppercase tracking-widest border border-white/5">{r.hora}</span>
                                      <span className="text-[8px] text-white/40 font-bold tracking-tighter truncate">ID: {r.id.toString().slice(-6)}</span>
                                   </div>
                                   <div className="flex flex-wrap items-center gap-2 md:gap-3">
                                      <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white/10 rounded-lg border border-white/10 shrink-0">
                                        <span className="text-sm font-bold">{wallet?.icon}</span>
                                        <span className="text-[8px] md:text-[9px] font-black text-slate-200 uppercase">{r.billetera}</span>
                                      </div>
                                      <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest italic truncate block max-w-[100px] sm:max-w-none">• {r.categoria}</p>
                                   </div>
                                </div>
                              </div>
 
                              <div className="text-left sm:text-right flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-4">
                                <div className="flex flex-col items-start sm:items-end gap-1">
                                   <p className={`text-xl md:text-2xl font-display font-black tracking-tighter ${r.tipo === 'ingreso' ? 'text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.3)]' : 'text-rose-500 drop-shadow-[0_0_10px_rgba(244,63,94,0.3)]'}`}>
                                      {r.tipo === 'ingreso' ? '+' : '-'} S/ {r.cantidad.toFixed(2)}
                                   </p>
                                   <p className="text-[9px] md:text-[10px] text-slate-400 font-bold uppercase tracking-tight italic line-clamp-1">"{r.nota}"</p>
                                </div>
                                <div className="flex items-center justify-end gap-2 md:gap-3">
                                  <button 
                                    onClick={() => generateVoucherImage(r)}
                                    disabled={isGenerating}
                                    className="p-2.5 text-slate-400 hover:text-christian hover:bg-christian/10 rounded-xl transition-all border border-white/5 hover:border-christian/30"
                                  >
                                    <Download size={14} />
                                  </button>
                                  <button 
                                    onClick={() => deleteRegistro(r.id)}
                                    className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all border border-white/5 hover:border-red-500/30"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>
                            </div>
                            
                            {/* Hidden Template for Image - Professional Neon Voucher */}
                            <div id={`voucher-${r.id}`} style={{ 
                              display: 'none', 
                              width: '450px', 
                              padding: '40px', 
                              background: '#05060f', 
                              color: '#ffffff', 
                              fontFamily: 'sans-serif',
                              border: '2px solid rgba(255, 255, 255, 0.1)',
                              borderRadius: '30px'
                            }}>
                              <div style={{ textAlign: 'center', marginBottom: '30px', position: 'relative' }}>
                                <div style={{ position: 'absolute', top: '-20px', left: '50%', transform: 'translateX(-50%)', width: '100px', height: '100px', background: r.tipo === 'ingreso' ? 'rgba(233, 216, 166, 0.1)' : 'rgba(155, 34, 38, 0.1)', filter: 'blur(30px)', borderRadius: '50%' }}></div>
                                <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '900', color: r.tipo === 'ingreso' ? '#e9d8a6' : '#9b2226', letterSpacing: '2px' }}>VOUCHER PRO</h1>
                                <p style={{ fontSize: '12px', opacity: 0.6, letterSpacing: '4px', marginTop: '5px' }}>ALIANZA PATRIMONIAL</p>
                              </div>

                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
                                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '15px', flex: 1, marginRight: '10px' }}>
                                  <p style={{ margin: 0, fontSize: '10px', opacity: 0.5 }}>IDENTIFICADOR</p>
                                  <p style={{ margin: '5px 0 0', fontSize: '14px', fontWeight: 'bold' }}>#{r.id.toString().slice(-8)}</p>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '15px', flex: 1 }}>
                                  <p style={{ margin: 0, fontSize: '10px', opacity: 0.5 }}>FECHA</p>
                                  <p style={{ margin: '5px 0 0', fontSize: '14px', fontWeight: 'bold' }}>{r.fechaCompleta} {r.hora}</p>
                                </div>
                              </div>

                              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '25px', borderRadius: '20px', marginBottom: '30px', borderLeft: `5px solid ${r.tipo === 'ingreso' ? '#e9d8a6' : '#9b2226'}` }}>
                                <p style={{ margin: 0, fontSize: '10px', opacity: 0.5 }}>TIPO DE OPERACIÓN</p>
                                <p style={{ margin: '5px 0 15px', fontSize: '18px', fontWeight: '900', textTransform: 'uppercase' }}>{r.tipo === 'ingreso' ? 'Ahorro / Ingreso' : 'Egreso / Gasto'}</p>
                                
                                <p style={{ margin: 0, fontSize: '10px', opacity: 0.5 }}>MONTO TOTAL</p>
                                <p style={{ margin: '5px 0 0', fontSize: '32px', fontWeight: '900', color: r.tipo === 'ingreso' ? '#e9d8a6' : '#9b2226' }}>S/ {r.cantidad.toFixed(2)}</p>
                              </div>

                              <div style={{ padding: '0 10px', marginBottom: '30px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                  <span style={{ fontSize: '12px', opacity: 0.5 }}>Responsable:</span>
                                  <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{r.persona}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                  <span style={{ fontSize: '12px', opacity: 0.5 }}>Categoría:</span>
                                  <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{r.categoria}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                  <span style={{ fontSize: '12px', opacity: 0.5 }}>Medio:</span>
                                  <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{r.billetera}</span>
                                </div>
                                <div style={{ marginTop: '15px', padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                                  <p style={{ margin: 0, fontSize: '10px', opacity: 0.5, marginBottom: '5px' }}>NOTA:</p>
                                  <p style={{ margin: 0, fontSize: '12px', fontStyle: 'italic' }}>"{r.nota}"</p>
                                </div>
                              </div>

                              <div style={{ textAlign: 'center', borderTop: '1px dashed rgba(255,255,255,0.2)', paddingTop: '20px' }}>
                                <p style={{ fontSize: '10px', marginBottom: '5px', opacity: 0.5 }}>© {new Date().getFullYear()} ALIANZA PATRIMONIAL CHRIS & MELI</p>
                                <p style={{ fontSize: '12px', fontWeight: 'bold', color: r.tipo === 'ingreso' ? '#e9d8a6' : '#9b2226' }}>¡JUNTOS HACIA EL ÉXITO!</p>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
             {/* Sección de Cartas de Amor para Meli */}
        <section className="pt-24 pb-24 border-t border-white/10 space-y-12 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-melissa/5 to-transparent pointer-events-none"></div>
          <div className="text-center space-y-4 relative">
            <div className="absolute -top-16 left-[20%] animate-float text-melissa text-4xl opacity-80 neon-text-pink">💖</div>
            <div className="absolute top-0 right-[20%] animate-floating text-melissa text-5xl opacity-60 neon-text-pink">🌹</div>
            <div className="absolute top-1/2 left-[8%] animate-pulse text-melissa text-3xl neon-text-pink">✨</div>
            <div className="absolute bottom-0 right-[15%] animate-bounce text-melissa text-4xl neon-text-pink">🌷</div>
            
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center gap-3 px-8 py-2.5 bg-melissa/20 rounded-full border-2 border-melissa/60 text-melissa mb-6 shadow-[0_0_40px_rgba(255,0,255,0.4)] backdrop-blur-md"
            >
              <Heart size={20} fill="currentColor" className="animate-pulse" />
              <span className="text-[11px] font-black uppercase tracking-[0.5em] neon-text-pink">Templo de Amor Chris & Meli 👫</span>
            </motion.div>
            
            <h2 className="text-4xl md:text-8xl font-display font-black text-white tracking-tighter leading-none">
              CARTAS PARA <span className="text-melissa neon-text-pink">MELI</span>
            </h2>
            <p className="text-slate-400 text-sm font-medium uppercase tracking-[0.3em] max-w-2xl mx-auto leading-relaxed mt-6">
              Melissa, cada momento juntos es nuestra inversión más valiosa. 🌷 Te amo infinitamente.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center max-w-6xl mx-auto">
            <motion.div 
              className="glass-panel p-12 md:p-16 relative overflow-hidden group min-h-[520px] flex flex-col justify-center border-melissa/50 neo-glow-pink animate-pulse-subtle bg-gradient-to-br from-melissa/10 to-transparent"
              initial={{ x: -100, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-melissa via-red-500 to-christian shadow-[0_0_25px_#ff00ff]"></div>
              <div className="absolute top-10 right-10 flex gap-4 text-4xl">
                <span className="animate-bounce">👩‍❤️‍👨</span>
                <span className="animate-pulse delay-500">💍</span>
              </div>
              <div className="absolute bottom-10 left-10 text-5xl opacity-20">🌻</div>
              <div className="absolute top-1/2 right-4 text-4xl opacity-10 -rotate-12">🌸</div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentComplimentIdx}
                  initial={{ opacity: 0, scale: 0.9, y: 30 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.1, y: -30 }}
                  className="relative z-10 space-y-10"
                >
                  <div className="w-20 h-1 bg-melissa shadow-[0_0_20px_#ff00ff]"></div>
                  <p className="text-2xl md:text-5xl font-display font-black text-white leading-tight drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)] neon-text-pink">
                    "{COMPLIMENTS[currentComplimentIdx]}"
                  </p>
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-melissa/20 border-2 border-melissa/60 flex items-center justify-center text-melissa shadow-[0_0_25px_rgba(255,0,255,0.4)]">
                      <Users size={28} className="animate-pulse" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-lg font-display font-black text-white uppercase tracking-tighter">De Chris para Meli</span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Contigo lo tengo todo ❤️</span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="mt-16 flex flex-wrap items-center gap-6 relative z-10">
                <button 
                  onClick={() => setCurrentComplimentIdx((prev) => (prev + 1) % COMPLIMENTS.length)}
                  className="px-10 py-6 bg-melissa text-white font-black rounded-3xl shadow-[0_20px_50px_-10px_rgba(255,0,255,0.6)] hover:scale-110 active:scale-90 transition-all text-sm uppercase tracking-[0.4em] flex items-center gap-4 group"
                >
                  <Sparkles size={20} className="group-hover:rotate-45 transition-transform" /> OTRA DECLARACIÓN
                </button>
                <button 
                  onClick={generateComplimentImage}
                  disabled={isGenerating}
                  className="p-6 bg-white/5 text-slate-300 hover:text-white rounded-3xl border-2 border-white/10 hover:border-melissa/50 transition-all group backdrop-blur-md"
                  title="Capturar este momento"
                >
                  <Download size={24} className="group-hover:translate-y-1 transition-transform" />
                </button>
              </div>

              {/* Template para descarga mejorado */}
              <div id="love-card-download" style={{
                display: 'none',
                width: '1200px',
                height: '800px',
                padding: '100px',
                background: '#05060f',
                color: '#fff',
                fontFamily: 'sans-serif',
                position: 'relative'
              }}>
                <div style={{ position: 'absolute', top: '0', left: '0', width: '100%', height: '100%', background: 'radial-gradient(circle at center, #001d27 0%, #001219 100%)' }}></div>
                <div style={{ position: 'relative', height: '100%', border: '8px solid #e9d8a6', borderRadius: '60px', padding: '100px', display: 'flex', flexDirection: 'column', justifyContent: 'center', boxShadow: '0 0 100px rgba(233,216,166,0.2)' }}>
                  <div style={{ position: 'absolute', top: '60px', left: '60px', background: '#9b2226', color: 'white', padding: '15px 40px', borderRadius: '30px', fontSize: '24px', fontWeight: '900', letterSpacing: '4px' }}>MELI & CHRIS</div>
                  <h1 style={{ fontSize: '75px', fontWeight: '900', lineHeight: '1.2', marginBottom: '60px', color: '#e9d8a6' }}>"{COMPLIMENTS[currentComplimentIdx]}"</h1>
                  <p style={{ fontSize: '32px', opacity: '0.5', textTransform: 'uppercase', letterSpacing: '10px', color: '#e9d8a6' }}>Nuestra Alianza es eterna ❤️🌹💍</p>
                </div>
              </div>
            </motion.div>

            <div className="grid grid-cols-2 gap-6 h-full">
              {[
                { title: 'Amor Infinito', icon: '♾️', glow: 'melissa' },
                { title: 'Tesoro Juntos', icon: '💎', glow: 'christian' },
                { title: 'Flores y Vida', icon: '🌸', glow: 'melissa' },
                { title: 'Vuelo Eterno', icon: '🕊️', glow: 'christian' }
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, scale: 0.8, y: 50 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`glass-panel p-8 flex flex-col items-center justify-center text-center gap-5 group hover:scale-[1.05] transition-all duration-500 ${item.glow === 'melissa' ? 'hover:neo-glow-pink border-melissa/10' : 'hover:neo-glow-cyan border-christian/10'}`}
                >
                  <div className={`w-20 h-20 rounded-[2.5rem] flex items-center justify-center text-4xl group-hover:rotate-12 transition-transform duration-500 ${item.glow === 'melissa' ? 'bg-melissa/10' : 'bg-christian/10'}`}>
                    {item.icon}
                  </div>
                  <p className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] group-hover:text-white transition-colors">
                    {item.title}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Modal Neon Pro */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              className={`glass-panel max-w-md w-full p-10 text-center relative overflow-hidden h-auto ${
                currentFrase.type === 'ingreso' ? 'neo-glow-cyan border-christian/30' : 'neo-glow-pink border-melissa/30'
              }`}
            >
              <div className={`absolute top-0 left-0 w-full h-1 ${currentFrase.type === 'ingreso' ? 'bg-christian' : 'bg-melissa'}`}></div>
              
              <button 
                onClick={() => setShowModal(false)}
                className="absolute top-6 right-6 text-white/20 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>

              <div className={`mb-8 inline-flex p-5 rounded-3xl ${currentFrase.type === 'ingreso' ? 'bg-christian/10 text-christian' : 'bg-melissa/10 text-melissa'}`}>
                 {currentFrase.type === 'ingreso' ? <ArrowDownLeft size={48} /> : <ArrowUpRight size={48} />}
              </div>

              <h2 className={`text-3xl font-display font-bold mb-6 tracking-tighter ${currentFrase.type === 'ingreso' ? 'text-christian' : 'text-melissa'}`}>
                {currentFrase.type === 'ingreso' ? '¡Patrimonio Creciendo!' : 'Movimiento de Flujo'}
              </h2>
              
              <p className="text-xl leading-relaxed text-white font-medium mb-10 italic">
                "{currentFrase.text}"
              </p>

              <button 
                onClick={() => setShowModal(false)}
                className={`w-full py-4 font-bold rounded-2xl shadow-2xl transition-all transform active:scale-95 ${
                    currentFrase.type === 'ingreso' ? 'bg-christian text-bg-dark hover:bg-white' : 'bg-melissa text-white hover:brightness-110'
                }`}
              >
                ENTENDIDO
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
