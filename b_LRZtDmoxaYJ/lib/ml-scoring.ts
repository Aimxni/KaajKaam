// ═══════════════════════════════════════════════════════════════════════════
// ML-Powered ATS Scoring Engine v2
// TF-IDF + Cosine Similarity + N-grams + Fuzzy Matching + Stemming
// + Context-Aware Scoring + Section Detection
// ═══════════════════════════════════════════════════════════════════════════

// ── Skill synonyms & alias map ─────────────────────────────────────────────
// Comprehensive skill dictionary covering all major fields.
// Each key maps to an array of known synonyms, abbreviations, and related tools.

const SKILL_SYNONYMS: Record<string, string[]> = {

  // ═══════════════════════════════════════════════════════════════════════
  // PROGRAMMING LANGUAGES
  // ═══════════════════════════════════════════════════════════════════════
  c:          ["c language", "c programming", "ansi c", "gnu c", "c99", "c11"],
  cpp:        ["c++", "cplusplus", "c plus plus", "c++11", "c++14", "c++17", "c++20"],
  csharp:     ["c#", "c sharp", "dotnet", ".net", "asp.net", ".net core", "dotnet core"],
  java:       ["jdk", "jvm", "j2ee", "jee", "java8", "java11", "java17", "java21", "openjdk", "java se"],
  python:     ["python3", "python2", "cpython", "ipython", "py", "anaconda"],
  javascript: ["js", "ecmascript", "es6", "es2015", "es2016", "es2017", "es2020", "es2021", "vanilla js"],
  typescript: ["ts", "tsc", "type script"],
  ruby:       ["rb", "ruby on rails", "ror", "jruby"],
  go:         ["golang", "go lang", "go programming"],
  rust:       ["rustlang", "rust lang"],
  kotlin:     ["kotlinlang", "kotlin jvm", "kotlin multiplatform"],
  swift:      ["swiftui", "ios development", "swift programming"],
  php:        ["php8", "php7", "laravel", "symfony", "codeigniter", "wordpress php"],
  r:          ["rstudio", "r programming", "r language", "r studio", "cran"],
  scala:      ["play framework", "akka", "scala programming"],
  perl:       ["perl programming", "perl5"],
  lua:        ["lua programming", "luajit"],
  dart:       ["dart programming", "dart lang"],
  elixir:     ["phoenix framework", "erlang otp"],
  erlang:     ["beam vm", "otp"],
  haskell:    ["haskell programming", "ghc"],
  clojure:    ["clojurescript", "clojure programming"],
  objectivec: ["objective-c", "objective c", "objc"],
  assembly:   ["asm", "x86 assembly", "arm assembly", "mips assembly", "nasm", "assembly language"],
  matlab:     ["matlab programming", "simulink", "matlab simulink"],
  verilog:    ["systemverilog", "system verilog", "verilog hdl"],
  vhdl:       ["vhdl programming", "vhdl design"],
  fortran:    ["fortran90", "fortran95", "f90"],
  cobol:      ["cobol programming"],
  julia:      ["julia programming", "julialang"],
  groovy:     ["groovy programming", "gradle groovy"],
  bash:       ["shell scripting", "shell script", "sh", "zsh", "fish shell", "bash scripting"],
  powershell: ["pwsh", "windows powershell", "ps1"],
  sql:        ["mysql", "postgresql", "postgres", "sqlite", "mariadb", "oracle db", "mssql", "sql server", "t-sql", "pl/sql", "sql queries", "sql database"],
  plsql:      ["pl sql", "oracle pl sql"],
  nosql:      ["mongodb", "mongo", "dynamodb", "couchdb", "cassandra", "hbase", "document database"],

  // ═══════════════════════════════════════════════════════════════════════
  // WEB / FRONTEND
  // ═══════════════════════════════════════════════════════════════════════
  react:      ["reactjs", "react.js", "react js", "react native", "react hooks", "jsx", "tsx", "react redux"],
  vue:        ["vuejs", "vue.js", "vue js", "vue3", "vuex", "pinia", "nuxt", "nuxtjs"],
  angular:    ["angularjs", "angular.js", "angular js", "angular2", "rxjs", "ngrx"],
  next:       ["nextjs", "next.js", "next js", "vercel"],
  svelte:     ["sveltejs", "svelte.js", "sveltekit"],
  jquery:     ["jquery ui", "jquery mobile"],
  css:        ["css3", "cascading style sheets", "stylesheet", "stylesheets", "responsive design"],
  tailwind:   ["tailwindcss", "tailwind css"],
  sass:       ["scss", "less", "sass css"],
  bootstrap:  ["bootstrap5", "bootstrap 5", "bootstrap css"],
  html:       ["html5", "semantic html"],
  webpack:    ["module bundler", "vite", "rollup", "parcel", "esbuild"],

  // ═══════════════════════════════════════════════════════════════════════
  // BACKEND / DEVOPS
  // ═══════════════════════════════════════════════════════════════════════
  node:       ["nodejs", "node.js", "node js", "deno", "bun"],
  express:    ["expressjs", "express.js", "koa", "fastify", "hapi", "nestjs"],
  django:     ["django rest framework", "drf", "django orm"],
  flask:      ["flask api", "flask restful"],
  spring:     ["spring boot", "springboot", "spring framework", "spring mvc", "spring security"],
  rails:      ["ruby on rails", "ror"],
  fastapi:    ["fast api"],
  api:        ["rest api", "restful", "rest apis", "restful api", "restful apis", "graphql", "grpc", "websocket", "webhook", "soap", "openapi", "swagger"],
  git:        ["github", "gitlab", "bitbucket", "version control", "git flow", "svn", "git version control"],
  docker:     ["containerisation", "containerization", "dockerfile", "docker compose", "container", "podman"],
  k8s:        ["kubernetes", "kubectl", "helm", "k8s cluster"],
  cicd:       ["ci/cd", "ci cd", "continuous integration", "continuous deployment", "continuous delivery", "jenkins", "github actions", "gitlab ci", "circleci", "travis ci"],
  terraform:  ["infrastructure as code", "iac", "terraform cloud"],
  ansible:    ["configuration management", "ansible playbook"],
  linux:      ["unix", "ubuntu", "centos", "debian", "fedora", "rhel", "linux administration"],
  nginx:      ["reverse proxy", "load balancer", "apache httpd"],
  aws:        ["amazon web services", "ec2", "s3", "lambda", "sqs", "sns", "cloudfront", "cloudwatch", "rds", "ecs", "eks", "fargate", "aws cloud"],
  gcp:        ["google cloud", "google cloud platform", "bigquery", "cloud functions", "cloud run"],
  azure:      ["microsoft azure", "azure devops", "azure functions", "azure cloud"],

  // ═══════════════════════════════════════════════════════════════════════
  // DATABASES & DATA TOOLS
  // ═══════════════════════════════════════════════════════════════════════
  redis:      ["redis cache", "in-memory cache", "memcached"],
  graphdb:    ["neo4j", "graph database", "arangodb"],
  elasticsearch: ["elastic", "elk stack", "kibana", "logstash", "opensearch"],
  firebase:   ["firestore", "firebase realtime", "firebase auth"],
  supabase:   ["supabase auth", "supabase storage"],
  kafka:      ["apache kafka", "kafka streams", "event streaming", "rabbitmq", "message queue"],

  // ═══════════════════════════════════════════════════════════════════════
  // DATA SCIENCE / ML / AI
  // ═══════════════════════════════════════════════════════════════════════
  ml:         ["machine learning", "ml models", "ml pipeline", "ml engineering", "supervised learning", "unsupervised learning"],
  ai:         ["artificial intelligence", "generative ai", "gen ai", "llm", "large language model", "chatgpt", "gpt"],
  dl:         ["deep learning", "neural network", "neural networks", "cnn", "rnn", "lstm", "transformer", "attention mechanism"],
  nlp:        ["natural language processing", "text mining", "text analytics", "sentiment analysis", "named entity recognition", "ner", "language model"],
  computervision: ["computer vision", "image recognition", "object detection", "image processing", "image classification"],
  tensorflow: ["tf", "keras", "tf2", "tensorflow2", "tensorflow lite"],
  pytorch:    ["torch", "torchvision", "pytorch lightning"],
  sklearn:    ["scikit-learn", "scikit learn", "scikit"],
  pandas:     ["dataframe", "data wrangling", "data cleaning", "data manipulation"],
  numpy:      ["ndarray", "numerical computing"],
  matplotlib: ["data plotting", "pyplot", "chart plotting"],
  seaborn:    ["statistical plotting", "statistical visualization"],
  opencv:     ["open cv", "cv2", "image processing library"],
  huggingface:["transformers library", "hugging face", "pretrained models"],
  tableau:    ["tableau dashboard", "tableau desktop"],
  powerbi:    ["power bi", "power bi dashboard", "power bi report"],
  looker:     ["looker studio", "google looker"],
  excel:      ["ms excel", "microsoft excel", "google sheets", "vlookup", "pivot table", "pivot tables"],
  spss:       ["ibm spss", "spss statistics"],
  sas:        ["sas programming", "sas analytics"],
  spark:      ["apache spark", "pyspark", "spark sql", "databricks"],
  hadoop:     ["hdfs", "mapreduce", "apache hadoop", "hive"],
  airflow:    ["apache airflow", "dag", "workflow orchestration"],
  dbt:        ["data build tool", "dbt core", "dbt cloud"],

  // ═══════════════════════════════════════════════════════════════════════
  // MOBILE DEVELOPMENT
  // ═══════════════════════════════════════════════════════════════════════
  flutter:    ["flutter sdk", "flutter framework", "flutter mobile"],
  reactnative:["react native", "react-native", "expo"],
  android:    ["android studio", "android sdk", "android development", "android app"],
  ios:        ["ios development", "xcode", "cocoapods", "ios app", "ios sdk"],
  xamarin:    ["xamarin forms"],

  // ═══════════════════════════════════════════════════════════════════════
  // TESTING & QA
  // ═══════════════════════════════════════════════════════════════════════
  testing:    ["unit testing", "integration testing", "e2e testing", "end to end testing", "test automation", "qa testing", "quality assurance"],
  jest:       ["jest testing", "jest framework"],
  cypress:    ["cypress testing", "cypress e2e"],
  selenium:   ["selenium webdriver", "selenium testing", "selenium automation"],
  playwright: ["playwright testing"],
  pytest:     ["python testing", "pytest framework"],
  junit:      ["junit testing", "junit5", "testng"],
  mocha:      ["mocha testing", "chai assertion"],
  postman:    ["postman api", "api testing", "insomnia"],

  // ═══════════════════════════════════════════════════════════════════════
  // ELECTRICAL / ELECTRONICS ENGINEERING (EE / ECE)
  // ═══════════════════════════════════════════════════════════════════════
  altium:     ["altium designer", "altium pcb", "altium schematic"],
  kicad:      ["kicad pcb", "kicad schematic", "kicad eda"],
  eagle:      ["autodesk eagle", "eagle pcb", "eagle cad"],
  cadence:    ["cadence orcad", "orcad", "cadence allegro", "allegro pcb"],
  pcb:        ["printed circuit board", "pcb design", "pcb layout", "pcb fabrication", "pcb assembly"],
  ltspice:    ["spice simulation", "pspice", "ngspice", "circuit simulation"],
  multimeter: ["digital multimeter", "dmm", "fluke multimeter", "voltmeter", "ammeter"],
  oscilloscope: ["digital oscilloscope", "scope", "signal analyzer", "logic analyzer"],
  soldering:  ["hand soldering", "smd soldering", "reflow soldering", "solder station", "soldering iron"],
  labview:    ["ni labview", "labview programming", "virtual instrument"],
  arduino:    ["arduino uno", "arduino mega", "arduino ide", "arduino programming"],
  raspberrypi:["raspberry pi", "rpi", "raspi", "raspberry pi pico"],
  stm32:      ["stm32 microcontroller", "stmicroelectronics", "stm32 hal"],
  fpga:       ["field programmable gate array", "xilinx", "altera", "vivado", "quartus", "fpga design"],
  embedded:   ["embedded systems", "embedded programming", "embedded c", "rtos", "freertos", "bare metal"],
  microcontroller: ["mcu", "avr", "pic", "pic microcontroller", "8051", "esp32", "esp8266"],
  plc:        ["programmable logic controller", "ladder logic", "siemens plc", "allen bradley", "scada"],
  eda:        ["electronic design automation", "eda tools"],
  powerelectronics: ["power electronics", "inverter", "converter", "mosfet", "igbt", "power supply design"],
  analogdesign: ["analog design", "analog circuit", "op-amp", "opamp", "amplifier design", "adc", "dac"],
  digitaldesign: ["digital design", "digital logic", "flip flop", "combinational logic", "sequential logic"],
  signalprocessing: ["signal processing", "dsp", "digital signal processing", "fft", "filter design"],
  controlsystems: ["control systems", "pid controller", "control theory", "feedback control", "servo", "motor control"],
  vlsi:       ["very large scale integration", "vlsi design", "asic", "asic design", "chip design", "ic design"],
  antenna:    ["antenna design", "rf design", "rf engineering", "wireless communication", "electromagnetic"],
  telecommunications: ["telecom", "5g", "4g", "lte", "gsm", "wireless networks", "fiber optics"],

  // ═══════════════════════════════════════════════════════════════════════
  // MECHANICAL ENGINEERING
  // ═══════════════════════════════════════════════════════════════════════
  autocad:    ["auto cad", "autocad 2d", "autocad 3d", "autocad mechanical", "autocad drawing"],
  solidworks: ["solid works", "solidworks cad", "solidworks simulation", "solidworks drawing"],
  catia:      ["catia v5", "catia v6", "dassault catia"],
  onshape:    ["onshape cad", "onshape 3d"],
  creo:       ["creo parametric", "pro engineer", "pro/engineer", "ptc creo"],
  inventor:   ["autodesk inventor", "inventor cad"],
  fusion360:  ["fusion 360", "autodesk fusion", "autodesk fusion 360"],
  siemensnx:  ["siemens nx", "nx cad", "unigraphics", "ug nx"],
  ansys:      ["ansys workbench", "ansys fluent", "ansys mechanical", "ansys cfd", "fea analysis"],
  fea:        ["finite element analysis", "finite element method", "fem", "stress analysis"],
  cfd:        ["computational fluid dynamics", "fluid simulation", "flow analysis", "fluent"],
  thermodynamics: ["heat transfer", "thermal analysis", "thermal design", "hvac design"],
  gdt:        ["geometric dimensioning and tolerancing", "gd&t", "tolerancing"],
  cnc:        ["cnc machining", "cnc programming", "gcode", "g-code", "cnc milling", "cnc turning", "cnc lathe"],
  printing3d: ["3d printing", "additive manufacturing", "fdm", "sla", "sls", "rapid prototyping"],
  cam:        ["computer aided manufacturing", "mastercam", "cam programming"],
  mechanicaldrawing: ["technical drawing", "engineering drawing", "drafting", "blueprint reading"],
  materialsscience: ["materials science", "metallurgy", "material properties", "material testing", "tensile testing"],
  hydraulics: ["hydraulic systems", "pneumatics", "pneumatic systems", "fluid power"],
  vibration:  ["vibration analysis", "modal analysis", "dynamics analysis"],
  lean:       ["lean manufacturing", "lean six sigma", "six sigma", "kaizen", "5s methodology"],
  qualitycontrol: ["quality control", "quality assurance", "iso 9001", "iso standards", "quality management"],

  // ═══════════════════════════════════════════════════════════════════════
  // CIVIL ENGINEERING
  // ═══════════════════════════════════════════════════════════════════════
  revit:      ["autodesk revit", "revit mep", "revit architecture", "revit structure"],
  bim:        ["building information modeling", "building information modelling", "bim 360", "bim coordination"],
  staad:      ["staad pro", "staad.pro"],
  etabs:      ["etabs software", "csi etabs"],
  civilcad:   ["civil 3d", "autocad civil 3d", "civil engineering software"],
  primavera:  ["primavera p6", "oracle primavera", "project scheduling"],
  surveying:  ["land surveying", "total station", "gps surveying", "lidar", "drone surveying"],
  geotechnical: ["geotechnical engineering", "soil testing", "soil mechanics", "foundation design"],
  concrete:   ["concrete design", "reinforced concrete", "rcc design", "concrete mix design"],
  structural: ["structural engineering", "structural design", "steel design", "structural steel"],
  estimating: ["cost estimation", "quantity surveying", "bill of quantities", "boq", "construction estimating"],

  // ═══════════════════════════════════════════════════════════════════════
  // BIOMEDICAL ENGINEERING
  // ═══════════════════════════════════════════════════════════════════════
  medicaldevices: ["medical devices", "medical device design", "fda regulation", "fda approval", "510k"],
  bioinformatics: ["bioinformatics", "computational biology", "genomics", "proteomics", "sequence analysis"],
  biomechanics: ["biomechanics", "gait analysis", "motion capture", "biomechanical analysis"],
  medicalimaging: ["medical imaging", "mri", "ct scan", "x-ray imaging", "ultrasound imaging", "dicom"],
  biocompatibility: ["biocompatibility", "biocompatible materials", "tissue engineering"],
  clinicaltrials: ["clinical trials", "clinical research", "irb", "clinical data management"],

  // ═══════════════════════════════════════════════════════════════════════
  // BBA / BUSINESS ADMINISTRATION
  // ═══════════════════════════════════════════════════════════════════════
  accounting: ["financial accounting", "managerial accounting", "bookkeeping", "accounts payable", "accounts receivable", "general ledger"],
  finance:    ["corporate finance", "financial analysis", "financial modeling", "financial modelling", "financial planning", "investment analysis"],
  valuation:  ["business valuation", "dcf", "discounted cash flow", "comparable analysis", "equity valuation"],
  budgeting:  ["budget management", "budget planning", "financial budgeting", "forecasting"],
  taxation:   ["tax planning", "income tax", "corporate tax", "gst", "vat", "tax compliance"],
  auditing:   ["internal audit", "external audit", "audit planning", "sox compliance", "sarbanes oxley"],
  quickbooks: ["quickbooks online", "qbo", "quickbooks desktop"],
  tally:      ["tally erp", "tally prime", "tally accounting"],
  sap:        ["sap erp", "sap fico", "sap hana", "sap s/4hana", "sap mm", "sap sd"],
  erp:        ["enterprise resource planning", "erp system", "oracle erp", "netsuite"],
  crm:        ["customer relationship management", "salesforce crm", "hubspot crm", "zoho crm", "pipedrive"],
  marketing:  ["digital marketing", "content marketing", "brand marketing", "growth marketing", "performance marketing"],
  seo:        ["search engine optimization", "search engine optimisation", "seo strategy", "organic search", "keyword research"],
  sem:        ["search engine marketing", "ppc", "pay per click", "google ads", "paid search"],
  socialmedia:["social media marketing", "smm", "instagram marketing", "facebook ads", "linkedin marketing", "tiktok marketing"],
  emailmarketing: ["email marketing", "mailchimp", "email campaigns", "email automation", "newsletter"],
  analyticstools: ["google analytics", "web analytics", "business analytics", "data analytics", "adobe analytics"],
  strategy:   ["business strategy", "strategic planning", "competitive analysis", "swot analysis", "market research"],
  supplychain:["supply chain management", "scm", "logistics", "inventory management", "procurement", "vendor management"],
  operations: ["operations management", "process improvement", "process optimization", "bpm", "business process"],
  hr:         ["human resources", "talent acquisition", "recruitment", "onboarding", "employee relations", "hrm"],
  hris:       ["hris system", "workday", "bamboohr", "adp", "successfactors"],
  projectmanagement: ["project management", "pmp", "prince2", "project planning", "project coordination"],
  agile:      ["scrum", "kanban", "sprint", "agile methodology", "agile development", "scrum master", "product owner"],
  jira:       ["jira software", "jira board", "atlassian jira", "jira tickets"],
  trello:     ["trello board", "kanban board"],
  asana:      ["asana project", "asana board"],
  msoffice:   ["microsoft office", "ms office", "office 365", "microsoft 365"],
  msword:     ["microsoft word", "ms word", "word processing"],
  powerpoint: ["microsoft powerpoint", "ms powerpoint", "ppt", "presentation design", "slide deck"],
  outlook:    ["microsoft outlook", "ms outlook", "email management"],
  entrepreneurship: ["startup", "business development", "venture capital", "pitch deck", "business plan"],
  negotiation:["negotiation skills", "contract negotiation", "deal making"],
  salesforce: ["salesforce admin", "salesforce developer", "soql", "apex"],
  businessintelligence: ["business intelligence", "bi tools", "bi reporting", "bi dashboard"],
  consulting: ["management consulting", "strategy consulting", "business consulting"],

  // ═══════════════════════════════════════════════════════════════════════
  // FINANCE & ECONOMICS (SPECIALIZED)
  // ═══════════════════════════════════════════════════════════════════════
  bloomberg:  ["bloomberg terminal", "bloomberg finance"],
  trading:    ["stock trading", "algorithmic trading", "quantitative trading", "options trading", "forex trading"],
  riskmanagement: ["risk management", "risk analysis", "credit risk", "market risk", "operational risk", "var"],
  banking:    ["investment banking", "commercial banking", "retail banking", "private banking"],
  insurance:  ["insurance underwriting", "actuarial", "reinsurance"],
  derivatives:["financial derivatives", "options pricing", "futures", "swaps", "hedging"],
  portfolio:  ["portfolio management", "asset management", "wealth management", "fund management"],

  // ═══════════════════════════════════════════════════════════════════════
  // UI/UX DESIGN
  // ═══════════════════════════════════════════════════════════════════════
  figma:      ["figma design", "figma prototyping", "figma ui"],
  sketch:     ["sketch app", "sketch design"],
  xd:         ["adobe xd", "xd design", "experience design"],
  invision:   ["invision app", "invision prototyping"],
  zeplin:     ["zeplin handoff", "design handoff"],
  prototyping:["ui prototyping", "wireframing", "mockup", "high fidelity prototype", "lo-fi prototype"],
  designsystem: ["design system", "component library", "style guide", "design tokens"],
  userresearch: ["user research", "usability testing", "user interviews", "user testing", "a/b testing"],
  photoshop:  ["adobe photoshop", "photo editing", "image editing"],
  illustrator:["adobe illustrator", "vector design", "vector graphics"],
  aftereffects:["after effects", "adobe after effects", "motion graphics", "animation"],
  premiere:   ["adobe premiere", "premiere pro", "video editing"],
  canva:      ["canva design", "canva pro", "graphic design tool"],
  ui:         ["user interface", "ui design", "interface design"],
  ux:         ["user experience", "ux design", "ux research", "usability"],

  // ═══════════════════════════════════════════════════════════════════════
  // CYBERSECURITY
  // ═══════════════════════════════════════════════════════════════════════
  security:   ["cybersecurity", "cyber security", "infosec", "information security", "network security"],
  pentesting: ["penetration testing", "pen testing", "ethical hacking", "vulnerability assessment"],
  owasp:      ["owasp top 10", "web security", "application security"],
  oauth:      ["oauth2", "openid", "jwt", "json web token", "saml"],
  siem:       ["security information", "splunk", "qradar", "security monitoring"],
  firewall:   ["firewall configuration", "iptables", "palo alto", "fortinet", "checkpoint"],
  nmap:       ["network scanning", "port scanning"],
  wireshark:  ["packet analysis", "protocol analysis"],
  burpsuite:  ["burp suite", "web application testing"],
  metasploit: ["metasploit framework", "exploitation framework"],
  forensics:  ["digital forensics", "incident response", "computer forensics", "malware analysis"],
  encryption: ["cryptography", "aes", "rsa", "ssl", "tls", "encryption algorithms"],
  compliance: ["gdpr", "hipaa", "pci dss", "soc 2", "iso 27001", "regulatory compliance"],

  // ═══════════════════════════════════════════════════════════════════════
  // LAW / LEGAL
  // ═══════════════════════════════════════════════════════════════════════
  legalresearch: ["legal research", "case law research", "westlaw", "lexisnexis", "legal database"],
  contractlaw: ["contract law", "contract drafting", "contract review", "legal drafting"],
  corporatelaw: ["corporate law", "business law", "company law", "mergers and acquisitions"],
  intellectualproperty: ["intellectual property", "ip law", "patent", "trademark", "copyright"],
  litigation: ["civil litigation", "dispute resolution", "arbitration", "mediation"],

  // ═══════════════════════════════════════════════════════════════════════
  // MEDIA / JOURNALISM / COMMUNICATIONS
  // ═══════════════════════════════════════════════════════════════════════
  journalism: ["reporting", "investigative journalism", "news writing", "press release"],
  copywriting:["copy writing", "content writing", "blog writing", "technical writing", "creative writing"],
  editing:    ["copy editing", "proofreading", "editorial", "manuscript editing"],
  broadcasting: ["radio broadcasting", "television", "tv production", "podcast production", "podcasting"],
  publicrelations: ["public relations", "media relations", "press relations", "communications strategy"],
  videoediting: ["video editing", "final cut pro", "davinci resolve", "video production"],

  // ═══════════════════════════════════════════════════════════════════════
  // HEALTHCARE / MEDICAL
  // ═══════════════════════════════════════════════════════════════════════
  emr:        ["electronic medical records", "ehr", "electronic health records", "epic systems", "cerner"],
  clinicalskills: ["clinical skills", "patient care", "patient assessment", "vital signs"],
  pharmacology: ["pharmacology", "drug interactions", "pharmaceuticals", "medication management"],
  anatomy:    ["human anatomy", "physiology", "anatomy and physiology"],
  firstaid:   ["first aid", "bls", "basic life support", "cpr", "acls", "advanced cardiac life support"],
  publichealth: ["public health", "epidemiology", "health policy", "community health"],

  // ═══════════════════════════════════════════════════════════════════════
  // EDUCATION / TEACHING
  // ═══════════════════════════════════════════════════════════════════════
  curriculum: ["curriculum design", "curriculum development", "lesson planning", "course design"],
  lms:        ["learning management system", "moodle", "canvas lms", "blackboard", "google classroom"],
  elearning:  ["e-learning", "online learning", "distance learning", "blended learning"],
  assessment: ["student assessment", "formative assessment", "summative assessment", "rubric"],
  pedagogy:   ["teaching pedagogy", "instructional design", "differentiated instruction"],

  // ═══════════════════════════════════════════════════════════════════════
  // ARCHITECTURE
  // ═══════════════════════════════════════════════════════════════════════
  rhino:      ["rhinoceros 3d", "rhino 3d", "grasshopper"],
  sketchup:   ["sketchup 3d", "google sketchup", "trimble sketchup"],
  archicad:   ["graphisoft archicad", "archicad bim"],
  lumion:     ["lumion rendering", "lumion 3d"],
  vray:       ["v-ray", "vray rendering", "3d rendering"],
  enscape:    ["enscape rendering", "real-time rendering"],
  interiordesign: ["interior design", "space planning", "interior decoration"],
  urbanplanning: ["urban planning", "city planning", "urban design", "town planning"],
  sustainability: ["sustainable design", "green building", "leed", "leed certification", "passive house"],

  // ═══════════════════════════════════════════════════════════════════════
  // ENVIRONMENTAL SCIENCE / GEOLOGY
  // ═══════════════════════════════════════════════════════════════════════
  gis:        ["geographic information system", "arcgis", "qgis", "geospatial analysis", "mapping"],
  remotesensing: ["remote sensing", "satellite imagery", "aerial photography"],
  eia:        ["environmental impact assessment", "environmental assessment", "environmental review"],
  watertreatment: ["water treatment", "wastewater treatment", "water quality", "water purification"],
  climate:    ["climate change", "climate science", "carbon footprint", "emissions analysis"],

  // ═══════════════════════════════════════════════════════════════════════
  // SOFT SKILLS / GENERAL
  // ═══════════════════════════════════════════════════════════════════════
  communication: ["written communication", "verbal communication", "presentation skills", "public speaking", "interpersonal skills"],
  teamwork:   ["collaboration", "team player", "cross-functional", "team collaboration"],
  leadership: ["team lead", "project lead", "mentoring", "team management", "people management"],
  problem:    ["problem solving", "problem-solving", "analytical thinking", "critical thinking"],
  timemanagement: ["time management", "deadline management", "prioritization", "multitasking"],
  adaptability: ["adaptability", "flexibility", "quick learner", "fast learner"],
  creativity: ["creative thinking", "innovation", "ideation", "brainstorming"],
  oop:        ["object oriented", "object-oriented", "object oriented programming", "oops", "solid principles"],
  fp:         ["functional programming"],
  tdd:        ["test driven development", "test-driven development"],
  fullstack:  ["full-stack", "full stack", "fullstack developer"],
  frontend:   ["front-end", "front end", "frontend developer"],
  backend:    ["back-end", "back end", "backend developer"],

  // ═══════════════════════════════════════════════════════════════════════
  // INTERNSHIP / UNDERGRADUATE KEYWORDS
  // (Sourced from Tesla, Apple, Google, Meta, Amazon job postings)
  // ═══════════════════════════════════════════════════════════════════════

  // -- Technical fundamentals expected from interns --
  datastructures: ["data structures", "data structures and algorithms", "dsa", "algorithms", "linked list", "binary tree", "hash map", "graph algorithms"],
  systemdesignbasics: ["system design basics", "database design", "api design", "design patterns"],
  debugging:  ["debugging", "troubleshooting", "root cause analysis", "bug fixing", "issue triage"],
  versioncontrol: ["version control", "git", "github", "gitlab", "branching strategy", "pull request", "code review"],
  unittesting: ["unit testing", "test cases", "test automation", "code coverage", "tdd"],
  restapis:   ["rest apis", "api development", "api integration", "json", "http methods", "endpoint design"],
  microservices: ["microservices", "microservice architecture", "service oriented architecture", "soa"],

  // -- Lab / hardware skills for EE/ME interns --
  labequipment: ["lab equipment", "oscilloscope", "multimeter", "signal generator", "power supply", "spectrum analyzer", "logic analyzer", "network analyzer"],
  hwprototyping: ["hardware prototyping", "rapid prototyping", "breadboarding", "proof of concept", "mvp", "design iteration"],
  protocols:  ["communication protocols", "can bus", "lin bus", "spi", "i2c", "uart", "ethernet", "modbus", "rs232", "rs485", "jtag"],
  firmware:   ["firmware", "firmware development", "firmware programming", "firmware debugging", "bootloader", "ota update"],
  rtos:       ["rtos", "real-time operating system", "freertos", "vxworks", "threadx", "real-time systems", "bare metal"],
  handtools:  ["hand tools", "shop tools", "workshop", "bench work", "fabrication", "machining"],

  // -- Extracurricular / competition experience valued by top companies --
  fsae:       ["formula sae", "fsae", "formula student", "sae international", "baja sae", "solar racing"],
  hackathon:  ["hackathon", "hack-a-thon", "coding competition", "programming contest", "capture the flag", "ctf"],
  robotics:   ["robotics", "robotics club", "robot programming", "ros", "robot operating system", "autonomous robot"],
  research:   ["research experience", "undergraduate research", "research assistant", "thesis", "publication", "conference paper"],
  opensource: ["open source", "open-source", "github contributions", "open source contributor", "oss"],
  coursework: ["relevant coursework", "academic projects", "capstone project", "senior design", "final year project"],

  // -- Intern-specific software & tools --
  jupyter:    ["jupyter notebook", "jupyter lab", "ipython notebook", "google colab", "colab"],
  vscode:     ["visual studio code", "vs code", "visual studio"],
  latex:      ["latex", "overleaf", "typesetting"],

  // ═══════════════════════════════════════════════════════════════════════
  // GRADUATE / FULL-TIME POSITION KEYWORDS
  // (Sourced from Tesla, Apple, Google, Meta, Amazon job postings)
  // ═══════════════════════════════════════════════════════════════════════

  // -- System-level and production skills --
  systemarchitecture: ["system architecture", "systems architecture", "systems design", "technical architecture", "solution architecture"],
  scalability: ["scalability", "distributed systems", "high availability", "fault tolerance", "load balancing", "horizontal scaling", "vertical scaling"],
  systemintegration: ["system integration", "systems integration", "integration testing", "end to end integration"],
  productionreadiness: ["production readiness", "production support", "release management", "deployment pipeline", "prod monitoring"],
  performanceopt: ["performance optimization", "latency optimization", "throughput optimization", "code profiling", "memory optimization", "cpu optimization"],
  codereviews: ["code review", "code review process", "peer review", "merge request", "pr review"],
  technicaldocumentation: ["technical documentation", "design document", "architecture document", "api documentation", "specification document"],

  // -- Cross-functional / leadership skills for full-time roles --
  crossfunctional: ["cross-functional collaboration", "cross-functional team", "interdisciplinary", "stakeholder management", "cross-team coordination"],
  technicalleadership: ["technical leadership", "tech lead", "technical mentor", "architecture review", "design review", "technical decision making"],
  vendormanagement: ["vendor management", "supplier management", "outsourcing", "third party integration", "contract management"],
  projectlifecycle: ["project lifecycle", "end to end ownership", "cradle to grave", "product lifecycle management", "plm"],
  firstprinciples: ["first principles", "first principles thinking", "root cause analysis", "analytical reasoning"],

  // -- Manufacturing & production (Tesla, Apple hardware roles) --
  dfm:        ["design for manufacturing", "design for manufacturability", "dfm", "dfa", "design for assembly"],
  dfx:        ["design for excellence", "design for test", "dft", "design for reliability", "dfr"],
  injectionmolding: ["injection molding", "injection moulding", "plastic molding", "die casting", "sheet metal", "stamping"],
  smt:        ["surface mount technology", "smt", "through hole", "pcb assembly", "wave soldering", "reflow"],
  failureanalysis: ["failure analysis", "root cause analysis", "fmea", "failure mode effects analysis", "reliability testing", "mtbf"],
  doe:        ["design of experiments", "doe", "statistical analysis", "hypothesis testing", "regression analysis", "anova"],
  massproduction: ["mass production", "high volume manufacturing", "hvm", "production line", "manufacturing scale-up", "npi", "new product introduction"],
  pdm:        ["product data management", "pdm", "plm", "teamcenter", "windchill", "agile plm"],
  bom:        ["bill of materials", "bom", "bom management", "ebom", "mbom"],
  toleranceanalysis: ["tolerance analysis", "tolerance stack-up", "gd&t analysis", "dimensional analysis"],

  // -- Automotive / EV specific (Tesla) --
  canbus:     ["can bus", "can protocol", "j1939", "obd", "obd2", "uds", "vehicle diagnostics"],
  automotive: ["automotive engineering", "adas", "autonomous driving", "self-driving", "vehicle dynamics", "powertrain"],
  evpowertrain: ["ev powertrain", "electric vehicle", "battery management system", "bms", "traction motor", "inverter", "charger design"],
  batterytech: ["battery technology", "lithium ion", "battery pack", "cell chemistry", "battery testing", "thermal runaway"],

  // -- Robotics / Mechatronics (Tesla, Apple, Amazon) --
  motioncontrol: ["motion control", "servo control", "stepper motor", "actuator", "pid tuning", "trajectory planning"],
  sensorintegration: ["sensor integration", "lidar", "radar", "camera systems", "imu", "sensor fusion", "kalman filter"],
  automationsystems: ["automation systems", "industrial automation", "robotic arm", "pick and place", "automated testing"],
  pathplanning: ["path planning", "motion planning", "slam", "simultaneous localization and mapping", "navigation"],

  // -- Cloud & infrastructure at scale (Google, Meta, Amazon) --
  distributedsystems: ["distributed systems", "distributed computing", "consensus algorithms", "raft", "paxos"],
  containerorchestration: ["container orchestration", "kubernetes", "docker swarm", "ecs", "container management"],
  observability: ["observability", "monitoring", "alerting", "logging", "tracing", "prometheus", "grafana", "datadog"],
  sre:        ["site reliability engineering", "sre", "reliability engineering", "incident management", "on-call", "postmortem"],
  cloudnative: ["cloud native", "serverless", "lambda", "cloud functions", "event driven architecture"],

  // -- Industry compliance & standards --
  isocertification: ["iso certification", "iso 9001", "iso 14001", "iso 26262", "functional safety", "iatf 16949"],
  rohs:       ["rohs compliance", "rohs", "reach", "environmental compliance", "weee"],
  ul:         ["ul certification", "ul listing", "safety certification", "ce marking", "fcc compliance"],
  automotive_standards: ["autosar", "aspice", "misra c", "iso 26262", "automotive spice"],
}

