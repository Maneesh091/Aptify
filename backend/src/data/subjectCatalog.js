// Massive pre-defined catalog of everyday, academic, competitive, engineering, business, and practical subjects.
const RAW_CATALOG = [
  // Aptitude & Reasoning
  [
    'Quantitative Aptitude',
    'Numerical problem-solving for academics, placements, and competitive exams.',
    [
      'Percentages & Profit and Loss', 'Discount & Marked Price', 'Ratio, Proportion & Partnership',
      'Time, Speed & Distance', 'Trains, Boats & Streams', 'Time & Work and Pipes & Cisterns',
      'Simple & Compound Interest', 'Averages, Mixtures & Alligations', 'Number Systems, HCF & LCM',
      'Remainders & Divisibility Rules', 'Permutations & Combinations', 'Probability & Expected Value',
      'Linear & Quadratic Equations', 'Logarithms, Surds & Indices', 'Progressions (AP, GP, HP)',
      'Ages, Coins & Word Problems', 'Geometry, Mensuration & Area', 'Data Sufficiency & Quantitative Comparison',
    ],
  ],
  [
    'Logical Reasoning',
    'Deductive logic, analytical puzzles, patterns, and sequence solving.',
    [
      'Number & Alphabet Series', 'Coding and Decoding', 'Blood Relations & Family Trees',
      'Direction Sense & Distance', 'Syllogisms & Venn Diagrams', 'Linear & Circular Seating Arrangements',
      'Tabular & Grid Scheduling Puzzles', 'Order, Ranking & Comparisons', 'Clocks & Calendars',
      'Input-Output Machine Shifts', 'Statement, Assumptions & Conclusions', 'Courses of Action & Strong Arguments',
      'Cause, Effect & Decision Making', 'Cubes, Dice & Spatial Folding',
    ],
  ],
  [
    'Verbal Ability & English',
    'Reading comprehension, grammar accuracy, vocabulary, and workplace communication.',
    [
      'Reading Comprehension & Main Idea', 'Tone, Inference & Passage Summary', 'Sentence Correction & Error Spotting',
      'Tenses, Modals & Conditionals', 'Subject-Verb Agreement', 'Active & Passive Voice',
      'Direct & Indirect Speech', 'Synonyms, Antonyms & Roots', 'Idioms, Phrasal Verbs & Collocations',
      'Para Jumbles & Paragraph Completion', 'Fill in the Blanks & Cloze Passages', 'One-Word Substitution & Analogies',
      'Prepositions & Conjunctions Usage', 'Formal Emails & Workplace Writing',
    ],
  ],
  [
    'Data Interpretation & Visual Reasoning',
    'Analyzing charts, graphs, tables, and abstract spatial patterns.',
    [
      'Bar Graphs & Stacked Charts', 'Line Graphs & Growth Trends', 'Pie Charts & Percentage Shares',
      'Caselet & Mixed Table Interpretation', 'Radar & Scatter Plots', 'Mirror & Water Images',
      'Paper Folding & Cutting', 'Figure Series & Pattern Completion', 'Embedded Figures & Counting Triangles',
    ],
  ],
  [
    'Mental Ability & Puzzles',
    'Fast mental math, logic riddles, cryptarithmetic, and aptitude sprints.',
    [
      'Rapid Percentage & Fraction Conversions', 'Square Roots, Cube Roots & Estimation', 'Magic Squares & Number Grids',
      'Cryptarithmetic & Digit Puzzles', 'Truth-Tellers & Liars', 'Minimum Weighings & Crossing Puzzles',
      'Chessboard, Matchstick & Coin Puzzles', 'Pattern Recognition & IQ Sprints',
    ],
  ],

  // Computer Science & Engineering Core
  [
    'Data Structures & Algorithms',
    'Core data structures, algorithm paradigms, and asymptotic complexity.',
    [
      'Time & Space Complexity (Big-O, Recurrence)', 'Arrays, Prefix Sums & Sliding Window', 'Strings & Pattern Matching (KMP, Z)',
      'Two Pointers & Binary Search on Answers', 'Singly, Doubly & Circular Linked Lists', 'Stacks, Queues & Monotonic Deques',
      'Hashing, Maps & Bloom Filters', 'Binary Trees & Tree Traversals', 'Binary Search Trees & AVL/Red-Black Trees',
      'Heaps, Priority Queues & Top-K Problems', 'Tries & Segment Trees / Fenwick Trees', 'Graphs (BFS, DFS, Topological Sort)',
      'Shortest Paths (Dijkstra, Bellman-Ford, Floyd)', 'Minimum Spanning Trees (Kruskal, Prim)', 'Union-Find (Disjoint Set Union)',
      'Dynamic Programming (1D, 2D, Knapsack, LIS)', 'Greedy Algorithms & Interval Scheduling', 'Recursion, Backtracking & Bit Manipulation',
    ],
  ],
  [
    'Operating Systems',
    'Process management, scheduling, synchronization, deadlocks, memory, and storage.',
    [
      'OS Architecture, Kernels & System Calls', 'Processes, PCB & Context Switching', 'Threads (User vs Kernel) & Concurrency',
      'CPU Scheduling (FCFS, SJF, SRTF, Round Robin, MLFQ)', 'Critical Section, Mutex & Race Conditions', 'Semaphores & Classic Sync Problems',
      'Deadlocks (Prevention, Avoidance & Banker\'s)', 'Contiguous Memory, Fragmentation & Compaction', 'Paging, TLB & Multi-Level Page Tables',
      'Segmentation & Virtual Memory Concepts', 'Page Replacement (FIFO, LRU, Optimal, Clock)', 'Thrashing & Working Set Model',
      'File Systems, Inodes & Directory Allocation', 'Disk Scheduling (SCAN, C-SCAN, SSTF)', 'Interprocess Communication (Pipes, Shared Mem)',
    ],
  ],
  [
    'Database Management Systems',
    'Relational theory, SQL, normalization, transactions, concurrency, and indexing.',
    [
      'DBMS Architecture & Three-Schema Independence', 'ER Diagrams & Enhanced ER Modeling', 'Relational Algebra & Tuple Calculus',
      'SQL DDL, DML, Keys & Constraints', 'SQL Joins, Subqueries & Aggregations', 'Functional Dependencies & Closure',
      'Normalization (1NF, 2NF, 3NF, BCNF, 4NF)', 'Transactions, Schedules & ACID Properties', 'Serializability & Conflict Graphs',
      'Concurrency Control (2PL, Timestamp, MVCC)', 'Crash Recovery & Write-Ahead Logging (ARIES)', 'Indexing, Dense vs Sparse & Hashing',
      'B-Trees & B+ Trees Storage Internals', 'Query Optimization & Cost Estimation', 'NoSQL Models & Distributed Databases',
    ],
  ],
  [
    'Computer Networks',
    'Layered architectures, addressing, routing, transport protocols, and network security.',
    [
      'OSI 7-Layer & TCP/IP 4-Layer Models', 'Physical Media, Bandwidth & Latency', 'Data Link Framing, CRC & Error Control',
      'Sliding Window (Stop-and-Wait, Go-Back-N, SR)', 'MAC Layer, CSMA/CD, CSMA/CA & Ethernet', 'Switches, VLANs, ARP & STP',
      'IPv4 Addressing, CIDR & Subnetting', 'IPv6 Addressing & Transition Mechanisms', 'ICMP, NAT & Fragmentation',
      'Routing Algorithms (Distance Vector, Link State, BGP)', 'UDP Header & Stateless Transport', 'TCP Three-Way Handshake & Connection Teardown',
      'TCP Flow Control & Congestion Control (AIMD)', 'DNS, DHCP & Email Protocols (SMTP, IMAP)', 'HTTP/1.1, HTTP/2, HTTP/3 & TLS Handshake',
    ],
  ],
  [
    'Computer Organization & Architecture',
    'Digital logic, CPU pipelines, instruction sets, caches, and I/O organization.',
    [
      'Number Representations (2\'s Complement, IEEE 754)', 'Instruction Set Architecture & Addressing Modes', 'ALU Design & Control Unit (Hardwired/Micro)',
      'Instruction Pipelining & Structural/Data Hazards', 'Branch Prediction & Speculative Execution', 'Cache Mapping (Direct, Associative, Set-Assoc)',
      'Cache Replacement & Write Policies', 'Virtual Memory & MMU Hardware', 'Interrupts, DMA & I/O Buses', 'RISC vs CISC & Multicore Coherence',
    ],
  ],
  [
    'Compiler Design & Theory of Computation',
    'Automata theory, formal grammars, parsing, and code optimization.',
    [
      'Deterministic & Non-Deterministic Automata (DFA/NFA)', 'Regular Expressions & Pumping Lemma', 'Context-Free Grammars & Ambiguity',
      'Pushdown Automata & Turing Machines', 'Decidability, Halting Problem & P vs NP', 'Lexical Analysis & Tokenization',
      'Top-Down Parsing (LL(1), FIRST & FOLLOW)', 'Bottom-Up Parsing (LR, SLR, LALR)', 'Syntax-Directed Translation & ASTs',
      'Intermediate Code (Three-Address Code)', 'Register Allocation & Dead Code Elimination',
    ],
  ],
  [
    'Object-Oriented Programming',
    'Core OOP modeling, relationships, design principles, and architecture patterns.',
    [
      'Classes, Objects, Fields & Methods', 'Encapsulation & Access Modifiers', 'Inheritance Types & Diamond Problem',
      'Compile-Time vs Runtime Polymorphism', 'Abstraction, Abstract Classes & Interfaces', 'Association, Aggregation & Composition',
      'Constructors, Copy Constructors & Destructors', 'SOLID Design Principles', 'Creational Patterns (Singleton, Factory, Builder)',
      'Structural Patterns (Adapter, Decorator, Proxy)', 'Behavioral Patterns (Observer, Strategy, Command)', 'Exception Handling & Resource Management',
    ],
  ],
  [
    'System Design & Architecture',
    'Scalable distributed architecture, caching, messaging, storage, and resilience.',
    [
      'Latency, Throughput & SLA Calculations', 'Vertical vs Horizontal Scaling & Stateless Design', 'Load Balancers (L4 vs L7) & Health Checks',
      'Consistent Hashing & Partitioning', 'Caching Layers (Redis, CDN) & Eviction (LRU/LFU)', 'Cache-Aside, Write-Through & Write-Back',
      'Database Replication, Read Replicas & Sharding', 'Message Queues (Kafka, RabbitMQ) & Pub/Sub', 'Rate Limiting (Token Bucket, Sliding Window)',
      'API Gateways, BFF & Service Discovery', 'CAP Theorem, PACELC & Eventual Consistency', 'Idempotency, Retries & Circuit Breakers',
      'Designing URL Shortener, Chat, Feed & Search',
    ],
  ],
  [
    'Distributed Systems & Microservices',
    'Consensus protocols, fault tolerance, distributed clocks, and service orchestration.',
    [
      'Logical Clocks, Lamport Timestamps & Vector Clocks', 'Distributed Consensus (Paxos & Raft)', 'Leader Election & Split-Brain Prevention',
      'Two-Phase Commit (2PC) & Saga Pattern', 'Event Sourcing & CQRS', 'gRPC, Protocol Buffers & Async Messaging',
      'Distributed Tracing, Metrics & Structured Logging', 'Zero-Downtime Deployments & Feature Flags',
    ],
  ],
  [
    'Software Engineering & Testing',
    'Software development lifecycles, testing pyramids, quality metrics, and Agile.',
    [
      'SDLC Models (Agile, Scrum, Kanban, V-Model)', 'Requirements Engineering & User Stories', 'Estimation, Velocity & Sprint Planning',
      'Unit, Integration, System & Acceptance Testing', 'Black-Box, White-Box & Boundary Testing', 'Mocking, Stubs & Test-Driven Development (TDD)',
      'Code Reviews, Static Analysis & Maintainability', 'Coupling, Cohesion & Modular Design',
    ],
  ],
  [
    'Cybersecurity & Cryptography',
    'Threat defense, encryption math, web app vulnerabilities, and identity security.',
    [
      'CIA Triad, Threat Modeling & Attack Surface', 'Symmetric Ciphers (AES, ChaCha20, Modes)', 'Asymmetric Crypto (RSA, ECC, Diffie-Hellman)',
      'Cryptographic Hashes, Salts & HMAC', 'Digital Signatures, Certificates & PKI', 'OWASP Top 10 (SQLi, XSS, CSRF, SSRF)',
      'Broken Access Control & Insecure Deserialization', 'Authentication, OAuth 2.0, OIDC & Passkeys', 'Network Defense (Firewalls, IDS/IPS, Zero Trust)',
      'Social Engineering, Phishing & Incident Response',
    ],
  ],
  [
    'Cloud Computing & DevOps',
    'Virtualization, containers, Kubernetes, CI/CD automation, and cloud architecture.',
    [
      'Cloud Models (IaaS, PaaS, SaaS, Serverless)', 'IAM, VPC Networking & Security Groups', 'Object Storage, Block Storage & CDNs',
      'Docker Images, Layers, Volumes & Networks', 'Docker Compose & Multi-Stage Builds', 'Kubernetes Architecture (Pods, Services, Ingress)',
      'Deployments, ConfigMaps, Secrets & HPA', 'CI/CD Pipelines (GitHub Actions, Runners)', 'Infrastructure as Code (Terraform Concepts)',
      'Monitoring, Prometheus, Grafana & Alerting',
    ],
  ],
  [
    'Machine Learning & Deep Learning',
    'Statistical learning, model evaluation, neural networks, and modern architectures.',
    [
      'Supervised vs Unsupervised vs Reinforcement Learning', 'Linear & Polynomial Regression & Gradient Descent', 'Logistic Regression & Decision Boundaries',
      'Bias-Variance Trade-off & Regularization (L1/L2)', 'Cross-Validation & Hyperparameter Tuning', 'Evaluation Metrics (Precision, Recall, F1, AUC)',
      'Support Vector Machines & Kernel Trick', 'Decision Trees, Random Forests & XGBoost', 'K-Means, Hierarchical Clustering & DBSCAN',
      'PCA, SVD & Feature Engineering', 'Neural Networks, Activations & Backpropagation', 'CNNs (Convolutions, Pooling) for Vision',
      'RNNs, LSTMs & Sequence Modeling', 'Transformers, Self-Attention & Positional Encoding',
    ],
  ],
  [
    'Generative AI, NLP & LangChain',
    'Large language models, embeddings, retrieval-augmented generation, and agents.',
    [
      'Tokenization, BPE & Context Windows', 'Word Embeddings & Vector Similarity Search', 'Prompt Engineering (Zero/Few-Shot, CoT)',
      'Structured JSON Outputs & Function Calling', 'Retrieval-Augmented Generation (RAG) & Chunking', 'LangChain Runnables (LCEL) & Chains',
      'Fine-Tuning, LoRA & Quantization Basics', 'AI Agents, Tool Use & Evaluation / Guardrails',
    ],
  ],
  [
    'Data Science & Statistics',
    'Exploratory data analysis, hypothesis testing, pandas workflows, and visualization.',
    [
      'Descriptive Stats (Mean, Median, IQR, Skewness)', 'Probability Distributions (Normal, Binomial, Poisson)', 'Bayes\' Theorem & Conditional Probability',
      'Sampling Methods & Central Limit Theorem', 'Hypothesis Testing (p-Value, t-Test, Chi-Square)', 'A/B Testing & Statistical Power',
      'Data Cleaning, Imputation & Outlier Handling', 'Correlation vs Causation & Regression Pitfalls',
    ],
  ],
  [
    'Mobile App Development',
    'Native and cross-platform Android, iOS, state management, and mobile UX.',
    [
      'Activity & Fragment Lifecycle (Android)', 'Jetpack Compose & Declarative UI', 'React Native Bridge, Navigation & Performance',
      'Flutter Widgets, State & Async Streams', 'Offline Storage (SQLite, Room) & Sync', 'Push Notifications, Deep Links & Permissions',
      'Mobile Battery, Network & Memory Profiling',
    ],
  ],
  [
    'Internet of Things & Embedded Systems',
    'Microcontrollers, sensors, real-time OS, and low-power edge protocols.',
    [
      'Microcontrollers vs Microprocessors (ARM, ESP32)', 'GPIO, PWM, ADC & Hardware Interrupts', 'Serial Buses (UART, I2C, SPI, CAN)',
      'Real-Time Operating Systems (FreeRTOS Tasks)', 'IoT Protocols (MQTT, CoAP, BLE, Zigbee)', 'Edge Computing & Low-Power Sleep Modes',
    ],
  ],

  // Programming Languages & Web Tech
  [
    'Python Programming',
    'Python core syntax, data structures, functional tools, async, and ecosystem.',
    [
      'Variables, Mutability & Built-in Types', 'Lists, Tuples, Sets, Dicts & Slicing', 'List, Set & Dict Comprehensions',
      'Functions, *args/**kwargs & Scope (LEGB)', 'Closures, Lambdas & Decorators', 'Iterators, Generators & yield',
      'OOP in Python, Inheritance & Dunder Methods', 'Dataclasses, Pydantic & Type Hints', 'Exception Handling & Context Managers (with)',
      'File I/O, JSON & Pathlib', 'GIL, Multithreading, Multiprocessing & AsyncIO', 'Virtual Environments, Packaging & Pytest',
    ],
  ],
  [
    'Java Programming',
    'Java language fundamentals, JVM memory, generics, streams, and concurrency.',
    [
      'JVM, JRE, JDK & Bytecode Execution', 'Primitives, Wrapper Classes & Autoboxing', 'String Pool, StringBuilder & Immutability',
      'OOP, Abstract Classes, Interfaces & Sealed Classes', 'Collections Framework (ArrayList, HashMap, TreeMap)', 'equals/hashCode Contract & Comparators',
      'Generics, Wildcards & Type Erasure', 'Lambda Expressions, Optional & Streams API', 'Multithreading, synchronized, volatile & Locks',
      'ExecutorService & CompletableFuture', 'Checked vs Unchecked Exceptions & Try-With-Resources', 'Java Records & Modern Java Features',
    ],
  ],
  [
    'C & C++ Programming',
    'Low-level memory, pointers, STL containers, move semantics, and templates.',
    [
      'Pointers, Pointer Arithmetic & Dynamic Memory', 'Memory Layout (Stack, Heap, BSS, Data)', 'Structs, Unions, Bitfields & Enums',
      'References, const Correctness & RAII', 'Smart Pointers (unique_ptr, shared_ptr, weak_ptr)', 'Move Semantics, Rvalue References & Rule of Five',
      'Virtual Functions, Vtables & Polymorphism', 'Templates, Concepts & Compile-Time Polymorphism', 'STL Containers, Iterators & Algorithms',
      'Preprocessors, Header Guards & Linking Errors',
    ],
  ],
  [
    'JavaScript & TypeScript',
    'Modern JS engine mechanics, async flow, DOM, and TypeScript type safety.',
    [
      'var, let, const, TDZ & Hoisting', 'Closures, Lexical Environment & Currying', 'Prototypes, Inheritance & `this` Binding',
      'call, apply, bind & Arrow Functions', 'Event Loop, Call Stack, Microtasks & Macrotasks', 'Promises, Promise.all/race & Async/Await',
      'Destructuring, Spread, Rest & Optional Chaining', 'Map, Set, Array Methods (map/filter/reduce)', 'ES Modules vs CommonJS & Event Delegation',
      'TypeScript Interfaces, Type Aliases & Unions', 'TypeScript Generics, Utility Types & Narrowing',
    ],
  ],
  [
    'React & Frontend Development',
    'Component architecture, React hooks, routing, CSS layout, and performance.',
    [
      'Semantic HTML5, Forms & Accessibility (ARIA)', 'CSS Flexbox, Grid & Responsive Media Queries', 'CSS Variables, Animations & Stacking Context',
      'JSX, Virtual DOM & Reconciliation Keys', 'useState, useEffect & Hook Rules', 'useRef, useMemo, useCallback & Custom Hooks',
      'Context API vs External State Management', 'React Router Navigation & Protected Routes', 'Controlled Forms, Validation & Debouncing',
      'Code Splitting, Lazy Loading & Web Vitals',
    ],
  ],
  [
    'Node.js & Backend APIs',
    'Express APIs, middleware, authentication, security, and error handling.',
    [
      'Node.js Event Loop & Streams / Buffers', 'Express Routing, Middleware & Error Handlers', 'RESTful API Design, Idempotency & Status Codes',
      'Input Validation, Pagination & Rate Limiting', 'Password Hashing (bcrypt) & Timing Attacks', 'JWT Cookies, Sessions & Refresh Tokens',
      'CORS, Helmet & Security Headers', 'MongoDB Mongoose Schemas, Indexes & Populate', 'File Uploads, Emails & Background Jobs',
    ],
  ],
  [
    'SQL & Data Engineering',
    'Complex analytical SQL queries, window functions, ETL, and query tuning.',
    [
      'SELECT, WHERE, ORDER BY & Pattern Matching', 'INNER, LEFT, RIGHT, FULL & SELF Joins', 'GROUP BY, HAVING & Multi-Level Aggregations',
      'Scalar vs Correlated Subqueries', 'Common Table Expressions (CTEs) & Recursive CTEs', 'Window Functions (ROW_NUMBER, RANK, DENSE_RANK)',
      'Running Totals, LAG, LEAD & Partition Frames', 'CASE Expressions, COALESCE & Null Pitfalls', 'Views, Materialized Views & Stored Procedures',
      'EXPLAIN Plans, Composite Indexes & ETL Pipelines',
    ],
  ],
  [
    'Linux & Shell Scripting',
    'Command-line mastery, permissions, processes, networking tools, and Bash.',
    [
      'File Navigation, Symlinks & File Descriptors', 'Permissions (chmod, chown, umask & SUID)', 'Processes, Signals, ps, top & systemd',
      'Pipes, Redirection, grep, sed & awk', 'Text Searching, find & Compression (tar/gzip)', 'SSH Keys, SCP & Network Debugging (curl, ss)',
      'Bash Variables, Loops, Conditionals & Exit Codes', 'Cron Jobs & Environment Configuration',
    ],
  ],
  [
    'Git & Developer Workflows',
    'Version control internals, branching strategies, conflict resolution, and collaboration.',
    [
      'Git Objects (Blobs, Trees, Commits & HEAD)', 'Stage, Commit, Diff, Log & Stash', 'Branching, Fast-Forward vs Merge Commits',
      'Rebase, Interactive Rebase & Cherry-Pick', 'Reset (Soft/Mixed/Hard) vs Revert', 'Resolving Merge Conflicts Cleanly',
      'Pull Requests, Code Review & Trunk-Based Dev', 'Gitignore, Submodules & Git Hooks',
    ],
  ],

  // Electronics, Mechanical, Civil & Core Engineering
  [
    'Digital Electronics & Logic Design',
    'Boolean algebra, combinational/sequential circuits, FSMs, and timing.',
    [
      'Number Systems, Binary & Gray Codes', 'Boolean Algebra, De Morgan\'s & K-Maps', 'Logic Gates & Universal Gates (NAND/NOR)',
      'Multiplexers, Demux, Encoders & Decoders', 'Adders, Subtractors & Comparators', 'Latches vs Flip-Flops (SR, JK, D, T)',
      'Counters, Shift Registers & Ring Counters', 'Finite State Machines (Mealy vs Moore)', 'Setup/Hold Time, Timing Violations & ADC/DAC',
    ],
  ],
  [
    'Electrical & Analog Circuits',
    'Circuit laws, AC/DC analysis, diodes, transistors, op-amps, and machines.',
    [
      'Ohm\'s Law, KCL, KVL & Nodal/Mesh Analysis', 'Thevenin, Norton & Superposition Theorems', 'Transient RL, RC & RLC Circuits',
      'AC Phasors, Impedance & Power Factor', 'Resonance & Three-Phase Power Systems', 'Diodes, Rectifiers, Zener & Voltage Regulators',
      'BJT & MOSFET Biasing & Amplifiers', 'Op-Amp Circuits (Inverting, Integrator, Comparator)', 'Transformers, Induction & DC Machines',
    ],
  ],
  [
    'Signals, Systems & Control',
    'Continuous/discrete signals, transforms, frequency response, and feedback control.',
    [
      'Signal Classification & LTI Systems', 'Convolution & Impulse Response', 'Fourier Series & Fourier Transform',
      'Laplace Transform & Z-Transform', 'Sampling Theorem & Aliasing', 'Transfer Functions, Poles, Zeros & Stability',
      'Routh-Hurwitz, Root Locus & Bode Plots', 'PID Controllers & State-Space Analysis',
    ],
  ],
  [
    'Mechanical Engineering Basics',
    'Statics, dynamics, thermodynamics, fluid mechanics, and strength of materials.',
    [
      'Statics, Free Body Diagrams & Friction', 'Stress, Strain, Young\'s Modulus & Mohr\'s Circle', 'Bending Moment & Shear Force Diagrams',
      'Laws of Thermodynamics & Entropy', 'Heat Engines, Carnot, Otto & Diesel Cycles', 'Fluid Statics, Bernoulli\'s Equation & Reynolds No.',
      'Conduction, Convection & Radiation Heat Transfer', 'Gears, Cams, Bearings & Manufacturing Processes',
    ],
  ],
  [
    'Civil Engineering Fundamentals',
    'Structural mechanics, concrete design, geotechnical engineering, and surveying.',
    [
      'Types of Loads, Beams & Trusses', 'Concrete Mix, Cement Properties & RCC Basics', 'Soil Mechanics, Permeability & Bearing Capacity',
      'Surveying, Leveling & Contouring', 'Open Channel Flow & Hydrology Basics', 'Transportation & Highway Geometric Design',
    ],
  ],

  // School & University Sciences & Math
  [
    'Mathematics',
    'Comprehensive school and college math from algebra to calculus and vectors.',
    [
      'Sets, Relations & Functions', 'Complex Numbers & Argand Plane', 'Matrices, Determinants & Rank',
      'Eigenvalues, Eigenvectors & Vector Spaces', 'Limits, Continuity & Differentiability', 'Applications of Derivatives (Maxima/Minima)',
      'Indefinite & Definite Integration', 'Ordinary Differential Equations', 'Trigonometric Ratios, Identities & Inverse',
      'Straight Lines, Circles & Conic Sections', 'Vectors & 3D Lines/Planes', 'Mean, Median, Variance & Standard Deviation',
    ],
  ],
  [
    'Discrete Mathematics',
    'Logic, proof methods, combinatorics, graph theory, and algebraic structures.',
    [
      'Propositional Logic & Truth Tables', 'Predicates, Quantifiers & Rules of Inference', 'Mathematical Induction & Pigeonhole Principle',
      'Relations (Equivalence, Partial Order & Hasse)', 'Graph Theory (Euler, Hamilton, Planar, Coloring)', 'Trees, Spanning Trees & Graph Isomorphism',
      'Modular Arithmetic & Chinese Remainder Theorem', 'Groups, Rings, Fields & Lattices',
    ],
  ],
  [
    'Physics',
    'Mechanics, heat, waves, electricity, magnetism, optics, and modern physics.',
    [
      'Units, Dimensions & Vector Algebra', '1D & 2D Kinematics and Projectile Motion', 'Newton\'s Laws, Friction & Circular Motion',
      'Work, Power, Energy & Collisions', 'Center of Mass & Rotational Dynamics', 'Gravitation, Kepler\'s Laws & Escape Velocity',
      'Properties of Matter, Elasticity & Surface Tension', 'Thermal Expansion, Calorimetry & Kinetic Theory', 'Waves, Doppler Effect & Standing Waves',
      'Electrostatics, Gauss\'s Law & Capacitors', 'Current Electricity & Kirchhoff\'s Rules', 'Magnetism, Lorentz Force & Faraday\'s Law',
      'Ray Optics (Mirrors, Lenses & Prisms)', 'Wave Optics (Interference, Diffraction & Polarization)', 'Photoelectric Effect, Bohr Atom & Nuclear Physics',
    ],
  ],
  [
    'Chemistry',
    'Physical, inorganic, organic, and everyday chemical principles.',
    [
      'Mole Concept, Stoichiometry & Limiting Reagent', 'Atomic Structure & Quantum Numbers', 'Periodic Trends (IE, Electronegativity, Size)',
      'Chemical Bonding, VSEPR & Hybridization', 'States of Matter & Ideal Gas Laws', 'Thermochemistry, Enthalpy & Gibbs Free Energy',
      'Chemical & Ionic Equilibrium (pH, Buffers, Ksp)', 'Redox Reactions & Electrochemistry (Nernst)', 'Chemical Kinetics & Rate Laws',
      'Coordination Compounds & Metallurgy', 'Organic Nomenclature (IUPAC) & Isomerism', 'Reaction Mechanisms (SN1, SN2, E1, E2)',
      'Hydrocarbons, Alcohols, Aldehydes & Carboxylic Acids', 'Polymers, Biomolecules & Everyday Chemistry',
    ],
  ],
  [
    'Biology & Genetics',
    'Cell biology, genetics, evolution, plant/animal physiology, and biotechnology.',
    [
      'Cell Organelles, Membranes & Transport', 'Mitosis, Meiosis & Cell Cycle', 'DNA Replication, Transcription & Translation',
      'Mendelian Genetics & Pedigree Analysis', 'Mutations, Chromosomal Disorders & Gene Regulation', 'Enzymes, Respiration (Glycolysis, Krebs) & ATP',
      'Photosynthesis (Light & Calvin Cycle)', 'Plant Hormones & Transport Systems', 'Evolution, Speciation & Hardy-Weinberg',
      'Biotechnology (PCR, CRISPR, Recombinant DNA)', 'Biodiversity, Food Chains & Biogeochemical Cycles',
    ],
  ],
  [
    'Human Anatomy & Physiology',
    'Organ systems, homeostasis, neurology, immunity, and physiological mechanisms.',
    [
      'Musculoskeletal System & Joints', 'Cardiovascular System, Heart Cycle & Blood Groups', 'Respiratory Mechanics & Gas Exchange',
      'Digestive Enzymes & Nutrient Absorption', 'Renal System, Nephron & Osmoregulation', 'Nervous System, Neurons & Synapses',
      'Endocrine Glands & Hormone Feedback Loops', 'Innate vs Adaptive Immunity & Antibodies',
    ],
  ],
  [
    'Astronomy & Space Science',
    'Solar system, stellar lifecycles, orbital physics, and modern space exploration.',
    [
      'Solar System Planets, Moons & Asteroids', 'Orbits, Satellites & Space Missions', 'Star Formation, Supernovae & Black Holes',
      'Galaxies, Redshift & Big Bang Cosmology', 'Telescopes, Exoplanets & Astrobiology',
    ],
  ],
  [
    'Environmental Science & Ecology',
    'Ecosystems, pollution control, climate science, and sustainable living.',
    [
      'Ecosystem Structure, Energy Flow & Pyramids', 'Biodiversity Conservation & Endangered Species', 'Air, Water & Soil Pollution & Remediation',
      'Greenhouse Effect, Global Warming & Paris Goals', 'Solar, Wind, Hydro & Renewable Transitions', 'Waste Management, Recycling & Circular Economy',
    ],
  ],

  // Commerce, Finance, Economics & Law
  [
    'Economics',
    'Microeconomics, macroeconomics, trade, fiscal/monetary policy, and growth.',
    [
      'Scarcity, Opportunity Cost & Production Frontier', 'Demand, Supply, Elasticity & Consumer Surplus', 'Market Structures (Monopoly, Oligopoly, Perfect)',
      'Game Theory & Market Failures / Externalities', 'GDP, GNP & National Income Accounting', 'Inflation, Deflation & Unemployment Types',
      'Monetary Policy & Central Banking Tools', 'Fiscal Policy, Budget Deficits & Multipliers', 'International Trade, Tariffs & Exchange Rates',
    ],
  ],
  [
    'Personal Finance & Investing',
    'Practical budgeting, taxes, insurance, banking, credit, and long-term wealth.',
    [
      '50/30/20 Budgeting & Cash Flow Tracking', 'Emergency Funds & Inflation Protection', 'Bank Accounts, UPI/Wire & Fixed Deposits',
      'Credit Cards, Credit Scores & Debt Snowball/Avalanche', 'Home, Auto & Education Loan EMI Calculations', 'Term Life & Health Insurance Essentials',
      'Compound Interest & Retirement Planning', 'Index Funds, Mutual Funds, ETFs & SIPs', 'Stocks, Bonds, Dividends & Asset Allocation',
      'Income Tax Slabs, Deductions & Capital Gains', 'Avoiding Financial Scams & Predatory Loans',
    ],
  ],
  [
    'Accounting & Financial Statements',
    'Double-entry bookkeeping, balance sheets, cash flows, ratios, and auditing.',
    [
      'Accounting Principles (GAAP/IFRS) & Double Entry', 'Journal Entries, Ledgers & Trial Balance', 'Income Statement (P&L) & Revenue Recognition',
      'Balance Sheet (Assets, Liabilities, Equity)', 'Cash Flow Statement (Operating, Investing, Fin.)', 'Depreciation Methods (SLM vs WDV) & Inventory (FIFO)',
      'Financial Ratios (Liquidity, ROE, Debt-to-Equity)', 'Cost Accounting, Break-Even & Variance Analysis', 'Internal Controls & Auditing Basics',
    ],
  ],
  [
    'Business & Management',
    'Strategy, organizational leadership, operations, product management, and startups.',
    [
      'SWOT, Porter\'s Five Forces & Competitive Strategy', 'Product Management & Prioritization (RICE, MoSCoW)', 'Startup Metrics (CAC, LTV, Churn, Unit Economics)',
      'Project Management & Critical Path Method', 'Operations, Lean & Supply Chain Optimization', 'Organizational Culture, Motivation & Leadership',
      'Conflict Resolution, Feedback & Delegation', 'Business Ethics & Corporate Governance',
    ],
  ],
  [
    'Marketing & Digital Growth',
    'Branding, consumer psychology, SEO, paid funnels, and retention.',
    [
      'STP (Segmentation, Targeting, Positioning) & 4Ps', 'Consumer Buying Behavior & Funnel Stages', 'SEO, Content Marketing & Copywriting Hooks',
      'Performance Marketing (CTR, CPC, CPA, ROAS)', 'Email Lifecycle, Retention & Referral Loops', 'Social Media Strategy & Brand Storytelling',
    ],
  ],
  [
    'Law, Civics & Digital Rights',
    'Constitutional fundamentals, contracts, consumer rights, and cyber laws.',
    [
      'Fundamental Rights, Duties & Rule of Law', 'Parliament, Judiciary & Separation of Powers', 'Basics of Contracts, Agreements & Liability',
      'Consumer Protection & Everyday Legal Rights', 'Copyright, Trademarks & Patent Fundamentals', 'Data Privacy, GDPR Concepts & Cybercrime Laws',
      'Traffic Laws, Road Safety & Civic Duties',
    ],
  ],

  // Humanities & General Knowledge
  [
    'World & Modern History',
    'Major civilizations, revolutions, world wars, and modern geopolitics.',
    [
      'Ancient Civilizations (Mesopotamia, Egypt, Indus)', 'Classical Greece, Rome & Silk Road Trade', 'Medieval Empires, Renaissance & Scientific Rev.',
      'Industrial Revolution & Colonialism', 'French, American & Russian Revolutions', 'World War I & Interwar Period',
      'World War II & Formation of the UN', 'Cold War, Decolonization & Space Race', 'Modern Indian History & Freedom Struggle',
    ],
  ],
  [
    'World Geography',
    'Continents, rivers, climate systems, resources, and human geography.',
    [
      'Continents, Oceans, Straits & Mountain Ranges', 'Major Rivers, Lakes, Deserts & Plateaus', 'Atmosphere Layers, Winds & Ocean Currents',
      'Climate Zones, Monsoons & El Nino', 'Earthquakes, Volcanoes & Plate Tectonics', 'Maps, Latitudes, Longitudes & Time Zones',
      'World Capitals, Currencies & Demographics',
    ],
  ],
  [
    'Psychology & Critical Thinking',
    'Cognitive biases, memory, learning science, behavior, and emotional intelligence.',
    [
      'Cognitive Biases & Logical Fallacies', 'Memory Systems (Working, Long-Term & Spaced Rep.)', 'Classical & Operant Conditioning',
      'Motivation, Habits & Procrastination Science', 'Emotional Intelligence & Empathy', 'Stress Psychology & Growth Mindset',
      'Decision Making Under Uncertainty',
    ],
  ],
  [
    'General Knowledge & Current Affairs',
    'Inventions, science milestones, arts, sports, awards, and global affairs.',
    [
      'Great Inventions & Nobel-Winning Discoveries', 'Global Organizations (UN, IMF, WHO, UNESCO)', 'Literature Classics, Authors & Awards',
      'Music, Architecture & World Heritage Sites', 'Major Sports Tournaments & Olympic History', 'Everyday Science Behind Common Phenomena',
    ],
  ],

  // Everyday Practical Life, Career & Wellness
  [
    'Digital Literacy & Office Tools',
    'Everyday spreadsheets, presentations, productivity shortcuts, and online hygiene.',
    [
      'Spreadsheet Basics & Essential Formulas (SUM, AVERAGE, IF)', 'Lookup Formulas (VLOOKUP, XLOOKUP, INDEX-MATCH)', 'Pivot Tables, Conditional Formatting & Charts',
      'Document Formatting, Styles & Clean Layouts', 'Slide Design & Data Storytelling', 'Browser, OS Keyboard Shortcuts & File Organization',
      'Password Managers, 2FA & Phishing Detection', 'Cloud Drives, Sharing Permissions & Backups',
    ],
  ],
  [
    'Communication & Public Speaking',
    'Articulation, active listening, presentation craft, negotiation, and writing.',
    [
      'Structuring Speeches & Executive Summaries', 'Active Listening & Clarifying Questions', 'Body Language, Vocal Pacing & Stage Confidence',
      'Persuasive Storytelling & Framing Data', 'Difficult Conversations & Constructive Feedback', 'Cross-Cultural & Remote Team Communication',
    ],
  ],
  [
    'Career, Resume & Interview Prep',
    'Job search strategy, behavioral interviewing, negotiation, and workplace habits.',
    [
      'Crafting Quantified Resume Impact Bullets', 'STAR Framework for Behavioral Questions', 'Answering "Tell Me About Yourself" & Weaknesses',
      'Handling Conflict, Failure & Leadership Questions', 'Group Discussions & Case Interview Structuring', 'Salary Negotiation & Offer Evaluation',
      'Time Management, Deep Work & First 90 Days',
    ],
  ],
  [
    'Health, Nutrition & First Aid',
    'Everyday nutrition, fitness, sleep hygiene, mental wellness, and emergency response.',
    [
      'Macronutrients (Protein, Carbs, Healthy Fats)', 'Vitamins, Minerals & Reading Food Labels', 'Hydration, Electrolytes & Metabolic Health',
      'Sleep Cycles, Circadian Rhythm & Recovery', 'Strength, Cardio & Mobility Fundamentals', 'First Aid for Burns, Cuts, Fractures & Choking',
      'CPR Basics & Emergency Triage Steps', 'Desk Ergonomics, Eye Care & Burnout Prevention',
    ],
  ],
  [
    'Culinary Science & Everyday Living',
    'Practical home skills, food safety, cooking chemistry, and sustainable habits.',
    [
      'Food Safety, Storage & Cross-Contamination', 'Cooking Methods (Sauteing, Braising, Baking, Roasting)', 'Flavor Balancing (Salt, Acid, Fat, Heat)',
      'Home Energy Saving & Appliance Efficiency', 'Travel Planning, Budgeting & Document Readiness',
    ],
  ],
  [
    'Design, UI/UX & Creativity',
    'Visual hierarchy, color theory, typography, usability heuristics, and wireframing.',
    [
      'Color Theory, Contrast & Accessibility (WCAG)', 'Typography Pairing, Scale & Readability', 'Layout Grids, Whitespace & Visual Hierarchy',
      'Nielsen Usability Heuristics & Affordances', 'User Flows, Wireframing & Micro-Interactions', 'Photography Composition (Rule of Thirds, Lighting)',
    ],
  ],
];

export const SUBJECT_CATALOG = RAW_CATALOG.map(([name, description, subtopics]) => ({
  name,
  description,
  subtopics,
}));

export function normalizeSlug(label = '') {
  return String(label)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Finds an exact catalog match (case-insensitive) for validation or subtopic enrichment.
export function findCatalogSubject(name = '') {
  const key = normalizeSlug(name);
  return SUBJECT_CATALOG.find((s) => normalizeSlug(s.name) === key) || null;
}
