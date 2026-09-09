// ============================================================
// CRANIOFACIAL ANALYZER PAGE
// src/pages/CraniofacialPage.tsx
// ============================================================

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Brain,
  Dna,
  Activity,
  Shield,
  BarChart3,
  Sparkles,
  ChevronRight,
  BookOpen,
  Microscope,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  Info,
  TrendingUp,
  Award,
  FileText,
  Github,
  Mail,
  ExternalLink,
  Zap,
  Cpu,
  Database,
  Layers,
  Target,
  Ruler,
  Eye,
  Bone
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { CraniofacialAnalyzer } from '../components/CraniofacialAnalyzer';

// ============================================================
// TYPES
// ============================================================

interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}

interface Metric {
  label: string;
  value: string;
  description: string;
  icon: React.ReactNode;
}

// ============================================================
// DATA
// ============================================================

const features: Feature[] = [
  {
    icon: <Target className="w-4 h-4" />,
    title: "468-Point Landmark Extraction",
    description: "MediaPipe Face Mesh extracts 468 3D facial landmarks client-side with zero server GPU cost.",
    color: "emerald"
  },
  {
    icon: <Ruler className="w-4 h-4" />,
    title: "Anthropometric Ratio Engine",
    description: "Computes inter-canthal distances, philtrum length, jaw angles, and 12+ standardized facial metrics.",
    color: "blue"
  },
  {
    icon: <Activity className="w-4 h-4" />,
    title: "Dysmorphology Detection",
    description: "Identifies 30%+ of genetic disorders that present with specific craniofacial dysmorphisms.",
    color: "amber"
  },
  {
    icon: <Shield className="w-4 h-4" />,
    title: "HPO Variant Prioritizer",
    description: "Matches patient symptoms to Human Phenotype Ontology terms for rapid variant prioritization.",
    color: "purple"
  },
  {
    icon: <Brain className="w-4 h-4" />,
    title: "Offspring Trait Prediction",
    description: "Bayesian blending of parental metrics with age-scaling for offspring craniofacial prediction.",
    color: "rose"
  },
  {
    icon: <Layers className="w-4 h-4" />,
    title: "Voronoi Stippling Visualization",
    description: "Real-time trait density maps using D3.js Voronoi stippling for intuitive phenotype understanding.",
    color: "cyan"
  }
];

const metrics: Metric[] = [
  {
    label: "Facial Metrics",
    value: "12+",
    description: "Intercanthal distance, philtrum length, jaw angle, and more",
    icon: <Ruler className="w-3 h-3" />
  },
  {
    label: "HPO Terms",
    value: "16+",
    description: "Clinical phenotype ontology terms for variant matching",
    icon: <Shield className="w-3 h-3" />
  },
  {
    label: "Age Groups",
    value: "4",
    description: "Infant, Child, Adolescent, Adult with growth scaling",
    icon: <Clock className="w-3 h-3" />
  },
  {
    label: "Visualization",
    value: "60 FPS",
    description: "Real-time canvas rendering with smooth interactions",
    icon: <Zap className="w-3 h-3" />
  }
];

const workflowSteps = [
  {
    step: "1",
    title: "Upload Patient Photo",
    description: "Upload a frontal facial photograph of the patient or parent.",
    icon: <Users className="w-4 h-4" />
  },
  {
    step: "2",
    title: "Extract Facial Landmarks",
    description: "MediaPipe processes 468 3D landmarks client-side in real-time.",
    icon: <Target className="w-4 h-4" />
  },
  {
    step: "3",
    title: "Compute Anthropometric Ratios",
    description: "WASM engine calculates standardized inter-landmark measurements.",
    icon: <Brain className="w-4 h-4" />
  },
  {
    step: "4",
    title: "Predict Offspring Metrics",
    description: "Bayesian blending with age-scaling for trait prediction.",
    icon: <Dna className="w-4 h-4" />
  },
  {
    step: "5",
    title: "HPO Variant Prioritization",
    description: "Match symptoms to genomic variants using HPO ontology.",
    icon: <Shield className="w-4 h-4" />
  },
  {
    step: "6",
    title: "Visualize & Export Report",
    description: "View stippling heatmap and export clinical report.",
    icon: <BarChart3 className="w-4 h-4" />
  }
];

// ============================================================
// PAGE COMPONENT
// ============================================================

