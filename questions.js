const MARKS_PER_Q = 2;

const QUESTIONS = [
  {
    q: "1. Designing high-speed train noses inspired by the kingfisher's beak is an example of:",
    options: ["A. Genetic engineering", "B. Biomimicry", "C. Bioremediation", "D. Cryopreservation"],
    answer: 1,
    explanation: "Biomimicry adapts biological designs to engineering problems."
  },
  {
    q: "2. Which laboratory instrument provides the highest resolving power for observing viral capsids?",
    options: ["A. Compound light microscope", "B. Stereomicroscope", "C. Transmission electron microscope", "D. Hand lens"],
    answer: 2,
    explanation: "Electron beams have far shorter wavelengths than visible light, giving higher resolution."
  },
  {
    q: "3. In research ethics, modifying an experimental protocol to minimize animal pain and distress illustrates:",
    options: ["A. Replacement", "B. Reduction", "C. Refinement", "D. Replication"],
    answer: 2,
    explanation: "Refinement reduces pain and distress; replacement substitutes non-animal models; reduction lowers sample size."
  },
  {
    q: "4. Which symmetry allows an organism to be divided into equal halves along only one plane passing through the central axis?",
    options: ["A. Radial symmetry", "B. Bilateral symmetry", "C. Spherical symmetry", "D. Asymmetry"],
    answer: 1,
    explanation: "Bilateral symmetry yields left and right mirror halves along one plane."
  },
  {
    q: "5. Honeybee production and management for honey and beeswax is termed:",
    options: ["A. Sericulture", "B. Apiculture", "C. Pisciculture", "D. Mariculture"],
    answer: 1,
    explanation: "Apiculture is beekeeping; sericulture is silkworm farming."
  },
  {
    q: "6. A chick following the first moving object it sees shortly after hatching demonstrates:",
    options: ["A. Habituation", "B. Classical conditioning", "C. Imprinting", "D. Insight learning"],
    answer: 2,
    explanation: "Imprinting is rapid early attachment learning."
  },
  {
    q: "7. Which model explains enzyme catalysis as a flexible active site that molds around the substrate?",
    options: ["A. Lock-and-key model", "B. Induced-fit model", "C. Fluid-mosaic model", "D. Chemiosmotic model"],
    answer: 1,
    explanation: "Induced fit accounts for conformational adjustment upon binding."
  },
  {
    q: "8. A non-competitive inhibitor primarily reduces reaction rate by:",
    options: ["A. Competing directly for the active site", "B. Binding an allosteric site and altering enzyme conformation", "C. Lowering the pH of the substrate solution", "D. Increasing substrate solubility"],
    answer: 1,
    explanation: "Allosteric or non-competitive binding alters shape without competing at the active site."
  },
  {
    q: "9. Boiling an enzyme for several minutes permanently stops catalysis mainly because of:",
    options: ["A. Substrate depletion", "B. Denaturation of tertiary/quaternary structure", "C. Competitive feedback", "D. Reversible phosphorylation"],
    answer: 1,
    explanation: "Heat disrupts bonds maintaining the three-dimensional enzyme structure."
  },
  {
    q: "10. Which base pairing rule applies to a double-stranded DNA molecule?",
    options: ["A. A–U and G–C", "B. A–T and G–C", "C. A–G and T–C", "D. A–C and G–T"],
    answer: 1,
    explanation: "DNA pairs A with T and G with C."
  },
  {
    q: "11. During protein synthesis, the process that synthesizes mRNA from a DNA template is:",
    options: ["A. Translation", "B. Transcription", "C. Replication", "D. Transduction"],
    answer: 1,
    explanation: "Transcription copies DNA into RNA."
  },
  {
    q: "12. In a monohybrid cross between two heterozygous tall pea plants (Tt × Tt), what is the expected phenotypic ratio?",
    options: ["A. 1 : 1", "B. 9 : 3 : 3 : 1", "C. 3 : 1", "D. 1 : 2 : 1"],
    answer: 2,
    explanation: "Tt × Tt yields a 3 : 1 dominant-to-recessive phenotype ratio."
  },
  {
    q: "13. Which joint allows rotational movement, such as turning the head side to side?",
    options: ["A. Hinge joint", "B. Ball-and-socket joint", "C. Pivot joint", "D. Fixed suture"],
    answer: 2,
    explanation: "Pivot joints allow rotation around one axis."
  },
  {
    q: "14. Which structure connects skeletal muscle to bone?",
    options: ["A. Ligament", "B. Tendon", "C. Cartilage disc", "D. Synovial capsule"],
    answer: 1,
    explanation: "Tendons attach muscle to bone; ligaments connect bone to bone."
  },
  {
    q: "15. Fertilization of a human ovum normally takes place in the:",
    options: ["A. Ovary", "B. Cervix", "C. Fallopian (oviduct) tube", "D. Uterine wall"],
    answer: 2,
    explanation: "Fertilization typically occurs in the fallopian tube or oviduct."
  },
  {
    q: "16. Which factor is most likely to act as a density-independent limit on a population?",
    options: ["A. Interspecific competition for food", "B. Spread of a density-dependent parasite", "C. Severe wildfire or flash flood", "D. Territoriality among males"],
    answer: 2,
    explanation: "Weather and disasters affect populations regardless of density."
  },
  {
    q: "17. Carrying capacity (K) represents:",
    options: ["A. Maximum birth rate in the absence of limits", "B. Maximum population size a habitat can sustain over time", "C. Minimum viable breeding group", "D. Total biomass of decomposers only"],
    answer: 1,
    explanation: "K is the sustainable upper population limit for an environment."
  },
  {
    q: "18. Community-based forest protection and native seed conservation primarily support:",
    options: ["A. Biodiversity preservation", "B. Soil salinization", "C. Stratospheric ozone depletion", "D. Eutrophication"],
    answer: 0,
    explanation: "Habitat and seed conservation maintain biodiversity."
  },
  {
    q: "19. Using engineered bacteria to produce human insulin is an application of:",
    options: ["A. Recombinant DNA technology", "B. Traditional selective breeding", "C. Mechanical filtration", "D. Vernalization"],
    answer: 0,
    explanation: "Recombinant DNA inserts human genes into expression hosts."
  },
  {
    q: "20. Micropropagation (plant tissue culture) is especially valuable in agriculture for:",
    options: ["A. Generating genetically identical disease-free clones rapidly", "B. Increasing soil salinity tolerance via mutation only", "C. Replacing photosynthesis in mature trees", "D. Eliminating pollinators permanently"],
    answer: 0,
    explanation: "Tissue culture scales uniform, pathogen-screened plantlets."
  },
  {
    q: "21. Degrading petroleum spills using hydrocarbon-metabolizing microbes is called:",
    options: ["A. Bioleaching", "B. Bioremediation", "C. Pasteurization", "D. Nitrification"],
    answer: 1,
    explanation: "Bioremediation uses organisms to detoxify pollutants."
  },
  {
    q: "22. Anaerobic digestion of organic waste in a biodigester primarily yields:",
    options: ["A. Pure oxygen gas", "B. Biogas (rich in methane) and digestate fertilizer", "C. Sulfur dioxide", "D. Ozone"],
    answer: 1,
    explanation: "Anaerobic digestion produces methane-rich biogas and nutrient-rich digestate."
  },
  {
    q: "23. Which feature distinguishes prokaryotic bacteria from eukaryotic fungi?",
    options: ["A. Presence of ribosomes", "B. Absence of a membrane-bound nucleus", "C. Presence of a cell wall", "D. Ability to exchange genetic material"],
    answer: 1,
    explanation: "Prokaryotes lack a membrane-bound nucleus."
  },
  {
    q: "24. Retroviruses such as HIV store their genetic information as:",
    options: ["A. Double-stranded DNA only", "B. Single-stranded RNA that is reverse-transcribed into DNA", "C. Peptidoglycan rings", "D. Histone-bound plasmids"],
    answer: 1,
    explanation: "Retroviruses use reverse transcriptase to convert RNA genomes into DNA."
  },
  {
    q: "25. Which group of microorganisms is essential for converting atmospheric and organic nitrogen forms in soil nutrient cycling?",
    options: ["A. Nitrogen-fixing and nitrifying bacteria", "B. Prions only", "C. Viroids", "D. Malarial sporozoites"],
    answer: 0,
    explanation: "Nitrifying and nitrogen-fixing bacteria drive key nitrogen transformations."
  },
  {
    q: "26. In Gram staining, Gram-positive bacteria retain the crystal violet–iodine complex mainly due to:",
    options: ["A. A thick peptidoglycan cell wall", "B. An outer lipopolysaccharide membrane", "C. Lack of teichoic acids", "D. Absence of a plasma membrane"],
    answer: 0,
    explanation: "Thick peptidoglycan traps crystal violet during decolorization."
  },
  {
    q: "27. Where in a eukaryotic cell does glycolysis take place?",
    options: ["A. Mitochondrial matrix", "B. Cytosol (cytoplasm)", "C. Thylakoid lumen", "D. Inner mitochondrial cristae"],
    answer: 1,
    explanation: "Glycolysis is cytoplasmic."
  },
  {
    q: "28. Which stage of photosynthesis directly fixes CO₂ into an organic intermediate?",
    options: ["A. Photolysis of water", "B. Calvin cycle (light-independent reactions)", "C. Cyclic electron flow in PS I", "D. Substrate-level phosphorylation"],
    answer: 1,
    explanation: "RuBisCO fixes CO₂ in the Calvin cycle."
  },
  {
    q: "29. In aerobic respiration, the final electron acceptor of the electron transport chain is:",
    options: ["A. NADP⁺", "B. CO₂", "C. O₂", "D. Pyruvate"],
    answer: 2,
    explanation: "Oxygen accepts electrons to form water."
  },
  {
    q: "30. Compared with complete aerobic respiration, lactic acid fermentation in muscle cells:",
    options: ["A. Produces a much lower net ATP yield per glucose", "B. Occurs inside the mitochondrial matrix", "C. Generates CO₂ as a byproduct", "D. Requires molecular oxygen as the terminal acceptor"],
    answer: 0,
    explanation: "Fermentation yields far less ATP per glucose than oxidative phosphorylation."
  }
];

const TOTAL_MARKS = QUESTIONS.length * MARKS_PER_Q;