// ── Generic words to ignore in direct evidence checks ──────────────────────
// These words often appear in synonym expansions (e.g. "structured query
// language") but are too common to count as evidence of a specific skill.
// We include both original and stemmed forms so that e.g. "structur"
// (the stem of "structured") is also blocked.
const _GENERIC_RAW = [
  "language", "languages", "framework", "frameworks", "development",
  "developing", "developer", "programming", "program",
  "web", "server", "system", "systems", "services", "service",
  "tools", "tool", "platform", "management", "managing", "manager",
  "design", "designing", "data",
  "application", "applications", "software", "engineering", "engineer",
  "code", "coding", "coder",
  "interface", "testing", "test", "driven", "oriented", "functional",
  "markup", "structured", "structure", "structures", "structural",
  "query", "queries", "numerical", "number",
  "integration", "integrating",
  "deployment", "deploying", "delivery", "continuous", "configuration",
  "visualization", "visualisation", "visualizing",
  "experience", "experienced", "solving", "solve",
  "thinking", "think", "skills", "skill",
  "stack", "apps", "app", "project", "projects",
  "build", "building", "automation", "automated", "automate",
  "scripting", "scripted", "script",
  "analysis", "analyzing", "analyse",
  "processing", "process", "processes",
  "intelligence", "intelligent",
  "learning", "learn",
  "network", "networks", "networking",
  "recognition", "recognizing",
  "detection", "detecting", "detect",
  "model", "models", "modeling", "modelling",
  "pipeline", "pipelines",
  "cache", "caching",
  "sheets", "sheet", "spreadsheet", "spreadsheets",
  "communication", "communicate", "communicating",
  "professional", "proficient",
  "information", "technology", "technologies",
  "based", "using", "used", "working", "work", "worked",
]
// Build the set with both raw and stemmed forms
const GENERIC_WORDS = new Set<string>()
for (const w of _GENERIC_RAW) {
  GENERIC_WORDS.add(w)
  // stem() is defined below, so we inline a simple suffix strip here
  const s = w.replace(/(?:ing|tion|ment|ness|ence|ance|ous|ive|ful|ers|ed|es|ly|al|er|s)$/, "")
  if (s.length >= 3) GENERIC_WORDS.add(s)
}

