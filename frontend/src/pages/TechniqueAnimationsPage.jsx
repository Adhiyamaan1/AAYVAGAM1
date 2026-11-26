import React, { useState, useEffect } from 'react';
import { 
  Activity, Play, Pause, RotateCcw, ChevronRight, ChevronLeft, 
  Dna, Bug, Microscope, FlaskConical, Layers, CheckCircle2, ShieldCheck, 
  Sparkles, Volume2, VolumeX, FastForward, Sliders, AlertTriangle, HelpCircle,
  Sun, Droplets, Zap
} from 'lucide-react';
import { TechniqueSimulatorDispatcher } from '../components/animations/TechniqueSimulators';
import { labAudio } from '../utils/labAudio';
import { VirtualLabEnvironmentBackground } from '../components/effects/VirtualLabEnvironmentBackground';

export function TechniqueAnimationsPage() {
  const techniques = [
    {
      key: 'dna_extraction',
      title: 'Genomic DNA Isolation & Lysis',
      category: 'Molecular Biology',
      icon: Dna,
      accent: 'emerald',
      summary: 'Cell envelope breakdown, protein denaturation with PCI, and alcohol precipitation of nucleic acid polymers.',
      steps: [
        {
          num: 1,
          title: 'Cell Harvesting & Resuspension',
          desc: '1.5 mL overnight bacterial broth is centrifuged at 8,000 RPM. Supernatant is decanted, and the microbial pellet is resuspended in isotonic Tris-EDTA buffer (pH 8.0).',
          visual: 'Dense microbial cell pellet sedimenting at conical bottom of Eppendorf tube',
          detail: 'EDTA sequesters divalent magnesium (Mg?) cations that are essential cofactors for host cellular DNases, preserving chromosomal integrity.',
          warning: 'Do not vortex the pellet violently after lysis; gentle finger tapping prevents mechanical DNA shearing.'
        },
        {
          num: 2,
          title: 'Enzymatic Digestion & Membrane Lysis',
          desc: 'Lysozyme cleaves beta-1,4-glycosidic bonds in the peptidoglycan cell wall. 10% SDS solubilizes the lipid bilayer membrane, releasing viscous cellular genomic lysate.',
          visual: 'Cell membrane disintegrates; clear viscous DNA threads unravel into solution',
          detail: 'Proteinase K is added at 56C to hydrolyze cellular nucleases and histones.',
          warning: 'Ensure complete cell lysis before adding organic solvents; incomplete lysis drastically reduces extraction yield.'
        },
        {
          num: 3,
          title: 'Phenol-Chloroform Phase Separation',
          desc: 'Phenol:Chloroform:Isoamyl alcohol (25:24:1) denatures proteins. Centrifugation yields three distinct layers: clear aqueous phase (top), white protein interphase (middle), and organic phase (bottom).',
          visual: 'Three-layer density separation: Aqueous (DNA) / Interphase (Protein) / Organic (Lipids)',
          detail: 'At pH 8.0, DNA remains ionized and partitioned exclusively in the upper hydrophilic aqueous layer.',
          warning: 'Pipette only the upper aqueous layer; touching the white interphase introduces protein contamination (lowers A260/A280 below 1.8).'
        },
        {
          num: 4,
          title: 'Isopropanol Precipitation & Spooling',
          desc: 'Ice-cold 100% isopropanol is added. Sodium cations neutralize negative phosphate charges, causing high-molecular-weight DNA polymers to precipitate into visible cottony fibers.',
          visual: 'White stringy DNA precipitate spools out of cold alcohol solution',
          detail: 'Pellet is washed with 70% ethanol to remove residual salt ions before TE buffer reconstitution.',
          warning: 'Do not over-dry the DNA pellet under vacuum; over-dried pellets become difficult to dissolve in TE buffer.'
        }
      ],
      viva_q: "Why is Isoamyl alcohol included in the Phenol:Chloroform mixture?",
      viva_a: "Isoamyl alcohol acts as an anti-foaming agent and ensures clear demarcation of the aqueous and organic phase boundary."
    },
    {
      key: 'pcr',
      title: 'Polymerase Chain Reaction (PCR)',
      category: 'Molecular Biology',
      icon: Zap,
      accent: 'cyan',
      summary: '30-cycle enzymatic target sequence amplification via thermal denaturation, primer annealing, and Taq extension.',
      steps: [
        {
          num: 1,
          title: 'Thermal Denaturation at 95C',
          desc: 'Elevated thermal kinetic energy disrupts inter-strand hydrogen bonds between complementary base pairs, unzipping double-stranded DNA into single-stranded templates.',
          visual: 'Double helix splits into two separate linear template strands at 95C',
          detail: '95C for 30 seconds ensures complete duplex melting without inactivating thermostable Taq DNA polymerase.',
          warning: 'Insufficient denaturation time causes incomplete strand separation, leading to poor amplification.'
        },
        {
          num: 2,
          title: 'Primer Annealing at 55C',
          desc: 'Temperature drops to 5060C. Synthetic forward and reverse oligonucleotide primers specifically hybridize to complementary 3\' flanking sequences on opposite strands.',
          visual: 'Forward and reverse short oligonucleotide primers dock onto flanking regions',
          detail: 'Annealing temperature (Ta) is optimized ~5C below the lowest calculated primer melting temperature (Tm).',
          warning: 'Too low annealing temperature produces non-specific off-target bands; too high prevents primer binding.'
        },
        {
          num: 3,
          title: 'Taq Polymerase Extension at 72C',
          desc: 'Thermostable Taq DNA Polymerase incorporates free deoxynucleotide triphosphates (dATP, dTTP, dGTP, dCTP) sequentially from 5\' to 3\' at ~1,000 nucleotides/min.',
          visual: 'Taq enzyme synthesizes complementary daughter strands with dNTP incorporation',
          detail: 'Requires 1.52.5 mM MgCl2 as an essential cofactor for Taq polymerase catalytic activity.',
          warning: 'Excess MgCl2 stabilizes non-specific primer binding; insufficient MgCl2 reduces overall amplicon yield.'
        },
        {
          num: 4,
          title: 'Exponential Yield (2 Copies)',
          desc: 'Repeated thermal cycling multiplies amplicons exponentially. By cycle 30, over 1.07 billion target copies exist for agarose gel resolution.',
          visual: 'Billion-fold amplicon population ready for gel electrophoresis',
          detail: 'Theoretical copy number N = N0  2n (where n = cycle count). In practice, plateau occurs due to dNTP depletion.',
          warning: 'Over-cycling (>35 cycles) can generate non-specific chimeric artifacts and primer-dimer smears.'
        }
      ],
      viva_q: "From which thermophilic bacterium was Taq DNA polymerase originally isolated?",
      viva_a: "Thermus aquaticus, an extremophile bacterium discovered in geothermal hot springs in Yellowstone National Park."
    },
    {
      key: 'gel_electrophoresis',
      title: 'Agarose Gel Electrophoresis Migration',
      category: 'Molecular Biology',
      icon: Activity,
      accent: 'teal',
      summary: 'Electromotive sieving of nucleic acids across an agarose matrix based on molecular weight and charge.',
      steps: [
        {
          num: 1,
          title: 'Submarine Loading in 1X TAE Buffer',
          desc: 'Polymerized agarose gel is submerged in conductive buffer. DNA samples mixed with 6X glycerol density loading dye are pipetted into wells.',
          visual: 'Micropipette dispensing dense blue dye and DNA sample into wells under buffer',
          detail: 'Glycerol provides density to make the sample sink smoothly into the bottom of the submerged well.',
          warning: 'Never puncture the bottom of the well with the pipette tip; punctured wells allow sample to leak under the gel.'
        },
        {
          num: 2,
          title: 'Electric Field Activation (100V DC)',
          desc: 'Direct current is applied. Anionic phosphate backbones drive DNA molecules towards the positive red anode (+).',
          visual: 'Electrolysis bubbles rise from platinum wires; tracking dye enters gel matrix',
          detail: 'Electromotive force is maintained at 58 V/cm of inter-electrode distance.',
          warning: 'Always double-check polarity: "Run to Red" (DNA moves from black cathode - to red anode +).'
        },
        {
          num: 3,
          title: 'Matrix Molecular Sieving',
          desc: 'Agarose pore network retards larger fragments, while compact small fragments navigate pores faster, achieving size separation.',
          visual: 'DNA fragments resolve into distinct horizontal bands migrating by molecular weight',
          detail: 'Migration distance (Rf) is inversely proportional to log10(molecular weight in base pairs).',
          warning: 'Running gel at excessive voltage (>120V) overheats the buffer, melting the agarose and creating smile bands.'
        },
        {
          num: 4,
          title: 'UV Fluorophore Visualization (302 nm)',
          desc: 'Intercalated fluorophore (GelRed / Ethidium Bromide) binds between base pairs. Under 302 nm UV or blue LED transillumination, bands fluoresce brightly.',
          visual: 'Fluorescent bands revealed against calibrated standard ladder',
          detail: 'Band positions are compared against the calibrated ladder to estimate amplicon size and concentration.',
          warning: 'Always wear certified UV face shields; Ethidium Bromide is a potent mutagen requiring dedicated disposal.'
        }
      ],
      viva_q: "What is the function of EDTA in TAE or TBE running buffer?",
      viva_a: "EDTA chelates divalent cations (Mg?), inactivating any trace DNases that could degrade nucleic acid samples during the run."
    },
    {
      key: 'gram_staining',
      title: 'Gram Differential Staining Mechanism',
      category: 'Microbiology',
      icon: Microscope,
      accent: 'purple',
      summary: 'Differentiating Gram-positive (purple) and Gram-negative (pink) bacteria based on cell wall architecture.',
      steps: [
        {
          num: 1,
          title: 'Primary Stain: Crystal Violet (1 min)',
          desc: 'Hexyl violet dye penetrates cell walls of both Gram-positive and Gram-negative bacteria, staining all bacterial cells intense purple.',
          visual: 'All bacterial cells stained deep purple/violet on heat-fixed glass slide',
          detail: 'Basic crystal violet dye binds electrostatically to negatively charged bacterial cytoplasm.',
          warning: 'Smears must be completely heat-fixed and cooled; hot slides will precipitate the stain.'
        },
        {
          num: 2,
          title: 'Mordant: Gram\'s Iodine (1 min)',
          desc: 'Iodine enters the cytoplasm and forms a large, insoluble Crystal Violet-Iodine (CV-I) molecular complex that cannot easily escape.',
          visual: 'Insoluble CV-I crystals trapped inside thick/thin peptidoglycan layers',
          detail: 'Gram\'s iodine acts as a chemical mordant, enhancing affinity between primary dye and cellular structures.',
          warning: 'Rinse gently with tap water stream; harsh washing can detach the bacterial smear from the slide.'
        },
        {
          num: 3,
          title: 'Decolorization: 95% Ethanol (15 sec)',
          desc: 'Ethanol dissolves the lipid-rich outer membrane of Gram-negatives, washing out CV-I (colorless). In Gram-positives, thick peptidoglycan dehydrates and traps CV-I (purple).',
          visual: 'Gram-negative cells wash colorless; Gram-positive cells retain deep royal purple',
          detail: 'The single most critical step. Gram-negative peptidoglycan (27 nm) cannot retain the CV-I complex once lipids dissolve.',
          warning: 'Do not decolorize for more than 15 seconds; over-decolorization yields false Gram-negative results.'
        },
        {
          num: 4,
          title: 'Counterstain: Safranin (45 sec)',
          desc: 'Safranin enters decolorized Gram-negative cells, staining them bright pink/red. Gram-positive cells remain masked by the dark purple CV-I complex.',
          visual: '100x Oil Immersion: Purple Gram-positive cocci + Pink Gram-negative bacilli',
          detail: 'Permits clear differential microscopic diagnosis between Staphylococci/Streptococci (purple) and Coliforms (pink).',
          warning: 'Place immersion oil directly on dry smear; never use oil on 40x high-dry objective lenses.'
        }
      ],
      viva_q: "Why do old Gram-positive bacterial cultures sometimes appear Gram-negative?",
      viva_a: "Aging cultures experience cell wall autolysis and peptidoglycan thinning, losing their ability to retain the CV-I complex."
    },
    {
      key: 'streak_plating',
      title: 'Quadrant Streak Plating (Pure Culture)',
      category: 'Microbiology',
      icon: Bug,
      accent: 'amber',
      summary: 'Diluting bacterial density across four quadrants to isolate discrete Colony Forming Units (CFUs).',
      steps: [
        {
          num: 1,
          title: 'Flame Sterilizing Inoculating Loop',
          desc: 'Nichrome wire loop is flamed in the blue cone of a Bunsen burner until incandescent red (1,000C), killing all residual contaminants, then air-cooled for 15 seconds.',
          visual: 'Loop wire glowing bright orange/red in Bunsen burner flame',
          detail: 'Cooling prevents thermal killing of the bacterial inoculum upon initial touch.',
          warning: 'Never touch agar immediately with a red-hot loop; test-touch the sterile agar edge first.'
        },
        {
          num: 2,
          title: 'Primary Streak in Quadrant 1',
          desc: 'Loop is dipped into the bacterial broth and streaked densely back and forth across Quadrant 1, transferring millions of viable cells onto the nutrient agar surface.',
          visual: 'Dense zigzag streaks deposited across upper quadrant of agar plate',
          detail: 'Keeps the plate lid cracked at a 45-degree angle to prevent airborne spore contamination.',
          warning: 'Do not gouge or tear the agar gel surface with the loop tip.'
        },
        {
          num: 3,
          title: 'Reflaming & Dilution Streaking Q2 & Q3',
          desc: 'Loop is reflamed to incinerate residual bacteria. After cooling, the plate is rotated 90, and 34 parallel lines are drawn from Q1 into Q2, then repeated into Q3.',
          visual: 'Plate rotated 90; loop dragging diluted bacteria from Q1 into Q2',
          detail: 'Mechanically dilutes the bacterial cell density by a factor of 100 with each successive quadrant.',
          warning: 'Always reflame between every quadrant to ensure true serial mechanical dilution.'
        },
        {
          num: 4,
          title: 'Isolated Discrete Colonies in Q4',
          desc: 'Final loose streaking into Quadrant 4 without entering Q1. Inverted incubation at 37C for 24 hours yields discrete, clonal single colonies.',
          visual: 'Continuous lawn in Q1 fading into well-separated single colonies in Q4',
          detail: 'Each discrete colony in Q4 represents a pure clonal population arising from a single CFU.',
          warning: 'Invert petri dishes during incubation to prevent condensation droplets from raining onto colonies.'
        }
      ],
      viva_q: "Why are petri dishes incubated upside-down (inverted)?",
      viva_a: "Inversion prevents condensation formed on the dish lid from dripping onto the agar surface, which would smear colonies into a confluent lawn."
    },
    {
      key: 'serial_dilution',
      title: 'Serial Dilution Cascade & CFU Enumeration',
      category: 'Microbiology',
      icon: Droplets,
      accent: 'teal',
      summary: '10-fold serial dilutions of microbial broth to achieve statistically countable colony range (30300 CFU).',
      steps: [
        {
          num: 1,
          title: 'Primary 1:10 Dilution in Sterile Saline',
          desc: '1.0 mL of undiluted bacterial stock culture is aseptically transferred into Tube 1 containing 9.0 mL sterile 0.9% NaCl saline (10? dilution).',
          visual: '1.0 mL culture pipetted into 9.0 mL sterile diluent tube',
          detail: 'Isotonic 0.9% saline maintains microbial cell osmotic equilibrium without allowing cellular division.',
          warning: 'Use fresh sterile pipette tips for every single transfer to prevent carryover dilution error.'
        },
        {
          num: 2,
          title: 'Vortex Mixing & Cascading 1 mL Transfers',
          desc: 'Tube 1 is vortexed thoroughly. 1.0 mL is transferred to Tube 2 (10?), repeating serially across 6 test tubes down to 10?6.',
          visual: 'Sequential 1.0 mL transfers across 6 test tubes with diminishing turbidity',
          detail: 'Vortexing ensures uniform cellular resuspension before the next aliquot is drawn.',
          warning: 'Failure to vortex creates non-homogeneous sampling and severe enumeration underestimation.'
        },
        {
          num: 3,
          title: 'Spread Plating 100 L on Solid Agar',
          desc: '100 L (0.1 mL) from dilutions 10?4, 10?5, and 10?6 is pipetted onto agar plates and spread evenly with an alcohol-flamed glass L-rod spreader.',
          visual: 'Sterile glass hockey stick L-spreader rotating smoothly across agar surface',
          detail: 'Plating in triplicate minimizes experimental pipetting error.',
          warning: 'Allow the glass spreader to cool after alcohol flaming to avoid heat-killing plated microbes.'
        },
        {
          num: 4,
          title: 'Countable Range Colony Enumeration',
          desc: 'Following 24h incubation, plates are inspected. Plates containing between 30 and 300 colonies are counted to calculate viable density in CFU/mL.',
          visual: 'Plate containing 164 discrete colonies selected for CFU/mL formula calculation',
          detail: 'CFU/mL = (Counted Colonies  Dilution Factor) / Plated Volume (mL).',
          warning: 'Plates with >300 colonies are Too Numerous To Count (TNTC); plates with <30 are statistically unreliable.'
        }
      ],
      viva_q: "What is the standard countable range for bacterial colony counting on a petri plate?",
      viva_a: "30 to 300 colonies per plate (according to Standard Methods for the Examination of Dairy and Water Products)."
    },
    {
      key: 'spectrophotometry',
      title: 'UV-Vis Spectrophotometric Absorbance',
      category: 'Biochemistry',
      icon: Sun,
      accent: 'amber',
      summary: 'Electromagnetic absorbance quantitation of biomolecules following Beer-Lambert law kinetics.',
      steps: [
        {
          num: 1,
          title: 'Optical Blanking & Auto-Zero Calibration',
          desc: 'A quartz cuvette containing pure solvent buffer is inserted into the sample compartment. The instrument is auto-zeroed at 260 nm (A = 0.000, 100% Transmittance).',
          visual: 'Quartz cuvette loaded; digital display auto-zeroes to A = 0.000',
          detail: 'Blanking accounts for solvent absorption, reflection losses, and cuvette wall refractive index.',
          warning: 'Always hold cuvettes by their frosted sides; fingerprints on optical windows cause false high absorbance.'
        },
        {
          num: 2,
          title: 'Sample Loading (1.0 cm Quartz Cuvette)',
          desc: 'The unknown nucleic acid or protein solution is loaded into a matched 1.0 cm pathlength quartz cuvette and placed in the beam path.',
          visual: 'Sample cuvette inserted with optical face perpendicular to light beam',
          detail: 'Quartz cuvettes are transparent down to 190 nm, whereas standard glass/plastic blocks UV below 340 nm.',
          warning: 'Ensure no air bubbles cling to internal cuvette walls; bubbles scatter the light beam severely.'
        },
        {
          num: 3,
          title: 'Monochromator 260 nm Wavelength Isolation',
          desc: 'Deuterium lamp light is dispersed by a diffraction grating. A narrow slit isolates monochromatic 260 nm UV light passing through the sample.',
          visual: 'Monochromatic beam traversing cuvette; chromophore molecules absorb photons',
          detail: 'Aromatic purine and pyrimidine rings have maximum conjugated resonance absorbance at 260 nm.',
          warning: 'Verify lamp warm-up time (1520 minutes) for baseline optical stability.'
        },
        {
          num: 4,
          title: 'Detector Readout & Concentration Calculation',
          desc: 'Silicon photodiode measures transmitted beam intensity. Digital processor calculates A = e  c  l, displaying absorbance and concentration.',
          visual: 'Digital HUD displays A260 = 0.624 and DNA concentration = 31.2 g/mL',
          detail: 'For pure dsDNA: 1.0 A260 unit corresponds to 50 g/mL. Concentration = A260  50 g/mL  Dilution Factor.',
          warning: 'Readings above A = 1.5 deviate from Beer-Lambert linearity; dilute the sample to stay within 0.11.0.'
        }
      ],
      viva_q: "What does an A260/A280 ratio of 1.8 indicate in spectrophotometry?",
      viva_a: "An A260/A280 ratio of ~1.8 indicates pure, high-quality double-stranded DNA free from protein contamination."
    },
    {
      key: 'micropipetting',
      title: 'Precision Micropipetting Technique',
      category: 'Laboratory Equipment',
      icon: FlaskConical,
      accent: 'emerald',
      summary: 'Forward and reverse air-displacement pipetting protocols adhering to ISO 8655 volumetric standards.',
      steps: [
        {
          num: 1,
          title: 'Micrometer Volume Dial Adjustment',
          desc: 'The volume dial is rotated slightly past the target setting, then dialed clockwise down to the exact mark (e.g. 200 L) to eliminate mechanical backlash.',
          visual: 'Volume indicator digits locking into 200 L; sterile tip mounted with airtight seal',
          detail: 'Mounting tip requires a gentle push and slight twist; never hammer the pipette into tip racks.',
          warning: 'Never rotate the micrometer beyond the pipette\'s designated upper or lower volume limit.'
        },
        {
          num: 2,
          title: 'Depressing Plunger to First Stop',
          desc: 'The operating plunger is pushed down smoothly to the FIRST STOP before immersing the tip 23 mm beneath the liquid surface.',
          visual: 'Plunger held firmly at First Stop before liquid immersion',
          detail: 'Pre-wetting the tip 23 times with the sample fluid creates vapor equilibrium inside the air column.',
          warning: 'Do not depress to the second stop before aspiration; second stop aspiration draws excessive volume.'
        },
        {
          num: 3,
          title: 'Smooth Fluid Aspiration',
          desc: 'The plunger is released smoothly and consistently over 12 seconds, allowing capillary liquid to rise into the tip without air bubble cavitation.',
          visual: 'Fluid column drawing into tip with zero meniscus air bubbles',
          detail: 'Keep the pipette held strictly vertical (90 degrees) during aspiration to ensure hydrostatic accuracy.',
          warning: 'Never snap the plunger release; rapid snapping shoots fluid into the internal piston chamber.'
        },
        {
          num: 4,
          title: 'Dispensing & Second Stop Blow-Out',
          desc: 'Tip is placed against the receiving vessel wall at a 45-degree angle. Plunger is depressed to FIRST STOP, then SECOND STOP (blow-out) to expel final droplet.',
          visual: 'Tip held at 45 angle; final droplet expelled via second stop blow-out',
          detail: 'Withdraw the tip along the vessel wall before releasing the plunger to prevent sample re-aspiration.',
          warning: 'Eject used tips into designated biohazardous sharp bins immediately after dispensing.'
        }
      ],
      viva_q: "When is reverse pipetting preferred over forward pipetting?",
      viva_a: "Reverse pipetting is used for viscous, foaming, or volatile liquids (e.g., glycerol, blood, Triton X-100) to ensure accurate delivery."
    }
  ];

  const [selectedTech, setSelectedTech] = useState(techniques[0]);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1); // 0.5x, 1x, 2x
  const [audioEnabled, setAudioEnabled] = useState(true);

  // Auto-play timer
  useEffect(() => {
    let timer;
    if (isPlaying) {
      const stepDuration = 3800 / playbackSpeed;
      timer = setInterval(() => {
        setCurrentStepIdx(prev => {
          if (prev < selectedTech.steps.length - 1) return prev + 1;
          setIsPlaying(false);
          return prev;
        });
      }, stepDuration);
    }
    return () => clearInterval(timer);
  }, [isPlaying, selectedTech, playbackSpeed]);

  const currentStep = selectedTech.steps[currentStepIdx];

  const handleSelectTech = (t) => {
    setSelectedTech(t);
    setCurrentStepIdx(0);
    setIsPlaying(false);
    labAudio.playSound('beep');
  };

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
    labAudio.playSound(isPlaying ? 'pipette' : 'beep');
  };

  const handleVoiceNarration = () => {
    labAudio.speak(`${currentStep.title}. ${currentStep.desc}`, 'en-US');
  };

  return (
    <div className="min-h-screen bg-[#EAF8F0] dark:bg-[#EAF8F0] py-8 px-4 sm:px-6 lg:px-8 transition-colors relative">
      <VirtualLabEnvironmentBackground />
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Dynamic Biotech Hero Header */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0B8F68] via-[#10B981] to-[#0B8F68] p-8 text-white shadow-xl shadow-[#0B8F68]/20 relative overflow-hidden border border-[#E5E7EB]">
          <div className="absolute right-0 top-0 bottom-0 w-96 opacity-10 pointer-events-none flex items-center justify-center">
            <Activity className="w-80 h-80 text-emerald-400 animate-pulse" />
          </div>

          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold backdrop-blur-md border border-emerald-400/30">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Interactive Step-by-Step Laboratory Kinetic Simulators</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              Biotechnology Technique Animations
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed max-w-2xl">
              High-fidelity interactive visual animations demonstrating essential biotechnology laboratory procedures  from cell lysis and PCR cycling to agarose gel sieving, differential Gram staining, streak plating, and spectrophotometry.
            </p>
          </div>
        </div>

        {/* 8 Technique Cards Selector Carousel/Grid */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[#6B7280] uppercase tracking-wider px-1">
            <span>Select Laboratory Procedure to Simulate (8 Techniques):</span>
            <span className="text-[#111827] font-extrabold">
              Active: {selectedTech.title}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {techniques.map((tech) => {
              const isSelected = selectedTech.key === tech.key;
              const IconComp = tech.icon || Activity;
              return (
                <button
                  key={tech.key}
                  onClick={() => handleSelectTech(tech)}
                  className={`p-4 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between group ${
                    isSelected
                      ? 'bg-[#111827] text-white border-[#0B8F68] shadow-lg scale-[1.02]'
                      : 'bg-[#FFFFFF] text-[#111827] border-[#E5E7EB] hover:border-[#0B8F68] hover:shadow-md'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-extrabold uppercase tracking-wider ${
                        isSelected ? 'text-[#E5E7EB]' : 'text-[#6B7280]'
                      }`}>
                        {tech.category}
                      </span>
                      <IconComp className={`w-4 h-4 ${isSelected ? 'text-[#E5E7EB]' : 'text-[#0B8F68]'}`} />
                    </div>
                    <h4 className={`text-xs font-bold leading-snug transition-colors ${isSelected ? 'text-white' : 'text-[#111827] group-hover:text-[#0B8F68]'}`}>
                      {tech.title}
                    </h4>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] font-semibold">
                    <span className={isSelected ? 'text-[#E5E7EB]' : 'text-[#0B8F68]'}>
                      4 Animated Steps ?
                    </span>
                    {isSelected && <span className="w-2 h-2 rounded-full bg-[#E5E7EB] animate-ping" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Technique Simulation Theater */}
        <div className="rounded-3xl bg-[#FFFFFF] border border-[#E5E7EB] p-6 sm:p-8 shadow-sm space-y-6">
          
          {/* Header & Controls Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]/60">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0B8F68]">
                  Step 0{currentStep.num} of 0{selectedTech.steps.length}
                </span>
                <span className="text-[#E5E7EB] text-xs"></span>
                <span className="text-xs font-mono text-[#6B7280]">
                  {selectedTech.category}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#111827] mt-0.5">
                {currentStep.title}
              </h2>
            </div>

            {/* Stepper & Playback Controls Deck */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Audio Sound Effects Toggle */}
              <button
                onClick={() => {
                  setAudioEnabled(!audioEnabled);
                  labAudio.toggleSound(!audioEnabled);
                }}
                className={`p-2 rounded-xl border text-xs flex items-center gap-1 font-semibold transition-all ${
                  audioEnabled
                    ? 'border-[#0B8F68] text-[#111827] bg-[#E5E7EB]/30'
                    : 'border-[#E5E7EB] text-[#6B7280]'
                }`}
                title={audioEnabled ? 'Sound Effects Active' : 'Sound Effects Muted'}
              >
                {audioEnabled ? <Volume2 className="w-4 h-4 text-[#111827]" /> : <VolumeX className="w-4 h-4 text-[#6B7280]" />}
                <span className="text-[10px]">SFX</span>
              </button>

              {/* Speech Voice Narration */}
              <button
                onClick={handleVoiceNarration}
                className="p-2 rounded-xl border border-[#E5E7EB] hover:bg-[#E5E7EB]/30 text-[#111827] font-semibold text-xs flex items-center gap-1"
                title="Read Step Instructions Aloud"
              >
                <Volume2 className="w-4 h-4 text-[#0B8F68]" />
                <span className="text-[10px]">Read Step</span>
              </button>

              {/* Speed Button (0.5x, 1x, 2x) */}
              <button
                onClick={() => setPlaybackSpeed(s => (s === 1 ? 2 : s === 2 ? 0.5 : 1))}
                className="px-2.5 py-1.5 rounded-xl border border-[#E5E7EB] text-xs font-mono font-bold text-[#111827] hover:bg-[#E5E7EB]/30"
                title="Adjust Simulation Playback Speed"
              >
                {playbackSpeed}x
              </button>

              {/* Previous Step */}
              <button
                onClick={() => setCurrentStepIdx(p => Math.max(0, p - 1))}
                disabled={currentStepIdx === 0}
                className="p-2 rounded-xl border border-[#E5E7EB] hover:bg-[#E5E7EB]/30 disabled:opacity-30 text-[#111827] transition-all"
                title="Previous Procedure Step"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Auto Play / Pause Toggle */}
              <button
                onClick={handleTogglePlay}
                className={`px-4 py-2 rounded-xl text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-all ${
                  isPlaying ? 'bg-amber-600 hover:bg-amber-500' : 'bg-[#111827] hover:bg-[#0B8F68]'
                }`}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlaying ? 'Pause' : 'Auto Play'}</span>
              </button>

              {/* Next Step */}
              <button
                onClick={() => setCurrentStepIdx(p => Math.min(selectedTech.steps.length - 1, p + 1))}
                disabled={currentStepIdx === selectedTech.steps.length - 1}
                className="p-2 rounded-xl border border-[#E5E7EB] hover:bg-[#E5E7EB]/30 disabled:opacity-30 text-[#111827] transition-all"
                title="Next Procedure Step"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Restart */}
              <button
                onClick={() => {
                  setCurrentStepIdx(0);
                  setIsPlaying(false);
                  labAudio.playSound('beep');
                }}
                className="p-2 rounded-xl border border-[#E5E7EB] hover:bg-[#E5E7EB]/30 text-[#6B7280] transition-all"
                title="Restart Procedure"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* DYNAMIC LABORATORY ANIMATION SIMULATOR STAGE */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-[#6B7280]">
              <span className="flex items-center gap-1.5 text-[#111827] font-bold">
                <Activity className="w-4 h-4 text-[#0B8F68] animate-spin" />
                SIMULATION RIG: {selectedTech.title.toUpperCase()}
              </span>
              <span>STAGE {currentStep.num} / {selectedTech.steps.length}</span>
            </div>

            {/* Render the Specialized Procedure Simulator Component */}
            <TechniqueSimulatorDispatcher
              techKey={selectedTech.key}
              step={currentStep.num}
              isPlaying={isPlaying}
              audioEnabled={audioEnabled}
            />
          </div>

          {/* Step Narrative & Scientific Explanations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Step Procedure Description */}
            <div className="p-5 rounded-2xl bg-[#EAF8F0] border border-[#E5E7EB] space-y-2">
              <span className="text-xs font-bold text-[#111827] uppercase tracking-wider block">
                Standard Operating Procedure (SOP):
              </span>
              <p className="text-xs sm:text-sm text-[#374151] leading-relaxed font-medium">
                {currentStep.desc}
              </p>
              {currentStep.warning && (
                <div className="pt-2 border-t border-[#E5E7EB]/60 text-xs text-rose-700 flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                  <span><strong>Student Pitfall:</strong> {currentStep.warning}</span>
                </div>
              )}
            </div>

            {/* Biophysical & Chemical Mechanism */}
            <div className="p-5 rounded-2xl bg-[#EAF8F0] border border-[#E5E7EB] space-y-2">
              <span className="text-xs font-bold text-[#111827] uppercase tracking-wider block">
                Biophysical & Chemical Principle:
              </span>
              <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
                {currentStep.detail}
              </p>
              {selectedTech.viva_q && (
                <div className="pt-2 border-t border-[#E5E7EB]/60 text-xs text-[#111827] flex items-start gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-[#0B8F68]" />
                  <div>
                    <strong>Viva Voce:</strong> "{selectedTech.viva_q}"
                    <div className="text-[#6B7280] mt-0.5">
                      <strong>Answer:</strong> {selectedTech.viva_a}
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Stepper Navigation Pills with Progress Indicator */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
            {selectedTech.steps.map((st, i) => (
              <button
                key={i}
                onClick={() => {
                  setCurrentStepIdx(i);
                  setIsPlaying(false);
                  labAudio.playSound('pipette');
                }}
                className={`p-3 rounded-2xl text-left border text-xs transition-all ${
                  currentStepIdx === i
                    ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-200 font-bold shadow-sm ring-2 ring-emerald-500/20'
                    : 'border-slate-200 dark:border-[#E2E8F0] bg-slate-50/50 dark:bg-[#E6F4FA] text-slate-600 dark:text-[#64748B] hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-slate-400 font-mono">Step 0{st.num}</span>
                  {currentStepIdx === i && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
                <span className="truncate block font-semibold">{st.title}</span>
              </button>
            ))}
          </div>

        </div>

      </div>
    </div>
  );
}
