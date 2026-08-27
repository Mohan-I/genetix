// src/components/PGTSimulator.tsx
import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import {
  Dna,
  AlertCircle,
  CheckCircle,
  Info,
  TrendingUp,
  TrendingDown,
  Activity,
  Heart,
  Clock,
  Users,
  BarChart3,
  Calendar,
  Shield,
  Zap,
  ChevronRight,
  ChevronLeft,
  FileUp,
  Loader2,
  Database,
  HardDrive,
  Cpu,
  FileText,
  AlertTriangle,
  X,
  Download,
  Printer,
  Share2,
  PieChart as PieChartIcon,
  LineChart as LineChartIcon
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  CartesianGrid,
  XAxis,
  YAxis,
  AreaChart,
  Area,
  ComposedChart,
  Scatter
} from 'recharts';
import { VCFParser } from './VCFParser';

// ============================================================================
// 1. TYPES
// ============================================================================

interface PGTResults {
  embryoCount: number;
  unaffected: { count: number; percentage: number; };
  carriers: { count: number; percentage: number; };
  affected: { count: number; percentage: number; };
  aneuploid: { count: number; percentage: number; };
  mosaic: { count: number; percentage: number; };
  recommendations: string[];
  riskSummary: string;
}

interface PGTSimulatorProps {
  maternalAge: number;
  paternalAge: number;
  isCarrierConcordant: boolean;
  recessiveGene: string;
  onResultsGenerated?: (results: PGTResults) => void;
}

interface FileProcessingProgress {
  fileName: string;
  processedLines: number;
  totalLines: number;
  percentage: number;
  variantsFound: number;
  speed: number;
  estimatedTimeRemaining: number;
}

interface VariantData {
  gene: string;
  disease: string;
  zygosity: string;
  isPathogenic: boolean;
  isClinicallyRelevant: boolean;
  chromosome: string;
  position: number;
  referenceAllele: string;
  alternateAllele: string;
  quality: number;
  depth: number;
  alleleFrequency: number;
}

// ============================================================================
// 2. CHART COLORS
// ============================================================================

const CHART_COLORS = {
  unaffected: '#10b981',
  carriers: '#f59e0b',
  affected: '#ef4444',
  aneuploid: '#8b5cf6',
  mosaic: '#ec4899',
  euploid: '#06b6d4',
  pathogenic: '#ef4444',
  benign: '#10b981',
  vus: '#f59e0b'
};