/** Check if a word (or its stem) is generic */
function isGenericWord(token: string): boolean {
  if (GENERIC_WORDS.has(token)) return true
  // Also check the stemmed version
  const stripped = token.replace(/(?:ing|tion|ment|ness|ence|ance|ous|ive|ful|ers|ed|es|ly|al|er|s)$/, "")
  if (stripped.length >= 3 && GENERIC_WORDS.has(stripped)) return true
  return false
}

/**
 * Word-boundary-aware presence check.
 *
 * For short tokens (≤3 chars like "c", "r", "go", "sql"):
 *   requires the token to exist as a STANDALONE WORD, not as a substring.
 *   e.g. "c" should NOT match "communication" but SHOULD match "… c programming …"
 *
 * For longer tokens (>3 chars):
 *   uses substring matching (normText.includes(token)) since longer tokens
 *   are specific enough that substring matching is safe.
 */
function isWordPresent(normText: string, token: string, wordsSet: Set<string>): boolean {
  if (token.length <= 3) {
    // Short token → must be a standalone word
    // Check if it's a multi-word token first
    if (token.includes(" ")) {
      return normText.includes(token)
    }
    return wordsSet.has(token)
  }
  // Longer token → substring match is fine
  return normText.includes(token)
}

// ── Stemming (Porter-style lightweight stemmer) ────────────────────────────
// Reduces words to root forms so "programming" matches "program",
// "development" matches "develop", etc.

