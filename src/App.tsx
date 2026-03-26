import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, ArrowRight, RefreshCcw, Droplet, Sparkles, Share2, Check } from 'lucide-react';
import perfumesData from './perfumes.json';

const questions = [
  {
    id: 'gender',
    question: 'Who are you shopping for?',
    options: [
      { label: 'Male', value: 'Male' },
      { label: 'Female', value: 'Female' },
      { label: 'Unisex', value: 'Unisex' },
    ],
  },
  {
    id: 'profession',
    question: 'What is your profession or daily vibe?',
    options: [
      { label: 'Corporate / Professional', value: 'Professional' },
      { label: 'Creative / Artistic', value: 'Creative' },
      { label: 'Casual / Relaxed', value: 'Casual' },
      { label: 'Nightlife / Party', value: 'Nightlife' },
      { label: 'Active / Sporty', value: 'Active' },
    ],
  },
  {
    id: 'scent',
    question: 'What kind of scents do you usually prefer?',
    options: [
      { label: 'Fresh & Citrus', value: 'Fresh' },
      { label: 'Woody & Earthy', value: 'Woody' },
      { label: 'Sweet & Fruity', value: 'Sweet' },
      { label: 'Floral', value: 'Floral' },
      { label: 'Spicy & Oriental', value: 'Spicy' },
    ],
  },
  {
    id: 'season',
    subtitle: 'CLIMATE CHANGES EVERYTHING',
    question: "What's your preferred season to wear fragrance?",
    options: [
      { label: '🌞 Spring / Summer', value: 'Summer' },
      { label: '❄️ Autumn / Winter', value: 'Winter' },
      { label: '🌍 All Year Round', value: 'All' },
    ],
  },
  {
    id: 'occasion',
    question: 'What is the primary occasion for this perfume?',
    options: [
      { label: 'Everyday Wear', value: 'Everyday' },
      { label: 'Office / Work', value: 'Office' },
      { label: 'Date Night', value: 'Date' },
      { label: 'Special Events', value: 'Special' },
      { label: 'Clubbing / Party', value: 'Clubbing' },
    ],
  },
];

function getImpressionPrice(originalPriceStr: string) {
  if (!originalPriceStr) return 60;
  const originalPrice = parseFloat(originalPriceStr.replace(/,/g, ''));
  if (isNaN(originalPrice)) return 60;

  if (originalPrice > 1500) return 99;
  if (originalPrice > 1000) return 89;
  if (originalPrice > 750) return 79;
  if (originalPrice > 500) return 69;
  return 60;
}

function getWhatsAppUrl(perfumeName: string, impressionPrice: number) {
  const message = `Hi, I'm interested in buying the impression of ${perfumeName} for AED ${impressionPrice}.`;
  return `https://wa.me/971585328790?text=${encodeURIComponent(message)}`;
}

