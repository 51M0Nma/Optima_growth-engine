import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Globe, 
  Search, 
  Mail, 
  Code, 
  AlertCircle, 
  Loader2, 
  Copy, 
  Download, 
  ChevronRight,
  Zap,
  User,
  ExternalLink,
  Star,
  TrendingUp,
  Clock,
  Layout,
  MessageSquare,
  Newspaper,
  Linkedin,
  Phone,
  CheckCircle2,
  XCircle,
  Lightbulb
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { analyzeHvacLeads, AnalysisResult, EmailTemplate } from "./services/geminiService";
import { cn } from "./lib/utils";

export default function App() {
  const [region, setRegion] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<number | null>(null);
  const [selectedTemplates, setSelectedTemplates] = useState<Record<number, string>>({});

  const handleAnalyze = async () => {
    if (!region.trim()) {
      setError("Please enter a target city or region.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setResults([]);
    setActiveTab(null);
    setSelectedTemplates({});

    try {
      const leads = await analyzeHvacLeads(region);
      setResults(leads);
      // Default to first template for each lead
      const initialTemplates: Record<number, string> = {};
      leads.forEach((lead, idx) => {
        if (lead.templates.length > 0) {
          initialTemplates[idx] = lead.templates[0].id;
        }
      });
      setSelectedTemplates(initialTemplates);
    } catch (err) {
      setError("An unexpected error occurred during analysis.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const downloadJsonLd = (data: any, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.jsonld`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getHostname = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-amber-400";
    return "text-rose-400";
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F5] font-sans selection:bg-[#F27D26] selection:text-white">
      {/* Background Accents */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#F27D26]/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#F27D26]/5 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="mb-16">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-[#F27D26] rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(242,125,38,0.3)]">
              <Zap className="text-white w-6 h-6" />
            </div>
            <span className="text-xs font-mono tracking-[0.2em] uppercase text-[#F27D26] font-bold">
              Optima Lead Bot
            </span>
          </div>
          <h1 className="text-6xl md:text-8xl font-bold tracking-tighter leading-[0.9] mb-6">
            HVAC <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F27D26] to-[#FFB347]">
              STRATEGIST.
            </span>
          </h1>
          <p className="text-lg text-[#8E9299] max-w-2xl font-light leading-relaxed">
            Strategic lead identification for high-ticket HVAC development. Automated audits, contact discovery, and follow-up sequences.
          </p>
        </header>

        {/* Input Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-20">
          <div className="lg:col-span-5">
            <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-8 shadow-2xl">
              <label className="block text-xs font-mono uppercase tracking-widest text-[#8E9299] mb-4">
                Target City / Region
              </label>
              <div className="relative mb-6">
                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8E9299]" />
                <input
                  type="text"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="e.g. Dallas, TX"
                  className="w-full bg-[#0A0A0A] border border-[#2A2B2F] rounded-xl py-4 pl-12 pr-4 font-mono text-sm focus:outline-none focus:border-[#F27D26] transition-colors"
                />
              </div>
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !region.trim()}
                className={cn(
                  "w-full py-4 rounded-xl font-bold text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                  isAnalyzing || !region.trim()
                    ? "bg-[#2A2B2F] text-[#8E9299] cursor-not-allowed"
                    : "bg-[#F27D26] text-white hover:bg-[#FF8C37] active:scale-[0.98]"
                )}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Hunting Leads...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Identify Leads
                  </>
                )}
              </button>
              {error && (
                <p className="mt-4 text-red-400 text-xs font-mono flex items-center gap-2">
                  <AlertCircle className="w-3 h-3" /> {error}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { icon: TrendingUp, title: "Lead Scoring", desc: "Prioritize outreach based on technical severity (High: Critical 'Lead Leakage' flaws; Med: Growth bottlenecks; Low: Minor optimizations)." },
                { icon: Clock, title: "Automated Sequences", desc: "Multi-step follow-up drafts to maximize response rates." },
                { icon: Layout, title: "Template Library", desc: "Select the perfect pitch for every HVAC lead identified." },
                { icon: MessageSquare, title: "Industry Context", desc: "Dynamic placeholders for news and specific HVAC challenges." },
              ].map((feature, i) => (
                <div key={i} className="p-6 border-l border-[#2A2B2F] hover:border-[#F27D26] transition-colors group">
                  <feature.icon className="w-6 h-6 text-[#F27D26] mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                  <p className="text-sm text-[#8E9299] font-light leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Results Section */}
        <AnimatePresence>
          {results.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight flex items-center gap-3">
                  HVAC Opportunity Matrix
                  <span className="text-xs font-mono bg-[#151619] px-2 py-1 rounded border border-[#2A2B2F] text-[#F27D26]">
                    {results.length} High-Ticket Leads
                  </span>
                </h2>
              </div>

              {/* Markdown Table View */}
              <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0A0A0A] border-bottom border-[#2A2B2F]">
                      <th className="p-4 text-[10px] font-mono uppercase tracking-widest text-[#8E9299]">Company</th>
                      <th className="p-4 text-[10px] font-mono uppercase tracking-widest text-[#8E9299]">Lead Score</th>
                      <th className="p-4 text-[10px] font-mono uppercase tracking-widest text-[#8E9299]">Severity</th>
                      <th className="p-4 text-[10px] font-mono uppercase tracking-widest text-[#8E9299]">Contact</th>
                      <th className="p-4 text-[10px] font-mono uppercase tracking-widest text-[#8E9299]">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((lead, idx) => (
                      <tr key={idx} className="border-t border-[#2A2B2F] hover:bg-[#1A1B1F] transition-colors">
                        <td className="p-4">
                          <div className="font-bold">{lead.companyName}</div>
                          <div className="text-[10px] font-mono text-[#8E9299]">{getHostname(lead.url)}</div>
                        </td>
                        <td className="p-4">
                          <div className={cn("font-mono font-bold", getScoreColor(lead.leadScore))}>
                            {lead.leadScore}/100
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={cn(
                            "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                            lead.technicalFlaws.severity === "High" ? "bg-rose-500/10 text-rose-400" :
                            lead.technicalFlaws.severity === "Medium" ? "bg-amber-500/10 text-amber-400" :
                            "bg-emerald-500/10 text-emerald-400"
                          )}>
                            {lead.technicalFlaws.severity}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="text-sm font-bold">{lead.contactInfo.name}</div>
                          <div className="text-[10px] font-mono text-[#8E9299] mb-1">{lead.contactInfo.title}</div>
                          <div className="flex items-center gap-2">
                            {lead.contactInfo.linkedInVerified ? (
                              <div className="flex items-center gap-1 text-[9px] font-mono text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded">
                                <CheckCircle2 className="w-2.5 h-2.5" /> Verified LI
                              </div>
                            ) : (
                              <div className="flex items-center gap-1 text-[9px] font-mono text-[#8E9299] bg-[#2A2B2F] px-1.5 py-0.5 rounded">
                                <XCircle className="w-2.5 h-2.5" /> Unverified LI
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <button 
                            onClick={() => setActiveTab(activeTab === idx ? null : idx)}
                            className="p-2 hover:bg-[#2A2B2F] rounded-lg transition-colors"
                          >
                            <ChevronRight className={cn("w-4 h-4 transition-transform", activeTab === idx && "rotate-90")} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Detailed View */}
              <div className="space-y-6">
                {results.map((lead, idx) => (
                  activeTab === idx && (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-[#151619] border border-[#F27D26] rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(242,125,38,0.1)]"
                    >
                      <div className="p-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
                        {/* Left Column: Audit & Research */}
                        <div className="lg:col-span-4 space-y-8">
                          <div>
                            <h4 className="text-xs font-mono uppercase tracking-widest text-[#F27D26] mb-4 flex items-center gap-2">
                              <User className="w-3 h-3" /> Decision Maker
                            </h4>
                            <div className="p-4 bg-[#0A0A0A] rounded-xl border border-[#2A2B2F] space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono text-[#8E9299] uppercase">Name</span>
                                <span className="text-sm font-bold">{lead.contactInfo.name}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono text-[#8E9299] uppercase">Title</span>
                                <span className="text-xs text-[#F5F5F5]">{lead.contactInfo.title}</span>
                              </div>
                              <div className="pt-2 space-y-2">
                                <div className="flex items-center gap-2 text-xs text-[#8E9299]">
                                  <Mail className="w-3 h-3 text-[#F27D26]" />
                                  {lead.contactInfo.email}
                                </div>
                                <div className="flex items-center gap-2 text-xs text-[#8E9299]">
                                  <Phone className="w-3 h-3 text-[#F27D26]" />
                                  {lead.contactInfo.phone}
                                </div>
                                <div className="flex items-center gap-2 text-xs text-[#8E9299]">
                                  <Linkedin className="w-3 h-3 text-[#F27D26]" />
                                  <div className="flex flex-col gap-1">
                                    <a href={lead.contactInfo.linkedIn} target="_blank" rel="noopener noreferrer" className="hover:text-[#F27D26] transition-colors truncate max-w-[150px]">
                                      Profile Link
                                    </a>
                                    <a href={lead.contactInfo.linkedInSearchUrl} target="_blank" rel="noopener noreferrer" className="text-[9px] text-[#F27D26] hover:underline">
                                      Verify via Search
                                    </a>
                                  </div>
                                  {lead.contactInfo.linkedInVerified && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-xs font-mono uppercase tracking-widest text-[#F27D26] mb-4 flex items-center gap-2">
                              <Code className="w-3 h-3" /> Technical Audit
                            </h4>
                            <div className="space-y-4">
                              <div className="p-4 bg-[#0A0A0A] rounded-xl border border-[#2A2B2F]">
                                <span className="text-[10px] font-mono text-[#8E9299] uppercase block mb-1">Mobile & LCP</span>
                                <p className="text-sm font-light leading-relaxed">{lead.technicalFlaws.mobileLcp}</p>
                              </div>
                              <div className="p-4 bg-[#0A0A0A] rounded-xl border border-[#2A2B2F]">
                                <span className="text-[10px] font-mono text-[#8E9299] uppercase block mb-1">Booking/Dispatch</span>
                                <p className="text-sm font-light leading-relaxed">{lead.technicalFlaws.bookingFeatures}</p>
                              </div>
                              <div className="p-4 bg-[#0A0A0A] rounded-xl border border-[#2A2B2F]">
                                <span className="text-[10px] font-mono text-[#8E9299] uppercase block mb-1">AEO & Schema</span>
                                <p className="text-sm font-light leading-relaxed">{lead.technicalFlaws.aeoSchema}</p>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-xs font-mono uppercase tracking-widest text-[#F27D26] mb-4 flex items-center gap-2">
                              <Newspaper className="w-3 h-3" /> Market Research
                            </h4>
                            <div className="space-y-4">
                              <div className="p-4 bg-[#0A0A0A] rounded-xl border border-[#2A2B2F]">
                                <span className="text-[10px] font-mono text-[#8E9299] uppercase block mb-1">Recent News</span>
                                <p className="text-sm font-light leading-relaxed">{lead.recentNews}</p>
                              </div>
                              <div className="p-4 bg-[#0A0A0A] rounded-xl border border-[#2A2B2F]">
                                <span className="text-[10px] font-mono text-[#8E9299] uppercase block mb-1">Industry Challenges</span>
                                <p className="text-sm font-light leading-relaxed">{lead.industryChallenges}</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Right Column: Outreach & Sequences */}
                        <div className="lg:col-span-8 space-y-8">
                          {/* Development Opportunities & Pitch */}
                          <div className="bg-[#0A0A0A] border border-[#2A2B2F] rounded-2xl p-8 space-y-6">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-mono uppercase tracking-widest text-[#F27D26] flex items-center gap-2">
                                <Lightbulb className="w-3 h-3" /> Development Opportunities
                              </h4>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              {lead.projectOpportunities.map((opp, oIdx) => (
                                <div key={oIdx} className="p-4 bg-[#151619] border border-[#2A2B2F] rounded-xl">
                                  <div className="text-[10px] font-mono text-[#F27D26] mb-2">Project {oIdx + 1}</div>
                                  <p className="text-xs font-bold leading-tight">{opp}</p>
                                </div>
                              ))}
                            </div>

                            <div className="pt-6 border-t border-[#2A2B2F]">
                              <span className="text-[10px] font-mono text-[#8E9299] uppercase block mb-4">Strategic Web Dev Analysis</span>
                              <p className="text-sm font-light leading-relaxed text-[#F5F5F5] mb-6">
                                {lead.webDevAnalysis}
                              </p>
                              
                              <div className="p-6 bg-[#151619] rounded-xl border-l-4 border-[#F27D26]">
                                <span className="text-[10px] font-mono text-[#F27D26] uppercase block mb-2">The Dedicated Pitch</span>
                                <div className="prose prose-invert prose-sm max-w-none italic text-[#8E9299]">
                                  <ReactMarkdown>{lead.dedicatedPitch}</ReactMarkdown>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-mono uppercase tracking-widest text-[#F27D26] flex items-center gap-2">
                              <Mail className="w-3 h-3" /> Outreach Strategy
                            </h4>
                            <div className="flex items-center gap-2">
                              {lead.templates.map((t) => (
                                <button
                                  key={t.id}
                                  onClick={() => setSelectedTemplates({ ...selectedTemplates, [idx]: t.id })}
                                  className={cn(
                                    "px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest transition-all",
                                    selectedTemplates[idx] === t.id 
                                      ? "bg-[#F27D26] text-white" 
                                      : "bg-[#0A0A0A] text-[#8E9299] border border-[#2A2B2F] hover:border-[#F27D26]"
                                  )}
                                >
                                  {t.name}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="p-8 bg-[#0A0A0A] rounded-2xl border border-[#2A2B2F] relative group">
                            <button 
                              onClick={() => {
                                const t = lead.templates.find(t => t.id === selectedTemplates[idx]);
                                if (t) copyToClipboard(`${t.subject}\n\n${t.body}`);
                              }}
                              className="absolute top-4 right-4 p-2 bg-[#151619] border border-[#2A2B2F] rounded-lg text-[#8E9299] hover:text-white transition-colors opacity-0 group-hover:opacity-100"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <div className="mb-6 pb-6 border-b border-[#2A2B2F]">
                              <span className="text-[10px] font-mono text-[#8E9299] uppercase block mb-2">Subject</span>
                              <p className="font-bold text-lg">
                                {lead.templates.find(t => t.id === selectedTemplates[idx])?.subject}
                              </p>
                            </div>
                            <div className="prose prose-invert prose-sm max-w-none">
                              <ReactMarkdown>
                                {lead.templates.find(t => t.id === selectedTemplates[idx])?.body || ""}
                              </ReactMarkdown>
                            </div>
                          </div>

                          {/* Follow-up Sequence */}
                          <div>
                            <h4 className="text-xs font-mono uppercase tracking-widest text-[#8E9299] mb-4 flex items-center gap-2">
                              <Clock className="w-3 h-3" /> Automated Follow-up Sequence
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              {lead.followUpSequence.map((step, sIdx) => (
                                <div key={sIdx} className="p-4 bg-[#0A0A0A] border border-[#2A2B2F] rounded-xl group relative">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-[10px] font-mono text-[#F27D26] font-bold">Day {step.day}</span>
                                    <button 
                                      onClick={() => copyToClipboard(`${step.subject}\n\n${step.body}`)}
                                      className="text-[#8E9299] hover:text-white"
                                    >
                                      <Copy className="w-3 h-3" />
                                    </button>
                                  </div>
                                  <p className="text-[11px] font-bold mb-1 truncate">{step.subject}</p>
                                  <p className="text-[10px] text-[#8E9299] line-clamp-2 leading-relaxed">{step.body}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center gap-4 pt-4">
                            <button 
                              onClick={() => downloadJsonLd(lead.jsonLd, lead.companyName)}
                              className="px-6 py-3 bg-[#F27D26] text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-[#FF8C37] transition-all flex items-center gap-2"
                            >
                              <Download className="w-4 h-4" /> Export Lead Data
                            </button>
                            <a 
                              href={lead.contactInfo.sourceUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="px-6 py-3 bg-[#1A1B1F] border border-[#2A2B2F] rounded-xl text-xs font-bold uppercase tracking-widest hover:border-[#F27D26] transition-all flex items-center gap-2"
                            >
                              <ExternalLink className="w-4 h-4" /> Verify Contact
                            </a>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {!isAnalyzing && results.length === 0 && (
          <div className="mt-20 text-center py-20 border border-dashed border-[#2A2B2F] rounded-3xl">
            <Globe className="w-12 h-12 text-[#2A2B2F] mx-auto mb-4" />
            <p className="text-[#8E9299] font-light">Enter a region to identify high-ticket HVAC opportunities.</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-[#2A2B2F] mt-20">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#F27D26]" />
            <span className="text-xs font-mono uppercase tracking-widest text-[#8E9299]">
              Optima Lead Bot v2.0 • HVAC Specialist
            </span>
          </div>
          <div className="flex items-center gap-8">
            <a href="#" className="text-xs font-mono uppercase tracking-widest text-[#8E9299] hover:text-white transition-colors">Strategy</a>
            <a href="#" className="text-xs font-mono uppercase tracking-widest text-[#8E9299] hover:text-white transition-colors">Privacy</a>
            <a href="#" className="text-xs font-mono uppercase tracking-widest text-[#8E9299] hover:text-white transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