function stem(word: string): string {
  if (word.length < 4) return word

  // Step 1: Common suffixes
  const rules: [RegExp, string][] = [
    [/ational$/, "ate"],
    [/tional$/, "tion"],
    [/enci$/, "ence"],
    [/anci$/, "ance"],
    [/izer$/, "ize"],
    [/ising$/, "ise"],
    [/izing$/, "ize"],
    [/ation$/, "ate"],
    [/ator$/, "ate"],
    [/alism$/, "al"],
    [/iveness$/, "ive"],
    [/fulness$/, "ful"],
    [/ousli$/, "ous"],
    [/alli$/, "al"],
    [/entli$/, "ent"],
    [/ement$/, ""],
    [/ment$/, ""],
    [/ling$/, "l"],
    [/ling$/, ""],
    [/ings$/, ""],
    [/ing$/, ""],
    [/ied$/, "y"],
    [/ies$/, "y"],
    [/ness$/, ""],
    [/ment$/, ""],
    [/ful$/, ""],
    [/ous$/, ""],
    [/ive$/, ""],
    [/ers$/, ""],
    [/ed$/, ""],
    [/es$/, ""],
    [/ly$/, ""],
    [/s$/, ""],
  ]

  for (const [pattern, replacement] of rules) {
    if (pattern.test(word) && word.replace(pattern, replacement).length >= 3) {
      return word.replace(pattern, replacement)
      // Only apply one rule
    }
  }

  return word
}

