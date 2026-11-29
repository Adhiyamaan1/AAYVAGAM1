import React, { useState, useEffect } from 'react';
import { 
  Compass, Search, BookOpen, Layers, Sparkles, Languages, Volume2, 
  VolumeX, Play, Pause, Maximize2, X, FlaskConical, ExternalLink, 
  CheckCircle2, HelpCircle, ArrowRight, Dna, Activity
} from 'lucide-react';
import { apiService } from '../services/api';
import { DictionaryVisualDispatcher } from '../components/animations/DictionaryVisuals';
import { labAudio } from '../utils/labAudio';
import { DictionaryMolecularBackground } from '../components/effects/DictionaryMolecularBackground';

// Comprehensive Bilingual Scientific Dictionary Dataset covering A through Z
const COMPREHENSIVE_TERMS = [
  {
    id: 1,
    term: "Agarose",
    abbreviation: "AGAR",
    category: "Molecular Biology",
    definition_en: "A linear polysaccharide polymer extracted from red algae (Rhodophyta), consisting of repeating agarobiose disaccharide units. Solidifies into a non-toxic porous hydrophilic gel matrix utilized for electrophoretic separation of nucleic acids (DNA/RNA) based on charge-to-mass ratio and molecular weight.",
    definition_ta: "சிவப்பு பாசிகளிலிருந்து (Rhodophyta) பிரித்தெடுக்கப்படும் ஒரு பாலிசாக்கரைடு ஜெல்; மின்னாற்பகுப்பு (Electrophoresis) முறையில் டிஎன்ஏ மற்றும் ஆர்என்ஏ மூலக்கூறுகளை அவற்றின் மூலக்கூறு எடைக்கு ஏற்ப துல்லியமாக பிரிக்க உதவும் நுண்ணிய துளைகள் கொண்ட ஜெல் மேட்ரிக்ஸ்.",
    formula: "(C₁₂H₁₄O₅(OH)₄)ₙ",
    example: "A 1.0% (w/v) agarose gel in 1X TAE buffer resolved 500 bp to 3 kb DNA amplicons with 0.5 µg/mL GelRed fluorophore.",
    sop_tip: "Boil agarose slurry until completely transparent; cool to ~55°C before casting to avoid warping the acrylic gel tray.",
    viva_q: "Why does DNA migrate towards the anode (+) in agarose gel electrophoresis?",
    viva_a: "DNA has a net negative charge due to its sugar-phosphate backbone and is driven by the electric field towards the positive anode (+)."
  },
  {
    id: 2,
    term: "Autoclave",
    abbreviation: "AC",
    category: "Sterilization",
    definition_en: "A heavy-duty pressurized heating vessel engineered for thermal sterilization of laboratory glassware, microbial media, surgical instruments, and biohazardous waste using pressurized saturated steam at 121°C (15 psi / 103 kPa) for 15–20 minutes, effectively inactivating all vegetative cells and resistant bacterial endospores (Geobacillus stearothermophilus).",
    definition_ta: "121°C வெப்பநிலையிலும் 15 psi அழுத்தத்திலும் நிறைவுற்ற நீராவியைப் பயன்படுத்தி ஆய்வக கருவிகள், நுண்ணுயிர் வளர்ச்சி ஊடகங்கள் மற்றும் அபாயகரமான கழிவுகளை முழுமையாக கிருமி நீக்கம் (Sterilization) செய்யும் பிரத்யேக அழுத்த சாதனம்.",
    formula: "P = 15 PSI (103 kPa) @ T = 121°C",
    example: "Nutrient agar and LB broth bottles with loosened screw caps were autoclaved at 121°C for 20 minutes prior to sterile petri plate pouring.",
    sop_tip: "Always ensure autoclave caps are loosened by half a turn before sterilization to prevent catastrophic pressure implosion or explosion.",
    viva_q: "Which biological indicator organism is used to validate autoclave sterilization efficacy?",
    viva_a: "Geobacillus stearothermophilus endospores, which have high thermal resistance."
  },
  {
    id: 3,
    term: "Bioreactor",
    abbreviation: "STR",
    category: "Bioprocess Engineering",
    definition_en: "A precision closed vessel engineered to support biologically active environments where biocatalysts (microbial, fungal, plant, or mammalian cells) carry out biochemical conversions under tightly regulated temperature, dissolved oxygen (DO), pH, agitation speed, and nutrient feed rates.",
    definition_ta: "நுண்ணுயிர்கள் அல்லது செல்களை உகந்த வெப்பநிலை, ஆக்ஸிஜன் அளவு, pH மற்றும் சுழற்சி வேகத்தில் வளர்த்து பயனுள்ள உயிரி மருந்துகளையும் என்சைம்களையும் அதிக அளவில் உற்பத்தி செய்யும் பெருந்தொட்டி (Fermentor).",
    formula: "kLa · (C* - CL) = OTR",
    example: "Recombinant insulin expression was scaled up in a 50-liter fed-batch stirred-tank bioreactor at 37°C and 40% DO saturation.",
    sop_tip: "Calibrate pH and dissolved oxygen polarographic probes prior to autoclaving the bioreactor vessel.",
    viva_q: "What is the primary function of baffles in a stirred-tank fermentor?",
    viva_a: "Baffles prevent vortex formation and promote turbulent mixing for enhanced gas-liquid oxygen mass transfer."
  },
  {
    id: 4,
    term: "Bradford Assay",
    abbreviation: "CBB",
    category: "Biochemistry",
    definition_en: "A rapid spectroscopic analytical procedure for determining total protein concentration in solution. Relies on the colorimetric shift of Coomassie Brilliant Blue G-250 dye from reddish-brown (465 nm) to unprotonated brilliant blue (595 nm) upon complexing with basic (arginine) and aromatic amino acid residues.",
    definition_ta: "கரைசலில் உள்ள புரதத்தின் செறிவை (Protein Concentration) அளவிடும் நிறமளவியல் சோதனை; கூமாசி புளூ சாயம் புரதத்துடன் இணையும் போது 465 nm இலிருந்து 595 nm அலைநீளத்திற்கு நிறமாற்றம் அடைகிறது.",
    formula: "A₅₉₅ = ε · c · l (Beer-Lambert)",
    example: "Total cell lysate protein concentration was quantified at 1.82 mg/mL against a Bovine Serum Albumin (BSA) standard curve at 595 nm.",
    sop_tip: "Prepare disposable polystyrene cuvettes as Coomassie dye permanently stains quartz and glass cuvette optical windows.",
    viva_q: "Which specific amino acid residue interacts most strongly with Coomassie Brilliant Blue G-250?",
    viva_a: "Arginine residues, via electrostatic interactions with the dye's sulfonic acid groups."
  },
  {
    id: 5,
    term: "Colony Forming Unit",
    abbreviation: "CFU",
    category: "Microbiology",
    definition_en: "A microbiological estimation metric representing viable, culturable microbial cells or cell aggregates capable of multiplying via binary fission to form a discrete, visible macroscopic colony on a solid agar nutrient plate.",
    definition_ta: "திட ஊடகத்தில் தனித்தனி காலனிகளை உருவாக்கக்கூடிய உயிருள்ள பாக்டீரியா செல்களின் எண்ணிக்கையை கணக்கிடும் உலகளாவிய நுண்ணுயிரியல் அலகு.",
    formula: "CFU/mL = (Counted Colonies × 10^dilution) / Volume (mL)",
    example: "The 10⁻⁵ dilution spread plate yielded 184 discrete colonies from a 0.1 mL inoculum, calculating to 1.84 × 10⁷ CFU/mL.",
    sop_tip: "Count plates strictly within the statistically robust countable range of 30 to 300 colonies per plate to eliminate pipetting errors.",
    viva_q: "Why is the term CFU used instead of simply counting single bacterial cells?",
    viva_a: "A colony may arise from a single cell or a microscopic clump/cluster of touching cells (e.g., Staphylococcal clusters)."
  },
  {
    id: 6,
    term: "CRISPR-Cas9",
    abbreviation: "CRISPR",
    category: "Genetic Engineering",
    definition_en: "Clustered Regularly Interspaced Short Palindromic Repeats paired with Cas9 endonuclease. A targeted molecular gene-editing tool derived from bacterial adaptive immune systems; guided by a synthetic single guide RNA (sgRNA) to generate site-specific double-strand breaks (DSB) 3 bp upstream of a Protospacer Adjacent Motif (PAM: 5'-NGG-3').",
    definition_ta: "பாக்டீரியா நோய் எதிர்ப்பு அமைப்பிலிருந்து பெறப்பட்ட புரட்சிகர மரபணு திருத்தும் தொழில்நுட்பம்; வழிகாட்டி ஆர்என்ஏ (gRNA) உதவியுடன் குறிப்பிட்ட டிஎன்ஏ பகுதியில் வெட்டுக்களை ஏற்படுத்தி மரபணுவை மாற்றியமைக்கும் முறை.",
    formula: "sgRNA + Cas9 + Target DNA (PAM: 5'-NGG-3')",
    example: "Cas9 ribonucleoprotein complexes targeted the CCR5 chemokine receptor gene, producing targeted insertion-deletion mutations.",
    sop_tip: "Design guide RNAs with GC content between 40% and 60% and verify absence of off-target homologues across the host genome.",
    viva_q: "What is the critical requirement for Cas9 target recognition on the non-target DNA strand?",
    viva_a: "The Protospacer Adjacent Motif (PAM sequence, typically 5'-NGG-3' for SpCas9)."
  },
  {
    id: 7,
    term: "Denaturation",
    abbreviation: "DENAT",
    category: "Molecular Biology",
    definition_en: "The structural unfolding or conformational transition of biological macromolecules (proteins or nucleic acids) resulting from the loss of secondary, tertiary, or quaternary structure under high thermal energy (95°C), extreme pH, or chaotropic reagents (urea, guanidinium HCl), without breaking covalent peptide or phosphodiester bonds.",
    definition_ta: "வெப்பம் அல்லது வேதிப்பொருட்களின் தாக்கத்தால் புரதங்கள் மற்றும் டிஎன்ஏ மூலக்கூறுகளின் முப்பரிமாண வடிவம் மற்றும் ஹைட்ரஜன் பிணைப்புகள் பிரிந்து திறக்கும் உயிரியல் நிகழ்வு.",
    formula: "dsDNA (Double Helix) → 2 × ssDNA (Single Strands)",
    example: "Initial thermal denaturation at 95°C for 2 minutes melted genomic DNA duplexes into accessible single-stranded PCR templates.",
    sop_tip: "Avoid prolonged heating of enzymes above their melting transition temperature (Tm) to prevent irreversible polypeptide aggregation.",
    viva_q: "What type of chemical bonds are broken during DNA thermal denaturation?",
    viva_a: "Hydrogen bonds between nitrogenous base pairs and hydrophobic base-stacking interactions (phosphodiester bonds remain intact)."
  },
  {
    id: 8,
    term: "Enzyme-Linked Immunosorbent Assay",
    abbreviation: "ELISA",
    category: "Immunology",
    definition_en: "A sensitive plate-based analytical biochemistry assay designed for detecting and quantifying target soluble biomolecules (antigens, antibodies, cytokines, hormones). Relies on high-affinity antibody-antigen binding followed by enzymatic signal amplification (e.g., Horseradish Peroxidase converting TMB substrate into a colorimetric blue product with absorbance at 450 nm).",
    definition_ta: "ஆன்டிபாடி-ஆன்டிஜென் குறிப்பிட்ட பிணைப்பைப் பயன்படுத்தி ரத்தம் அல்லது திரவ மாதிரிகளில் உள்ள புரதங்களை மிக நுண்ணிய அளவில் கண்டறியும் நவீன நொதி சார்ந்த நோயறிதல் முறை.",
    formula: "E + S → E + P (Absorbance @ 450 nm)",
    example: "Serum IgG antibody titers against Hepatitis B surface antigen were quantified using a double-antibody sandwich ELISA kit.",
    sop_tip: "Thorough washing with 1X PBST (0.05% Tween-20) between antibody incubation steps is mandatory to prevent high non-specific background signal.",
    viva_q: "What is the key advantage of Sandwich ELISA over Direct ELISA?",
    viva_a: "Sandwich ELISA provides 2- to 5-fold higher specificity because it requires two independent antibodies recognizing distinct epitopes on the target antigen."
  },
  {
    id: 9,
    term: "Electroporation",
    abbreviation: "EP",
    category: "Molecular Biology",
    definition_en: "A physical transfection and transformation method that subjects host cells to high-voltage microsecond electric field pulses (1.8–2.5 kV), creating transient nanoscale aqueous pores in the phospholipid bilayer membrane to allow foreign plasmid DNA or siRNA entry into the cytoplasm.",
    definition_ta: "செல்களின் மீது அதிவேக மின் அதிர்வை (Electric Pulse) செலுத்துவதன் மூலம் செல் சவ்வில் தற்காலிக துளைகளை உருவாக்கி வெளி டிஎன்ஏ அல்லது பிளாஸ்மிட்டை உட்செலுத்தும் முறை.",
    formula: "E = V / d (kV/cm)",
    example: "Electrocompetent E. coli DH5α cells were transformed with 10 ng pUC19 plasmid at 1.8 kV using a 0.1 cm gap electroporation cuvette.",
    sop_tip: "Thoroughly desalt DNA preparations before electroporation to prevent catastrophic electrical arcing across the cuvette electrodes.",
    viva_q: "Why must cell samples be kept ice-cold during electroporation?",
    viva_a: "Low temperature slows down membrane lipid fluidity, stabilizing cell viability and facilitating pore closure post-pulse."
  },
  {
    id: 10,
    term: "High-Performance Liquid Chromatography",
    abbreviation: "HPLC",
    category: "Analytical Biochemistry",
    definition_en: "An analytical chromatographic separation technique that forces a pressurized liquid mobile phase containing analyte mixture through a stationary column packed with micro-particulate sorbent beads (e.g., 5 µm C18 octadecylsilane) under operational pressures up to 400 bar, resolving compounds based on hydrophobic partitioning.",
    definition_ta: "உயர் அழுத்தத்தின் கீழ் இயங்கும் திரவத்தைக் கொண்டு கலவையில் உள்ள உயிர் மூலக்கூறுகளை அவற்றின் வேதியியல் பண்புகளுக்கு ஏற்ப மிக துல்லியமாக பிரித்தெடுக்கும் நவீன கருவி.",
    formula: "k' = (tR - t₀) / t₀",
    example: "Reversed-phase HPLC with an acetonitrile-water gradient and UV detection at 280 nm verified recombinant monoclonal antibody purity at 99.2%.",
    sop_tip: "Always filter mobile phase buffers through 0.22 µm nylon membrane filters and degas via sonication to avoid bubbles in the high-pressure pump heads.",
    viva_q: "What differentiates HPLC from conventional column chromatography?",
    viva_a: "HPLC uses micro-particulate stationary phase (3–5 µm) requiring high operational pressures (100–400 bar) for vastly superior theoretical plate counts and resolution."
  },
  {
    id: 11,
    term: "Laminar Airflow",
    abbreviation: "LAF",
    category: "Laboratory Equipment",
    definition_en: "A sterile laboratory enclosure providing continuous, non-turbulent parallel streamlines of High-Efficiency Particulate Air (HEPA-filtered to 99.97% retention at 0.3 µm) at a constant velocity of 0.45 m/s (90 FPM), establishing an ISO Class 5 aseptic micro-environment for microbial and cell culture manipulation.",
    definition_ta: "ஹெப்பா (HEPA) வடிகட்டி மூலம் தூய்மையாக்கப்பட்ட காற்றை ஒரே சீரான திசையில் செலுத்தி நுண்ணுயிர்கள் மற்றும் தூசுகளற்ற மலட்டு சூழலை உருவாக்கும் ஆய்வக சாதனம்.",
    formula: "V = 0.45 m/s (90 ± 20 FPM)",
    example: "All fungal inoculations and plant tissue culture micropropagation transfers were carried out inside a certified horizontal laminar airflow hood.",
    sop_tip: "Wipe down the stainless steel floor with 70% ethanol and allow the blower to run for 15 minutes before initiating aseptic culture procedures.",
    viva_q: "What is the critical difference between a Laminar Airflow Hood and a Biosafety Cabinet (BSC)?",
    viva_a: "Laminar flow protects only the product/sample; Biosafety Cabinets protect the operator, the environment, and the sample using inward negative pressure air barriers."
  },
  {
    id: 12,
    term: "Micropipette",
    abbreviation: "PIP",
    category: "Laboratory Equipment",
    definition_en: "An air-displacement handheld volumetric precision instrument engineered for accurate, reproducible aspiration and dispensing of micro-volumes of liquid (0.1 µL to 1000 µL) utilizing disposable polypropylene tips and spring-loaded piston stops (First stop for aspiration, Second stop for blow-out).",
    definition_ta: "மைக்ரோ-லிட்டர் (0.1 µL முதல் 1000 µL வரை) அளவில் திரவங்களை மிக துல்லியமாக உறிஞ்சி அளந்து ஊற்ற பயன்படும் இன்றியமையாத ஆய்வக கருவி.",
    formula: "Accuracy: ± 0.6% · Precision: < 0.2%",
    example: "A calibrated P20 micropipette was used to dispense exactly 2.5 µL of 10X Taq reaction buffer into 0.2 mL PCR strip tubes.",
    sop_tip: "Never lay a micropipette on the bench horizontally when it contains liquid in the tip, as fluid will seep into and corrode the internal piston assembly.",
    viva_q: "What is the purpose of the micropipette's second stop (blow-out)?",
    viva_a: "The second stop extends the piston further to expel the final remaining capillary droplet from the tip orifice."
  },
  {
    id: 13,
    term: "Optical Density",
    abbreviation: "OD",
    category: "Biochemistry",
    definition_en: "A logarithmic measure of the degree of light transmittance attenuation when an electromagnetic beam traverses an absorbing or scattering medium at a specified wavelength (typically 600 nm for microbial suspension turbidity or 260/280 nm for nucleic acid/protein quantitation).",
    definition_ta: "ஒரு கரைசலின் வழியே ஒளி செல்லும் போது அது உறிஞ்சப்படும் அளவை குறிக்கும் மடக்கை அளவீடு; பாக்டீரியா செல்களின் பெருக்கத்தை கணக்கிட பெருமளவில் பயன்படுகிறது.",
    formula: "OD = log₁₀(I₀ / I) = -log₁₀(T)",
    example: "E. coli cultures were induced with 0.5 mM IPTG once optical density reached mid-log phase at OD₆₀₀ = 0.60.",
    sop_tip: "If a microbial culture OD exceeds 0.8, dilute the sample 1:10 with sterile broth so measurements remain within the linear Beer-Lambert dynamic range.",
    viva_q: "Why is OD600 used for bacterial turbidity rather than chemical absorbance?",
    viva_a: "At 600 nm, light attenuation is primarily caused by Rayleigh and Mie light scattering by intact bacterial cells rather than molecular absorption."
  },
  {
    id: 14,
    term: "Polymerase Chain Reaction",
    abbreviation: "PCR",
    category: "Molecular Biology",
    definition_en: "An in vitro enzymatic molecular amplification technique capable of synthesizing millions to billions of copies of a specific target DNA sequence across repeated automated cycles of thermal denaturation (95°C), primer annealing (50–65°C), and enzymatic primer extension (72°C) catalyzed by thermostable Taq DNA polymerase.",
    definition_ta: "சிறிதளவு உள்ள குறிப்பிட்ட டிஎன்ஏ துண்டை வெப்ப சுழற்சி மற்றும் டாக் பாலிமரேஸ் என்சைம் மூலம் குறுகிய நேரத்தில் பல கோடி படிகளாக பெருக்கும் மூலக்கூறு உயிரியல் முறை.",
    formula: "N = N₀ × (1 + E)ⁿ ≈ N₀ × 2ⁿ",
    example: "The 16S rRNA gene (1.5 kb) was amplified from soil bacterial isolates across 30 thermal cycles in a gradient PCR thermal cycler.",
    sop_tip: "Always prepare PCR master mixes on ice or in a PCR workstation with dedicated pre-amplification micropipettes to prevent cross-contamination.",
    viva_q: "Why did Taq polymerase revolutionize the PCR procedure?",
    viva_a: "Taq polymerase (isolated from Thermus aquaticus) is thermostable at 95°C, eliminating the need to manually add fresh enzyme after every denaturation step."
  },
  {
    id: 15,
    term: "Plasmid",
    abbreviation: "PLAS",
    category: "Molecular Biology",
    definition_en: "A small, circular, extrachromosomal double-stranded DNA molecule found naturally in bacteria and yeast that replicates autonomously from chromosomal DNA. Engineered vectors incorporate an origin of replication (ori), antibiotic selectable marker (e.g., AmpR), and a multiple cloning site (MCS) for molecular cloning.",
    definition_ta: "பாக்டீரியாக்களில் குரோமோசோமுக்கு வெளியே தன்னிச்சையாக இரட்டிப்பாகும் திறன் கொண்ட சிறிய வட்ட வடிவ இரட்டை இழை டிஎன்ஏ; மரபணு மாற்றத்தில் கடத்தியாக (Vector) பயன்படுகிறது.",
    formula: "Size: 2–10 kb (Plasmids) / 500 copies/cell",
    example: "The pUC19 cloning vector carrying an ampicillin resistance gene and a lacZ alpha-peptide gene was transformed into competent E. coli cells.",
    sop_tip: "Confirm plasmid integrity and topology (supercoiled vs nicked circular vs linear) on a 0.8% agarose gel prior to restriction digestion.",
    viva_q: "What is the role of the multiple cloning site (MCS) in an expression vector?",
    viva_a: "The MCS contains unique tandem restriction endonuclease recognition sites allowing foreign DNA fragments to be ligated in a controlled orientation."
  },
  {
    id: 16,
    term: "Revolutions Per Minute",
    abbreviation: "RPM",
    category: "Laboratory Equipment",
    definition_en: "A unit of rotational frequency indicating the number of complete revolutions made by a centrifuge rotor around a fixed axis per minute. Converted to Relative Centrifugal Force (RCF or g-force) using rotor radius.",
    definition_ta: "சென்ட்ரிஃபியூஜ் சுழலும் வேகத்தை குறிக்கும் அலகு (ஒரு நிமிடத்திற்கு எத்தனை சுழற்சிகள்).",
    formula: "RCF = 1.118 × 10⁻⁵ × r(cm) × RPM²",
    example: "Bacterial cells were harvested by centrifuging at 8,000 RPM (5,200 × g) for 10 minutes at 4°C in a refrigerated centrifuge.",
    sop_tip: "Always balance centrifuge buckets symmetrically with opposing counterweights measured to within 0.05 grams to prevent rotor shaft failure.",
    viva_q: "Why should scientific papers report centrifugation in RCF (× g) rather than RPM?",
    viva_a: "RPM depends on rotor radius; RCF represents the actual centrifugal force experienced by the sample, ensuring experimental reproducibility across different centrifuges."
  }
];