export default function App() {
  const [step, setStep] = useState('welcome'); // welcome, quiz, results
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleShare = async (perfume: any, idx: number) => {
    const shareText = `I just found my perfect fragrance match: ${perfume['Perfume Name']} by ${perfume['Brand']}! Take the quiz to find yours.`;
    const shareUrl = window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Perfect Fragrance Match',
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 2000);
    }
  };

  const handleStart = () => {
    setStep('quiz');
    setCurrentQuestionIndex(0);
    setAnswers({});
  };

  const handleAnswer = (value: string) => {
    const currentQuestion = questions[currentQuestionIndex];
    const newAnswers = { ...answers, [currentQuestion.id]: value };
    setAnswers(newAnswers);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      calculateRecommendations(newAnswers);
    }
  };

  const calculateRecommendations = (finalAnswers: Record<string, string>) => {
    const scoredPerfumes = perfumesData.map((perfume: any) => {
      let score = 0;

      // Gender match
      const pGender = (perfume['Gender'] || '').toLowerCase();
      const aGender = finalAnswers.gender.toLowerCase();

      if (aGender === 'unisex') {
        if (pGender === 'unisex') score += 15;
        else score += 5; // Accept male/female if unisex preferred, but lower score
      } else {
        if (pGender === aGender) score += 20;
        else if (pGender === 'unisex') score += 10;
        else score -= 100; // Penalize wrong gender heavily
      }

      // Scent match
      const pFamily = (perfume['Olfactory Family'] || '').toLowerCase();
      const pNotes = (perfume['Key Notes'] || '').toLowerCase();
      const aScent = finalAnswers.scent.toLowerCase();

      if (aScent === 'fresh' && (pFamily.includes('citrus') || pFamily.includes('fresh') || pFamily.includes('aquatic') || pFamily.includes('aromatic'))) score += 10;
      if (aScent === 'woody' && (pFamily.includes('woody') || pFamily.includes('chypre') || pNotes.includes('vetiver'))) score += 10;
      if (aScent === 'sweet' && (pFamily.includes('fruity') || pFamily.includes('gourmand') || pFamily.includes('sweet'))) score += 10;
      if (aScent === 'floral' && pFamily.includes('floral')) score += 10;
      if (aScent === 'spicy' && (pFamily.includes('spicy') || pFamily.includes('oriental') || pFamily.includes('amber'))) score += 10;

      // Occasion match
      const pOccasion = (perfume['Best Occasion'] || '').toLowerCase();
      const aOccasion = finalAnswers.occasion.toLowerCase();

      if (aOccasion === 'everyday' && (pOccasion.includes('casual') || pOccasion.includes('everyday') || pOccasion.includes('signature') || pOccasion.includes('any'))) score += 10;
      if (aOccasion === 'office' && (pOccasion.includes('office') || pOccasion.includes('professional') || pOccasion.includes('work') || pOccasion.includes('any'))) score += 10;
      if (aOccasion === 'date' && (pOccasion.includes('date') || pOccasion.includes('romantic') || pOccasion.includes('intimate'))) score += 10;
      if (aOccasion === 'special' && (pOccasion.includes('formal') || pOccasion.includes('special') || pOccasion.includes('wedding'))) score += 10;
      if (aOccasion === 'clubbing' && (pOccasion.includes('clubbing') || pOccasion.includes('party') || pOccasion.includes('night'))) score += 10;

      // Season match
      const pWhen = (perfume['When to Wear'] || '').toLowerCase();
      const aSeason = finalAnswers.season?.toLowerCase() || '';

      if (aSeason === 'summer' && (pWhen.includes('spring') || pWhen.includes('summer') || pWhen.includes('warm'))) score += 10;
      if (aSeason === 'winter' && (pWhen.includes('autumn') || pWhen.includes('fall') || pWhen.includes('winter') || pWhen.includes('cold'))) score += 10;
      if (aSeason === 'all' && (pWhen.includes('all') || pWhen.includes('any') || pWhen.includes('versatile'))) score += 10;

      // Profession/Vibe match
      const pPersona = (perfume['The Perfect Persona'] || '').toLowerCase();
      const aProfession = finalAnswers.profession.toLowerCase();

      if (aProfession === 'professional' && (pPersona.includes('professional') || pPersona.includes('leader') || pPersona.includes('boss') || pPersona.includes('polished') || pPersona.includes('gentleman'))) score += 10;
      if (aProfession === 'creative' && (pPersona.includes('creative') || pPersona.includes('unique') || pPersona.includes('artistic') || pPersona.includes('edgy') || pPersona.includes('mysterious'))) score += 10;
      if (aProfession === 'casual' && (pPersona.includes('relaxed') || pPersona.includes('easygoing') || pPersona.includes('casual') || pPersona.includes('laid-back') || pPersona.includes('approachable'))) score += 10;
      if (aProfession === 'nightlife' && (pPersona.includes('energetic') || pPersona.includes('bold') || pPersona.includes('seductive') || pPersona.includes('loud') || pPersona.includes('charismatic'))) score += 10;
      if (aProfession === 'active' && (pPersona.includes('active') || pPersona.includes('sporty') || pPersona.includes('fresh') || pPersona.includes('dynamic') || pPersona.includes('energetic'))) score += 10;

      // Add a small random factor to break ties and add variety
      score += Math.random() * 2;

      return { ...perfume, score };
    });

    // Sort by score descending
    scoredPerfumes.sort((a, b) => b.score - a.score);

    // Filter out negative scores (wrong gender)
    const validPerfumes = scoredPerfumes.filter(p => p.score > 0);

    // Return top 3
    setRecommendations(validPerfumes.slice(0, 3));
    setStep('results');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0a0908] bg-[radial-gradient(circle_at_center,_#1f1c18_0%,_#0a0908_100%)]">
      <div className={`w-full mx-auto ${step === 'results' ? 'max-w-6xl' : 'max-w-2xl'}`}>
        <AnimatePresence mode="wait">
          {step === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center flex flex-col items-center justify-center"
            >
              <div className="mb-8">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C12 7.5 16.5 12 22 12C16.5 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z" fill="#EAE6D7" />
                </svg>
              </div>
              
              <div className="space-y-6 mb-12">
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif text-[#c59d5f] tracking-wide leading-[1.15]">
                  Find Your<br/>Signature Scent
                </h1>
                <p className="text-[17px] md:text-[19px] text-[#9a9386] max-w-[480px] mx-auto font-normal leading-relaxed">
                  Answer a few questions and we'll match you with perfumes crafted for your lifestyle.
                </p>
              </div>

              <div>
                <Button 
                  onClick={handleStart} 
                  size="lg" 
                  className="bg-[#d4a353] text-black hover:bg-[#c5933e] text-[17px] font-medium px-10 py-7 rounded-full transition-all hover:scale-105"
                >
                  Begin the Journey
                </Button>
              </div>
            </motion.div>
          )}

          {step === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card className="bg-black border-[#dca546]/30 shadow-2xl">
                <CardHeader>
                  <div className="flex justify-between items-center mb-4">
                    <Badge variant="outline" className="text-[#dca546] border-[#dca546]">
                      Question {currentQuestionIndex + 1} of {questions.length}
                    </Badge>
                    <span className="text-sm text-white/50">X Perfumes</span>
                  </div>
                  <Progress 
                    value={((currentQuestionIndex) / questions.length) * 100} 
                    className="h-2 bg-black border border-white/10" 
                    // @ts-ignore
                    indicatorClassName="bg-gradient-to-r from-[#dca546] to-[#f3c87a]"
                  />
                  {/* @ts-ignore */}
                  {questions[currentQuestionIndex].subtitle && (
                    <p className="text-sm font-medium text-white/50 tracking-widest uppercase mt-6 mb-2">
                      {/* @ts-ignore */}
                      {questions[currentQuestionIndex].subtitle}
                    </p>
                  )}
                  {/* @ts-ignore */}
                  <CardTitle className={`text-2xl md:text-3xl font-bold text-white leading-tight ${!questions[currentQuestionIndex].subtitle ? 'mt-6' : ''}`}>
                    {questions[currentQuestionIndex].question}
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3 mt-4">
                  {questions[currentQuestionIndex].options.map((option, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      className="justify-start h-auto py-4 px-6 text-lg font-medium bg-black border-white/10 text-white hover:bg-[#dca546]/20 hover:text-white hover:border-[#dca546]/50 transition-all"
                      onClick={() => handleAnswer(option.value)}
                    >
                      {option.label}
                    </Button>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {step === 'results' && (
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              <div className="text-center mb-12">
                <Sparkles className="w-8 h-8 text-[#dca546] mx-auto mb-4" />
                <h2 className="text-4xl md:text-5xl font-serif text-[#dca546] mb-3">
                  Your Perfect Matches
                </h2>
                <p className="text-white/60 text-lg">Based on your answers, these fragrances are made for you.</p>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                {recommendations.map((perfume, idx) => {
                  const impressionPrice = getImpressionPrice(perfume['Price (AED)']);
                  const whatsappUrl = getWhatsAppUrl(perfume['Perfume Name'], impressionPrice);
                  
                  const ranks = [
                    { title: "TOP PICK", icon: "🥇" },
                    { title: "RUNNER UP", icon: "🥈" },
                    { title: "GREAT MATCH", icon: "🥉" }
                  ];
                  const rank = ranks[idx] || ranks[2];

                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.15, duration: 0.5, ease: "easeOut" }}
                      key={idx}
                      className={`h-full relative group ${idx === 0 ? 'md:-mt-4 md:mb-4' : ''}`}
                    >
                      {idx === 0 && (
                        <div className="absolute -inset-[1px] bg-gradient-to-b from-[#dca546] to-transparent rounded-xl opacity-50 blur-sm group-hover:opacity-100 transition-opacity duration-500"></div>
                      )}
                      <Card className={`relative bg-black border-white/10 flex flex-col h-full rounded-xl overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_-15px_rgba(220,165,70,0.2)] hover:border-[#dca546]/30 ${idx === 0 ? 'border-[#dca546]/50 shadow-[0_0_30px_-10px_rgba(220,165,70,0.2)]' : ''}`}>
                        <div className="absolute inset-0 bg-gradient-to-b from-[#dca546]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                        <CardHeader className="pb-4 relative z-10">
                          <div className={`text-xs font-bold tracking-widest uppercase mb-4 flex items-center gap-2 ${idx === 0 ? 'text-[#dca546]' : 'text-white/50'}`}>
                            <span className="text-base">{rank.icon}</span> {rank.title}
                          </div>
                          <CardTitle className="text-3xl font-serif text-white mb-1 group-hover:text-[#dca546] transition-colors duration-300">
                            {perfume['Perfume Name']}
                          </CardTitle>
                          <CardDescription className="text-white/50 text-base">
                            {perfume['Brand']}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow space-y-6 relative z-10">
                          <div className="space-y-3 text-sm">
                            <div className="flex justify-between gap-4 group/row hover:bg-white/5 p-1 -mx-1 rounded transition-colors">
                              <span className="text-white/50 group-hover/row:text-white/70 transition-colors">Family</span>
                              <span className="text-white font-medium text-right">{perfume['Olfactory Family']}</span>
                            </div>
                            <div className="flex justify-between gap-4 group/row hover:bg-white/5 p-1 -mx-1 rounded transition-colors">
                              <span className="text-white/50 group-hover/row:text-white/70 transition-colors">Key Notes</span>
                              <span className="text-white font-medium text-right">{perfume['Key Notes']}</span>
                            </div>
                            <div className="flex justify-between gap-4 group/row hover:bg-white/5 p-1 -mx-1 rounded transition-colors">
                              <span className="text-white/50 group-hover/row:text-white/70 transition-colors">Best For</span>
                              <span className="text-white font-medium text-right">{perfume['Best Occasion']}</span>
                            </div>
                            <div className="flex justify-between gap-4 group/row hover:bg-white/5 p-1 -mx-1 rounded transition-colors">
                              <span className="text-white/50 group-hover/row:text-white/70 transition-colors">When to Wear</span>
                              <span className="text-white font-medium text-right">{perfume['When to Wear']}</span>
                            </div>
                            <div className="flex justify-between gap-4 group/row hover:bg-white/5 p-1 -mx-1 rounded transition-colors">
                              <span className="text-white/50 group-hover/row:text-white/70 transition-colors">Longevity</span>
                              <span className="text-white font-medium text-right">{perfume['Longevity']}</span>
                            </div>
                            <div className="flex justify-between gap-4 group/row hover:bg-white/5 p-1 -mx-1 rounded transition-colors">
                              <span className="text-white/50 group-hover/row:text-white/70 transition-colors">Sillage</span>
                              <span className="text-white font-medium text-right">{perfume['Sillage']}</span>
                            </div>
                            <div className="flex justify-between gap-4 group/row hover:bg-white/5 p-1 -mx-1 rounded transition-colors">
                              <span className="text-white/50 group-hover/row:text-white/70 transition-colors">Price</span>
                              <span className="text-white font-medium text-right text-[#dca546]">AED {perfume['Price (AED)']}</span>
                            </div>
                          </div>

                          <div className="pt-4 border-t border-white/10 group/persona hover:bg-white/5 p-2 -mx-2 rounded transition-colors mt-2">
                            <p className="text-white/60 italic text-sm mb-2 group-hover/persona:text-white/80 transition-colors">"{perfume['1 Pro']}"</p>
                            <p className="text-sm"><span className="text-[#dca546] font-bold">Persona:</span> <span className="text-white/70 group-hover/persona:text-white transition-colors">{perfume['The Perfect Persona']}</span></p>
                          </div>
                        </CardContent>
                        <CardFooter className="pt-4 pb-6 relative z-10 flex flex-col gap-3">
                          <Button 
                            className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-bold text-base py-6 rounded-lg transition-transform hover:scale-[1.02]"
                            onClick={() => window.open(whatsappUrl, '_blank')}
                          >
                            <MessageCircle className="mr-2 w-5 h-5" />
                            Buy Impression - AED {impressionPrice}
                          </Button>
                          <Button
                            variant="outline"
                            className="w-full bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white transition-all"
                            onClick={() => handleShare(perfume, idx)}
                          >
                            {copiedIndex === idx ? (
                              <>
                                <Check className="mr-2 w-4 h-4 text-green-400" />
                                Copied to Clipboard
                              </>
                            ) : (
                              <>
                                <Share2 className="mr-2 w-4 h-4" />
                                Share Match
                              </>
                            )}
                          </Button>
                        </CardFooter>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>

              <div className="text-center mt-8">
                <Button 
                  variant="ghost" 
                  onClick={handleStart}
                  className="text-white/70 hover:text-white hover:bg-black border border-transparent hover:border-white/10"
                >
                  <RefreshCcw className="mr-2 w-4 h-4" /> Retake Quiz
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