// ── Text Normalisation ─────────────────────────────────────────────────────

function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

/**
 * Tokenise text into words with stemming.
 * Returns both original and stemmed tokens for broader matching.
 */
function tokenise(text: string): string[] {
  const words = normalise(text)
    .split(" ")
    .filter((w) => w.length > 1)

  // Include both original and stemmed forms for richer matching
  const tokens: string[] = []
  const seen = new Set<string>()
  for (const w of words) {
    if (!seen.has(w)) { tokens.push(w); seen.add(w) }
    const stemmed = stem(w)
    if (stemmed !== w && !seen.has(stemmed)) { tokens.push(stemmed); seen.add(stemmed) }
  }
  return tokens
}

/**
 * Generate n-grams (bigrams and trigrams) from word list.
 * Captures multi-word skills like "machine learning", "data science".
 */
function generateNgrams(words: string[], n: number): string[] {
  const ngrams: string[] = []
  for (let i = 0; i <= words.length - n; i++) {
    ngrams.push(words.slice(i, i + n).join(" "))
  }
  return ngrams
}

/**
 * Advanced tokeniser that produces unigrams + bigrams + trigrams.
 * This allows the engine to match multi-word concepts as single units.
 */
function tokeniseWithNgrams(text: string): string[] {
  const words = normalise(text)
    .split(" ")
    .filter((w) => w.length > 1)

  const tokens: string[] = []
  const seen = new Set<string>()

  // Unigrams + their stems
  for (const w of words) {
    if (!seen.has(w)) { tokens.push(w); seen.add(w) }
    const stemmed = stem(w)
    if (stemmed !== w && !seen.has(stemmed)) { tokens.push(stemmed); seen.add(stemmed) }
  }

  // Bigrams
  for (const ng of generateNgrams(words, 2)) {
    if (!seen.has(ng)) { tokens.push(ng); seen.add(ng) }
  }

  // Trigrams
  for (const ng of generateNgrams(words, 3)) {
    if (!seen.has(ng)) { tokens.push(ng); seen.add(ng) }
  }

  return tokens
}