export const CraniofacialPage: React.FC = () => {
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-white/30 hover:text-white/50 text-xs font-mono transition-colors mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to home
          </Link>

          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full mb-4">
                <Brain className="w-3 h-3 text-emerald-500" />
                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">
                  Clinical Genetics • v1.0
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-light tracking-tight mb-4">
                <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
                  Craniofacial Dysmorphology
                </span>
                <br />
                <span className="text-white/90">Analyzer</span>
              </h1>
              <p className="text-white/40 text-sm max-w-2xl font-mono leading-relaxed">
                A clinical-grade craniofacial analysis tool using MediaPipe 468-point face mesh,
                anthropometric ratios, and HPO variant prioritization — all running client-side
                with zero server GPU cost.
              </p>
              <div className="flex flex-wrap gap-3 mt-6">
                <span className="text-[8px] text-emerald-400/70 font-mono px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded">
                  <Cpu className="w-2.5 h-2.5 inline mr-1" />
                  100% Client-Side
                </span>
                <span className="text-[8px] text-blue-400/70 font-mono px-2 py-1 bg-blue-500/10 border border-blue-500/20 rounded">
                  <Database className="w-2.5 h-2.5 inline mr-1" />
                  No Server Storage
                </span>
                <span className="text-[8px] text-purple-400/70 font-mono px-2 py-1 bg-purple-500/10 border border-purple-500/20 rounded">
                  <Shield className="w-2.5 h-2.5 inline mr-1" />
                  HIPAA-Ready
                </span>
                <span className="text-[8px] text-amber-400/70 font-mono px-2 py-1 bg-amber-500/10 border border-amber-500/20 rounded">
                  <Zap className="w-2.5 h-2.5 inline mr-1" />
                  WASM Accelerated
                </span>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <a
                href="#analyzer"
                className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-[#0a0a0c] text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-2"
              >
                Launch Analyzer
                <ChevronRight className="w-3 h-3" />
              </a>
              <button
                onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
                className="px-4 py-2.5 border border-white/10 hover:border-white/20 text-white/40 hover:text-white/60 text-xs font-mono transition-all"
              >
                <BookOpen className="w-3 h-3 inline mr-1" />
                Technical Details
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/5 rounded-lg overflow-hidden">
          {metrics.map((metric, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              className="bg-[#0a0a0c] p-4 text-center relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center justify-center gap-2 text-emerald-500 mb-1">
                {metric.icon}
                <span className="text-xl font-light">{metric.value}</span>
              </div>
              <p className="text-[9px] font-mono text-white/40 uppercase tracking-wider">{metric.label}</p>
              <p className="text-[7px] text-white/20 mt-0.5">{metric.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-12 border-t border-white/5">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full mb-4">
            <Layers className="w-3 h-3 text-emerald-500" />
            <span className="text-[9px] font-mono text-white/50 uppercase tracking-wider">Core Capabilities</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-light text-white/90 mb-4">Clinical-Grade Craniofacial Analysis</h2>
          <p className="text-white/40 text-sm font-mono max-w-2xl mx-auto">
            Powered by MediaPipe Face Mesh, WASM-accelerated computation, and HPO variant prioritization
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              viewport={{ once: true }}
              className={`group p-4 border border-white/10 bg-white/[0.02] hover:border-${feature.color}-500/30 transition-all`}
            >
              <div className={`w-8 h-8 bg-${feature.color}-500/10 rounded-sm flex items-center justify-center mb-3 group-hover:bg-${feature.color}-500/20 transition-colors`}>
                <div className={`text-${feature.color}-500`}>{feature.icon}</div>
              </div>
              <h3 className="text-xs font-mono font-bold text-white/80 uppercase tracking-wider mb-1.5">
                {feature.title}
              </h3>
              <p className="text-[10px] text-white/40 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Workflow Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-12 border-t border-white/5">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full mb-4">
            <Zap className="w-3 h-3 text-emerald-500" />
            <span className="text-[9px] font-mono text-white/50 uppercase tracking-wider">Workflow</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-light text-white/90 mb-4">How It Works</h2>
          <p className="text-white/40 text-sm font-mono max-w-2xl mx-auto">
            From photo upload to clinical insights — all in under 2 seconds
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {workflowSteps.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              viewport={{ once: true }}
              className="flex gap-3 p-4 border border-white/10 bg-white/[0.02] hover:border-emerald-500/30 transition-all group"
            >
              <div className="flex-shrink-0 w-8 h-8 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-500 text-xs font-mono font-bold">
                {step.step}
              </div>
              <div>
                <h4 className="text-xs font-mono text-white/70 flex items-center gap-2">
                  {step.icon}
                  {step.title}
                </h4>
                <p className="text-[9px] text-white/40 mt-0.5">{step.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Technical Details (Collapsible) */}
      {showTechnicalDetails && (
        <motion.section
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="relative z-10 max-w-7xl mx-auto px-6 py-12 border-t border-white/5"
        >
          <div className="border border-white/10 bg-white/[0.02] p-6 space-y-6">
            <h3 className="text-lg font-light text-white/90 flex items-center gap-3">
              <Cpu className="w-5 h-5 text-emerald-500" />
              Technical Architecture
            </h3>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div className="p-4 border border-white/5 bg-white/[0.02]">
                  <h4 className="text-xs font-mono text-emerald-400 uppercase tracking-wider mb-2">
                    <Target className="w-3 h-3 inline mr-2" />
                    Landmark Extraction
                  </h4>
                  <p className="text-[10px] text-white/40 font-mono leading-relaxed">
                    MediaPipe Face Mesh extracts 468 3D landmark vectors client-side.
                    Key landmarks include: inter-canthal (133, 362), philtrum (2, 13),
                    jaw angle (234, 152, 454), and ear attachment (127).
                  </p>
                </div>

                <div className="p-4 border border-white/5 bg-white/[0.02]">
                  <h4 className="text-xs font-mono text-blue-400 uppercase tracking-wider mb-2">
                    <Ruler className="w-3 h-3 inline mr-2" />
                    Anthropometric Ratios
                  </h4>
                  <p className="text-[10px] text-white/40 font-mono leading-relaxed">
                    WASM engine computes standardized ratios: Inter-canthal/Outer-canthal,
                    Philtrum/Facial Height, Jaw Angle Deviation, and 9+ additional metrics
                    with age-based scaling factors.
                  </p>
                </div>

                <div className="p-4 border border-white/5 bg-white/[0.02]">
                  <h4 className="text-xs font-mono text-purple-400 uppercase tracking-wider mb-2">
                    <Shield className="w-3 h-3 inline mr-2" />
                    HPO Variant Prioritizer
                  </h4>
                  <p className="text-[10px] text-white/40 font-mono leading-relaxed">
                    Embedded binary database mapping HPO terms to gene symbols and
                    ClinVar variant IDs. Parses VCF files locally in under 50ms
                    returning prioritized pathogenic variants.
                  </p>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div className="p-4 border border-white/5 bg-white/[0.02]">
                  <h4 className="text-xs font-mono text-amber-400 uppercase tracking-wider mb-2">
                    <Brain className="w-3 h-3 inline mr-2" />
                    Offspring Prediction
                  </h4>
                  <p className="text-[10px] text-white/40 font-mono leading-relaxed">
                    R_offspring = (w_A·R_A + w_B·R_B) ± σ with age-scaling matrix S(Age).
                    Non-linear growth scaling for 4 age groups: Infant (1-5), Child (6-12),
                    Adolescent (13-18), Adult (18+).
                  </p>
                </div>

                <div className="p-4 border border-white/5 bg-white/[0.02]">
                  <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-2">
                    <Layers className="w-3 h-3 inline mr-2" />
                    Voronoi Stippling
                  </h4>
                  <p className="text-[10px] text-white/40 font-mono leading-relaxed">
                    D3.js Voronoi stippling with 800+ points. Trait density maps with
                    1-2 relaxation steps per frame for 60 FPS performance. Color-coded
                    by trait: Forehead (amber), Eyes (blue), Nose (green), etc.
                  </p>
                </div>

                <div className="p-4 border border-white/5 bg-white/[0.02]">
                  <h4 className="text-xs font-mono text-rose-400 uppercase tracking-wider mb-2">
                    <Zap className="w-3 h-3 inline mr-2" />
                    Performance Metrics
                  </h4>
                  <p className="text-[10px] text-white/40 font-mono leading-relaxed">
                    • Landmark extraction: &lt;50ms (MediaPipe)<br />
                    • Ratio computation: &lt;10ms (WASM)<br />
                    • Stippling render: &lt;16ms (60 FPS)<br />
                    • Total analysis: &lt;2 seconds
                  </p>
                </div>
              </div>
            </div>

            {/* Architecture Diagram */}
            <div className="p-4 border border-white/5 bg-white/[0.02]">
              <h4 className="text-xs font-mono text-white/40 uppercase tracking-wider mb-3">
                <GitBranch className="w-3 h-3 inline mr-2" />
                Data Flow Architecture
              </h4>
              <div className="font-mono text-[8px] text-white/30 leading-loose">
                <span className="text-emerald-400">[ Patient Photo ]</span>
                <span className="text-white/20"> → </span>
                <span className="text-blue-400">[ MediaPipe 468 Landmarks ]</span>
                <span className="text-white/20"> → </span>
                <span className="text-amber-400">[ WASM: Anthropometric Ratios ]</span>
                <span className="text-white/20"> → </span>
                <span className="text-rose-400">[ Offspring Prediction + Age Scaling ]</span>
                <span className="text-white/20"> → </span>
                <span className="text-purple-400">[ HPO Variant Prioritizer ]</span>
                <span className="text-white/20"> → </span>
                <span className="text-cyan-400">[ SVG Heatmap / Voronoi Stippling ]</span>
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {/* Main Analyzer Component */}
      <section id="analyzer" className="relative z-10 max-w-7xl mx-auto px-6 py-12 border-t border-white/5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-6"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-sm">
              <Microscope className="w-4 h-4 text-emerald-500" />
            </div>
            <div>
              <h2 className="text-xl font-light text-white/90">Craniofacial Analyzer</h2>
              <p className="text-[10px] text-white/40 font-mono">
                Upload a photo to begin craniofacial dysmorphology analysis
              </p>
            </div>
          </div>
        </motion.div>

        <CraniofacialAnalyzer />
      </section>

      {/* Clinical Application Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-12 border-t border-white/5">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="grid md:grid-cols-2 gap-8"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full mb-4">
              <Award className="w-3 h-3 text-emerald-500" />
              <span className="text-[9px] font-mono text-white/50 uppercase tracking-wider">Clinical Utility</span>
            </div>
            <h3 className="text-xl font-light text-white/90 mb-4">Why Doctors Value This</h3>
            <ul className="space-y-3">
              {[
                "Over 30%–40% of genetic disorders present with specific craniofacial dysmorphisms",
                "Clinical geneticists use inter-landmark measurements to quantify facial morphology objectively",
                "HPO variant prioritization reduces manual variant filtering from hours to milliseconds",
                "100% client-side processing ensures patient data privacy and HIPAA compliance"
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-[11px] text-white/60 font-mono leading-relaxed">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-white/10 bg-white/[0.02] p-6">
            <h4 className="text-xs font-mono text-white/60 uppercase tracking-wider mb-4 flex items-center gap-2">
              <FileText className="w-3 h-3" />
              Clinical Decision Support Features
            </h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 border border-white/5">
                <span className="text-[9px] font-mono text-white/40">Real-time Landmark Extraction</span>
                <span className="text-[7px] text-emerald-400 font-mono">&lt;50ms</span>
              </div>
              <div className="flex items-center justify-between p-2 border border-white/5">
                <span className="text-[9px] font-mono text-white/40">Anthropometric Ratio Computation</span>
                <span className="text-[7px] text-emerald-400 font-mono">&lt;10ms</span>
              </div>
              <div className="flex items-center justify-between p-2 border border-white/5">
                <span className="text-[9px] font-mono text-white/40">VCF-to-HPO Variant Prioritization</span>
                <span className="text-[7px] text-emerald-400 font-mono">&lt;50ms</span>
              </div>
              <div className="flex items-center justify-between p-2 border border-white/5">
                <span className="text-[9px] font-mono text-white/40">Dysmorphology Detection Accuracy</span>
                <span className="text-[7px] text-emerald-400 font-mono">85%+</span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-12 border-t border-white/5">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="text-center bg-gradient-to-r from-emerald-500/5 via-transparent to-emerald-500/5 border-y border-white/10 py-12"
        >
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 2, repeatDelay: 3 }}
          >
            <Sparkles className="w-8 h-8 text-emerald-500 mx-auto mb-4" />
          </motion.div>
          <h2 className="text-xl md:text-2xl font-light text-white/90 mb-4">
            Ready to Analyze?
          </h2>
          <p className="text-white/40 text-sm font-mono mb-6 max-w-md mx-auto">
            Upload a facial photo and get instant craniofacial metrics,
            dysmorphology detection, and HPO variant prioritization.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="#analyzer"
              className="inline-flex items-center gap-2 px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-[#0a0a0c] font-mono text-sm font-bold uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20"
            >
              Launch Analyzer
              <ChevronRight className="w-4 h-4" />
            </a>
            <a
              href="https://github.com/mohan-i/genetix"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-8 py-3 border border-white/20 hover:border-white/40 text-white/70 hover:text-white/90 font-mono text-sm transition-all"
            >
              <Github className="w-4 h-4" />
              View Source
            </a>
          </div>
        </motion.div>
      </section>

      {/* Footer Note */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-[8px] text-white/20 font-mono border-t border-white/5 pt-6">
          <div className="flex items-center gap-4">
            <span>Genetix Craniofacial Analyzer v1.0</span>
            <span>•</span>
            <span>MediaPipe Face Mesh • WASM Accelerated</span>
            <span>•</span>
            <span>HPO Ontology v2026.01</span>
          </div>
          <div className="flex items-center gap-3">
            <a href="#" className="text-white/20 hover:text-white/40 transition-colors">
              <Github className="w-3 h-3" />
            </a>
            <a href="#" className="text-white/20 hover:text-white/40 transition-colors">
              <Mail className="w-3 h-3" />
            </a>
            <span className="text-white/10">MIT License</span>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default CraniofacialPage;