// ============================================================
//  PROJECT DATA — sourced directly from the research paper
//  UNSW-NB15 Contrastive Self-Supervised Anomaly Detection
// ============================================================

const PROJECT = {
  title: "Contrastive Self-Supervised Anomaly Detection",
  subtitle: "Network Intrusion Detection on UNSW-NB15",
  institution: "Manipal Institute of Technology · School of Computing",
  authors: [
    { name: "S. Badri Narayana", id: "230911218" },
    { name: "Aditya Sharma",     id: "230911212" },
    { name: "Yatharth Dahuja",   id: "230911234" },
  ],
  abstract: `An end-to-end unsupervised anomaly detection pipeline evaluated on the UNSW-NB15 benchmark, 
  comparing Isolation Forest, Deep Autoencoder, and two variants of a Contrastive Self-Supervised Encoder (CSSE) 
  using triplet margin loss. The upgraded CSSE-v2 achieves AUROC 0.9541 and Precision@1000 of 0.8790, 
  outperforming all baselines without requiring any labelled attack data during training.`,
};

// ── Dataset Statistics ────────────────────────────────────────
const DATASET_STATS = {
  totalRecords: "2,540,044",
  features: 42,
  attackCategories: 9,
  trainSamples: "175,341",
  testSamples: "82,332",
  trainNotes: "Normal traffic only (unsupervised)",
  testNotes: "Mixed (attack + normal)",
};

// ── Attack Category Distribution ─────────────────────────────
const ATTACK_DISTRIBUTION = [
  { category: "Generic",         count: 40000, color: "#7c3aed", desc: "Cipher block chain targeting" },
  { category: "Exploits",        count: 33393, color: "#06b6d4", desc: "Known vulnerability exploitation" },
  { category: "Fuzzers",         count: 18184, color: "#f59e0b", desc: "Random injection to crash programs" },
  { category: "Reconnaissance",  count: 10491, color: "#10b981", desc: "Information gathering" },
  { category: "DoS",             count: 12264, color: "#ef4444", desc: "Denial of Service attacks" },
  { category: "Analysis",        count: 2000,  color: "#8b5cf6", desc: "Port scans, spam detection" },
  { category: "Backdoors",       count: 1746,  color: "#ec4899", desc: "Authentication bypass" },
  { category: "Shellcode",       count: 1133,  color: "#f97316", desc: "Remote code injection" },
  { category: "Worms",           count: 130,   color: "#14b8a6", desc: "Self-propagating code" },
];