/** Expand a skill name into all its synonym tokens (with stemming + n-grams) */
function expandSkill(skill: string): string[] {
  const norm = normalise(skill)
  const tokens = new Set<string>()

  // Add original tokens + stems
  for (const t of norm.split(" ").filter((w) => w.length > 1)) {
    tokens.add(t)
    const stemmed = stem(t)
    if (stemmed !== t) tokens.add(stemmed)
  }

  // Add the full skill as an n-gram if multi-word
  if (norm.includes(" ")) tokens.add(norm)

  // Check direct synonyms
  for (const [key, synonyms] of Object.entries(SKILL_SYNONYMS)) {
    const allForms = [key, ...synonyms]
    const allNormalised = allForms.map(normalise)

    if (allNormalised.some((s) => s === norm || norm.includes(s) || s.includes(norm))) {
      for (const syn of allForms) {
        const normSyn = normalise(syn)
        // Add individual tokens
        for (const t of normSyn.split(" ").filter((w) => w.length > 1)) {
          tokens.add(t)
          const stemmed = stem(t)
          if (stemmed !== t) tokens.add(stemmed)
        }
        // Add multi-word synonym as n-gram
        if (normSyn.includes(" ")) tokens.add(normSyn)
      }
    }
  }

  return Array.from(tokens)
}

// ── Fuzzy Matching (Levenshtein Distance) ──────────────────────────────────
// Catches typos: "Pythn" → "Python", "Javscript" → "Javascript"

function levenshteinDistance(a: string, b: string): number {
  const m = a.length
  const n = b.length

  // Optimisation: if lengths differ by more than 3, skip
  if (Math.abs(m - n) > 3) return Math.max(m, n)

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))

  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    }
  }

  return dp[m][n]
}

/** Check if two words are fuzzy-matching (within acceptable edit distance) */
function isFuzzyMatch(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length)
  if (maxLen < 4) return a === b // No fuzz on very short words

  const maxDist = maxLen <= 5 ? 1 : maxLen <= 8 ? 2 : 3
  return levenshteinDistance(a, b) <= maxDist
}

// ── Section Detection ──────────────────────────────────────────────────────
// Identifies resume sections and applies different weights.
// Skills in a "Skills" section are worth more than skills merely mentioned
// in an "interests" section, for example.

interface ResumeSection {
  name: string
  text: string
  weight: number
}

const SECTION_PATTERNS: { pattern: RegExp; name: string; weight: number }[] = [
  { pattern: /(?:^|\n)\s*(?:technical\s+)?skills?\b/i,          name: "skills",      weight: 1.5 },
  { pattern: /(?:^|\n)\s*(?:core\s+)?competenc/i,               name: "skills",      weight: 1.5 },
  { pattern: /(?:^|\n)\s*(?:work\s+)?experience\b/i,            name: "experience",  weight: 1.3 },
  { pattern: /(?:^|\n)\s*(?:professional\s+)?(?:experience|history)\b/i, name: "experience", weight: 1.3 },
  { pattern: /(?:^|\n)\s*projects?\b/i,                         name: "projects",    weight: 1.2 },
  { pattern: /(?:^|\n)\s*education\b/i,                         name: "education",   weight: 0.9 },
  { pattern: /(?:^|\n)\s*certific/i,                            name: "certifications", weight: 1.1 },
  { pattern: /(?:^|\n)\s*(?:interests?|hobbies)\b/i,            name: "interests",   weight: 0.5 },
  { pattern: /(?:^|\n)\s*(?:summary|objective|profile)\b/i,     name: "summary",     weight: 1.0 },
  { pattern: /(?:^|\n)\s*(?:publications?|research)\b/i,        name: "research",    weight: 1.1 },
]

function detectSections(text: string): ResumeSection[] {
  const lines = text.split("\n")
  const sections: ResumeSection[] = []
  let currentName = "general"
  let currentWeight = 1.0
  let currentLines: string[] = []

  for (const line of lines) {
    let matched = false
    for (const { pattern, name, weight } of SECTION_PATTERNS) {
      if (pattern.test(line)) {
        // Save previous section
        if (currentLines.length > 0) {
          sections.push({ name: currentName, text: currentLines.join("\n"), weight: currentWeight })
        }
        currentName = name
        currentWeight = weight
        currentLines = []
        matched = true
        break
      }
    }
    if (!matched) {
      currentLines.push(line)
    }
  }

  // Save final section
  if (currentLines.length > 0) {
    sections.push({ name: currentName, text: currentLines.join("\n"), weight: currentWeight })
  }

  return sections
}

// ── Context-Aware Matching ─────────────────────────────────────────────────
// Boosts score when skills appear near context words like "proficient",
// "experienced", "expert", "advanced", etc.

const PROFICIENCY_WORDS = [
  "proficient", "experienced", "expert", "advanced", "skilled",
  "strong", "extensive", "deep", "thorough", "solid",
  "hands-on", "certified", "specialised", "specialized",
  "fluent", "knowledgeable", "competent", "adept",
]

function contextBoost(resumeText: string, skill: string): number {
  const normText = normalise(resumeText)
  const normSkill = normalise(skill)

  if (!normText.includes(normSkill)) return 0

  // Check if any proficiency word appears within 50 chars of the skill
  const idx = normText.indexOf(normSkill)
  const windowStart = Math.max(0, idx - 50)
  const windowEnd = Math.min(normText.length, idx + normSkill.length + 50)
  const window = normText.slice(windowStart, windowEnd)

  for (const pw of PROFICIENCY_WORDS) {
    if (window.includes(pw)) return 0.08 // Small boost for contextual proficiency
  }

  return 0
}