const PIE_COLORS = ['#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

// ============================================================================
// 3. PGT ENGINE (Extended)
// ============================================================================

class PGTEngine {
  static calculateAneuploidyRisk(age: number): number {
    const baseRisk = 0.02;
    if (age < 30) return baseRisk + 0.01;
    if (age < 35) return baseRisk + 0.03;
    if (age < 38) return baseRisk + 0.06;
    if (age < 40) return baseRisk + 0.10;
    if (age < 42) return baseRisk + 0.18;
    if (age < 44) return baseRisk + 0.30;
    if (age < 46) return baseRisk + 0.45;
    return baseRisk + 0.60;
  }

  static calculateEmbryoYield(age: number): number {
    if (age < 30) return 12;
    if (age < 35) return 10;
    if (age < 38) return 8;
    if (age < 40) return 6;
    if (age < 42) return 4;
    if (age < 44) return 3;
    return 2;
  }

  static calculatePGTM(
    isCarrierConcordant: boolean,
    embryoCount: number,
    maternalAge: number
  ): {
    unaffected: number;
    carriers: number;
    affected: number;
  } {
    if (!isCarrierConcordant) {
      const affectedRate = 0.01;
      return {
        unaffected: Math.round(embryoCount * (1 - affectedRate)),
        carriers: 0,
        affected: Math.round(embryoCount * affectedRate)
      };
    }

    const unaffected = Math.round(embryoCount * 0.25);
    const carriers = Math.round(embryoCount * 0.50);
    const affected = Math.round(embryoCount * 0.25);

    return { unaffected, carriers, affected };
  }

  static calculatePGTA(
    embryoCount: number,
    maternalAge: number
  ): {
    euploid: number;
    aneuploid: number;
    mosaic: number;
  } {
    const aneuploidyRate = this.calculateAneuploidyRisk(maternalAge);
    const mosaicRate = 0.05;
    
    return {
      euploid: Math.round(embryoCount * (1 - aneuploidyRate - mosaicRate)),
      aneuploid: Math.round(embryoCount * aneuploidyRate),
      mosaic: Math.round(embryoCount * mosaicRate)
    };
  }

  static generateResults(
    maternalAge: number,
    paternalAge: number,
    isCarrierConcordant: boolean,
    recessiveGene: string = 'CFTR'
  ): PGTResults {
    const embryoCount = this.calculateEmbryoYield(maternalAge);
    
    const pgtm = this.calculatePGTM(isCarrierConcordant, embryoCount, maternalAge);
    const pgta = this.calculatePGTA(embryoCount, maternalAge);
    const total = embryoCount;
    
    const recommendations: string[] = [];
    
    if (isCarrierConcordant) {
      recommendations.push(
        `⚠️ Both parents are carriers for ${recessiveGene} - 25% affected-embryo risk per conception`
      );
      recommendations.push('✅ PGT-M is strongly recommended for all cycle embryos');
    } else {
      recommendations.push('✅ No autosomal recessive carrier concordance detected');
      recommendations.push('📋 Population-level risk only for recessive conditions');
    }
    
    if (maternalAge >= 35) {
      recommendations.push(
        `⚠️ Advanced maternal age (${maternalAge}) - PGT-A recommended due to increased aneuploidy risk`
      );
    }
    
    if (maternalAge >= 38) {
      recommendations.push(
        '📊 Consider CCS (Comprehensive Chromosome Screening) for all embryos'
      );
    }
    
    recommendations.push(
      '🔬 Orthogonal CLIA/CAP-accredited sequencing confirmation recommended',
      '🧬 Genetic counselling advised to review reproductive options'
    );
    
    const affectedRate = (pgtm.affected / total) * 100;
    const aneuploidRate = (pgta.aneuploid / total) * 100;
    
    let riskSummary = '';
    if (affectedRate > 15) {
      riskSummary = `High risk (${affectedRate.toFixed(0)}% affected embryos) - PGT-M strongly advised`;
    } else if (affectedRate > 5) {
      riskSummary = `Moderate risk (${affectedRate.toFixed(0)}% affected embryos) - PGT-M recommended`;
    } else {
      riskSummary = `Low risk (${affectedRate.toFixed(0)}% affected embryos) - Standard screening sufficient`;
    }
    
    if (aneuploidRate > 30) {
      riskSummary += `, High aneuploidy risk (${aneuploidRate.toFixed(0)}%) - PGT-A recommended`;
    }

    return {
      embryoCount: total,
      unaffected: {
        count: pgtm.unaffected,
        percentage: (pgtm.unaffected / total) * 100
      },
      carriers: {
        count: pgtm.carriers,
        percentage: (pgtm.carriers / total) * 100
      },
      affected: {
        count: pgtm.affected,
        percentage: (pgtm.affected / total) * 100
      },
      aneuploid: {
        count: pgta.aneuploid,
        percentage: (pgta.aneuploid / total) * 100
      },
      mosaic: {
        count: pgta.mosaic,
        percentage: (pgta.mosaic / total) * 100
      },
      recommendations,
      riskSummary
    };
  }

  // Generate variant distribution data for charts
  static generateVariantDistribution(variants: VariantData[]): {
    byGene: { gene: string; count: number; pathogenic: number }[];
    byChromosome: { chromosome: string; count: number }[];
    byZygosity: { zygosity: string; count: number }[];
    pathogenicity: { pathogenic: number; benign: number; vus: number };
  } {
    const geneMap = new Map<string, { count: number; pathogenic: number }>();
    const chromMap = new Map<string, number>();
    const zygosityMap = new Map<string, number>();
    let pathogenic = 0;
    let benign = 0;
    let vus = 0;

    variants.forEach(v => {
      // By gene
      const geneKey = v.gene || 'Unknown';
      const existing = geneMap.get(geneKey) || { count: 0, pathogenic: 0 };
      existing.count++;
      if (v.isPathogenic) existing.pathogenic++;
      geneMap.set(geneKey, existing);

      // By chromosome
      const chrom = v.chromosome || 'Unknown';
      chromMap.set(chrom, (chromMap.get(chrom) || 0) + 1);

      // By zygosity
      const zyg = v.zygosity || 'Unknown';
      zygosityMap.set(zyg, (zygosityMap.get(zyg) || 0) + 1);

      // Pathogenicity
      if (v.isPathogenic) pathogenic++;
      else if (v.zygosity === 'VUS' || v.zygosity === 'Unknown') vus++;
      else benign++;
    });

    return {
      byGene: Array.from(geneMap.entries())
        .map(([gene, data]) => ({ gene, count: data.count, pathogenic: data.pathogenic }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 15),
      byChromosome: Array.from(chromMap.entries())
        .map(([chromosome, count]) => ({ chromosome, count }))
        .sort((a, b) => b.count - a.count),
      byZygosity: Array.from(zygosityMap.entries())
        .map(([zygosity, count]) => ({ zygosity, count })),
      pathogenicity: { pathogenic, benign, vus }
    };
  }
}

// ============================================================================
// 4. CHART COMPONENTS
// ============================================================================

interface VariantChartProps {
  variants: VariantData[];
  results: PGTResults;
}

const VariantCharts: React.FC<VariantChartProps> = ({ variants, results }) => {
  const [activeChart, setActiveChart] = useState<'distribution' | 'pathogenicity' | 'genes' | 'chromosomes'>('distribution');
  
  const variantData = useMemo(() => 
    PGTEngine.generateVariantDistribution(variants),
    [variants]
  );

  // Pie chart data for embryo outcomes
  const embryoPieData = [
    { name: 'Unaffected', value: results.unaffected.percentage },
    { name: 'Carriers', value: results.carriers.percentage },
    { name: 'Affected', value: results.affected.percentage }
  ].filter(d => d.value > 0);

  // Pie chart data for PGT-A
  const pgtaPieData = [
    { name: 'Euploid', value: results.aneuploid.percentage },
    { name: 'Aneuploid', value: results.aneuploid.percentage },
    { name: 'Mosaic', value: results.mosaic.percentage }
  ].filter(d => d.value > 0);

  // Pathogenicity pie data
  const pathogenicityPieData = [
    { name: 'Pathogenic', value: variantData.pathogenicity.pathogenic },
    { name: 'Benign', value: variantData.pathogenicity.benign },
    { name: 'VUS', value: variantData.pathogenicity.vus }
  ].filter(d => d.value > 0);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0a0a0c] border border-emerald-500/30 rounded px-3 py-2 shadow-xl backdrop-blur-sm">
          <p className="text-[10px] font-mono text-white/60">{label}</p>
          <p className="text-sm font-mono text-white">
            {payload[0].value.toFixed(1)}%
          </p>
        </div>
      );
    }
    return null;
  };

  const chartButtons = [
    { id: 'distribution', label: 'Embryo Distribution', icon: <PieChartIcon className="w-3 h-3" /> },
    { id: 'pathogenicity', label: 'Pathogenicity', icon: <AlertCircle className="w-3 h-3" /> },
    { id: 'genes', label: 'Top Genes', icon: <Dna className="w-3 h-3" /> },
    { id: 'chromosomes', label: 'Chromosomes', icon: <BarChart3 className="w-3 h-3" /> }
  ];

  return (
    <div className="space-y-4">
      {/* Chart Navigation */}
      <div className="flex flex-wrap gap-1.5 border-b border-white/10 pb-3">
        {chartButtons.map(btn => (
          <button
            key={btn.id}
            onClick={() => setActiveChart(btn.id as any)}
            className={`px-3 py-1.5 text-[9px] font-mono uppercase tracking-wider transition-all flex items-center gap-1.5 rounded ${
              activeChart === btn.id
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'text-white/30 hover:text-white/60 border border-transparent'
            }`}
          >
            {btn.icon}
            {btn.label}
          </button>
        ))}
      </div>

      {/* Chart Content */}
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          {activeChart === 'distribution' && (
            <PieChart>
              <Pie
                data={embryoPieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                labelLine={{ stroke: '#ffffff30', strokeWidth: 1 }}
              >
                {embryoPieData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} stroke="#0a0a0c" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={40}
                wrapperStyle={{ 
                  fontSize: '9px', 
                  fontFamily: 'monospace',
                  paddingTop: '4px'
                }}
                formatter={(value) => <span className="text-white/60">{value}</span>}
              />
            </PieChart>
          )}

          {activeChart === 'pathogenicity' && (
            <PieChart>
              <Pie
                data={pathogenicityPieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                labelLine={{ stroke: '#ffffff30', strokeWidth: 1 }}
              >
                {pathogenicityPieData.map((_, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={[CHART_COLORS.pathogenic, CHART_COLORS.benign, CHART_COLORS.vus][index]} 
                    stroke="#0a0a0c" 
                    strokeWidth={2} 
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={40}
                wrapperStyle={{ 
                  fontSize: '9px', 
                  fontFamily: 'monospace',
                  paddingTop: '4px'
                }}
                formatter={(value) => <span className="text-white/60">{value}</span>}
              />
            </PieChart>
          )}

          {activeChart === 'genes' && (
            <BarChart data={variantData.byGene.slice(0, 10)} layout="vertical" margin={{ left: 60, right: 20, top: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis type="number" tick={{ fill: '#ffffff40', fontSize: 9 }} />
              <YAxis 
                type="category" 
                dataKey="gene" 
                tick={{ fill: '#ffffff60', fontSize: 8, fontFamily: 'monospace' }}
                width={55}
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-[#0a0a0c] border border-emerald-500/30 rounded px-3 py-2">
                        <p className="text-[10px] font-mono text-white/80">{data.gene}</p>
                        <p className="text-[9px] text-white/60">Total: {data.count}</p>
                        <p className="text-[9px] text-red-400">Pathogenic: {data.pathogenic}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]}>
                {variantData.byGene.slice(0, 10).map((entry, index) => (
                  <Cell 
                    key={`bar-${index}`} 
                    fill={entry.pathogenic > 0 ? '#ef4444' : '#10b981'} 
                  />
                ))}
              </Bar>
            </BarChart>
          )}

          {activeChart === 'chromosomes' && (
            <BarChart data={variantData.byChromosome} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis 
                dataKey="chromosome" 
                tick={{ fill: '#ffffff40', fontSize: 9 }}
                angle={-45}
                textAnchor="end"
                height={50}
              />
              <YAxis tick={{ fill: '#ffffff40', fontSize: 9 }} />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-[#0a0a0c] border border-emerald-500/30 rounded px-3 py-2">
                        <p className="text-[10px] font-mono text-white/80">Chromosome {data.chromosome}</p>
                        <p className="text-[9px] text-white/60">Variants: {data.count}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]}>
                {variantData.byChromosome.map((_, index) => (
                  <Cell key={`bar-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2 border-t border-white/5">
        <div className="text-center">
          <div className="text-[8px] text-white/30 font-mono uppercase">Total Variants</div>
          <div className="text-sm font-light text-white">{variants.length}</div>
        </div>
        <div className="text-center">
          <div className="text-[8px] text-white/30 font-mono uppercase">Pathogenic</div>
          <div className="text-sm font-light text-red-400">{variantData.pathogenicity.pathogenic}</div>
        </div>
        <div className="text-center">
          <div className="text-[8px] text-white/30 font-mono uppercase">Benign</div>
          <div className="text-sm font-light text-emerald-400">{variantData.pathogenicity.benign}</div>
        </div>
        <div className="text-center">
          <div className="text-[8px] text-white/30 font-mono uppercase">VUS</div>
          <div className="text-sm font-light text-yellow-400">{variantData.pathogenicity.vus}</div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5. REPORT MODAL
// ============================================================================

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  results: PGTResults;
  variants: VariantData[];
  maternalAge: number;
  paternalAge: number;
  selectedGene: string;
  isCarrier: boolean;
}

const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  results,
  variants,
  maternalAge,
  paternalAge,
  selectedGene,
  isCarrier
}) => {
  if (!isOpen) return null;

  const downloadReport = () => {
    const reportData = {
      reportType: 'PGT Assessment Report',
      generated: new Date().toISOString(),
      couple: {
        maternalAge,
        paternalAge,
        isCarrierConcordant: isCarrier,
        recessiveGene: selectedGene
      },
      embryoResults: {
        total: results.embryoCount,
        unaffected: results.unaffected,
        carriers: results.carriers,
        affected: results.affected,
        aneuploid: results.aneuploid,
        mosaic: results.mosaic
      },
      variants: variants.map(v => ({
        gene: v.gene || 'Unknown',
        disease: v.disease || 'Unknown',
        zygosity: v.zygosity || 'Unknown',
        isPathogenic: v.isPathogenic || false,
        chromosome: v.chromosome || 'Unknown',
        position: v.position || 0
      })),
      clinicalRecommendations: results.recommendations,
      riskSummary: results.riskSummary
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pgt_report_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const printReport = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
      <div className="bg-[#0a0a0c] border border-white/10 p-4 md:p-6 w-full max-w-5xl max-h-[95vh] overflow-y-auto relative z-[10000] print:max-h-none print:overflow-visible">
        {/* Header */}
        <div className="flex justify-between items-center mb-4 print:mb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500/10 rounded flex items-center justify-center">
              <Dna className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <h3 className="text-sm font-mono text-white/80">GENETIX PGT Report</h3>
              <p className="text-[10px] text-white/40 font-mono">Preimplantation Genetic Testing Assessment</p>
            </div>
          </div>
          <div className="flex gap-2 print:hidden">
            <button
              onClick={downloadReport}
              className="p-2 text-white/40 hover:text-white/80 transition-colors"
              title="Download Report"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={printReport}
              className="p-2 text-white/40 hover:text-white/80 transition-colors"
              title="Print Report"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-white/40 hover:text-white/80 transition-colors"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Report Content */}
        <div className="space-y-4 print:space-y-3">
          {/* Meta Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[9px] text-white/40 font-mono border-b border-white/10 pb-3 print:pb-2">
            <div>Generated: {new Date().toLocaleString()}</div>
            <div>Maternal Age: {maternalAge}</div>
            <div>Paternal Age: {paternalAge}</div>
            <div>Gene: {selectedGene}</div>
          </div>

          {/* Carrier Status */}
          <div className={`p-3 rounded border ${
            isCarrier ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-emerald-500/10 border-emerald-500/30'
          }`}>
            <div className="flex items-center gap-3">
              {isCarrier ? (
                <AlertCircle className="w-5 h-5 text-yellow-400" />
              ) : (
                <CheckCircle className="w-5 h-5 text-emerald-400" />
              )}
              <div>
                <div className="text-sm font-medium text-white/90">
                  {isCarrier ? '⚠️ Carrier Concordance Detected' : '✅ No Carrier Concordance'}
                </div>
                <div className="text-[10px] text-white/40 font-mono">
                  {isCarrier 
                    ? `Both parents are carriers for ${selectedGene} - 25% affected-embryo risk`
                    : 'Population-level risk only for recessive conditions'}
                </div>
              </div>
            </div>
          </div>

          {/* Charts Section */}
          {variants.length > 0 && (
            <div className="border border-white/10 rounded p-3">
              <div className="text-[10px] text-white/40 uppercase font-mono tracking-wider mb-2">
                Variant Analysis
              </div>
              <VariantCharts variants={variants} results={results} />
            </div>
          )}

          {/* Embryo Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-white/5 p-3 rounded border border-white/5 text-center">
              <div className="text-[8px] text-white/30 uppercase font-mono">Embryos</div>
              <div className="text-2xl font-light text-white">{results.embryoCount}</div>
            </div>
            <div className="bg-emerald-500/5 p-3 rounded border border-emerald-500/20 text-center">
              <div className="text-[8px] text-white/30 uppercase font-mono">Unaffected</div>
              <div className="text-2xl font-light text-emerald-400">{results.unaffected.count}</div>
              <div className="text-[8px] text-emerald-400/60">{results.unaffected.percentage.toFixed(0)}%</div>
            </div>
            <div className="bg-yellow-500/5 p-3 rounded border border-yellow-500/20 text-center">
              <div className="text-[8px] text-white/30 uppercase font-mono">Carriers</div>
              <div className="text-2xl font-light text-yellow-400">{results.carriers.count}</div>
              <div className="text-[8px] text-yellow-400/60">{results.carriers.percentage.toFixed(0)}%</div>
            </div>
            <div className={`p-3 rounded border text-center ${
              results.affected.count > 1 ? 'bg-red-500/5 border-red-500/20' : 'bg-emerald-500/5 border-emerald-500/20'
            }`}>
              <div className="text-[8px] text-white/30 uppercase font-mono">Affected</div>
              <div className={`text-2xl font-light ${
                results.affected.count > 1 ? 'text-red-400' : 'text-emerald-400'
              }`}>
                {results.affected.count}
              </div>
              <div className={`text-[8px] ${
                results.affected.count > 1 ? 'text-red-400/60' : 'text-emerald-400/60'
              }`}>
                {results.affected.percentage.toFixed(0)}%
              </div>
            </div>
          </div>

          {/* Risk Summary */}
          <div className={`p-3 rounded border ${
            results.affected.percentage > 15 ? 'bg-red-500/10 border-red-500/30' :
            results.affected.percentage > 5 ? 'bg-yellow-500/10 border-yellow-500/30' :
            'bg-emerald-500/10 border-emerald-500/30'
          }`}>
            <div className="flex items-start gap-2">
              {results.affected.percentage > 15 ? (
                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              ) : results.affected.percentage > 5 ? (
                <Info className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
              ) : (
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <div className="text-sm font-light text-white/90">{results.riskSummary}</div>
                <div className="text-[8px] text-white/40 font-mono mt-1">
                  Based on {results.embryoCount} projected embryos
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div>
            <div className="text-[10px] text-white/40 uppercase font-mono tracking-wider mb-2">
              Clinical Recommendations
            </div>
            <ul className="space-y-1 bg-white/5 p-3 rounded border border-white/5">
              {results.recommendations.map((rec, idx) => (
                <li key={idx} className="text-[10px] text-white/60 font-mono flex items-start gap-2">
                  <span className="text-emerald-500 mt-0.5">▸</span>
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          {/* Disclaimer */}
          <div className="p-3 bg-red-500/5 border border-red-500/20 rounded print:bg-transparent print:border-red-500/10">
            <p className="text-[8px] text-white/30 font-mono leading-relaxed">
              ⚠️ This report is generated for educational purposes only. Genetic outcomes are probabilistic and actual results may vary. 
              Not intended for clinical decision-making. Always consult with qualified healthcare providers for medical advice.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 6. MAIN PGT SIMULATOR COMPONENT
// ============================================================================

export const PGTSimulator: React.FC<PGTSimulatorProps> = ({
  maternalAge: initialMaternalAge = 28,
  paternalAge: initialPaternalAge = 30,
  isCarrierConcordant = false,
  recessiveGene = 'CFTR',
  onResultsGenerated
}) => {
  const [maternalAge, setMaternalAge] = useState(initialMaternalAge);
  const [paternalAge, setPaternalAge] = useState(initialPaternalAge);
  const [selectedRecessive, setSelectedRecessive] = useState(recessiveGene);
  const [showAllResults, setShowAllResults] = useState(false);
  const [isCarrier, setIsCarrier] = useState(isCarrierConcordant);
  const [importedVariants, setImportedVariants] = useState<VariantData[]>([]);
  const [showFileProcessor, setShowFileProcessor] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [isProcessingVCF, setIsProcessingVCF] = useState(false);
  
  const recessiveConditions = [
    { gene: 'CFTR', disease: 'Cystic Fibrosis', prevalence: 0.04 },
    { gene: 'HBB', disease: 'Sickle Cell Anemia', prevalence: 0.02 },
    { gene: 'SMN1', disease: 'Spinal Muscular Atrophy', prevalence: 0.01 },
    { gene: 'HEXA', disease: 'Tay-Sachs Disease', prevalence: 0.005 },
    { gene: 'FXN', disease: 'Friedreich Ataxia', prevalence: 0.015 },
    { gene: 'BRCA1', disease: 'Breast Cancer', prevalence: 0.02 },
    { gene: 'BRCA2', disease: 'Breast Cancer', prevalence: 0.018 }
  ];

  const results = useMemo(() => {
    const hasRelevantVariant = importedVariants.some(v => {
      const disease = v.disease || '';
      return v.gene === selectedRecessive || 
             disease.includes(recessiveConditions.find(c => c.gene === selectedRecessive)?.disease || '');
    });
    
    const actualCarrierStatus = isCarrier || hasRelevantVariant;
    
    return PGTEngine.generateResults(
      maternalAge,
      paternalAge,
      actualCarrierStatus,
      selectedRecessive
    );
  }, [maternalAge, paternalAge, isCarrier, selectedRecessive, importedVariants]);

  useEffect(() => {
    if (onResultsGenerated) {
      onResultsGenerated(results);
    }
  }, [results, onResultsGenerated]);

  const handleVariantsProcessed = (variants: any[]) => {
    const typedVariants = variants.map(v => ({
      ...v,
      chromosome: v.chromosome || v.chr || 'Unknown',
      position: v.position || v.pos || 0,
      isClinicallyRelevant: v.isClinicallyRelevant || false,
      isPathogenic: v.isPathogenic || false,
      gene: v.gene || 'Unknown',
      disease: v.disease || v.condition || 'Unknown',
      zygosity: v.zygosity || 'Unknown'
    }));
    setImportedVariants(typedVariants);
    
    const hasMatch = typedVariants.some(v => {
      const disease = v.disease || '';
      return v.gene === selectedRecessive || 
             disease.includes(recessiveConditions.find(c => c.gene === selectedRecessive)?.disease || '');
    });
    if (hasMatch) {
      setIsCarrier(true);
    }
  };

  const generateReport = () => {
    setShowReportModal(true);
  };

  const getRiskBgColor = (percentage: number, high: number = 30, medium: number = 15) => {
    if (percentage > high) return 'bg-red-500/20 border-red-500/30';
    if (percentage > medium) return 'bg-yellow-500/20 border-yellow-500/30';
    return 'bg-emerald-500/20 border-emerald-500/30';
  };

  return (
    <div className="bg-[#0a0a0c] border border-white/10 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500/10 rounded flex items-center justify-center">
            <Dna className="w-4 h-4 text-emerald-500" />
          </div>
          <div>
            <h3 className="text-sm font-mono text-white/80">PGT Simulator</h3>
            <p className="text-[10px] text-white/40 font-mono">Preimplantation Genetic Testing</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFileProcessor(!showFileProcessor)}
            className="text-[8px] text-purple-400 hover:text-purple-300 font-mono transition-all flex items-center gap-1 px-2 py-1 bg-purple-500/10 border border-purple-500/30 rounded"
          >
            <HardDrive className="w-3 h-3" />
            {showFileProcessor ? 'Hide Importer' : 'Import Data'}
          </button>
          <button
            onClick={generateReport}
            className="text-[8px] text-emerald-400 hover:text-emerald-300 font-mono transition-all flex items-center gap-1 px-2 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded"
          >
            <FileText className="w-3 h-3" />
            Generate Report
          </button>
          <span className="text-[8px] text-emerald-500/60 bg-emerald-500/10 px-2 py-0.5 rounded font-mono">
            v2.0
          </span>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* File Processor */}
        {showFileProcessor && (
          <VCFParser
            onDataParsed={(variants, stats) => {
              console.log('📊 VCF Parsed:', { variants: variants.length, stats });
              const clinicalVariants = variants.filter(v => v.isClinicallyRelevant);
              handleVariantsProcessed(clinicalVariants);
              setIsProcessingVCF(false);
            }}
            onProcessingStart={() => {
              console.log('⏳ Processing VCF...');
              setIsProcessingVCF(true);
            }}
            onProcessingEnd={() => {
              console.log('✅ VCF Processing complete');
              setIsProcessingVCF(false);
            }}
          />
        )}

        {/* Imported Variants Summary */}
        {importedVariants.length > 0 && (
          <div className="p-2 bg-purple-500/5 border border-purple-500/20 rounded flex items-center justify-between flex-wrap gap-2">
            <span className="text-[10px] text-purple-400 font-mono">
              {importedVariants.length.toLocaleString()} clinically relevant variants imported
            </span>
            <span className="text-[8px] text-purple-400/60 font-mono">
              {importedVariants.filter(v => v.isPathogenic).length} pathogenic
            </span>
          </div>
        )}

        {/* Controls */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-[10px] text-white/40 uppercase font-mono tracking-wider">
                Maternal Age
              </label>
              <span className="text-sm font-light text-white/80">{maternalAge}</span>
            </div>
            <input
              type="range"
              min="18"
              max="45"
              value={maternalAge}
              onChange={(e) => setMaternalAge(parseInt(e.target.value))}
              className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-[7px] text-white/20 font-mono">
              <span>18</span>
              <span>35</span>
              <span>45</span>
            </div>
            <div className="text-[8px] text-white/30 font-mono">
              {maternalAge >= 35 ? '⚠️ Advanced maternal age' : '✅ Optimal age range'}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-[10px] text-white/40 uppercase font-mono tracking-wider">
                Paternal Age
              </label>
              <span className="text-sm font-light text-white/80">{paternalAge}</span>
            </div>
            <input
              type="range"
              min="18"
              max="55"
              value={paternalAge}
              onChange={(e) => setPaternalAge(parseInt(e.target.value))}
              className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-[7px] text-white/20 font-mono">
              <span>18</span>
              <span>35</span>
              <span>55</span>
            </div>
            <div className="text-[8px] text-white/30 font-mono">
              {paternalAge >= 40 ? '⚠️ Advanced paternal age' : '✅ Normal range'}
            </div>
          </div>
        </div>

        {/* Carrier Concordance */}
        <div className="flex flex-wrap items-center gap-4 p-3 bg-white/5 rounded border border-white/5">
          <div className="flex items-center gap-3">
            <label className="text-[10px] text-white/40 uppercase font-mono tracking-wider">
              Carrier Concordance
            </label>
            <button
              onClick={() => setIsCarrier(!isCarrier)}
              className={`relative w-10 h-5 rounded-full transition-all ${
                isCarrier ? 'bg-emerald-500' : 'bg-white/20'
              }`}
            >
              <div
                className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${
                  isCarrier ? 'right-0.5' : 'left-0.5'
                }`}
              />
            </button>
          </div>
          
          <select
            value={selectedRecessive}
            onChange={(e) => setSelectedRecessive(e.target.value)}
            className="px-3 py-1 bg-white/5 border border-white/10 rounded text-xs text-white/80 font-mono focus:border-emerald-500 outline-none"
          >
            {recessiveConditions.map(cond => (
              <option key={cond.gene} value={cond.gene}>
                {cond.gene} ({cond.disease})
              </option>
            ))}
          </select>
          
          <span className={`text-[8px] font-mono ${
            isCarrier ? 'text-yellow-400' : 'text-emerald-400'
          }`}>
            {isCarrier ? '⚠️ Both carriers' : '✅ No concordance'}
          </span>
        </div>

        {/* Results Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 bg-white/5 rounded border border-white/5 text-center">
            <div className="text-[8px] text-white/30 uppercase font-mono">Embryos</div>
            <div className="text-xl font-light text-white">{results.embryoCount}</div>
            <div className="text-[7px] text-white/20">Projected yield</div>
          </div>
          <div className="p-3 bg-emerald-500/5 rounded border border-emerald-500/20 text-center">
            <div className="text-[8px] text-white/30 uppercase font-mono">Unaffected</div>
            <div className="text-xl font-light text-emerald-400">{results.unaffected.count}</div>
            <div className="text-[7px] text-emerald-400/60">{results.unaffected.percentage.toFixed(0)}%</div>
          </div>
          <div className="p-3 bg-yellow-500/5 rounded border border-yellow-500/20 text-center">
            <div className="text-[8px] text-white/30 uppercase font-mono">Carriers</div>
            <div className="text-xl font-light text-yellow-400">{results.carriers.count}</div>
            <div className="text-[7px] text-yellow-400/60">{results.carriers.percentage.toFixed(0)}%</div>
          </div>
          <div className={`p-3 rounded border text-center ${
            results.affected.count > 1 ? 'bg-red-500/5 border-red-500/20' : 'bg-emerald-500/5 border-emerald-500/20'
          }`}>
            <div className="text-[8px] text-white/30 uppercase font-mono">Affected</div>
            <div className={`text-xl font-light ${
              results.affected.count > 1 ? 'text-red-400' : 'text-emerald-400'
            }`}>
              {results.affected.count}
            </div>
            <div className={`text-[7px] ${
              results.affected.count > 1 ? 'text-red-400/60' : 'text-emerald-400/60'
            }`}>
              {results.affected.percentage.toFixed(0)}%
            </div>
          </div>
        </div>

        {/* Extended Results */}
        <button
          onClick={() => setShowAllResults(!showAllResults)}
          className="w-full py-2 text-[10px] text-white/40 hover:text-white/60 font-mono uppercase tracking-wider transition-all flex items-center justify-center gap-2 border border-white/5 hover:border-white/10 rounded"
        >
          {showAllResults ? 'Hide Detailed Results' : 'Show Detailed Results'}
          {showAllResults ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>

        {showAllResults && (
          <div className="space-y-4 pt-2 border-t border-white/5">
            {/* Variant Charts */}
            {importedVariants.length > 0 && (
              <div className="border border-white/10 rounded p-3">
                <div className="text-[10px] text-white/40 uppercase font-mono tracking-wider mb-2">
                  Variant Analysis
                </div>
                <VariantCharts variants={importedVariants} results={results} />
              </div>
            )}

            <div>
              <div className="text-[10px] text-white/40 uppercase font-mono tracking-wider mb-2">
                PGT-A (Aneuploidy Screening)
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="p-2 bg-emerald-500/5 rounded border border-emerald-500/20 text-center">
                  <div className="text-[7px] text-white/30 uppercase font-mono">Euploid</div>
                  <div className="text-lg font-light text-emerald-400">{results.aneuploid.count}</div>
                  <div className="text-[7px] text-emerald-400/60">{results.aneuploid.percentage.toFixed(0)}%</div>
                </div>
                <div className="p-2 bg-red-500/5 rounded border border-red-500/20 text-center">
                  <div className="text-[7px] text-white/30 uppercase font-mono">Aneuploid</div>
                  <div className="text-lg font-light text-red-400">{results.aneuploid.count}</div>
                  <div className="text-[7px] text-red-400/60">{results.aneuploid.percentage.toFixed(0)}%</div>
                </div>
                <div className="p-2 bg-yellow-500/5 rounded border border-yellow-500/20 text-center">
                  <div className="text-[7px] text-white/30 uppercase font-mono">Mosaic</div>
                  <div className="text-lg font-light text-yellow-400">{results.mosaic.count}</div>
                  <div className="text-[7px] text-yellow-400/60">{results.mosaic.percentage.toFixed(0)}%</div>
                </div>
              </div>
            </div>

            <div className={`p-3 rounded border ${getRiskBgColor(results.affected.percentage)}`}>
              <div className="flex items-start gap-2">
                {results.affected.percentage > 15 ? (
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                ) : results.affected.percentage > 5 ? (
                  <Info className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-sm font-light text-white/90">{results.riskSummary}</div>
                  <div className="text-[8px] text-white/40 font-mono mt-1">
                    Based on {results.embryoCount} projected embryos
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="text-[10px] text-white/40 uppercase font-mono tracking-wider mb-2">
                Clinical Recommendations
              </div>
              <ul className="space-y-1">
                {results.recommendations.map((rec, idx) => (
                  <li key={idx} className="text-[9px] text-white/60 font-mono flex items-start gap-2">
                    <span className="text-emerald-500 mt-0.5">▸</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-white/5 flex gap-3">
          <button
            onClick={generateReport}
            className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-[#0a0a0c] text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
          >
            <BarChart3 className="w-3 h-3" />
            Generate PGT Report
          </button>
          <button
            onClick={() => {
              setMaternalAge(28);
              setPaternalAge(30);
              setIsCarrier(false);
              setSelectedRecessive('CFTR');
              setImportedVariants([]);
            }}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/60 text-xs font-mono transition-all"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Report Modal */}
      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        results={results}
        variants={importedVariants}
        maternalAge={maternalAge}
        paternalAge={paternalAge}
        selectedGene={selectedRecessive}
        isCarrier={isCarrier}
      />
    </div>
  );
};

export default PGTSimulator;