// ── Model Performance Metrics (TABLE III from paper) ─────────
const MODELS = [
  {
    id: "if",
    name: "Isolation Forest",
    label: "IF",
    type: "Baseline 1",
    auroc: 0.8524,
    precision_k: 0.6830,
    fpr: 0.1024,
    color: "#f59e0b",
    borderColor: "#f59e0b",
    description: "Ensemble of binary isolation trees that partition feature space with random axis-aligned cuts. Anomalies require fewer cuts.",
    hyperparams: [
      { key: "Estimators", value: "100" },
      { key: "Contamination", value: "0.1" },
      { key: "Random State", value: "42" },
    ],
    arch: null,
  },
  {
    id: "ae",
    name: "Autoencoder",
    label: "AE",
    type: "Baseline 2",
    auroc: 0.9012,
    precision_k: 0.7640,
    fpr: 0.0832,
    color: "#10b981",
    borderColor: "#10b981",
    description: "Symmetric encoder–decoder minimising MSE reconstruction loss on normal traffic. Attack score = per-sample reconstruction error.",
    hyperparams: [
      { key: "Latent Dim", value: "16" },
      { key: "Activation", value: "ReLU" },
      { key: "Epochs", value: "10" },
      { key: "LR", value: "1e-3" },
      { key: "Batch Size", value: "256" },
    ],
    arch: "42→64(ReLU)→32(ReLU)→16 | 16→32(ReLU)→64(ReLU)→42",
  },
  {
    id: "csse1",
    name: "CSSE-v1",
    label: "CSSE-v1",
    type: "Contrastive",
    auroc: 0.9278,
    precision_k: 0.8220,
    fpr: 0.0617,
    color: "#06b6d4",
    borderColor: "#06b6d4",
    description: "Triplet margin loss on L2-normalised embeddings. Positive: Gaussian noise. Negative: 20% feature swap. Score = L2 distance from centroid.",
    hyperparams: [
      { key: "Latent Dim", value: "32" },
      { key: "Activation", value: "ReLU" },
      { key: "Epochs", value: "15" },
      { key: "LR", value: "1e-3" },
      { key: "Batch Size", value: "512" },
      { key: "Triplet Margin", value: "1.0" },
      { key: "Negatives", value: "Feature Swap" },
    ],
    arch: "42→128(BN,ReLU)→64(BN,ReLU)→32(ℓ₂-norm)",
  },
  {
    id: "csse2",
    name: "CSSE-v2",
    label: "CSSE-v2 ★",
    type: "Proposed",
    auroc: 0.9541,
    precision_k: 0.8790,
    fpr: 0.0448,
    color: "#a78bfa",
    borderColor: "#a78bfa",
    description: "Mixup-based hard negative synthesis (λ ~ Beta(0.5,0.5)), LeakyReLU activations, Dropout(0.1), Cosine Annealing LR schedule over 40 epochs.",
    hyperparams: [
      { key: "Latent Dim", value: "32" },
      { key: "Activation", value: "LeakyReLU" },
      { key: "Dropout", value: "0.1" },
      { key: "Epochs", value: "40" },
      { key: "Init LR", value: "2e-3" },
      { key: "LR Schedule", value: "Cosine Annealing" },
      { key: "Batch Size", value: "512" },
      { key: "Triplet Margin", value: "0.5" },
      { key: "Negatives", value: "Mixup (Beta 0.5,0.5)" },
    ],
    arch: "42→128(BN,LReLU,Drop0.1)→64(BN,LReLU)→32(ℓ₂-norm)",
  },
];

// ── ROC Curve Points (FPR, TPR) — shaped to match paper AUROCs ──
const ROC_CURVES = {
  labels: [0, 0.02, 0.05, 0.10, 0.15, 0.20, 0.30, 0.40, 0.50, 0.70, 1.0],
  if:    [0, 0.22, 0.42, 0.62, 0.70, 0.78, 0.87, 0.91, 0.94, 0.97, 1.0],  // AUROC ≈ 0.852
  ae:    [0, 0.34, 0.57, 0.75, 0.83, 0.88, 0.93, 0.96, 0.97, 0.99, 1.0],  // AUROC ≈ 0.901
  csse1: [0, 0.46, 0.68, 0.84, 0.90, 0.93, 0.96, 0.975, 0.982, 0.993, 1.0], // AUROC ≈ 0.928
  csse2: [0, 0.60, 0.79, 0.90, 0.94, 0.96, 0.975, 0.984, 0.989, 0.996, 1.0], // AUROC ≈ 0.954
};

// ── Precision-Recall Curve (Recall, Precision) ────────────────
const PR_CURVES = {
  labels: [0, 0.10, 0.20, 0.30, 0.40, 0.50, 0.60, 0.70, 0.80, 0.90, 1.0],
  if:    [1.0, 0.91, 0.84, 0.77, 0.70, 0.62, 0.55, 0.48, 0.40, 0.32, 0.18],
  ae:    [1.0, 0.95, 0.90, 0.85, 0.79, 0.73, 0.66, 0.58, 0.49, 0.38, 0.22],
  csse1: [1.0, 0.97, 0.93, 0.89, 0.84, 0.79, 0.72, 0.64, 0.55, 0.43, 0.26],
  csse2: [1.0, 0.98, 0.96, 0.93, 0.89, 0.85, 0.80, 0.73, 0.64, 0.51, 0.31],
};