// ── TF-IDF Engine ──────────────────────────────────────────────────────────

interface TFIDFVector {
  terms: Map<string, number>
  magnitude: number
}

function termFrequency(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>()
  for (const token of tokens) {
    tf.set(token, (tf.get(token) ?? 0) + 1)
  }
  const maxFreq = Math.max(...tf.values(), 1)
  for (const [term, freq] of tf) {
    tf.set(term, 0.5 + 0.5 * (freq / maxFreq))
  }
  return tf
}

function inverseDocumentFrequency(documents: string[][]): Map<string, number> {
  const N = documents.length
  const docFreq = new Map<string, number>()

  for (const doc of documents) {
    const uniqueTerms = new Set(doc)
    for (const term of uniqueTerms) {
      docFreq.set(term, (docFreq.get(term) ?? 0) + 1)
    }
  }

  const idf = new Map<string, number>()
  for (const [term, df] of docFreq) {
    idf.set(term, Math.log((N + 1) / (df + 1)) + 1)
  }
  return idf
}

function buildVector(tokens: string[], idf: Map<string, number>): TFIDFVector {
  const tf = termFrequency(tokens)
  const terms = new Map<string, number>()

  for (const [term, tfVal] of tf) {
    const idfVal = idf.get(term) ?? 1
    terms.set(term, tfVal * idfVal)
  }

  let mag = 0
  for (const val of terms.values()) { mag += val * val }
  return { terms, magnitude: Math.sqrt(mag) }
}

function cosineSimilarity(a: TFIDFVector, b: TFIDFVector): number {
  if (a.magnitude === 0 || b.magnitude === 0) return 0

  let dotProduct = 0
  const [smaller, larger] = a.terms.size <= b.terms.size ? [a, b] : [b, a]

  for (const [term, val] of smaller.terms) {
    const otherVal = larger.terms.get(term)
    if (otherVal !== undefined) {
      dotProduct += val * otherVal
    }
  }

  return dotProduct / (a.magnitude * b.magnitude)
}

// ── Experience Detection ───────────────────────────────────────────────────

const EXPERIENCE_PATTERNS = [
  /(\d+)\+?\s*(?:years?|yrs?)\s*(?:of\s+)?(?:experience|exp)/gi,
  /(?:experience|exp)\s*(?:of\s+)?(\d+)\+?\s*(?:years?|yrs?)/gi,
  /(\d+)\+?\s*(?:years?|yrs?)\s*(?:in|of|working)/gi,
  /(?:worked|working)\s*(?:for\s+)?(\d+)\+?\s*(?:years?|yrs?)/gi,
  /(\d+)\+?\s*(?:years?|yrs?)\s*(?:professional|industry|hands-on)/gi,
  /(\d+)\+?\s*(?:months?)\s*(?:of\s+)?(?:experience|exp|working|intern)/gi, // months → convert
]

export function detectExperience(text: string): number {
  let maxYears = 0
  for (let i = 0; i < EXPERIENCE_PATTERNS.length; i++) {
    const pattern = EXPERIENCE_PATTERNS[i]
    pattern.lastIndex = 0
    let match: RegExpExecArray | null
    while ((match = pattern.exec(text)) !== null) {
      let years = parseInt(match[1], 10)
      // Last pattern is months — convert to years
      if (i === EXPERIENCE_PATTERNS.length - 1) {
        years = Math.round(years / 12 * 10) / 10 // e.g. 18 months → 1.5
      }
      if (years > 0 && years <= 50) {
        maxYears = Math.max(maxYears, years)
      }
    }
  }
  return maxYears
}

// ── Education Detection ────────────────────────────────────────────────────