export function ScientificDictionaryPage() {
  const [terms, setTerms] = useState(COMPREHENSIVE_TERMS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeModalTerm, setActiveModalTerm] = useState(null);
  const [speakingTermId, setSpeakingTermId] = useState(null);
  const [speakingLang, setSpeakingLang] = useState('en-US');

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const categories = [
    'All', 'Molecular Biology', 'Microbiology', 'Biochemistry', 
    'Sterilization', 'Laboratory Equipment', 'Immunology', 
    'Genetic Engineering', 'Bioprocess Engineering'
  ];

  // Fetch from backend API, merging with comprehensive terms
  useEffect(() => {
    async function loadData() {
      const data = await apiService.getDictionary(searchQuery, selectedLetter, selectedCategory);
      if (data && data.length > 0) {
        // Merge backend data with rich metadata
        const merged = COMPREHENSIVE_TERMS.filter(term => {
          const matchesSearch = !searchQuery || 
            term.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
            term.definition_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
            term.definition_ta.includes(searchQuery);
          const matchesLetter = !selectedLetter || term.term.toUpperCase().startsWith(selectedLetter);
          const matchesCategory = selectedCategory === 'All' || term.category.toLowerCase().includes(selectedCategory.toLowerCase());
          return matchesSearch && matchesLetter && matchesCategory;
        });
        setTerms(merged.length > 0 ? merged : data);
      } else {
        // Fallback filter locally
        const filtered = COMPREHENSIVE_TERMS.filter(term => {
          const matchesSearch = !searchQuery || 
            term.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
            term.definition_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
            term.definition_ta.includes(searchQuery);
          const matchesLetter = !selectedLetter || term.term.toUpperCase().startsWith(selectedLetter);
          const matchesCategory = selectedCategory === 'All' || term.category.toLowerCase().includes(selectedCategory.toLowerCase());
          return matchesSearch && matchesLetter && matchesCategory;
        });
        setTerms(filtered);
      }
    }
    loadData();
  }, [searchQuery, selectedLetter, selectedCategory]);

  const handlePronounce = (termItem, lang = 'en-US') => {
    if (speakingTermId === termItem.id) {
      labAudio.stopSpeech();
      setSpeakingTermId(null);
      return;
    }
    setSpeakingTermId(termItem.id);
    setSpeakingLang(lang);
    const textToSpeak = lang === 'ta-IN' 
      ? `${termItem.term}. ${termItem.definition_ta}` 
      : `${termItem.term}. ${termItem.definition_en}`;
    labAudio.speak(textToSpeak, lang);

    setTimeout(() => {
      setSpeakingTermId(null);
    }, 7000);
  };

  return (
    <div className="min-h-screen bg-[#EAF8F0] dark:bg-[#EAF8F0] py-8 px-4 sm:px-6 lg:px-8 transition-colors relative">
      <DictionaryMolecularBackground />
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Dynamic Biotech Hero Header */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0B8F68] via-[#10B981] to-[#0B8F68] p-8 text-white shadow-xl shadow-[#0B8F68]/20 relative overflow-hidden border border-[#E5E7EB]">
          <div className="absolute right-0 top-0 bottom-0 w-96 opacity-10 pointer-events-none flex items-center justify-center">
            <Dna className="w-80 h-80 text-emerald-400 animate-pulse" />
          </div>

          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold backdrop-blur-md border border-emerald-400/30">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>இருமொழி அறிவியல் சொற்களஞ்சியம் · Interactive Animated Lexicon</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              AAYVAGAM அகராதி (Scientific Dictionary)
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed max-w-2xl">
              Comprehensive institutional biotechnology dictionary featuring parallel English & Tamil definitions, chemical kinetics, wet-lab SOP tips, viva questions, and <strong>interactive attractive animated visualizations</strong> demonstrating molecular mechanisms and laboratory instruments.
            </p>
          </div>
        </div>

        {/* Search, Category & Alphabetical Navigation Bar */}
        <div className="rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB] p-5 shadow-sm space-y-4">
          
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by term in English or தமிழ் (e.g. Agarose, ELISA, PCR)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-[#E5E7EB] bg-[#EAF8F0] text-[#374151] placeholder-[#6B7280]/60 focus:outline-none focus:ring-2 focus:ring-[#0B8F68]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111827] text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
              {categories.map((cat, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#111827] text-white shadow-md scale-105'
                      : 'bg-[#EAF8F0] text-[#6B7280] hover:bg-[#E5E7EB]/30 hover:text-[#111827] border border-[#E5E7EB]/60'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Alphabetical A-Z Fast Picker */}
          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-[#E5E7EB]/60">
            <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mr-2">
              Browse A–Z:
            </span>
            <button
              onClick={() => setSelectedLetter('')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                selectedLetter === '' ? 'bg-[#111827] text-white shadow-xs' : 'bg-[#EAF8F0] text-[#6B7280] hover:bg-[#E5E7EB]/30 border border-[#E5E7EB]/50'
              }`}
            >
              All
            </button>
            {alphabet.map((letter) => (
              <button
                key={letter}
                onClick={() => setSelectedLetter(letter)}
                className={`w-7 h-7 rounded-lg text-xs font-bold transition-all ${
                  selectedLetter === letter ? 'bg-[#111827] text-white shadow-xs' : 'bg-[#EAF8F0] text-[#6B7280] hover:bg-[#E5E7EB]/30 border border-[#E5E7EB]/50'
                }`}
              >
                {letter}
              </button>
            ))}
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between text-xs text-[#6B7280] px-1 font-medium">
          <span>
            Displaying <strong className="text-[#111827]">{terms.length}</strong> scientific dictionary terms with live animations
          </span>
          <span className="text-[#0B8F68] font-semibold">
            Click "Inspect & Simulate" on any term to explore detailed molecular mechanics
          </span>
        </div>

        {/* Main Terms Grid with Attractive Animated Visuals */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {terms.map((item) => (
            <div
              key={item.id || item.term}
              className="rounded-3xl bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm overflow-hidden flex flex-col justify-between hover:border-[#0B8F68] transition-all duration-300 group hover:shadow-xl"
            >
              {/* Card Header & Badges */}
              <div className="p-5 pb-3 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0B8F68]">
                      {item.category}
                    </span>
                    <h3 className="text-lg font-extrabold text-[#111827] group-hover:text-[#0B8F68] transition-colors">
                      {item.term}
                    </h3>
                  </div>
                  {item.abbreviation && (
                    <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded-lg bg-[#E5E7EB]/40 text-[#111827] border border-[#E5E7EB]">
                      {item.abbreviation}
                    </span>
                  )}
                </div>

                {/* Animated Biological Mechanism Visualizer Window */}
                <div className="my-2">
                  <DictionaryVisualDispatcher term={item.term} category={item.category} isInteractive={false} />
                </div>

                {/* English Definition */}
                <div className="text-xs text-[#374151] leading-relaxed">
                  <span className="font-bold text-[#111827] mr-1">English:</span>
                  {item.definition_en}
                </div>

                {/* Tamil Bilingual Definition */}
                {item.definition_ta && (
                  <div className="p-3 rounded-2xl bg-[#EAF8F0] border border-[#E5E7EB] text-xs text-[#374151] leading-relaxed">
                    <span className="font-bold text-[#111827] mr-1">தமிழ் விளக்கம்:</span>
                    {item.definition_ta}
                  </div>
                )}

                {/* Chemical Reaction / Formula HUD */}
                {item.formula && (
                  <div className="p-2 rounded-xl bg-[#EAF8F0] font-mono text-[11px] text-[#111827] border border-[#E5E7EB] flex items-center justify-between">
                    <span className="text-[#6B7280] text-[10px]">Formula / Parameter:</span>
                    <strong>{item.formula}</strong>
                  </div>
                )}
              </div>

              {/* Card Footer: Interactive Actions & Audio Speech */}
              <div className="p-5 pt-3 border-t border-[#E5E7EB]/60 bg-[#EAF8F0] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {/* English Audio Button */}
                  <button
                    onClick={() => handlePronounce(item, 'en-US')}
                    title="Pronounce in English"
                    className={`p-2 rounded-xl border text-xs flex items-center gap-1 font-semibold transition-all ${
                      speakingTermId === item.id && speakingLang === 'en-US'
                        ? 'bg-[#111827] text-white border-[#111827] animate-pulse'
                        : 'border-[#E5E7EB] hover:bg-[#E5E7EB]/40 text-[#111827] bg-[#FFFFFF]'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span className="text-[10px]">EN</span>
                  </button>

                  {/* Tamil Audio Button */}
                  <button
                    onClick={() => handlePronounce(item, 'ta-IN')}
                    title="Pronounce in Tamil"
                    className={`p-2 rounded-xl border text-xs flex items-center gap-1 font-semibold transition-all ${
                      speakingTermId === item.id && speakingLang === 'ta-IN'
                        ? 'bg-[#0B8F68] text-white border-[#0B8F68] animate-pulse'
                        : 'border-[#E5E7EB] hover:bg-[#E5E7EB]/40 text-[#111827] bg-[#FFFFFF]'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span className="text-[10px]">தமிழ்</span>
                  </button>
                </div>

                {/* Inspect & Simulate Fullscreen Modal Button */}
                <button
                  onClick={() => {
                    setActiveModalTerm(item);
                    labAudio.playSound('beep');
                  }}
                  className="px-3 py-2 rounded-xl bg-[#111827] hover:bg-[#0B8F68] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all hover:scale-105"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Inspect & Simulate</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {terms.length === 0 && (
          <div className="text-center py-16 bg-white dark:bg-[#FFFFFF] rounded-3xl border border-slate-200 dark:border-[#E2E8F0] p-8 space-y-3">
            <FlaskConical className="w-12 h-12 text-slate-400 mx-auto animate-bounce" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-[#1E293B]">
              No matching scientific terms found
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try adjusting your search query, selecting "All" categories, or resetting the A-Z alphabet picker.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedLetter('');
                setSelectedCategory('All');
              }}
              className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold text-xs shadow-md"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Interactive Deep-Dive Mechanism Modal */}
        {activeModalTerm && (
          <div className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-2 sm:p-4 bg-[#0E5A75]/70 backdrop-blur-md animate-fadeIn overflow-y-auto" onClick={() => setActiveModalTerm(null)}>
            <div className="bg-white border border-slate-200 rounded-3xl max-w-3xl w-full p-4 sm:p-6 md:p-8 shadow-2xl space-y-4 sm:space-y-6 my-2 sm:my-4 max-h-[95vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              
              {/* Modal Header */}
              <div className="flex items-start justify-between border-b border-slate-100 dark:border-[#E2E8F0] pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-bold uppercase mb-1">
                    {activeModalTerm.category}
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
                    {activeModalTerm.term}
                    {activeModalTerm.abbreviation && (
                      <span className="font-mono text-sm px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#E6F4FA] text-emerald-600 font-extrabold">
                        {activeModalTerm.abbreviation}
                      </span>
                    )}
                  </h2>
                </div>
                <button
                  onClick={() => setActiveModalTerm(null)}
                  className="p-2 rounded-xl border border-slate-200 dark:border-[#E2E8F0] hover:bg-slate-100 dark:hover:bg-[#E6F4FA] text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Large Interactive Animation Player */}
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs font-mono text-slate-500 gap-1">
                  <span className="flex items-center gap-1.5 text-emerald-600 font-bold">
                    <Activity className="w-4 h-4 animate-spin" />
                    <span className="hidden sm:inline">LIVE DYNAMIC MOLECULAR & INSTRUMENT ANIMATION</span>
                    <span className="sm:hidden">LIVE ANIMATION</span>
                  </span>
                  <span className="text-[10px] sm:text-xs">Interactive Controls: Active</span>
                </div>
                <div className="rounded-2xl overflow-hidden border border-emerald-500/40 shadow-lg">
                  <DictionaryVisualDispatcher
                    term={activeModalTerm.term}
                    category={activeModalTerm.category}
                    isInteractive={true}
                  />
                </div>
              </div>

              {/* Bilingual Definitions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#E6F4FA] border border-slate-200 dark:border-[#E2E8F0] space-y-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider block">
                    English Standard Definition
                  </span>
                  <p className="text-xs text-slate-700 dark:text-[#334155] leading-relaxed">
                    {activeModalTerm.definition_en}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 space-y-1">
                  <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300 uppercase tracking-wider block">
                    தமிழ் விளக்கம் (Tamil Definition)
                  </span>
                  <p className="text-xs text-emerald-950 dark:text-emerald-200 leading-relaxed">
                    {activeModalTerm.definition_ta}
                  </p>
                </div>
              </div>

              {/* Wet-Lab SOP & Viva Knowledge Check */}
              <div className="space-y-3">
                {activeModalTerm.sop_tip && (
                  <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-950 dark:text-amber-200 space-y-1">
                    <strong className="block font-bold text-amber-900 dark:text-amber-300">
                      ⚠️ Wet-Laboratory SOP & Safety Precaution:
                    </strong>
                    <p>{activeModalTerm.sop_tip}</p>
                  </div>
                )}

                {activeModalTerm.viva_q && (
                  <div className="p-4 rounded-2xl bg-cyan-50 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-900/60 text-xs space-y-2">
                    <div className="flex items-center gap-1.5 text-cyan-900 dark:text-cyan-300 font-bold">
                      <HelpCircle className="w-4 h-4 text-cyan-600" />
                      <span>University Viva Voce Question:</span>
                    </div>
                    <p className="font-semibold text-slate-800 dark:text-[#1E293B]">
                      "{activeModalTerm.viva_q}"
                    </p>
                    <div className="pt-2 border-t border-cyan-200 dark:border-cyan-900/40 text-cyan-800 dark:text-cyan-300">
                      <strong>Model Answer:</strong> {activeModalTerm.viva_a}
                    </div>
                  </div>
                )}
              </div>

              {/* Close Button */}
              <div className="flex justify-end pt-2 sticky bottom-0 bg-white pb-1">
                <button
                  onClick={() => setActiveModalTerm(null)}
                  className="px-5 py-2.5 rounded-xl bg-[#0E5A75] hover:bg-[#0095D9] text-white font-bold text-xs shadow-lg"
                >
                  Close Inspection
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