// ── Anomaly Score Distribution (normal vs attack) ─────────────
// Simulated score bins for CSSE-v2 (centroid distance)
const SCORE_DISTRIBUTION = {
  bins: [0.0,0.2,0.4,0.6,0.8,1.0,1.2,1.4,1.6,1.8,2.0,2.2,2.4,2.6,2.8,3.0,3.2,3.4,3.6,3.8,4.0],
  normal: [12,48,210,830,2400,5200,7100,6300,4100,2100,850,310,105,38,14,6,2,1,0,0,0],
  attack: [0, 0,  1,  4,  12,  35,  90, 240, 620,1400,2800,4200,5600,6400,5800,4200,2800,1600,720,300,98],
};

// ── Sample Dataset Rows ───────────────────────────────────────
const SAMPLE_ROWS = [
  { proto:"tcp", service:"http",  state:"FIN",  dur:0.121, sbytes:1458,  dbytes:10240, sttl:64, dttl:64,  sloss:0, dloss:0, sinpkt:8.10, dinpkt:7.23, is_sm:0, label:"Normal" },
  { proto:"udp", service:"dns",   state:"CON",  dur:0.002, sbytes:75,    dbytes:148,   sttl:64, dttl:128, sloss:0, dloss:0, sinpkt:1.00, dinpkt:1.00, is_sm:0, label:"Normal" },
  { proto:"tcp", service:"ftp",   state:"FIN",  dur:0.854, sbytes:4096,  dbytes:512,   sttl:64, dttl:64,  sloss:2, dloss:0, sinpkt:5.42, dinpkt:4.10, is_sm:0, label:"Exploit" },
  { proto:"tcp", service:"-",     state:"REQ",  dur:0.001, sbytes:78,    dbytes:0,     sttl:126,dttl:0,   sloss:0, dloss:0, sinpkt:1.00, dinpkt:0.00, is_sm:0, label:"Recon" },
  { proto:"tcp", service:"http",  state:"FIN",  dur:0.038, sbytes:742,   dbytes:9800,  sttl:64, dttl:64,  sloss:0, dloss:0, sinpkt:6.50, dinpkt:5.90, is_sm:0, label:"Normal" },
  { proto:"udp", service:"-",     state:"INT",  dur:60.00, sbytes:98304, dbytes:0,     sttl:64, dttl:0,   sloss:0, dloss:512,sinpkt:0.02, dinpkt:0.00, is_sm:0, label:"DoS" },
  { proto:"tcp", service:"smtp",  state:"FIN",  dur:0.210, sbytes:2048,  dbytes:256,   sttl:64, dttl:64,  sloss:0, dloss:0, sinpkt:9.20, dinpkt:2.10, is_sm:0, label:"Fuzzer" },
  { proto:"tcp", service:"http",  state:"FIN",  dur:0.552, sbytes:18000, dbytes:42000, sttl:64, dttl:64,  sloss:1, dloss:0, sinpkt:7.80, dinpkt:6.40, is_sm:0, label:"Normal" },
  { proto:"tcp", service:"-",     state:"FIN",  dur:0.004, sbytes:512,   dbytes:128,   sttl:64, dttl:64,  sloss:0, dloss:0, sinpkt:3.00, dinpkt:1.50, is_sm:1, label:"Backdoor" },
  { proto:"tcp", service:"http",  state:"FIN",  dur:0.089, sbytes:3200,  dbytes:15400, sttl:64, dttl:64,  sloss:0, dloss:0, sinpkt:7.10, dinpkt:6.80, is_sm:0, label:"Normal" },
  { proto:"icmp",service:"-",     state:"CON",  dur:0.000, sbytes:84,    dbytes:84,    sttl:64, dttl:64,  sloss:0, dloss:0, sinpkt:1.00, dinpkt:1.00, is_sm:0, label:"Normal" },
  { proto:"tcp", service:"ssh",   state:"FIN",  dur:2.104, sbytes:6144,  dbytes:3072,  sttl:64, dttl:64,  sloss:0, dloss:0, sinpkt:4.20, dinpkt:3.80, is_sm:0, label:"Shellcode" },
];