const EDUCATION_LEVELS: { pattern: RegExp; level: string; weight: number }[] = [
  { pattern: /\b(?:ph\.?d|doctorate|doctoral)\b/i,                     level: "PhD",       weight: 1.0 },
  { pattern: /\b(?:m\.?s\.?c?|master(?:'?s)?|mba|m\.?eng|m\.?tech)\b/i, level: "Master's", weight: 0.85 },
  { pattern: /\b(?:b\.?s\.?c?|bachelor(?:'?s)?|b\.?eng|b\.?a\.?|b\.?tech)\b/i, level: "Bachelor's", weight: 0.7 },
  { pattern: /\b(?:diploma|associate(?:'?s)?|hnd)\b/i,                 level: "Diploma",   weight: 0.5 },
  { pattern: /\b(?:certificate|certification|certified)\b/i,          level: "Certificate", weight: 0.35 },
]

export interface EducationResult {
  level: string
  weight: number
}

export function detectEducation(text: string): EducationResult | null {
  const normText = text.toLowerCase()
  for (const { pattern, level, weight } of EDUCATION_LEVELS) {
    if (pattern.test(normText)) {
      return { level, weight }
    }
  }
  return null
}

// ── Resume Quality Signals ─────────────────────────────────────────────────

function assessKeywordDensity(resumeTokens: string[], skillTokens: string[]): number {
  const skillSet = new Set(skillTokens)
  const relevantCount = resumeTokens.filter((t) => skillSet.has(t)).length
  return Math.min(relevantCount / Math.max(resumeTokens.length, 1) * 10, 1.0)
}

// ── Tip Generation ─────────────────────────────────────────────────────────

function generateTips(
  matched: SkillSimilarity[],
  missing: SkillSimilarity[],
  partial: SkillSimilarity[],
  experience: number,
  education: EducationResult | null,
  resumeTokenCount: number,
): string[] {
  const tips: string[] = []

  if (missing.length > 0) {
    const topMissing = missing.slice(0, 3).map((s) => s.skill)
    tips.push(`Add these skills to strengthen your match: ${topMissing.join(", ")}`)
  }

  if (partial.length > 0) {
    const topPartial = partial.slice(0, 2).map((s) => s.skill)
    tips.push(`Use the exact terms "${topPartial.join('", "')}" instead of related words — ATS systems look for exact matches`)
  }

  if (experience === 0) {
    tips.push("Include your years of experience or project duration (e.g. '2 years of development experience') to boost your score")
  }

  if (!education) {
    tips.push("Mention your degree or certifications to improve your profile")
  }

  if (resumeTokenCount < 100) {
    tips.push("Your resume seems quite short — add more detail about your projects, achievements, and technologies used")
  } else if (resumeTokenCount > 2000) {
    tips.push("Your resume is quite lengthy — condense to highlight your most relevant experience for this role")
  }

  // Weak matches — could be strengthened
  const weakMatches = matched.filter((s) => s.similarity < 0.65 && s.similarity >= 0.55)
  if (weakMatches.length > 0) {
    const weakSkills = weakMatches.slice(0, 2).map((s) => s.skill)
    tips.push(`Strengthen your profile for: ${weakSkills.join(", ")} — mention specific projects or certifications`)
  }

  return tips.slice(0, 5) // Max 5 tips
}

// ── Main Scoring Interface ─────────────────────────────────────────────────

export interface SkillSimilarity {
  skill: string
  similarity: number
  bestMatch: string
  category: "matched" | "partial" | "missing"
}

export interface MLATSResult {
  score: number
  matched: string[]
  partial: string[]
  missing: string[]
  reason?: string
  experienceYears: number
  educationLevel: string | null
  skillSimilarities: SkillSimilarity[]
  tips: string[]
}

// ── Thresholds ──
const MATCH_THRESHOLD = 0.55
const PARTIAL_THRESHOLD = 0.30

// ── Score weights ──
const WEIGHTS = {
  skills: 0.70,
  experience: 0.15,
  education: 0.10,
  keywordDensity: 0.05,
}

/**
 * ML-powered ATS scoring v2.
 *
 * Pipeline:
 *   1. Tokenise resume with stemming + n-grams
 *   2. Detect resume sections and apply weights
 *   3. Expand skills via synonym dictionary
 *   4. Build TF-IDF vectors for each section
 *   5. Cosine similarity per skill (section-weighted)
 *   6. Fuzzy matching for typo tolerance
 *   7. Context-aware boosting for proficiency keywords
 *   8. Experience & education detection
 *   9. Composite scoring
 */
export function calculateMLATSScore(
  resumeText: string,
  requiredSkills: string[],
): MLATSResult {
  if (requiredSkills.length === 0) {
    return {
      score: 0, matched: [], partial: [], missing: [],
      reason: "no_skills",
      experienceYears: 0, educationLevel: null,
      skillSimilarities: [], tips: [],
    }
  }

  const rawWords = normalise(resumeText).split(" ").filter((w) => w.length > 1)
  if (rawWords.length === 0) {
    return {
      score: 0, matched: [], partial: [], missing: requiredSkills,
      reason: "no_text",
      experienceYears: 0, educationLevel: null,
      skillSimilarities: [], tips: [],
    }
  }

  // ── 1. Section detection ──
  const sections = detectSections(resumeText)

  // ── 2. Build section-weighted resume tokens ──
  // Tokens from "Skills" section count 1.5×, "Experience" 1.3×, etc.
  const resumeTokens = tokeniseWithNgrams(resumeText)
  const sectionWeightedTokens: string[] = []

  for (const section of sections) {
    const sTokens = tokeniseWithNgrams(section.text)
    // Repeat tokens proportional to section weight to bias TF-IDF
    const repeats = Math.round(section.weight * 2) // 1.5 → 3 repeats, 0.5 → 1 repeat
    for (let r = 0; r < repeats; r++) {
      sectionWeightedTokens.push(...sTokens)
    }
  }

  // Use section-weighted tokens if sections were detected, otherwise raw tokens
  const effectiveResumeTokens = sectionWeightedTokens.length > 0 ? sectionWeightedTokens : resumeTokens

  // ── 3. Expand skills ──
  const skillDocuments = requiredSkills.map(expandSkill)

  // ── 4. Build IDF ──
  const allDocuments = [effectiveResumeTokens, ...skillDocuments]
  const idf = inverseDocumentFrequency(allDocuments)

  // ── 5. Build resume vector ──
  const resumeVector = buildVector(effectiveResumeTokens, idf)

  // ── 6. Score each skill ──
  const skillSimilarities: SkillSimilarity[] = []
  const matched: string[] = []
  const partial: string[] = []
  const missing: string[] = []
  const allSkillTokens: string[] = []

  const normResume = normalise(resumeText)
  const resumeWords = normResume.split(" ").filter((w) => w.length > 1)
  const resumeWordsSet = new Set(resumeWords)
  const resumeStems = new Set(resumeWords.map(stem))


  for (let i = 0; i < requiredSkills.length; i++) {
    const skill = requiredSkills[i]
    const skillTokens = skillDocuments[i]
    allSkillTokens.push(...skillTokens)

    const normSkill = normalise(skill)
    const skillCoreTokens = normSkill.split(" ").filter((w) => w.length > 1)

    // ── DIRECT EVIDENCE CHECK ──────────────────────────────────────
    // Before running TF-IDF, check if ANY of the skill's tokens or
    // synonyms actually appear in the resume. If not, the skill is
    // genuinely absent and we should not let TF-IDF inflate the score
    // via coincidental word overlap (e.g. "language" from "structured
    // query language" matching an unrelated "language" in the resume).

    let hasDirectEvidence = false
    let directEvidenceToken = ""

    // Check 1: Exact skill name in resume (word-boundary aware)
    if (isWordPresent(normResume, normSkill, resumeWordsSet)) {
      hasDirectEvidence = true
      directEvidenceToken = normSkill
    }

    // Check 2: Any synonym token (≥3 chars to avoid noise) in resume
    if (!hasDirectEvidence) {
      for (const token of skillTokens) {
        // Only check meaningful tokens — skip generic words (and their stems)
        if (token.length >= 3 && !isGenericWord(token) && isWordPresent(normResume, token, resumeWordsSet)) {
          hasDirectEvidence = true
          directEvidenceToken = token
          break
        }
      }
    }

    // Check 3: Stemmed skill words in stemmed resume
    const skillStems = skillCoreTokens.filter((w) => w.length > 2).map(stem)
    const stemMatches = skillStems.filter((s) => resumeStems.has(s)).length
    if (!hasDirectEvidence && skillStems.length > 0 && stemMatches === skillStems.length) {
      hasDirectEvidence = true
      directEvidenceToken = skillStems.join(" ") + " (stemmed)"
    }

    // Check 4: Fuzzy match (typo tolerance) — only for tokens > 3 chars
    if (!hasDirectEvidence) {
      for (const sToken of skillCoreTokens.filter((w) => w.length > 3)) {
        for (const rWord of resumeWords) {
          if (rWord.length > 3 && isFuzzyMatch(sToken, rWord)) {
            hasDirectEvidence = true
            directEvidenceToken = rWord + " (fuzzy)"
            break
          }
        }
        if (hasDirectEvidence) break
      }
    }

    // ── CALCULATE SIMILARITY ───────────────────────────────────────

    let similarity: number

    if (!hasDirectEvidence) {
      // ❌ No direct evidence — skill is genuinely not in the resume.
      // Cap at a very low value regardless of TF-IDF.
      similarity = 0.05
    } else {
      // ✅ Direct evidence found — now use TF-IDF + bonuses to refine score

      // a) TF-IDF cosine similarity as baseline
      const skillVector = buildVector(skillTokens, idf)
      similarity = cosineSimilarity(resumeVector, skillVector)

      // b) Direct substring match bonus → strong match
      if (isWordPresent(normResume, normSkill, resumeWordsSet)) {
        similarity = Math.max(similarity, 0.92)
      }

      // c) Synonym direct presence bonus
      for (const token of skillTokens) {
        if (token.length > 2 && !isGenericWord(token) && isWordPresent(normResume, token, resumeWordsSet)) {
          similarity = Math.max(similarity, 0.72)
          break
        }
      }

      // d) Stemmed matching bonus
      if (skillStems.length > 0 && stemMatches === skillStems.length) {
        similarity = Math.max(similarity, 0.78)
      } else if (skillStems.length > 1 && stemMatches > 0) {
        const stemRatio = stemMatches / skillStems.length
        similarity = Math.max(similarity, stemRatio * 0.60)
      }

      // e) Context-aware boost
      const ctxBoost = contextBoost(resumeText, skill)
      similarity = Math.min(similarity + ctxBoost, 1.0)
    }

    // Find best matching term for display
    let bestMatch = skill
    let bestTokenLen = 0
    for (const token of skillTokens) {
      if (token.length >= 3 && !isGenericWord(token) && isWordPresent(normResume, token, resumeWordsSet) && token.length > bestTokenLen) {
        bestMatch = token
        bestTokenLen = token.length
      }
    }

    // Classify
    let category: "matched" | "partial" | "missing"
    if (similarity >= MATCH_THRESHOLD) {
      category = "matched"
      matched.push(skill)
    } else if (similarity >= PARTIAL_THRESHOLD) {
      category = "partial"
      partial.push(skill)
    } else {
      category = "missing"
      missing.push(skill)
    }

    skillSimilarities.push({
      skill,
      similarity: Math.round(similarity * 100) / 100,
      bestMatch: bestMatch === normalise(skill) ? skill : bestMatch,
      category,
    })
  }

  // ── 7. Experience & Education ──
  const experienceYears = detectExperience(resumeText)
  const education = detectEducation(resumeText)

  // ── 8. Keyword density ──
  const keywordDensity = assessKeywordDensity(resumeTokens, allSkillTokens)

  // ── 9. Composite score ──
  const avgSimilarity =
    skillSimilarities.reduce((sum, s) => sum + s.similarity, 0) /
    skillSimilarities.length

  const experienceScore = Math.min(experienceYears / 5, 1.0)
  const educationScore = education?.weight ?? 0

  const compositeScore =
    avgSimilarity * WEIGHTS.skills +
    experienceScore * WEIGHTS.experience +
    educationScore * WEIGHTS.education +
    keywordDensity * WEIGHTS.keywordDensity

  const finalScore = Math.round(Math.min(compositeScore * 100, 100))

  // ── 10. Tips ──
  const tips = generateTips(
    skillSimilarities.filter((s) => s.category === "matched"),
    skillSimilarities.filter((s) => s.category === "missing"),
    skillSimilarities.filter((s) => s.category === "partial"),
    experienceYears,
    education,
    rawWords.length,
  )

  return {
    score: finalScore,
    matched,
    partial,
    missing,
    experienceYears,
    educationLevel: education?.level ?? null,
    skillSimilarities,
    tips,
  }
}
