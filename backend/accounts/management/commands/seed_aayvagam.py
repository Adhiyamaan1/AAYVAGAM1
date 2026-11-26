import datetime
from django.core.management.base import BaseCommand
from django.utils import timezone
from accounts.models import User, SiteSetting
from learning.models import Subject, Module, Topic, StudyMaterial, DictionaryTerm, TechniqueAnimation
from equipment.models import Equipment, MaintenanceRecord, CalibrationRecord
from practice.models import VivaQuestion, ExperimentPractice, Quiz, QuizQuestion
from teachers.models import Classroom, ClassEnrollment, ExperimentAssignment, Protocol
from technicians.models import (
    ChemicalInventory,
    StockTransaction,
    SafetyWasteRecord,
    PracticalPrepChecklist,
    LabNotification,
)


class Command(BaseCommand):
    help = 'Seed AAYVAGAM database with biotechnology curriculum, equipment, inventory, and demo accounts.'

    def handle(self, *args, **options):
        self.stdout.write('Seeding AAYVAGAM database...')

        SiteSetting.objects.get_or_create(
            id=1,
            defaults={
                'college_name': 'Department of Biotechnology',
                'department_name': 'AAYVAGAM Digital Laboratory & LMS',
                'about_text': (
                    'AAYVAGAM is an integrated biotechnology digital laboratory and learning management '
                    'platform designed to connect academic theory, virtual experimentation, scientific '
                    'calculators, and laboratory operations for students, faculty, and lab technicians.'
                ),
                'contact_email': 'biotech@aayvagam.edu',
                'contact_phone': '+91 44 2235 8000',
                'address': 'Biotechnology Block, University Campus',
            },
        )

        # Users (demo accounts for each role)
        student, _ = User.objects.get_or_create(
            email='student@aayvagam.edu',
            defaults={
                'username': 'student_demo',
                'first_name': 'Ananya',
                'last_name': 'Krishnan',
                'role': 'student',
                'identifier': 'BT2026001',
                'department': 'Department of Biotechnology',
                'bio': 'B.Sc. Biotechnology Undergraduate Student',
            },
        )
        student.set_password('Student@123')
        student.save()

        teacher, _ = User.objects.get_or_create(
            email='teacher@aayvagam.edu',
            defaults={
                'username': 'teacher_demo',
                'first_name': 'Dr. Karthik',
                'last_name': 'Subramanian',
                'role': 'teacher',
                'identifier': 'FAC-BT-014',
                'department': 'Department of Biotechnology',
                'bio': 'Assistant Professor of Molecular Biology & Genetic Engineering',
            },
        )
        teacher.set_password('Teacher@123')
        teacher.save()

        tech, _ = User.objects.get_or_create(
            email='tech@aayvagam.edu',
            defaults={
                'username': 'tech_demo',
                'first_name': 'Meenakshi',
                'last_name': 'Sundaram',
                'role': 'technician',
                'identifier': 'TECH-BT-004',
                'department': 'Department of Biotechnology',
                'bio': 'Senior Laboratory Technician - Central Instrumentation & Microbiology Lab',
            },
        )
        tech.set_password('Tech@123')
        tech.save()

        admin_user, _ = User.objects.get_or_create(
            email='admin@aayvagam.edu',
            defaults={
                'username': 'admin_demo',
                'first_name': 'Department',
                'last_name': 'Administrator',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
                'identifier': 'ADM-BT-001',
                'department': 'Department of Biotechnology',
            },
        )
        admin_user.set_password('Admin@123')
        admin_user.save()

        # 6 Core Subjects
        subjects_data = [
            ('Microbiology', 'microbiology', 'Study of microorganisms, aseptic techniques, microbial growth kinetics, and staining methods.', 'microscope', '#0B8F68', 1),
            ('Biochemistry', 'biochemistry', 'Enzymology, metabolic pathways, buffer systems, biomolecular structure, and spectrophotometry.', 'flask', '#10B981', 2),
            ('Molecular Biology', 'molecular-biology', 'DNA replication, transcription, translation, PCR amplification, cloning, and gene regulation.', 'dna', '#059669', 3),
            ('Cell Biology', 'cell-biology', 'Eukaryotic and prokaryotic cell architecture, membrane transport, cell cycle, and microscopy.', 'circle-dot', '#0D9488', 4),
            ('Bioinformatics', 'bioinformatics', 'Sequence alignment, BLAST, phylogenetics, protein structure prediction, and biological databases.', 'cpu', '#047857', 5),
            ('Immunology', 'immunology', 'Innate and adaptive immunity, antigen-antibody interactions, ELISA, and hybridoma technology.', 'shield', '#16A36A', 6),
        ]
        subject_objs = {}
        for name, slug, desc, icon, color, order in subjects_data:
            obj, _ = Subject.objects.get_or_create(
                slug=slug,
                defaults={'name': name, 'description': desc, 'icon': icon, 'color': color, 'order': order},
            )
            subject_objs[slug] = obj

        # Modules & Topics
        modules_seed = [
            ('microbiology', 'Microbial Techniques & Staining', 'Aseptic handling, media preparation, and differential staining.', [
                (
                    'Gram Staining & Cell Wall Differentiation',
                    ['Differentiate Gram-positive and Gram-negative bacteria', 'Understand peptidoglycan retention of crystal violet-iodine complex'],
                    'Gram staining is a differential staining method developed by Hans Christian Gram. Gram-positive bacteria retain the crystal violet-iodine complex due to a thick peptidoglycan layer, appearing purple. Gram-negative bacteria have a thin peptidoglycan layer and an outer lipid membrane dissolved by alcohol decolorizer, taking up safranin to appear pink/red.',
                    'Heat-fix smears gently to avoid cell distortion. Decolorize with 95% ethanol for only 10-15 seconds.',
                    ['Gram Staining Virtual Practice', 'Colony Morphology & CFU Enumeration'],
                ),
                (
                    'Serial Dilution & Viable Plate Count (CFU/mL)',
                    ['Perform 10-fold serial dilutions accurately', 'Calculate CFU/mL from countable plates (30-300 colonies)'],
                    'Viable plate counting estimates the number of living bacterial cells capable of forming colonies on agar media. Samples are serially diluted (10^-1 to 10^-8) and plated via spread or pour plate methods. Only plates with 30-300 colonies are statistically reliable.',
                    'Always use sterile tips for each dilution step and vortex thoroughly before transferring.',
                    ['Colony Counting Virtual Lab'],
                ),
            ]),
            ('biochemistry', 'Buffers, Enzymes & Spectroscopy', 'Quantitative biochemical assays and enzyme kinetics.', [
                (
                    'Beer-Lambert Law & UV-Vis Spectrophotometry',
                    ['Apply A = epsilon * c * l to determine biomolecule concentration', 'Construct standard calibration curves'],
                    'UV-Visible spectrophotometry measures light absorbance by chromophores in solution. Nucleic acids absorb maximally at 260 nm, while proteins absorb at 280 nm due to aromatic amino acids (Trp, Tyr). The A260/A280 ratio assesses nucleic acid purity (~1.8 for pure DNA).',
                    'Always blank the spectrophotometer with the exact buffer used to dissolve the sample.',
                    ['Protein Estimation by Bradford Assay'],
                ),
                (
                    'Michaelis-Menten Enzyme Kinetics',
                    ['Determine Km and Vmax from initial reaction velocities', 'Analyze competitive vs non-competitive inhibition'],
                    'Enzymes lower activation energy without being consumed. The Michaelis-Menten equation v0 = (Vmax[S]) / (Km + [S]) describes hyperbolic saturation kinetics where Km is the substrate concentration at half-maximal velocity.',
                    'Measure initial velocity (v0) during the linear phase where less than 10% of substrate is consumed.',
                    ['Amylase Activity Assay'],
                ),
            ]),
            ('molecular-biology', 'Nucleic Acid Amplification & Analysis', 'PCR, agarose gel electrophoresis, and recombinant DNA.', [
                (
                    'Polymerase Chain Reaction (PCR)',
                    ['Design thermal cycling profiles (Denaturation, Annealing, Extension)', 'Calculate primer Tm and reaction master mix volumes'],
                    'PCR exponentially amplifies a target DNA segment using thermostable Taq polymerase, dNTPs, Mg2+ cofactor, and sequence-specific primers. Each cycle doubles the target amplicon across 25-35 cycles.',
                    'Prepare master mix on ice and include a No-Template Control (NTC) to detect contamination.',
                    ['PCR Amplification & Gel Electrophoresis'],
                ),
                (
                    'Agarose Gel Electrophoresis',
                    ['Separate DNA fragments by size under an electric field', 'Estimate fragment sizes using a DNA molecular weight ladder'],
                    'DNA carries a net negative charge on its phosphate backbone and migrates toward the anode (+). Agarose concentration (0.8%-2.0%) determines pore size and resolution range. Bands are visualized with intercalating dyes under UV or blue light.',
                    'Wear UV-protective face shield or use blue-light transilluminator with SYBR Safe dye.',
                    ['Gel Image Analysis Virtual Lab'],
                ),
            ]),
            ('cell-biology', 'Cellular Architecture & Microscopy', 'Organelle structure, membrane transport, and mitosis.', [
                (
                    'Light Microscopy & Cell Organelle Identification',
                    ['Calculate total magnification and numerical aperture', 'Identify mitotic stages in onion root tip cells'],
                    'Bright-field and phase-contrast microscopy enable visualization of cellular structures. Resolution depends on wavelength and numerical aperture (d = 0.61 * lambda / NA).',
                    'Start focusing with the 10x objective before switching to 40x or 100x oil immersion.',
                    ['Mitosis Squash Preparation'],
                ),
            ]),
            ('bioinformatics', 'Sequence Alignment & Databases', 'NCBI, UniProt, BLAST, and multiple sequence alignment.', [
                (
                    'BLAST & Pairwise Sequence Alignment',
                    ['Interpret E-values, bit scores, and percent identity', 'Distinguish global (Needleman-Wunsch) and local (Smith-Waterman) alignments'],
                    'BLAST (Basic Local Alignment Search Tool) rapidly identifies homologous nucleotide or protein sequences in NCBI databases by finding high-scoring segment pairs (HSPs). Lower E-values indicate higher statistical significance.',
                    'Use BLASTp for protein queries when searching for distant evolutionary homologs.',
                    ['Gene Homology Search Exercise'],
                ),
            ]),
            ('immunology', 'Antigen-Antibody Assays', 'ELISA, agglutination, and immune response mechanisms.', [
                (
                    'Enzyme-Linked Immunosorbent Assay (ELISA)',
                    ['Compare Direct, Indirect, Sandwich, and Competitive ELISA', 'Quantify antigen concentration from colorimetric absorbance'],
                    'ELISA utilizes enzyme-conjugated antibodies (e.g., HRP with TMB substrate) to detect and quantify specific antigens or antibodies with high sensitivity and specificity.',
                    'Wash plates thoroughly between steps to eliminate non-specific background signal.',
                    ['Indirect ELISA Simulation'],
                ),
            ]),
        ]

        for slug, mod_title, mod_desc, topics in modules_seed:
            subj = subject_objs[slug]
            mod, _ = Module.objects.get_or_create(
                subject=subj,
                title=mod_title,
                defaults={'description': mod_desc, 'order': 1},
            )
            for idx, (t_title, objs, content, notes, rel_exps) in enumerate(topics, start=1):
                topic, _ = Topic.objects.get_or_create(
                    module=mod,
                    title=t_title,
                    defaults={
                        'learning_objectives': objs,
                        'content': content,
                        'practical_notes': notes,
                        'related_experiments': rel_exps,
                        'order': idx,
                    },
                )
                StudyMaterial.objects.get_or_create(
                    topic=topic,
                    title=f"{t_title} - Lab Handout",
                    defaults={
                        'material_type': 'note',
                        'uploaded_by': teacher,
                    },
                )

        # Equipment Library
        equipment_seed = [
            ('EQ-BT-001', 'Thermal Cycler (PCR Machine)', 'Molecular Biology', 'Molecular Lab - Bench 2', 'available',
             'Amplifies specific DNA sequences through automated thermal cycling.',
             'Uses a Peltier-effect heating/cooling block to rapidly cycle between denaturation (~95C), primer annealing (~50-65C), and extension (~72C) temperatures.',
             ['Peltier thermal block', 'Heated lid (105C)', 'Touchscreen controller', '96-well sample tray'],
             ['Verify tubes are tightly capped', 'Load balanced wells', 'Select program and set heated lid to 105C', 'Start run and monitor hold state'],
             ['Gene cloning', 'Pathogen detection', 'Site-directed mutagenesis'],
             ['Do not open heated lid during active run', 'Allow block to cool before removing tubes'],
             'Clean sample wells monthly with lint-free swab and 70% ethanol.'),
            ('EQ-BT-002', 'UV-Vis Spectrophotometer', 'Analytical', 'Instrumentation Room', 'available',
             'Measures absorbance and transmittance of UV and visible light through liquid samples.',
             'Passes monochromatic light (190-1100 nm) through a cuvette; a photodiode measures transmitted intensity to compute absorbance via Beer-Lambert Law.',
             ['Deuterium & Tungsten lamps', 'Monochromator grating', 'Cuvette holder', 'Photodiode detector'],
             ['Warm up lamp for 15 minutes', 'Set target wavelength (e.g., 260 nm or 595 nm)', 'Blank with reference buffer in quartz/plastic cuvette', 'Measure sample absorbance'],
             ['DNA/RNA quantification (A260/A280)', 'Bradford protein assay', 'Bacterial growth OD600'],
             ['Use quartz cuvettes for UV wavelengths (<340 nm)', 'Wipe cuvette optical faces with Kimwipes'],
             'Calibrate wavelength accuracy every 6 months using holmium oxide filter.'),
            ('EQ-BT-003', 'Horizontal Gel Electrophoresis Unit', 'Molecular Biology', 'Molecular Lab - Bench 4', 'available',
             'Separates DNA/RNA fragments by molecular weight in an agarose gel matrix.',
             'Applies a DC electric field across a buffer-submerged agarose gel; negatively charged nucleic acids migrate toward the positive anode at rates inversely proportional to log(size).',
             ['Gel casting tray & combs', 'Buffer tank with platinum electrodes', 'Safety lid', 'DC Power Supply'],
             ['Cast 1% agarose gel with nucleic acid stain', 'Submerge in 1X TAE buffer', 'Load DNA ladder and samples with loading dye', 'Run at 100V for 40-50 minutes'],
             ['PCR product verification', 'Restriction digestion mapping', 'Plasmid quality check'],
             ['Never touch buffer or tank while power is on', 'Verify lid interlock before turning on voltage'],
             'Rinse tank with deionized water after each run to prevent salt buildup.'),
            ('EQ-BT-004', 'Refrigerated High-Speed Centrifuge', 'Separation', 'Central Lab - Bay 1', 'available',
             'Separates cells, organelles, and precipitates by centrifugal force at controlled temperatures.',
             'Spins rotor at high RPM to generate relative centrifugal force (RCF), sedimenting denser particles while maintaining 4C to protect thermolabile biomolecules.',
             ['Brushless motor', 'Fixed-angle rotor', 'Refrigeration compressor', 'Imbalance sensor & lid lock'],
             ['Pre-cool chamber to 4C', 'Balance tubes strictly to within 0.1 g opposite each other', 'Secure rotor lid', 'Set RPM/RCF and time'],
             ['Plasmid DNA miniprep', 'Cell harvesting', 'Protein precipitation'],
             ['NEVER run an unbalanced rotor', 'Wait until rotor stops completely before opening lid'],
             'Inspect rotor for corrosion weekly and lubricate O-rings monthly.'),
            ('EQ-BT-005', 'Steam Autoclave', 'Sterilization', 'Sterilization Room', 'maintenance',
             'Sterilizes culture media, glassware, and biohazard waste using pressurized saturated steam.',
             'Operates at 121C and 15 psi (103 kPa) for 15-20 minutes, denaturing microbial proteins and destroying bacterial endospores.',
             ['Pressure vessel', 'Safety relief valve', 'Pressure & temperature gauges', 'Steam exhaust valve'],
             ['Check distilled water level', 'Loosen bottle caps slightly before loading', 'Lock door and select 121C / 15 min cycle', 'Wait for pressure to reach 0 psi before opening'],
             ['Sterilizing LB/nutrient agar', 'Decontaminating biohazard waste', 'Glassware sterilization'],
             ['Wear heat-resistant gloves when unloading', 'Never open door while pressure gauge is above zero'],
             'Perform spore strip biological indicator test monthly.'),
            ('EQ-BT-006', 'Laminar Air Flow Cabinet', 'Microbiology', 'Microbiology Lab', 'available',
             'Provides a sterile, particle-free work surface for aseptic microbiological manipulations.',
             'Draws room air through a pre-filter and forces it through a HEPA filter (99.97% efficiency at 0.3 um) in a unidirectional laminar flow.',
             ['HEPA filter', 'UV germicidal lamp', 'Fluorescent work light', 'Stainless steel work deck'],
             ['Turn off UV lamp and switch on blower 15 min before work', 'Wipe deck with 70% ethanol', 'Keep airflow grilles unobstructed', 'Work at least 6 inches inside the front edge'],
             ['Inoculation & streaking', 'Media pouring', 'Plant tissue culture'],
             ['Never expose eyes/skin to UV-C light', 'Do not use Bunsen burners carelessly near HEPA filters'],
             'Certify HEPA filter integrity and airflow velocity annually.'),
        ]
        eq_objs = {}
        for eq_id, name, cat, loc, status, purp, princ, parts, ops, apps, safe, maint in equipment_seed:
            eq, _ = Equipment.objects.get_or_create(
                equipment_id=eq_id,
                defaults={
                    'name': name, 'category': cat, 'location': loc, 'status': status,
                    'purpose': purp, 'working_principle': princ, 'parts_components': parts,
                    'operating_instructions': ops, 'applications': apps,
                    'safety_precautions': safe, 'maintenance_info': maint,
                },
            )
            eq_objs[eq_id] = eq

        today = datetime.date.today()
        MaintenanceRecord.objects.get_or_create(
            equipment=eq_objs['EQ-BT-005'],
            description='Pressure gasket replacement and safety valve check',
            defaults={'record_type': 'repair', 'status': 'in_progress', 'reported_by': tech, 'service_date': today},
        )
        CalibrationRecord.objects.get_or_create(
            equipment=eq_objs['EQ-BT-002'],
            certificate_ref='CAL-2026-089',
            defaults={
                'last_calibration_date': today - datetime.timedelta(days=150),
                'next_calibration_date': today + datetime.timedelta(days=14),
                'status': 'due_soon',
                'calibrated_by': 'Precision Bio-Metrology',
            },
        )

        # Scientific Dictionary (with Tamil explanations)
        dict_seed = [
            ('PCR (Polymerase Chain Reaction)', 'molecular_biology', 'pee-see-ahr',
             'A laboratory technique used to amplify a specific segment of DNA into millions of copies.',
             'டி.என்.ஏ-வின் ஒரு குறிப்பிட்ட பகுதியை மில்லியன் கணக்கான நகல்களாகப் பெருக்கும் ஆய்வகத் தொழில்நுட்பம்.',
             ['Taq Polymerase', 'Primer', 'Electrophoresis'], 'pcr_cycle'),
            ('Plasmid', 'genetics', 'plaz-mid',
             'A small, circular, double-stranded DNA molecule distinct from chromosomal DNA, commonly used as a cloning vector.',
             'பாக்டீரியாக்களில் காணப்படும் சிறிய, வட்ட வடிவ இரட்டை இழை டி.என்.ஏ மூலக்கூறு; மரபணு நகலாக்கத்தில் கடத்தியாகப் பயன்படுகிறது.',
             ['Vector', 'Restriction Enzyme', 'Transformation'], 'dna_replication'),
            ('Enzyme', 'biochemistry', 'en-zyme',
             'A biological catalyst (usually a protein) that accelerates biochemical reactions without being consumed.',
             'உயிர்வேதியியல் வினைகளின் வேகத்தை அதிகரிக்கும் உயிரியல் வினையூக்கி (பெரும்பாலும் புரதம்).',
             ['Substrate', 'Active Site', 'Km'], 'enzyme_kinetics'),
            ('Electrophoresis', 'biotechnology', 'ih-lek-troh-fuh-ree-sis',
             'Separation of charged biomolecules such as DNA, RNA, or proteins through a gel matrix under an electric field.',
             'மின்சாரப் புலத்தின் கீழ் ஜெல் ஊடகத்தின் வழியாக டி.என்.ஏ, ஆர்.என்.ஏ அல்லது புரதங்களை அளவு அடிப்படையில் பிரிக்கும் முறை.',
             ['Agarose', 'DNA Ladder', 'Buffer'], 'electrophoresis'),
            ('Antibody (Immunoglobulin)', 'biotechnology', 'an-ti-bod-ee',
             'A Y-shaped glycoprotein produced by B-cells that specifically binds to a foreign antigen.',
             'நோயெதிர்ப்பு மண்டலத்தில் பி-செல்களால் உற்பத்தி செய்யப்படும் Y-வடிவப் புரதம்; இது குறிப்பிட்ட ஆன்டிஜெனுடன் பிணைகிறது.',
             ['Antigen', 'ELISA', 'Monoclonal Antibody'], 'antibody_binding'),
            ('Autoclave', 'microbiology', 'aw-toh-klayv',
             'A pressurized steam chamber used to sterilize laboratory media, glassware, and biohazard waste at 121°C.',
             '121°C வெப்பநிலையில் அழுத்தப்பட்ட நீராவி மூலம் ஆய்வகக் கருவிகள் மற்றும் ஊடகங்களை கிருமி நீக்கம் செய்யும் கருவி.',
             ['Sterilization', 'Endospore', 'Aseptic Technique'], 'autoclave'),
            ('CRISPR-Cas9', 'genetics', 'kris-per kas-nine',
             'A genome-editing system using a guide RNA and Cas9 endonuclease to make targeted double-strand DNA breaks.',
             'வழிகாட்டி ஆர்.என்.ஏ மற்றும் கேஸ்9 நொதியைப் பயன்படுத்தி மரபணுவில் துல்லியமான மாற்றங்களைச் செய்யும் தொழில்நுட்பம்.',
             ['Guide RNA', 'Endonuclease', 'Gene Editing'], 'dna_replication'),
            ('Transcription', 'molecular_biology', 'tran-skrip-shun',
             'The synthesis of an RNA molecule from a DNA template catalyzed by RNA polymerase.',
             'ஆர்.என்.ஏ பாலிமரேஸ் நொதியின் உதவியால் டி.என்.ஏ-விலிருந்து ஆர்.என்.ஏ உருவாக்கப்படும் செயல்முறை.',
             ['mRNA', 'Promoter', 'Translation'], 'transcription'),
        ]
        for term, cat, pron, def_en, exp_ta, rel, anim in dict_seed:
            DictionaryTerm.objects.get_or_create(
                term=term,
                defaults={
                    'category': cat, 'pronunciation': pron, 'definition_en': def_en,
                    'explanation_ta': exp_ta, 'related_terms': rel, 'animation_key': anim,
                },
            )

        # Technique Animations
        techniques_seed = [
            ('Polymerase Chain Reaction (PCR)', 'pcr-amplification', 'Molecular Biology',
             'PCR amplifies a single copy or a few copies of a piece of DNA across several orders of magnitude.',
             'To generate sufficient target DNA for sequencing, cloning, or diagnostic gel electrophoresis.',
             ['Template DNA', 'Forward & Reverse Primers', 'dNTPs', 'Taq Polymerase', '10X PCR Buffer', 'Nuclease-free water'],
             ['Denaturation (95°C, 30s): Hydrogen bonds break to separate dsDNA into single strands.',
              'Annealing (55-62°C, 30s): Primers bind specifically to complementary flanking sequences.',
              'Extension (72°C, 60s): Taq polymerase synthesizes new complementary DNA strands from 5\' to 3\'.',
              'Repeat for 30 cycles to achieve ~1 billion-fold exponential amplification.'],
             'Educational simulation only. Always wear gloves, work in a PCR hood to prevent aerosol contamination, and follow lab SOPs.',
             ['Understand temperature-driven DNA strand separation', 'Visualize primer annealing and Taq elongation'],
             'pcr'),
            ('Agarose Gel Electrophoresis', 'agarose-gel-electrophoresis', 'Molecular Biology',
             'Separates nucleic acid fragments by length through a porous agarose matrix.',
             'To verify PCR amplicon size, purity, and integrity against a known DNA ladder.',
             ['Agarose powder', '1X TAE or TBE buffer', 'DNA loading dye', 'DNA molecular weight ladder', 'Gel tank & power supply'],
             ['Prepare 1% agarose in 1X TAE buffer and cast with comb.',
              'Submerge gel in running buffer and load DNA ladder + samples into wells.',
              'Apply 100V DC: negatively charged DNA migrates toward the red anode (+).',
              'Visualize separated bands under UV or blue-light transilluminator.'],
             'Educational simulation only. High voltage hazard: never open tank lid while power supply is active.',
             ['Relate migration distance to log10(fragment size)', 'Interpret ladder and sample bands'],
             'gel_electrophoresis'),
            ('Differential Gram Staining', 'gram-staining', 'Microbiology',
             'Classifies bacteria into Gram-positive and Gram-negative groups based on cell wall structure.',
             'Rapid presumptive identification of bacterial morphology and cell wall type.',
             ['Crystal violet', 'Gram\'s iodine', '95% Ethanol decolorizer', 'Safranin counterstain', 'Glass slides & microscope'],
             ['Flood heat-fixed smear with Crystal Violet (60s) and rinse.',
              'Apply Gram\'s Iodine mordant (60s) to form CV-I complex.',
              'Decolorize briefly with 95% ethanol (10-15s) and rinse immediately.',
              'Counterstain with Safranin (45s), blot dry, and observe under 100x oil immersion.'],
             'Educational simulation only. Handle stains carefully and dispose of biological slides in biohazard sharps containers.',
             ['Distinguish thick vs thin peptidoglycan retention', 'Prevent over-decolorization artifacts'],
             'gram_staining'),
            ('UV-Vis Spectrophotometry', 'uv-vis-spectrophotometry', 'Biochemistry',
             'Quantifies biomolecule concentration by measuring light absorbance at characteristic wavelengths.',
             'Measure DNA (260 nm), protein (280 nm / 595 nm Bradford), or bacterial culture density (600 nm).',
             ['Spectrophotometer', 'Matched quartz or plastic cuvettes', 'Reference blank buffer', 'Sample solution'],
             ['Select target wavelength and insert blank buffer cuvette.',
              'Zero/blank the instrument to account for solvent absorbance.',
              'Insert sample cuvette and record absorbance reading.',
              'Compute concentration using Beer-Lambert Law (A = ε·c·l).'],
             'Educational simulation only. Handle quartz cuvettes carefully and avoid touching optical windows.',
             ['Apply Beer-Lambert Law', 'Understand blanking and linear dynamic range'],
             'spectrophotometry'),
        ]
        for title, slug, cat, intro, purp, mats, steps, safe, objs, atype in techniques_seed:
            TechniqueAnimation.objects.get_or_create(
                slug=slug,
                defaults={
                    'title': title, 'category': cat, 'introduction': intro, 'purpose': purp,
                    'required_materials': mats, 'steps': steps, 'safety_notes': safe,
                    'learning_objectives': objs, 'animation_type': atype,
                },
            )

        # Practice Zone: Viva, Experiment Practice, Quizzes
        viva_seed = [
            ('molecular-biology', 'Why is Taq polymerase used in PCR instead of E. coli DNA polymerase I?',
             'Taq polymerase from Thermus aquaticus is thermostable and retains activity at 95°C denaturation temperatures, whereas E. coli DNA polymerase denatures.', 'easy'),
            ('molecular-biology', 'What does an A260/A280 ratio of 1.8 indicate for a nucleic acid sample?',
             'An A260/A280 ratio of ~1.8 indicates pure DNA with minimal protein or phenol contamination.', 'medium'),
            ('microbiology', 'Why do Gram-positive bacteria appear purple after Gram staining?',
             'Their thick, cross-linked peptidoglycan layer shrinks during alcohol treatment, trapping the large crystal violet-iodine complex.', 'easy'),
            ('biochemistry', 'What is the physical meaning of Km in Michaelis-Menten kinetics?',
             'Km is the substrate concentration at which the reaction velocity is half of Vmax, reflecting apparent enzyme-substrate affinity.', 'medium'),
            ('immunology', 'What is the advantage of Sandwich ELISA over Direct ELISA?',
             'Sandwich ELISA uses two antibodies (capture and detection) against different epitopes, providing much higher specificity and sensitivity for complex samples.', 'hard'),
        ]
        for slug, q, a, diff in viva_seed:
            VivaQuestion.objects.get_or_create(
                subject=subject_objs[slug], question=q,
                defaults={'answer': a, 'difficulty': diff, 'created_by': teacher},
            )

        ExperimentPractice.objects.get_or_create(
            subject=subject_objs['molecular-biology'],
            title='Plasmid DNA Isolation (Alkaline Lysis Miniprep)',
            defaults={
                'introduction': 'Isolate circular plasmid DNA from E. coli cells by selective alkaline denaturation and neutralization.',
                'objectives': ['Lyse bacterial cells with SDS/NaOH', 'Precipitate chromosomal DNA and proteins with potassium acetate', 'Recover pure plasmid DNA'],
                'required_equipment': ['Microcentrifuge', 'Micropipettes (P20, P200, P1000)', 'Vortex mixer', '1.5 mL microcentrifuge tubes'],
                'procedure': ['Pellet 1.5 mL overnight bacterial culture at 12,000 rpm for 1 min', 'Resuspend in 250 uL Buffer P1 with RNase A', 'Add 250 uL Buffer P2 (NaOH/SDS) and invert gently 4-6 times', 'Add 350 uL Buffer N3 (potassium acetate) and centrifuge 10 min', 'Bind supernatant to spin column, wash with ethanol buffer, and elute in TE/water'],
                'observations': 'White flocculent precipitate of genomic DNA and SDS-protein complexes forms upon adding neutralization buffer.',
                'expected_results': 'Clear eluate containing supercoiled plasmid DNA with A260/A280 between 1.8 and 1.95.',
                'practice_exercises': ['Calculate yield in ug if A260 = 0.45 in a 1:50 dilution (50 uL total volume)', 'Explain why vigorous vortexing after adding Buffer P2 causes genomic DNA contamination'],
            },
        )

        quiz, _ = Quiz.objects.get_or_create(
            subject=subject_objs['molecular-biology'],
            title='Molecular Biology & PCR Fundamentals',
            defaults={'description': 'Assess your understanding of PCR, electrophoresis, and nucleic acid quantification.', 'time_limit_minutes': 10, 'created_by': teacher},
        )
        if quiz.questions.count() == 0:
            QuizQuestion.objects.create(
                quiz=quiz,
                question_text='During PCR, which temperature step allows primers to bind to single-stranded template DNA?',
                options=['Denaturation (95°C)', 'Annealing (50-65°C)', 'Extension (72°C)', 'Final Hold (4°C)'],
                correct_index=1,
                explanation='Annealing (typically 50-65°C, ~5°C below primer Tm) allows forward and reverse primers to hybridize to target strands.',
            )
            QuizQuestion.objects.create(
                quiz=quiz,
                question_text='In agarose gel electrophoresis, DNA fragments migrate toward which electrode?',
                options=['Cathode (Negative)', 'Anode (Positive)', 'Neutral reference', 'Both electrodes equally'],
                correct_index=1,
                explanation='DNA has a negatively charged sugar-phosphate backbone, so it migrates toward the positively charged anode.',
            )
            QuizQuestion.objects.create(
                quiz=quiz,
                question_text='Which countable colony range is standard for calculating CFU/mL on an agar plate?',
                options=['5–20 colonies', '30–300 colonies', '400–800 colonies', 'Any number above 10'],
                correct_index=1,
                explanation='30–300 colonies avoids high statistical error (<30) and overcrowding/overlap (>300).',
            )

        # Teacher Classroom, Assignment, Protocol
        classroom, _ = Classroom.objects.get_or_create(
            class_code='BT2026MB',
            defaults={
                'name': 'B.Sc. Biotechnology - Molecular Biology Lab',
                'subject': subject_objs['molecular-biology'],
                'description': 'Core molecular biology practicals including PCR, gel electrophoresis, and plasmid isolation.',
                'academic_year': '2026-2027',
                'schedule': 'Tue & Thu 2:00 PM - 4:30 PM',
                'teacher': teacher,
                'teacher_email': teacher.email,
            },
        )
        ClassEnrollment.objects.get_or_create(classroom=classroom, student=student)

        ExperimentAssignment.objects.get_or_create(
            classroom=classroom,
            title='PCR & Gel Electrophoresis Analysis Report',
            defaults={
                'instructions': 'Run the Virtual Lab Gel Image Analysis on the demo gel (Lanes 1-5), record band sizes, and explain Lane 4.',
                'deadline': timezone.now() + datetime.timedelta(days=7),
                'created_by': teacher,
            },
        )

        Protocol.objects.get_or_create(
            title='Standard 1% Agarose Gel Electrophoresis Protocol',
            classroom=classroom,
            defaults={
                'version': '1.0',
                'objectives': 'Resolve 100 bp - 3000 bp PCR amplicons cleanly.',
                'materials': ['1.0 g Agarose', '100 mL 1X TAE Buffer', '5 uL SYBR Safe Stain', '6X Loading Dye', '1 kb DNA Ladder'],
                'steps': ['Dissolve 1.0 g agarose in 100 mL 1X TAE by microwaving.', 'Cool to 55°C and add SYBR Safe.', 'Pour into casting tray and let solidify 25 min.', 'Load 5 uL ladder and samples; run at 100V for 40 min.'],
                'safety_notes': 'Wear heat-resistant gloves when handling molten agarose.',
                'is_shared': True,
                'created_by': teacher,
            },
        )

        # Chemical Inventory & Technician Records
        chems = [
            ('Agarose (Molecular Biology Grade)', 'Electrophoresis', 450.0, 'g', 100.0, 'Cabinet A2', today + datetime.timedelta(days=365), 'Low Hazard'),
            ('10X TAE Buffer', 'Buffers', 35.0, 'mL', 100.0, 'Shelf B1', today + datetime.timedelta(days=180), 'Irritant'),
            ('Taq DNA Polymerase (5 U/uL)', 'Enzymes', 120.0, 'uL', 50.0, '-20°C Freezer 1', today + datetime.timedelta(days=20), 'Biochemical'),
            ('Ethanol (70% v/v)', 'Solvents', 2500.0, 'mL', 500.0, 'Flammable Cabinet', today + datetime.timedelta(days=400), 'Flammable'),
            ('Nutrient Agar Powder', 'Media', 80.0, 'g', 100.0, 'Media Store', today + datetime.timedelta(days=240), 'Standard'),
        ]
        for name, cat, qty, unit, thresh, loc, exp, haz in chems:
            chem, created = ChemicalInventory.objects.get_or_create(
                name=name,
                defaults={
                    'category': cat, 'quantity': qty, 'unit': unit, 'min_threshold': thresh,
                    'storage_location': loc, 'expiry_date': exp, 'hazard_class': haz,
                },
            )
            if created:
                StockTransaction.objects.create(
                    chemical=chem, transaction_type='add', quantity_change=qty,
                    performed_by=tech, notes='Initial inventory stock',
                )

        PracticalPrepChecklist.objects.get_or_create(
            experiment_name='PCR Amplification & Gel Verification (Batch A)',
            scheduled_date=today + datetime.timedelta(days=2),
            defaults={
                'required_chemicals': ['Taq Polymerase', '10X TAE Buffer', 'Agarose', 'DNA Ladder'],
                'required_equipment': ['Thermal Cycler (EQ-BT-001)', 'Gel Electrophoresis Unit (EQ-BT-003)'],
                'chemicals_verified': True,
                'equipment_verified': True,
                'status': 'ready',
                'assigned_to': tech,
            },
        )

        SafetyWasteRecord.objects.get_or_create(
            title='Weekly Biohazard & Agarose Gel Disposal',
            record_date=today - datetime.timedelta(days=1),
            defaults={
                'record_type': 'waste_disposal',
                'waste_category': 'biohazard',
                'description': 'Autoclaved used Petri plates and gel waste at 121°C for 20 min prior to disposal.',
                'quantity_disposed': '3.5 kg',
                'disposal_method': 'Autoclave + Certified Biohazard Contractor',
                'recorded_by': tech,
            },
        )

        LabNotification.objects.get_or_create(
            title='Welcome to AAYVAGAM Digital Lab',
            defaults={
                'message': 'Explore the 3D DNA Viewer, Gel Image Analysis, and Colony Counting modules in the Virtual Laboratory.',
                'category': 'announcement',
                'target_role': 'all',
            },
        )
        LabNotification.objects.get_or_create(
            title='Low Stock Alert: 10X TAE Buffer & Nutrient Agar',
            defaults={
                'message': '10X TAE Buffer (35 mL) and Nutrient Agar (80 g) are below minimum stock thresholds.',
                'category': 'low_stock',
                'target_role': 'technician',
            },
        )

        self.stdout.write(self.style.SUCCESS('AAYVAGAM database seeded successfully!'))
